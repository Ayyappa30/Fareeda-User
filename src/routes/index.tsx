// core
import {
  CommonActions,
  NavigatorScreenParams,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import React from 'react';
import { addEventListener } from '@react-native-community/netinfo';
// import 'react-native-url-polyfill/auto';
import ScreenPath from './screenPath';
import navigationServices from './navigationServices';
import { useAppSelector } from '../redux/hooks';
import { QuoteListItem } from '../redux/slices/quoteSlice';

export type RootStackParamList = {
  login:
    | {
        returnTo?:
          | {
              screen: 'packageDetails';
              params: RootStackParamList['packageDetails'];
            }
          | {
              screen: 'selectLocation';
              params?: RootStackParamList['selectLocation'];
            }
          | {
              screen: 'cart';
              params?: RootStackParamList['cart'];
            }
          | {
              screen: 'quotes';
              params?: RootStackParamList['quotes'];
            }
          | {
              screen: 'createQuote';
              params?: RootStackParamList['createQuote'];
            };
      }
    | undefined;
  completeProfile:
    | {
        returnTo?:
          | {
              screen: 'packageDetails';
              params: RootStackParamList['packageDetails'];
            }
          | {
              screen: 'selectLocation';
              params?: RootStackParamList['selectLocation'];
            }
          | {
              screen: 'cart';
              params?: RootStackParamList['cart'];
            }
          | {
              screen: 'quotes';
              params?: RootStackParamList['quotes'];
            }
          | {
              screen: 'createQuote';
              params?: RootStackParamList['createQuote'];
            };
      }
    | undefined;
  biometrics: { screenType?: string } | undefined;
  userBottomTab: NavigatorScreenParams<BottomTabParamList> | undefined;
  onboarding: undefined;
  role_selection: undefined;
  tv_trace_traceToPlantation: { data?: any; type?: string };
  No_InternetScreen: undefined;
  home: undefined;
  search: undefined;
  profileMenu: undefined;
  editProfile: undefined;
  savedAddress:
    | { refreshKey?: number; returnTo?: 'cart' | 'createQuote' }
    | undefined;
  selectLocation:
    | {
        initialLocation?: { latitude: number; longitude: number };
        initialAddress?: string;
        returnTo?: 'cart' | 'createQuote';
      }
    | undefined;
  packageDetails: {
    id: string;
    backBehavior?: 'home' | 'goBack';
    returnState?: {
      openPlanSheet?: boolean;
      selectedDurationLabel?: string;
      selectedDurationId?: string;
      selectedPlanLabel?: string;
      selectedPlanId?: string;
      staffCount?: number;
      withMaterial?: boolean;
    };
    editCartItem?: {
      cartItemId: string;
      propertyType?: string;
      materialType?: boolean;
      staffCount?: number;
      duration?: number;
      durationUnit?: string;
      priceType?: string;
    };
  };
  serviceDetails:
    | { serviceId?: string | number | null; categoryName?: string }
    | undefined;
  quotes: undefined;
  createQuote:
    | {
        refreshKey?: number;
        mode?: 'edit';
        quoteId?: string;
        /** Defaults to true; false opens with the service dropdown empty. */
        preselectService?: boolean;
        /** Opens with this service chosen, e.g. from a package's quote banner. */
        serviceId?: number;
      }
    | undefined;
  quoteChat: { quote: QuoteListItem };
  paymentStatus: { status: 'success' | 'failure' };
  bookingDetails:
    | {
        bookingId?: string | number;
        orderId?: string;
        serviceId?: string;
        /** Set instead of `bookingId` when the booking came from a quotation. */
        bookingReferenceId?: string;
        /** From a push notification: which package/service to focus. */
        orderItemId?: string | number;
        /** From a push notification: which visit, within that package, to focus — for a monthly subscription with multiple slots. */
        slotId?: string | number;
      }
    | undefined;
  cart:
    | {
        backBehavior?: 'home' | 'goBack';
        services?: any[];
        addressDetails?: {
          addressId?: string | number;
          addressType?: string;
          address?: string;
          phoneNumber?: string;
        };
      }
    | undefined;
  notifications: undefined;
};

export type BottomTabParamList = {
  home: undefined;
  booking: undefined;
  menu: undefined;
};

// The single ref actually attached to <NavigationContainer> in App.tsx —
// re-exported from navigationServices so every navigate() call anywhere in
// the app (including this file's own usage below) acts on the same,
// real navigator rather than a second, never-attached ref.
export const navigationRef = navigationServices.navigationRef;

// =============== Props setup start ===============
// Common
export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * Navigate to `name`, first dropping any stale routes that already carry that
 * name from the history below.
 *
 * React Navigation 7 changed `navigate`: it only reuses a route when that route
 * is the CURRENTLY FOCUSED one, otherwise it pushes a fresh copy. The Cart ->
 * "edit service" -> Package Details -> "update cart" -> Cart round trip
 * therefore pushed a duplicate of BOTH screens on every lap, leaving a stack
 * like [tab, packageDetails, cart, packageDetails, cart] — so Back walked
 * Cart -> Package Details -> Cart -> Package Details before reaching Home.
 *
 * This keeps at most one Cart and one Package Details in the stack while STILL
 * pushing the destination as a brand new route. That distinction matters: the
 * screen the user lands on is mounted exactly as it always was, so no screen
 * has to survive being re-focused after sitting in the background.
 */
export const navigateWithoutDuplicates = <
  RouteName extends keyof RootStackParamList,
>(
  navigation: NavigationProp,
  name: RouteName,
  params?: RootStackParamList[RouteName],
) =>
  navigation.dispatch(state => {
    // Existing routes keep their keys (and therefore stay mounted); the
    // destination is appended without a key so React Navigation mounts it fresh.
    const routes = state.routes.filter(route => route.name !== name);

    return CommonActions.reset({
      ...state,
      index: routes.length,
      routes: [...routes, { name, params }],
    });
  });

const Stack = createNativeStackNavigator<RootStackParamList>();
const validInitialRoutes: Array<keyof RootStackParamList> = [
  'login',
  'onboarding',
  'biometrics',
  'userBottomTab',
  'serviceDetails',
  'packageDetails',
];

export const RouteStack = ({
  initialRouteName,
}: {
  initialRouteName: string;
}) => {
  const { isAuthenticated } = useAppSelector(state => state.auth);

  const resolvedInitialRouteName = validInitialRoutes.includes(
    initialRouteName as keyof RootStackParamList,
  )
    ? (initialRouteName as keyof RootStackParamList)
    : isAuthenticated
    ? 'userBottomTab'
    : 'login';
  const isOfflineRef = React.useRef(false);
  // const dispatch = useDispatch();
  // const { role } = useAppSelector(state => state.common);

  React.useEffect(() => {
    const unsubscribe = addEventListener(state => {
      const isOffline = !state.isConnected;
      if (isOffline && !isOfflineRef.current) {
        // Navigate to NoInternet screen
        if (navigationRef.isReady()) {
          navigationRef.navigate('No_InternetScreen');
        }
        isOfflineRef.current = true;
      } else if (!isOffline && isOfflineRef.current) {
        // Go back when internet is restored
        if (navigationRef.isReady() && navigationRef.canGoBack()) {
          navigationRef.goBack();
        }
        isOfflineRef.current = false;
      }
    });

    return () => unsubscribe();
  }, []);
  return (
    <Stack.Navigator
      initialRouteName={resolvedInitialRouteName}
      screenOptions={{ headerShown: false, gestureEnabled: true }}
    >
      {/* Common Screens */}
      <Stack.Screen name="login" component={ScreenPath?.Login} />
      <Stack.Screen
        name="completeProfile"
        component={ScreenPath?.CompleteProfile}
      />
      <Stack.Screen name="home" component={ScreenPath?.Home} />
      <Stack.Screen name="search" component={ScreenPath?.Search} />
      <Stack.Screen name="profileMenu" component={ScreenPath?.ProfileMenu} />
      <Stack.Screen name="savedAddress" component={ScreenPath?.SavedAddress} />
      <Stack.Screen
        name="selectLocation"
        component={ScreenPath?.SelectLocation}
      />
      <Stack.Screen name="editProfile" component={ScreenPath?.EditProfile} />
      <Stack.Screen name="userBottomTab" component={ScreenPath.BottomTab} />
      <Stack.Screen
        name="serviceDetails"
        component={ScreenPath?.ServiceDetails}
      />
      <Stack.Screen
        name="packageDetails"
        component={ScreenPath?.PackageDetails}
      />
      <Stack.Screen name="quotes" component={ScreenPath?.Quotes} />
      <Stack.Screen name="createQuote" component={ScreenPath?.CreateQuote} />
      <Stack.Screen name="quoteChat" component={ScreenPath?.QuoteChat} />
      <Stack.Screen
        name="bookingDetails"
        component={ScreenPath?.BookingDetails}
      />
      <Stack.Screen name="cart" component={ScreenPath?.Cart} />
      <Stack.Screen
        name="paymentStatus"
        component={ScreenPath?.PaymentStatus}
      />
      <Stack.Screen
        name="notifications"
        component={ScreenPath?.Notifications}
      />
    </Stack.Navigator>
  );
};
