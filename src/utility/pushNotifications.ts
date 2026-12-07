import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import notifee, {
  AndroidImportance,
  AndroidStyle,
  EventType,
} from '@notifee/react-native';
import {
  getInitialNotification,
  getMessaging,
  // getToken/onTokenRefresh are deprecated in favor of FID-based
  // register()/onRegistered(), but that path requires opting in to
  // Installation ID messaging (off by default), doesn't cover iOS APNs
  // registration on its own, and would need the backend to target pushes by
  // FID instead of a classic FCM token — none of that exists yet. Token APIs
  // remain functional while the FID flag is off, so stick with them until
  // FID messaging is the default and the backend is ready for it.
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  setBackgroundMessageHandler,
  type RemoteMessage,
} from '@react-native-firebase/messaging';

import { store } from '../redux/store';
import {
  notificationArrived,
  setFcmToken,
} from '../redux/slices/notificationSlice';
import type { QuoteListItem } from '../redux/slices/quoteSlice';
import APIKit from '../apiServices';
import { API_END_POINTS } from '../apiServices/apiEndpoint';
import { getStorageValue } from './asyncstorage';
import { STORAGE_KEYS } from '../constants/storage';
import navigationServices from '../routes/navigationServices';
import { getActiveQuoteChatId } from './activeScreenTracker';
import {
  NotificationEventCode,
  NotificationIds,
  NotificationScreen,
  PushNotificationData,
} from '../types/notifications';
import { requestNotificationPermission } from './permissions';

// The server sends every push on this exact channel id, with high priority
// (API guide 5.2) — notifee must create a channel with this id for Android
// to apply that priority/sound.
const ANDROID_CHANNEL_ID = 'fareeda_default';

// Suppressed on that chat's own screen, shown as an in-app indicator only
// elsewhere in the app, always shown once the app is backgrounded/closed.
const CHAT_SUPPRESSIBLE_EVENT_CODES: NotificationEventCode[] = [
  'CHAT_MESSAGE',
  'QUOTE_MESSAGE',
  'QUOTE_UPDATED',
];

const messagingInstance = getMessaging();

const ensureAndroidChannel = async () => {
  await notifee.createChannel({
    id: ANDROID_CHANNEL_ID,
    name: 'Fareeda',
    importance: AndroidImportance.HIGH,
  });
};

const toPushData = (data: RemoteMessage['data']): PushNotificationData => {
  const result: PushNotificationData = {};

  Object.entries(data ?? {}).forEach(([key, value]) => {
    if (typeof value === 'string') {
      (result as Record<string, string>)[key] = value;
    }
  });

  return result;
};

/** Shows the push as a system notification, gated on the FR-11 preference —
 * "Off stops pushes only; the history still fills" (the caller records
 * history independently of this). */
const displayPushAsSystemNotification = async (
  remoteMessage: RemoteMessage,
) => {
  if (!store.getState().notification.enabled) {
    return;
  }

  await ensureAndroidChannel();
  const title = remoteMessage.notification?.title ?? 'Fareeda';
  const body = remoteMessage.notification?.body ?? '';
  await notifee.displayNotification({
    title,
    body,
    data: remoteMessage.data,
    android: {
      channelId: ANDROID_CHANNEL_ID,
      pressAction: { id: 'default' },
      // Without a style, Android collapses the body to one line ("...").
      // BigTextStyle keeps that collapsed line but shows the full text once
      // the user expands the notification.
      style: { type: AndroidStyle.BIGTEXT, text: body },
    },
    ios: { sound: 'default' },
  });
};

/** CHAT_MESSAGE is explicitly "not in history" (no notificationId); every
 * other event code gets one. Optimistic — the server already wrote the
 * authoritative row, this just makes an already-open Notifications tab feel
 * instant instead of waiting for its next refetch. */
const recordArrivedNotification = (
  remoteMessage: RemoteMessage,
  data: PushNotificationData,
) => {
  if (!data.notificationId) {
    return;
  }

  const nowIso = new Date().toISOString();

  store.dispatch(
    notificationArrived({
      id: Number(data.notificationId),
      eventCode: data.eventCode as NotificationEventCode,
      title: remoteMessage.notification?.title ?? 'Fareeda',
      body: remoteMessage.notification?.body ?? '',
      screen: data.screen as NotificationScreen,
      params: data,
      createdAt: nowIso,
      deletable: false,
      deletableAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    }),
  );
};

/** Only the foreground path suppresses chat-type events for the open thread
 * — everywhere else in the app (foregrounded or not) shows the real system
 * notification, for every event code. */
const handleForegroundMessage = async (remoteMessage: RemoteMessage) => {
  const data = toPushData(remoteMessage.data);

  if (
    data.eventCode &&
    CHAT_SUPPRESSIBLE_EVENT_CODES.includes(data.eventCode)
  ) {
    if (data.quoteId && getActiveQuoteChatId() === data.quoteId) {
      return; // on that chat screen — the socket already delivered it
    }

    await displayPushAsSystemNotification(remoteMessage);
    recordArrivedNotification(remoteMessage, data);
    return;
  }

  await displayPushAsSystemNotification(remoteMessage);
  recordArrivedNotification(remoteMessage, data);
};

const handleBackgroundMessage = async (remoteMessage: RemoteMessage) => {
  // A `notification` block is auto-displayed by Android itself while the app
  // is backgrounded/killed — displaying it again here doubles the banner.
  // Only a data-only payload needs this manual display.
  if (remoteMessage.notification) {
    return;
  }

  await displayPushAsSystemNotification(remoteMessage);
};

/** FR screens table (API guide 5.6) — only the Consumer-app screens, mapped
 * to this app's actual routes. QUOTATION_CHAT/QUOTATION_REQUEST_DETAIL
 * resolve here to the quotes list — the real destination; `openQuoteChatOrFallback`
 * below supersedes this with the exact thread whenever a quoteId is available. */
export const resolveNotificationRoute = (
  screen: NotificationScreen | undefined,
  ids: NotificationIds,
): { screen: string; params?: Record<string, unknown> } => {
  switch (screen) {
    case 'BOOKING_DETAIL':
      return ids.bookingId
        ? {
            screen: 'bookingDetails',
            params: {
              bookingId: ids.bookingId,
              orderItemId: ids.orderItemId,
              slotId: ids.slotId,
            },
          }
        : { screen: 'notifications' };
    case 'QUOTATION_BOOKING_DETAIL':
      return ids.bookingReferenceId
        ? {
            screen: 'bookingDetails',
            params: {
              bookingReferenceId: ids.bookingReferenceId,
              slotId: ids.slotId,
            },
          }
        : { screen: 'notifications' };
    case 'CART':
      return { screen: 'cart' };
    case 'QUOTATION_CHAT':
    case 'QUOTATION_REQUEST_DETAIL':
      return { screen: 'quotes' };
    // INBOX is an app-side fallback the server never sends; any other value
    // is treated the same way an unknown/future screen is: open the
    // Notifications tab rather than crash.
    default:
      return { screen: 'notifications' };
  }
};

/** Not signed in yet when a notification is tapped (killed-state launch
 * before the token check resolves): the destination is stashed here and the
 * login screen's success handler consumes it instead of its normal landing
 * screen. */
let pendingNotificationRoute: {
  screen: string;
  params?: Record<string, unknown>;
} | null = null;

export const consumePendingNotificationRoute = () => {
  const route = pendingNotificationRoute;
  pendingNotificationRoute = null;
  return route;
};

/** quoteChat needs a fully-fetched QuoteListItem, not just a quoteId — the
 * screen itself only ever reads `id`/`quoteNumber`/`status`/`service` off
 * it (everything else there is for the quotes-list cards), and
 * `quotationRequestById` returns exactly those four, so a single fetch is
 * enough to build one safely. Falls back to the quotes list on a 403/404/
 * network error, matching the API guide's own fallback behavior. */
export const openQuoteChatOrFallback = async (quoteId: string) => {
  try {
    const response: any = await APIKit().get(
      API_END_POINTS.quotationRequestById(quoteId),
    );
    console.log(
      'OPEN_QUOTE_CHAT_RESPONSE ===>',
      response?.status,
      JSON.stringify(response?.data),
    );

    const detail = response?.data?.data;
    if (!detail?.quoteId) {
      throw new Error('Quote not found');
    }

    const quote: QuoteListItem = {
      id: detail.quoteId,
      quoteNumber: detail.quoteId,
      status: detail.status ?? '',
      service: detail.serviceName ?? '',
      propertyType: '',
    };

    navigationServices.navigate('quoteChat', { quote });
  } catch (error: any) {
    console.log('OPEN_QUOTE_CHAT_ERROR ===>', error?.message ?? error);
    navigationServices.navigate('quotes');
  }
};

const handleNotificationOpen = async (data: PushNotificationData) => {
  console.log('NOTIFICATION_OPEN_DATA ===>', JSON.stringify(data));

  const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);

  if (!accessToken) {
    const route = resolveNotificationRoute(data.screen, data);
    console.log(
      'NOTIFICATION_OPEN_NOT_SIGNED_IN ===> stashing route for after login',
      JSON.stringify(route),
    );
    pendingNotificationRoute = route;
    navigationServices.navigateAndReset('login');
    return;
  }

  if (
    (data.screen === 'QUOTATION_CHAT' ||
      data.screen === 'QUOTATION_REQUEST_DETAIL') &&
    data.quoteId
  ) {
    await openQuoteChatOrFallback(data.quoteId);
    return;
  }

  const route = resolveNotificationRoute(data.screen, data);
  console.log('NOTIFICATION_OPEN_RESOLVED_ROUTE ===>', JSON.stringify(route));
  navigationServices.navigate(route.screen, route.params);
};

/** POST /api/user/devices — call after every successful login, whenever
 * Firebase reports a new token, and once at app start when already signed
 * in (idempotent, per the guide). No-op when not signed in.
 *
 * `accessTokenOverride` lets a just-completed login/profile-creation pass
 * its token directly: the storage write for it (persistAuthState() in
 * authSlice) happens in a reducer, which can't be awaited, so reading it
 * back from storage immediately after can race that write and see nothing. */
export const registerDeviceForPush = async (
  accessTokenOverride?: string,
): Promise<void> => {
  try {
    const accessToken =
      accessTokenOverride || (await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN));
    console.log('REGISTER_DEVICE_ACCESS_TOKEN ===>', accessToken);
    if (!accessToken) {
      console.log('REGISTER_DEVICE_SKIPPED ===> no access token');
      return;
    }

    const deviceId = await DeviceInfo.getUniqueId();
    // Guest-to-registered conversion can finish before initPushNotifications()'s
    // one-time getToken() call (fired at app mount) resolves, leaving the Redux
    // cache empty — fetch it directly instead of trusting that cache raced in.
    let fcmToken = store.getState().notification.fcmToken;
    if (!fcmToken) {
      fcmToken = await getToken(messagingInstance);
      if (fcmToken) {
        store.dispatch(setFcmToken(fcmToken));
      }
    }
    console.log('REGISTER_DEVICE_FCM_TOKEN ===>', fcmToken);
    if (!fcmToken) {
      console.log('REGISTER_DEVICE_SKIPPED ===> no fcm token yet');
      return;
    }

    const response: any = await APIKit().post(API_END_POINTS.registerDevice, {
      deviceId,
      platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
      fcmToken,
    });
    console.log(
      'REGISTER_DEVICE_RESPONSE ===>',
      response?.status,
      JSON.stringify(response?.data),
    );
  } catch (error: any) {
    console.log('REGISTER_DEVICE_ERROR ===>', error?.message ?? error);
  }
};

/** DELETE /api/user/devices/{deviceId} — call before discarding the access
 * token on sign-out. Always answers 200, even for an unknown device. */
export const unregisterDeviceForPush = async (): Promise<void> => {
  try {
    const deviceId = await DeviceInfo.getUniqueId();
    const response: any = await APIKit().delete(
      API_END_POINTS.unregisterDevice(deviceId),
    );
    console.log(
      'UNREGISTER_DEVICE_RESPONSE ===>',
      response?.status,
      JSON.stringify(response?.data),
    );
  } catch (error: any) {
    console.log('UNREGISTER_DEVICE_ERROR ===>', error?.message ?? error);
  }
};

/** Registered once, outside the React tree (see index.js) — required by
 * both notifee and RN Firebase so a tap is still handled when it relaunches
 * the app from a killed or backgrounded state. */
export const registerBackgroundHandlers = () => {
  setBackgroundMessageHandler(messagingInstance, handleBackgroundMessage);

  notifee.onBackgroundEvent(async ({ type, detail }) => {
    console.log('NOTIFEE_BACKGROUND_EVENT ===>', type, JSON.stringify(detail));
    if (type === EventType.PRESS) {
      await handleNotificationOpen(
        toPushData(detail.notification?.data as any),
      );
    }
  });
};

/** Called once from App.tsx after mount. */
export const initPushNotifications = async () => {
  await requestNotificationPermission();
  await ensureAndroidChannel();

  try {
    const token = await getToken(messagingInstance);
    console.log('FCM token:', token);
    store.dispatch(setFcmToken(token));
    await registerDeviceForPush();
  } catch (error: any) {
    console.log('FCM_GET_TOKEN_ERROR ===>', error?.message ?? error);
  }

  const unsubscribeTokenRefresh = onTokenRefresh(
    messagingInstance,
    async refreshedToken => {
      store.dispatch(setFcmToken(refreshedToken));
      await registerDeviceForPush();
    },
  );

  const unsubscribeForegroundMessage = onMessage(
    messagingInstance,
    handleForegroundMessage,
  );

  const unsubscribeForegroundEvent = notifee.onForegroundEvent(
    async ({ type, detail }) => {
      console.log(
        'NOTIFEE_FOREGROUND_EVENT ===>',
        type,
        JSON.stringify(detail),
      );
      if (type === EventType.PRESS) {
        await handleNotificationOpen(
          toPushData(detail.notification?.data as any),
        );
      }
    },
  );

  // A notification tap that relaunched the app from killed, or brought it to
  // the foreground from background, when the payload carried its own
  // `notification` block (iOS/Android render those natively instead of
  // through notifee, so they need their own tap path).
  const initialRemoteMessage = await getInitialNotification(messagingInstance);
  console.log(
    'GET_INITIAL_NOTIFICATION ===>',
    JSON.stringify(initialRemoteMessage),
  );
  if (initialRemoteMessage) {
    await handleNotificationOpen(toPushData(initialRemoteMessage.data));
  }

  const unsubscribeNotificationOpened = onNotificationOpenedApp(
    messagingInstance,
    async remoteMessage => {
      console.log(
        'ON_NOTIFICATION_OPENED_APP ===>',
        JSON.stringify(remoteMessage),
      );
      await handleNotificationOpen(toPushData(remoteMessage.data));
    },
  );

  return () => {
    unsubscribeTokenRefresh();
    unsubscribeForegroundMessage();
    unsubscribeForegroundEvent();
    unsubscribeNotificationOpened();
  };
};
