import { useCallback, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';

export type QuotationRefundRow = {
  invoiceNumber: string;
  paidAmount: number;
  deducted: number;
  refundAmount: number;
};

export type QuotationCancellationPreview = {
  bookingReferenceId: string;
  /** False once the work has started — the sheet then offers support instead. */
  allowed?: boolean;
  chargeApplicable?: boolean;
  /** CANCEL opens the confirmation; CONTACT_US shows `reason` instead. */
  cta?: 'CANCEL' | 'CONTACT_US';
  /** The line the confirmation sheet asks the question with. */
  confirmationMessage?: string | null;
  freeCancellationApplied: boolean;
  chargeAmount: number;
  serviceFee: number;
  totalDeduction: number;
  totalPaidAmount: number;
  totalRefundAmount: number;
  /** The same figure as `totalRefundAmount`, kept for the order-side shape. */
  refundAmount?: number;
  currency: string;
  /** The policy rule that fired — shown so the figure is not arbitrary. */
  reason?: string;
  refunds: QuotationRefundRow[];
};

export type QuotationReschedulePreview = {
  allowed: boolean;
  chargeApplicable: boolean;
  rescheduleCharge: number;
  /** The order-side name for `rescheduleCharge`. */
  chargeAmount?: number;
  serviceFee: number;
  totalPayable: number;
  currency: string;
  reason?: string;
  /** RESCHEDULE | CONTACT_US — what the button should offer. */
  cta?: string;
  /** Shared lifetime count across both product lines. */
  currentRescheduleCount: number;
};

/** The item a slot belongs to, as the reschedule endpoints summarise it. */
export type QuotationRescheduleItem = {
  invoiceNumber?: string;
  itemName?: string;
  variableName?: string;
  staffCount?: number;
  durationHours?: number;
  servicePrice?: number;
  currency?: string;
};

/** `formattedSlot` is the order-side label, e.g. "16 - Wed | 4 - 5PM". */
export type QuotationSlotWindowSummary = {
  slotId?: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  formattedSlot?: string;
};

export type QuotationRescheduleWindow = {
  slotDate: string;
  startTime: string;
  endTime: string;
};

/** `rescheduleRequestId`, `paymentIntentId` and `clientSecret` are sent on a
 * chargeable move only; a free one omits them entirely. */
export type QuotationRescheduleResult = {
  paymentRequired: boolean;
  /** APPLIED once moved, or PENDING_PAYMENT while a charge is unpaid. */
  rescheduleStatus?: string;
  bookingReferenceId?: string;
  /** The booking's own status, unaffected by the reschedule itself. */
  status?: string;
  /** The schedule this replaced — still the live schedule while a payment
   * is pending. */
  previousSlots?: QuotationSlotWindowSummary[];
  /** The schedule asked for. Real `slotId`s once applied, null while a
   * payment is pending. */
  newSlots?: QuotationSlotWindowSummary[];
  reschedule?: {
    chargeApplicable?: boolean;
    chargeAmount?: number;
    serviceFee?: number;
    totalPayable?: number;
    currency?: string;
    reason?: string;
    /** The shared lifetime count, after this move. */
    rescheduleCount?: number;
  };
  item?: QuotationRescheduleItem;
  serviceName?: string;
  rescheduleRequestId?: string | number | null;
  paymentIntentId?: string | null;
  clientSecret?: string | null;
};

export type QuotationRescheduleConfirmationPreview = {
  bookingReferenceId?: string;
  serviceName?: string;
  serviceImage?: string;
  item?: QuotationRescheduleItem;
  /** The invoice's current schedule, about to be replaced. */
  previousSlots?: QuotationSlotWindowSummary[];
  /** The schedule being asked for; each entry's `slotId` is null. */
  newSlots?: QuotationSlotWindowSummary[];
  charges?: Partial<QuotationReschedulePreview>;
};

export type QuotationReviewStaffRating = {
  staffId: number | string;
  rating: number;
  comment?: string;
};

export type QuotationReviewPayload = {
  rating: number;
  comment?: string;
  staffRatings?: QuotationReviewStaffRating[];
};

/** Some payloads nest under `data`, others are the body itself. */
const unwrap = (response: any) => response?.data?.data ?? response?.data;

const toMessage = (error: any, fallback: string) =>
  error?.response?.data?.message ?? error?.message ?? fallback;

/**
 * Cancelling and rescheduling a quotation booking. Every figure comes from a
 * preview call — the charge depends on policy and on a lifetime count the app
 * cannot compute.
 */
export const useQuotationBookingActions = (
  bookingReferenceId?: string,
  onChanged?: () => void,
) => {
  const [isBusy, setIsBusy] = useState(false);

  const fetchCancellationPreview =
    useCallback(async (): Promise<QuotationCancellationPreview | null> => {
      if (!bookingReferenceId) {
        return null;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().get(
          API_END_POINTS.quotationCancellationPreview(bookingReferenceId),
        );
        console.log(
          'QUOTATION_CANCEL_PREVIEW ===>',
          JSON.stringify(response?.data),
        );

        return unwrap(response) ?? null;
      } catch (error: any) {
        console.log(
          'QUOTATION_CANCEL_PREVIEW_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast(
          'error',
          toMessage(error, 'Could not load the cancellation details'),
          '',
        );

        return null;
      } finally {
        setIsBusy(false);
      }
    }, [bookingReferenceId]);

  const cancelBooking = useCallback(async () => {
    if (!bookingReferenceId) {
      return false;
    }

    setIsBusy(true);

    try {
      const response: any = await APIKit().post(
        API_END_POINTS.cancelQuotationBooking(bookingReferenceId),
        // No body — the charge is decided by policy, not by the caller.
        {},
      );
      console.log('QUOTATION_CANCEL ===>', JSON.stringify(response?.data));

      const result = unwrap(response);
      // The response now wraps the settlement alongside the refreshed booking;
      // older builds returned the bare settlement.
      const settlement = result?.settlement ?? result;

      // The booking is cancelled at once; the refund may still be moving.
      showToast(
        'success',
        settlement?.cancellationSettlementStatus === 'COMPLETED'
          ? 'Booking cancelled and refunded'
          : 'Booking cancelled. The refund is on its way.',
        '',
      );
      onChanged?.();

      return true;
    } catch (error: any) {
      console.log(
        'QUOTATION_CANCEL_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      // 409 once work has started, or when it was already cancelled.
      showToast('error', toMessage(error, 'Could not cancel the booking'), '');

      return false;
    } finally {
      setIsBusy(false);
    }
  }, [bookingReferenceId, onChanged]);

  /**
   * What replacing an invoice's schedule would cost, before a new window is
   * chosen. Priced per invoice — its soonest slot sets the urgency tier.
   */
  const fetchReschedulePreview = useCallback(
    async (invoiceId: number): Promise<QuotationReschedulePreview | null> => {
      if (!bookingReferenceId) {
        return null;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().post(
          API_END_POINTS.quotationReschedulePreview(bookingReferenceId),
          { invoiceId },
        );
        console.log(
          'QUOTATION_RESCHEDULE_PREVIEW ===>',
          JSON.stringify(response?.data),
        );

        return unwrap(response) ?? null;
      } catch (error: any) {
        console.log(
          'QUOTATION_RESCHEDULE_PREVIEW_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast(
          'error',
          toMessage(error, 'Could not load the reschedule details'),
          '',
        );

        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [bookingReferenceId],
  );

  const fetchConfirmationPreview = useCallback(
    async (
      invoiceId: number,
      slots: QuotationRescheduleWindow[],
    ): Promise<QuotationRescheduleConfirmationPreview | null> => {
      if (!bookingReferenceId) {
        return null;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().post(
          API_END_POINTS.quotationRescheduleConfirmationPreview(
            bookingReferenceId,
          ),
          { invoiceId, slots },
        );
        console.log(
          'QUOTATION_RESCHEDULE_CONFIRM_PREVIEW ===>',
          JSON.stringify(response?.data),
        );

        return unwrap(response) ?? null;
      } catch (error: any) {
        console.log(
          'QUOTATION_RESCHEDULE_CONFIRM_PREVIEW_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        // 400 when the new window is a different length to the old one.
        showToast(
          'error',
          toMessage(error, 'That slot could not be checked'),
          '',
        );

        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [bookingReferenceId],
  );

  /**
   * Performs the move and returns the server's answer. A free move is already
   * applied; a chargeable one comes back with a client secret and HAS NOT
   * moved the slot, so the caller pays and then re-reads the booking.
   */
  const requestRescheduleSlot = useCallback(
    async (
      invoiceId: number,
      slots: QuotationRescheduleWindow[],
    ): Promise<QuotationRescheduleResult | null> => {
      if (!bookingReferenceId) {
        return null;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().patch(
          API_END_POINTS.rescheduleQuotationSlot(bookingReferenceId),
          { invoiceId, slots },
        );
        console.log(
          'QUOTATION_RESCHEDULE ===>',
          JSON.stringify(response?.data),
        );

        return unwrap(response) ?? null;
      } catch (error: any) {
        console.log(
          'QUOTATION_RESCHEDULE_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast(
          'error',
          toMessage(error, 'Could not reschedule the slot'),
          '',
        );

        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [bookingReferenceId],
  );

  /**
   * The booking-level review, offered once every visit is closed. The server
   * refuses it otherwise (409 REVIEW_NOT_YET_ALLOWED) and rejects a staffId
   * that was never on the crew (422), so the message is surfaced as it comes.
   */
  const submitReview = useCallback(
    async (payload: QuotationReviewPayload) => {
      if (!bookingReferenceId) {
        return false;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().post(
          API_END_POINTS.quotationBookingReview(bookingReferenceId),
          payload,
        );
        console.log('QUOTATION_REVIEW ===>', JSON.stringify(response?.data));

        showToast('success', 'Review submitted', '');
        onChanged?.();

        return true;
      } catch (error: any) {
        console.log(
          'QUOTATION_REVIEW_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast('error', toMessage(error, 'Could not submit the review'), '');

        return false;
      } finally {
        setIsBusy(false);
      }
    },
    [bookingReferenceId, onChanged],
  );

  return {
    isBusy,
    fetchCancellationPreview,
    cancelBooking,
    submitReview,
    fetchReschedulePreview,
    fetchConfirmationPreview,
    requestRescheduleSlot,
  };
};
