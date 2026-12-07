import SockJS from 'sockjs-client';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { Buffer } from 'buffer';
import { BASE_API_URL } from '@env';
import { refreshAccessToken } from '../../apiServices';
import { getStorageValue } from '../../utility/asyncstorage';
import { STORAGE_KEYS } from '../../constants/storage';
import navigationServices from '../../routes/navigationServices';

// Derive the WebSocket URL from the SAME env var the REST API uses, so the
// socket always connects to the same environment as the API. It was previously
// hardcoded to a different host (stage.fareedacare.com) while the REST API
// pointed at fareeda-test-env — so ride-start events published on the API's
// server never reached the socket, breaking instant refresh for ALL bookings.
// SockJS uses the http(s) scheme (not wss://).
const API_BASE = String(BASE_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '');
const SOCKET_URL = `${API_BASE}/ws`;

let stompClient: Client | null = null;

// A CONNECT with an expired token comes back as an ERROR frame per the
// server's contract. One refresh attempt per connect cycle: if it succeeds,
// stompjs's own reconnectDelay retries CONNECT and beforeConnect picks up the
// new token; if it fails too, the refresh token is also dead, so stop
// retrying and sign the user out instead of looping forever on a bad token.
let hasRefreshedSinceLastConnect = false;

const handleConnectAuthFailure = () => {
  if (hasRefreshedSinceLastConnect) {
    return;
  }

  hasRefreshedSinceLastConnect = true;

  refreshAccessToken().catch(() => {
    disconnectBookingSocket();
    navigationServices.navigateAndReset('login');
  });
};

class RNTextEncoder {
  encoding = 'utf-8';

  encode(input = '') {
    return Uint8Array.from(Buffer.from(String(input), 'utf8'));
  }
}

class RNTextDecoder {
  encoding = 'utf-8';

  decode(input?: ArrayBuffer | ArrayBufferView | null) {
    if (!input) {
      return '';
    }

    if (input instanceof ArrayBuffer) {
      return Buffer.from(input).toString('utf8');
    }

    if (ArrayBuffer.isView(input)) {
      return Buffer.from(
        input.buffer,
        input.byteOffset,
        input.byteLength,
      ).toString('utf8');
    }

    return String(input);
  }
}

if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = RNTextEncoder as typeof TextEncoder;
}

if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = RNTextDecoder as typeof TextDecoder;
}

type SocketHandlers = {
  onConnected?: () => void;
  onMessage?: (message: IMessage) => void;
  onError?: (error: unknown) => void;
};

// The client is a singleton shared by every screen that calls
// connectBookingSocket, but only the FIRST caller's onConnect used to run —
// it was captured once, in the Client constructor below. Any screen that
// mounted while the client was already active (already connected, or still
// mid-handshake) had its own `onConnected` silently discarded, so that
// screen's subscribe-on-connect ("attach") never ran. Its `if
// (client.connected) attach()` fallback only covers the fully-connected case;
// mid-handshake, nothing ever attached that screen's subscription, and its
// realtime updates (chat messages, invoice/site-visit frames) stayed missing
// until something else remounted the screen and re-ran the effect — the
// "only appears after reopening" symptom. Every caller's handlers are now
// fanned out the same way `messageListeners` already is below.
const connectListeners = new Set<() => void>();
const errorListeners = new Set<(error: unknown) => void>();

export const connectBookingSocket = ({
  onConnected,
  onMessage,
  onError,
}: SocketHandlers) => {
  if (onConnected) {
    connectListeners.add(onConnected);
  }

  if (onError) {
    errorListeners.add(onError);
  }

  if (stompClient?.active) {
    // Every caller already checks `client.connected` on the returned client
    // and attaches immediately when true (see call sites), so nothing more is
    // done here for that case — doing it again would attach the same
    // subscription twice. Registering above is what covers the gap: the
    // still-connecting case, where that immediate check is false and only the
    // eventual onConnect (fanned out to connectListeners) will attach it.
    return stompClient;
  }

  stompClient = new Client({
    webSocketFactory: () => new SockJS(SOCKET_URL),
    reconnectDelay: 5000,
    // The server now requires a token on every CONNECT frame and refuses the
    // handshake without one. beforeConnect runs before each attempt
    // (including stompjs's own auto-reconnects), so it always sends whatever
    // token is currently in storage rather than one captured at construction
    // time.
    beforeConnect: async () => {
      const accessToken =
        (await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)) || '';
      stompClient!.connectHeaders = { Authorization: `Bearer ${accessToken}` };
    },
    // debug: str => {
    //     console.log('STOMP DEBUG:', str);
    // },
    onConnect: () => {
      hasRefreshedSinceLastConnect = false;
      console.log('STOMP connected');
      connectListeners.forEach(listener => listener());
    },
    onUnhandledMessage: message => {
      onMessage?.(message);
    },
    onStompError: frame => {
      console.log('STOMP broker error:', frame.headers['message']);
      console.log('STOMP broker details:', frame.body);
      errorListeners.forEach(listener => listener(frame));
      handleConnectAuthFailure();
    },
    onWebSocketError: error => {
      console.log('WebSocket error:', error);
      errorListeners.forEach(listener => listener(error));
    },
  });

  stompClient.activate();

  return stompClient;
};

// Global listeners notified for EVERY frame received on ANY subscription. This
// lets a screen react to a message even when a different screen's subscription
// is the one that caught it (e.g. the bookings list receives a slot frame while
// the details screen is open) — so the details page can still refetch.
type SocketMessageListener = (destination: string, data: unknown) => void;
const messageListeners = new Set<SocketMessageListener>();

export const addSocketMessageListener = (listener: SocketMessageListener) => {
  messageListeners.add(listener);
  return () => {
    messageListeners.delete(listener);
  };
};

const notifyMessageListeners = (destination: string, data: unknown) => {
  messageListeners.forEach(listener => {
    try {
      listener(destination, data);
    } catch (error) {
      console.log('Socket message listener error:', error);
    }
  });
};

const subscribeToTopic = (
  destination: string,
  callback?: (data: unknown) => void,
): StompSubscription | undefined => {
  if (!stompClient?.connected) {
    console.log('Socket not connected');
    return undefined;
  }

  return stompClient.subscribe(destination, message => {
    console.log(`STOMP raw body from ${destination}:`, message.body);

    try {
      const data = JSON.parse(message.body);
      console.log(`STOMP topic message from ${destination}:`, data);
      callback?.(data);
      notifyMessageListeners(destination, data);
    } catch (error) {
      console.log(`STOMP parse error from ${destination}:`, error);
      callback?.(message.body);
      notifyMessageListeners(destination, message.body);
    }
  });
};

// `/topic/bookings/{id}` and `/topic/bookings/{id}/slots/{slotId}` are now
// refused outright — the server split them into order/ and item/ variants.
// Every caller here holds the order (booking) id, so that's the one used.
export const subscribeToBookingSlot = (
  orderId: string | number,
  slotId: string | number,
  callback?: (data: unknown) => void,
) =>
  subscribeToTopic(`/topic/bookings/order/${orderId}/slots/${slotId}`, callback);

export const subscribeToBooking = (
  orderId: string | number,
  callback?: (data: unknown) => void,
) => subscribeToTopic(`/topic/bookings/order/${orderId}`, callback);

export const subscribeToUserBookings = (
  userId: string | number,
  callback?: (data: unknown) => void,
) => subscribeToTopic(`/topic/users/${userId}/bookings`, callback);

export const subscribeToStaffBookings = (
  staffId: string | number,
  callback?: (data: unknown) => void,
) => subscribeToTopic(`/topic/staff/${staffId}/bookings`, callback);

/**
 * Every frame from every quotation booking this customer holds. Frames carry a
 * `bookingReferenceId` (QB-000112) — the same reference the quotation REST
 * paths use — so a screen can tell its own booking apart without a lookup.
 */
export const subscribeToUserQuotationBookings = (
  userId: string | number,
  callback?: (data: unknown) => void,
) => subscribeToTopic(`/topic/users/${userId}/quotation-bookings`, callback);

/**
 * One topic per quotation. Server-to-client only — messages are still sent over
 * REST; this is what tells an open thread that a payment settled after the
 * customer left the Stripe sheet.
 */
export const subscribeToQuotationChat = (
  quoteId: string,
  callback?: (data: unknown) => void,
) => subscribeToTopic(`/topic/quotations/${quoteId}/chat`, callback);

export const disconnectBookingSocket = () => {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
  }
};
