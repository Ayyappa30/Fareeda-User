export const API_END_POINTS = {
  getAllDropdownOptions: 'getAllDropdownOptions',
  loginRequest: 'auth/login',
  forgotPasswordRequest: 'auth/forgot-password',
  verifyOtpRequest: 'auth/verify-otp',
  resendOtpRequest: 'auth/resend-otp',
  createOrResetPasswordRequest: 'auth/password',
  changePasswordRequest: 'auth/change-password',
  signupRequest: 'auth/signup',
  DummyAPi: 'Todos',

  sendOtp: 'auth/send-otp',
  verifyOtp: 'auth/verify-otp',
  createProfile: 'auth/create-profile',
  refreshToken: 'auth/refresh',
  getProfile: 'auth/profile',
  updateProfile: 'auth/profile',
  accountDeletionEligibility: 'auth/account/deletion/eligibility',
  accountDeletionSendOtp: 'auth/account/deletion/send-otp',
  accountDeletionConfirm: 'auth/account/deletion/confirm',

  recentSearch: 'search/recent',
  clearRecent: 'search/recent',
  popularSearch: 'search/popular',
  exploreService: 'search/explore-services',
  searchResult: 'search/results',
  querySuggestion: 'graphql',

  // location services endpoints
  getAddress: 'auth/addresses',
  // home search endpoints
  getcategories: 'search/categories',
  getFeaturedServices: 'user/packages',
  recentBooked: 'user/services/recent-booked',
  mostBooked: 'user/services/most-booked',

  //Package Details page
  getPackageDetails: 'user/packages',
  packageDetails: (
    packageId: string | number,
    params?: { sourceSearch?: string; openedFromSuggestion?: boolean },
  ) => {
    const queryParams = [
      params?.sourceSearch
        ? `sourceSearch=${encodeURIComponent(params.sourceSearch)}`
        : '',
      params?.openedFromSuggestion !== undefined
        ? `openedFromSuggestion=${params.openedFromSuggestion}`
        : '',
    ].filter(Boolean);

    return `user/packages/${packageId}${
      queryParams.length ? `?${queryParams.join('&')}` : ''
    }`;
  },
  serviceFullDetails: (
    serviceId: string | number,
    params?: { sourceSearch?: string; openedFromSuggestion?: boolean },
  ) => {
    const queryParams = [
      params?.sourceSearch
        ? `sourceSearch=${encodeURIComponent(params.sourceSearch)}`
        : '',
      params?.openedFromSuggestion !== undefined
        ? `openedFromSuggestion=${params.openedFromSuggestion}`
        : '',
    ].filter(Boolean);

    return `user/services/${serviceId}/full-details${
      queryParams.length ? `?${queryParams.join('&')}` : ''
    }`;
  },
  serviceTopPerformers: (serviceId: string | number, limit = 10) =>
    `user/services/${serviceId}/top-performers?limit=${limit}`,

  // bookings endpoints
  getBookings: 'user/bookings',
  getBookingDetails: (bookingId: string | number) =>
    `user/bookings/${bookingId}`,
  cancelBookingPackage: (
    bookingId: string | number,
    orderItemId: string | number,
  ) => `user/bookings/${bookingId}/packages/${orderItemId}/cancel`,
  /** PATCH `{ orderItemIds: number[] }` — cancel several packages of one
   * booking in a single all-or-nothing request. */
  cancelBookingPackages: (bookingId: string | number) =>
    `user/bookings/${bookingId}/packages/cancel`,
  packageCancellationDetails: (
    bookingId: string | number,
    orderItemId: string | number,
  ) => `user/bookings/${bookingId}/packages/${orderItemId}/cancellation`,
  rescheduleBooking: (bookingId: string | number) =>
    `user/bookings/${bookingId}/reschedule`,
  /** The reschedule WINDOW for a visit — allowed/reason + the date range the
   * picker should be bounded to — fetched before any new slot is chosen. */
  reschedulePreview: (bookingId: string | number, slotId: string | number) =>
    `user/bookings/${bookingId}/slots/${slotId}/reschedule-preview`,
  rescheduleConfirmationPreview: (
    bookingId: string | number,
    slotId: string | number,
    params?: {
      newSlotDate?: string;
      newStartTime?: string;
      newEndTime?: string;
    },
  ) => {
    const query = [
      params?.newSlotDate
        ? `newSlotDate=${encodeURIComponent(params.newSlotDate)}`
        : '',
      params?.newStartTime
        ? `newStartTime=${encodeURIComponent(params.newStartTime)}`
        : '',
      params?.newEndTime
        ? `newEndTime=${encodeURIComponent(params.newEndTime)}`
        : '',
    ].filter(Boolean);

    return `user/bookings/${bookingId}/slots/${slotId}/reschedule-confirmation-preview${
      query.length ? `?${query.join('&')}` : ''
    }`;
  },
  submitBookingReview: (bookingId: string | number) =>
    `user/bookings/${bookingId}/reviews`,
  submitPackageReview: (
    bookingId: string | number,
    orderItemId: string | number,
  ) => `user/bookings/${bookingId}/packages/${orderItemId}/reviews`,
  getMyReview: (serviceId: string | number) =>
    `services/${serviceId}/reviews/my-review?type=SERVICE`,

  // cart endpoints
  cart: 'user/cart',
  cartItems: 'user/cart/items',
  cartItem: (cartItemId: string | number) => `user/cart/items/${cartItemId}`, //get/edit/post cart items
  cartItemSlot: (cartItemId: string | number) =>
    `user/cart/items/${cartItemId}/slot`, //post normal slot
  cartItemSlotEdit: (cartItemId: string | number, slotId: string | number) =>
    `user/cart/items/${cartItemId}/slot/${slotId}`, //edit normal slot
  cartItemMonthlySlot: (cartItemId: string | number) =>
    `user/cart/items/${cartItemId}/slots`, //post/edit monthly slot
  cartItemSlotGet: (cartItemId: string | number) =>
    `user/cart/items/${cartItemId}/slot`,
  cartItemSlotDelete: (cartItemId: string | number) =>
    `user/cart/items/${cartItemId}/slot`,
  cartAvailableSlots: 'user/slots/available-dates', //for date slot availability
  cartSelectedSlot: 'user/slots/availability', //for time slot availability
  cartSubscriptionAvailableSlots: '',
  cartSubscriptionSelectedSlot: '',
  cartAddress: 'user/cart/address',
  /** The services a quotation can be raised for — not the explore list. */
  quotationServices: 'quotations/services',
  /** Unread count across all of the customer's quotation threads combined. */
  quotationsUnread: 'user/quotations/unread',
  quotationFormByService: (serviceId: number | string) =>
    `user/quotations/forms/service/${serviceId}`,
  submitQuotationRequest: 'user/quotations/requests',
  quotationRequestById: (quoteId: string) =>
    `user/quotations/requests/${quoteId}`,
  quotationChat: (
    quoteId: string,
    params?: { beforeId?: number; size?: number },
  ) => {
    const query = [
      params?.beforeId ? `beforeId=${params.beforeId}` : '',
      params?.size ? `size=${params.size}` : '',
    ].filter(Boolean);

    return `user/quotations/requests/${quoteId}/chat${
      query.length ? `?${query.join('&')}` : ''
    }`;
  },
  quotationChatRead: (quoteId: string) =>
    `user/quotations/requests/${quoteId}/chat/read`,
  confirmSiteVisit: (quoteId: string, siteVisitId: string | number) =>
    `user/quotations/requests/${quoteId}/site-visits/${siteVisitId}/confirm`,
  paySiteVisit: (quoteId: string, siteVisitId: string | number) =>
    `user/quotations/requests/${quoteId}/site-visits/${siteVisitId}/pay`,
  payInvoice: (quoteId: string, invoiceId: string | number) =>
    `user/quotations/requests/${quoteId}/invoices/${invoiceId}/pay`,
  quotationChatMessages: (quoteId: string) =>
    `user/quotations/requests/${quoteId}/chat/messages`,
  quotationBookings: (params?: {
    tab?: string;
    page?: number;
    size?: number;
  }) => {
    const query = [
      params?.tab ? `tab=${params.tab}` : '',
      // page 0 is a real page, so these are compared against undefined.
      params?.page !== undefined ? `page=${params.page}` : '',
      params?.size !== undefined ? `size=${params.size}` : '',
    ].filter(Boolean);

    return `user/quotations/bookings${
      query.length ? `?${query.join('&')}` : ''
    }`;
  },
  quotationBookingById: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}`,
  quotationBookingReview: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}/reviews`,
  quotationCancellationPreview: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}/cancellation-preview`,
  cancelQuotationBooking: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}/cancel`,
  /** POST `{ invoiceId }` — priced per invoice, not per slot. */
  quotationReschedulePreview: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}/slots/reschedule-preview`,
  /** POST `{ invoiceId, slots }` — the complete new schedule, not merged
   * with the current one. */
  quotationRescheduleConfirmationPreview: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}/slots/reschedule-confirmation-preview`,
  /** PATCH `{ invoiceId, slots }` — identical body to the confirmation
   * preview above; commits the replace. */
  rescheduleQuotationSlot: (bookingReferenceId: string) =>
    `user/quotations/bookings/${bookingReferenceId}/slots/reschedule`,
  graphql: 'graphql',

  cardCheckout: 'user/cart/checkout',
  createPaymentIntent: 'payments/create-intent',

  // push notifications
  registerDevice: 'user/devices',
  unregisterDevice: (deviceId: string) => `user/devices/${deviceId}`,
  notifications: (params?: { page?: number; size?: number }) => {
    const query = [
      params?.page !== undefined ? `page=${params.page}` : '',
      params?.size !== undefined ? `size=${params.size}` : '',
    ].filter(Boolean);

    return `user/notifications${query.length ? `?${query.join('&')}` : ''}`;
  },
  deleteNotification: (notificationId: string | number) =>
    `user/notifications/${notificationId}`,
  clearNotifications: 'user/notifications',
  notificationPreferences: 'user/notification-preferences',
};
