import { useCallback, useEffect, useRef, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import {
  connectBookingSocket,
  subscribeToQuotationChat,
} from '../../components/sockets';

export const CHAT_PAGE_SIZE = 10;

type ChatSenderType = 'CUSTOMER' | 'ADMIN' | 'SYSTEM' | string;

/** Inline card payloads — a template message carries its whole card. */
export type ChatSiteVisit = {
  id: number;
  visitDate: string;
  visitTime: string;
  amount: number;
  paymentRequired: boolean;
  visitStatus: string;
  paymentStatus: string;
  availableAction: string;
};

export type ChatInvoiceItem = {
  id: number;
  itemName: string;
  variableName: string;
  variablePrice: number;
  staffCount: number;
  staffHourlyPrice: number;
  durationHours: number;
  durationPrice: number;
  materialPrice: number;
  itemRate: number;
};

export type ChatInvoice = {
  id: number;
  invoiceNumber: string;
  version: number;
  status: string;
  isActive: boolean;
  canPay: boolean;
  availableAction: string;
  customerName: string;
  customerPhone: string;
  items: ChatInvoiceItem[];
  subtotalAmount: number;
  materialPrice: number;
  serviceFee: number;
  vatPercentage: number;
  vatAmount: number;
  totalAmount: number;
  bookingSlots: unknown[];
};

export type QuoteChatApiMessage = {
  id: number;
  messageType: string;
  senderType: ChatSenderType;
  senderName?: string;
  systemEvent?: string;
  body?: string;
  siteVisit?: ChatSiteVisit;
  invoice?: ChatInvoice;
  createdAt: string;
};

export type QuoteChatMessage = {
  id: string;
  /** Drives which bubble renders; the customer's own messages sit right. */
  sender: 'user' | 'agent' | 'system';
  text: string;
  messageType: string;
  systemEvent?: string;
  siteVisit?: ChatSiteVisit;
  invoice?: ChatInvoice;
  createdAt: string;
  /** True while the POST is in flight. */
  isPending?: boolean;
};

const toChatMessage = (message: QuoteChatApiMessage): QuoteChatMessage => ({
  id: String(message.id),
  sender:
    message.senderType === 'CUSTOMER'
      ? 'user'
      : message.senderType === 'SYSTEM'
      ? 'system'
      : 'agent',
  text: message.body ?? '',
  messageType: message.messageType,
  systemEvent: message.systemEvent,
  siteVisit: message.siteVisit,
  invoice: message.invoice,
  createdAt: message.createdAt,
});

type CardField = 'siteVisit' | 'invoice';

const CARD_MESSAGE_TYPE: Record<CardField, string> = {
  siteVisit: 'SITE_VISIT',
  invoice: 'INVOICE',
};

/**
 * Merges a realtime card update (a site visit or invoice) into the message
 * that already holds it — matched either by the card's own id, or by being a
 * same-typed message still waiting for its payload. If neither exists yet —
 * the update can arrive before the MESSAGE_CREATED that would have carried
 * it, or that message can land with the card field still null — a stand-in
 * message is inserted instead of the event being silently dropped. Every
 * required QuoteChatMessage field is filled in (an id keyed off the card
 * itself, not left undefined) so the FlatList's keyExtractor and the arrival
 * effect's id comparison keep working. The stand-in is transient: any later
 * full refetch replaces the whole array with the authoritative copy, so it
 * never lingers as a duplicate.
 */
const patchOrInsertCard = (
  current: QuoteChatMessage[],
  field: CardField,
  cardData: any,
): QuoteChatMessage[] => {
  const messageType = CARD_MESSAGE_TYPE[field];

  const existingIndex = current.findIndex(message => {
    const existingCard = message[field] as { id?: unknown } | undefined;

    return (
      existingCard?.id === cardData?.id ||
      (message.messageType === messageType && !existingCard)
    );
  });

  if (existingIndex !== -1) {
    return current.map((message, index) =>
      index === existingIndex ? { ...message, [field]: cardData } : message,
    );
  }

  return [
    ...current,
    {
      id: `${messageType}-${cardData?.id}`,
      sender: 'agent',
      text: '',
      messageType,
      [field]: cardData,
      createdAt: new Date().toISOString(),
    } as QuoteChatMessage,
  ];
};

export const useQuoteChat = (quoteId: string) => {
  const [messages, setMessages] = useState<QuoteChatMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  // Sent alongside the messages themselves, not on the lightweight `quote`
  // route param — the composer reads this to know whether the thread still
  // accepts new messages.
  const [bookingCancelled, setBookingCancelled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  // Guards against overlapping paging requests while one is in flight.
  const isFetchingRef = useRef(false);

  useEffect(() => {
    console.log('messages ===>', messages);
  }, [messages]);
  const fetchPage = useCallback(
    async (beforeId?: number) => {
      if (isFetchingRef.current) {
        return;
      }

      isFetchingRef.current = true;
      const isFirstPage = beforeId === undefined;

      if (isFirstPage) {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      try {
        const response: any = await APIKit().get(
          API_END_POINTS.quotationChat(quoteId, {
            beforeId,
            size: CHAT_PAGE_SIZE,
          }),
        );
        console.log(
          'QUOTE_CHAT_RESPONSE ===>',
          response?.status,
          JSON.stringify(response?.data),
        );

        const page: QuoteChatApiMessage[] =
          response?.data?.data?.messages ?? [];
        const mapped = page.map(toChatMessage);

        // Pages arrive oldest-first, so an older page prepends.
        setMessages(current =>
          isFirstPage ? mapped : [...mapped, ...current],
        );
        setHasMore(Boolean(response?.data?.data?.hasMore));
        setBookingCancelled(Boolean(response?.data?.data?.bookingCancelled));
      } catch (error: any) {
        console.log(
          'QUOTE_CHAT_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast('error', error?.message ?? 'Could not load messages', '');
      } finally {
        isFetchingRef.current = false;
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [quoteId],
  );

  /**
   * Fire-and-forget: clears the unread marker for this thread. Idempotent on
   * the server, so no retry or loading state is needed here.
   */
  const markChatRead = useCallback(() => {
    APIKit()
      .post(API_END_POINTS.quotationChatRead(quoteId))
      .catch((error: any) =>
        console.log(
          'QUOTE_CHAT_READ_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        ),
      );
  }, [quoteId]);

  useEffect(() => {
    fetchPage();
    markChatRead();
  }, [fetchPage, markChatRead]);

  /**
   * Appends the message straight away, then reconciles with the server id.
   * The 201 body carries no `body` field, so the local text is what is shown.
   */
  const sendMessage = useCallback(
    async (body: string) => {
      subscribeToQuotationChat;
      const tempId = `pending-${Date.now()}`;

      setMessages(current => [
        ...current,
        {
          id: tempId,
          sender: 'user',
          text: body,
          messageType: 'TEXT',
          createdAt: new Date().toISOString(),
          isPending: true,
        },
      ]);

      try {
        const response: any = await APIKit().post(
          API_END_POINTS.quotationChatMessages(quoteId),
          { body },
        );
        console.log(
          'QUOTE_CHAT_SEND_RESPONSE ===>',
          response?.status,
          JSON.stringify(response?.data),
        );

        const sent = response?.data?.data;
        const sentId = String(sent?.id ?? tempId);

        setMessages(current =>
          // The socket publishes before this response lands, so the message may
          // already be in the thread under its server id — drop the optimistic
          // copy rather than renaming it onto the same id.
          current.some(message => message.id === sentId)
            ? current.filter(message => message.id !== tempId)
            : current.map(message =>
                message.id === tempId
                  ? {
                      ...message,
                      id: sentId,
                      createdAt: sent?.createdAt ?? message.createdAt,
                      isPending: false,
                    }
                  : message,
              ),
        );

        return true;
      } catch (error: any) {
        console.log(
          'QUOTE_CHAT_SEND_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        // Drop the optimistic bubble so the thread matches the server.
        setMessages(current =>
          current.filter(message => message.id !== tempId),
        );
        showToast(
          'error',
          error?.response?.data?.message ??
            error?.message ??
            'Message could not be sent',
          '',
        );

        return false;
      }
    },
    [quoteId],
  );

  /**
   * Live updates for this quotation. Frames are published after the database
   * commits, so anything received here is already durable.
   */
  useEffect(() => {
    let subscription: ReturnType<typeof subscribeToQuotationChat>;

    const handleFrame = (data: any) => {
      console.log('QUOTE_CHAT_SOCKET_FRAME ===>', JSON.stringify(data));

      if (data?.event === 'MESSAGE_CREATED' && data.message) {
        const incoming = toChatMessage(data.message);

        // The customer is already looking at this thread when the frame
        // arrives, so the unread marker the backend just set for this
        // message needs clearing here — the mount-time call won't run
        // again for a message that lands after it. Skip the customer's own
        // echoed message, which doesn't need a read receipt.
        if (incoming.sender !== 'user') {
          markChatRead();
        }

        setMessages(current => {
          // A reconnect replays frames, so an id already held is ignored.
          if (current.some(message => message.id === incoming.id)) {
            return current;
          }

          // This frame usually beats the POST response for the user's own
          // message. Take over the optimistic bubble instead of appending
          // beside it, otherwise the thread shows the message twice until the
          // response lands.
          const pendingIndex = current.findIndex(
            message =>
              message.isPending &&
              message.sender === incoming.sender &&
              message.text === incoming.text,
          );

          if (pendingIndex === -1) {
            return [...current, incoming];
          }

          const next = [...current];
          next[pendingIndex] = incoming;

          return next;
        });
        return;
      }

      // Card frames carry the whole card, so the stored copy is replaced. A
      // matching message is usually already in the thread, but this can
      // arrive before the MESSAGE_CREATED that would have held it (or that
      // message can land with the card field still null) — the second half
      // of the match below covers a same-typed message still waiting for its
      // payload, so the update lands on it instead of being dropped.
      if (data?.event === 'SITE_VISIT_UPDATED' && data.siteVisit) {
        setMessages(current =>
          patchOrInsertCard(current, 'siteVisit', data.siteVisit),
        );
        return;
      }

      if (data?.event === 'INVOICE_UPDATED' && data.invoice) {
        setMessages(current =>
          patchOrInsertCard(current, 'invoice', data.invoice),
        );
      }
    };

    const attach = () => {
      subscription = subscribeToQuotationChat(quoteId, handleFrame);
      console.log('subscription ===>', subscription);
    };

    const client = connectBookingSocket({
      onConnected: attach,
      onError: error => console.log('QUOTE_CHAT_SOCKET_ERROR ===>', error),
    });

    if (client.connected) {
      attach();
    }

    return () => {
      // Only this screen's subscription — the STOMP client is a shared
      // singleton that other screens may still be using.
      subscription?.unsubscribe();
    };
  }, [quoteId, markChatRead]);

  /**
   * Merges a partial update into the site-visit card matching `siteVisitId`,
   * the same way an incoming `SITE_VISIT_UPDATED` frame does. Lets an action
   * that already knows its own outcome (e.g. a completed payment) reflect it
   * right away instead of waiting on that frame to arrive.
   */
  const patchSiteVisit = useCallback(
    (siteVisitId: number, patch: Partial<ChatSiteVisit>) => {
      setMessages(current =>
        current.map(message =>
          message.siteVisit?.id === siteVisitId
            ? { ...message, siteVisit: { ...message.siteVisit, ...patch } }
            : message,
        ),
      );
    },
    [],
  );

  /** Walks backwards from the oldest message currently held. */
  const loadOlder = useCallback(() => {
    if (!hasMore || isFetchingRef.current || !messages.length) {
      return;
    }

    fetchPage(Number(messages[0].id));
  }, [hasMore, messages, fetchPage]);

  return {
    messages,
    hasMore,
    bookingCancelled,
    isLoading,
    isLoadingMore,
    loadOlder,
    sendMessage,
    refetch: fetchPage,
    patchSiteVisit,
  };
};
