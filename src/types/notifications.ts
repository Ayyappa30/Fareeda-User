/** Matches `fareeda-mobile-api-implementation-guide.docx` section 5 exactly. */

export type NotificationScreen =
  | 'BOOKING_DETAIL'
  | 'QUOTATION_BOOKING_DETAIL'
  | 'QUOTATION_REQUEST_DETAIL'
  | 'QUOTATION_CHAT'
  | 'CART'
  | 'INBOX';

export type NotificationEventCode =
  | 'BOOKING_CONFIRMED'
  | 'BOOKING_STAFF_ASSIGNED'
  | 'SERVICE_STARTED'
  | 'SERVICE_COMPLETED'
  | 'BOOKING_CANCELLED'
  | 'BOOKING_RESCHEDULED'
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_FAILED'
  | 'CHAT_MESSAGE'
  | 'QUOTE_UPDATED'
  | 'INVOICE_READY'
  | 'QUOTE_MESSAGE';

/** All ids a push/history item can carry, always strings (section 5.6). */
export type NotificationIds = {
  bookingId?: string;
  orderItemId?: string;
  slotId?: string;
  bookingReferenceId?: string;
  quoteId?: string;
  invoiceId?: string;
  siteVisitId?: string;
};

/** The push's `data` map — ids are flat alongside eventCode/screen/notificationId. */
export type PushNotificationData = NotificationIds & {
  eventCode?: NotificationEventCode;
  screen?: NotificationScreen;
  /** History item id. Absent for CHAT_MESSAGE, which isn't stored in history. */
  notificationId?: string;
};

/** One item from GET /api/user/notifications — ids are nested under `params`. */
export type NotificationHistoryItem = {
  id: number;
  eventCode: NotificationEventCode;
  title: string;
  body: string;
  screen: NotificationScreen;
  params: NotificationIds;
  createdAt: string;
  /** false for the first 48 hours after createdAt. */
  deletable: boolean;
  deletableAt: string;
};
