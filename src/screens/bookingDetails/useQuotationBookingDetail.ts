import { useCallback, useEffect, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import type {
  QuotationCancellationPreview,
  QuotationSlotWindowSummary,
} from './useQuotationBookingActions';

export type QuotationBookingAddress = {
  addressId: number;
  addressType: string;
  formattedAddress: string;
  city: string;
  country: string;
  contactNumber: string;
  latitude: number | null;
  longitude: number | null;
  /** Sent only when the saved address carries them. */
  apartmentNumber?: string;
  street?: string;
  buildingName?: string;
  landmark?: string;
};

/** The crew on a slot. `phone` is only dialable while `contactEnabled`. */
export type QuotationAssignedStaff = {
  assignmentId: number;
  staffId: number;
  staffName: string;
  image?: string | null;
  captain?: boolean;
  assignmentStatus?: string;
  phone?: string | null;
  department?: string;
  skill?: string;
  topPerformer?: boolean;
  averageRating?: number;
  completedJobsCount?: number;
  contactEnabled?: boolean;
  /** Only sent while this staff member's visit is being tracked live. */
  staffLatitude?: number | null;
  staffLongitude?: number | null;
  staffLocationRecordedAt?: string | null;
};

export type QuotationBookingSlot = {
  slotId: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  /** Stored slot status: SELECTED | CONFIRMED. */
  status: string;
  /** How far the visit has actually progressed — drives the timeline. */
  trackingStatus?: string;
  /** UPCOMING | IN_PROGRESS | COMPLETED | CANCELLED, derived server-side. */
  displayStatus?: string;
  rescheduleCount: number;
  canReschedule: boolean;
  rescheduled?: boolean;
  liveTrackingEnabled?: boolean;
  staffingStatus?: string;
  requiresAdminAction?: boolean;
  staffingIssues?: string[];
  assignedStaff: QuotationAssignedStaff[];
};

export type QuotationBookingInvoiceItem = {
  itemId?: number;
  invoiceNumber?: string;
  /** False for a service added after the quotation was accepted. */
  fromOriginalInvoice?: boolean;
  itemName: string;
  variableName: string;
  variablePrice: number;
  staffCount: number;
  staffHourlyPrice: number;
  durationHours: number;
  durationPrice: number;
  materialPrice: number;
  materialType?: boolean;
  itemRate: number;
  servicePrice?: number;
  displayOrder?: number;
  currency?: string;
};

/** One row of the pricing block, per item rather than per invoice. */
export type QuotationPricingItem = {
  itemName: string;
  invoiceNumber: string;
  servicePrice: number;
  materialAmount: number;
  itemRate: number;
  taxPercentage: number;
  taxAmount: number;
  finalPrice: number;
  currency: string;
};

export type QuotationStaffRating = {
  staffId: number;
  staffName?: string;
  rating: number;
  comment?: string;
};

export type QuotationBookingReview = {
  reviewId: number;
  bookingReferenceId: string;
  rating: number;
  comment?: string;
  staffRatings?: QuotationStaffRating[];
  createdAt?: string;
};

/**
 * What the customer may still do with this booking. Every flag is decided
 * server-side — the app never infers one from a status.
 */
export type QuotationBookingActions = {
  canCancel?: boolean;
  canReschedule?: boolean;
  canReview?: boolean;
  canComplete?: boolean;
  /** The same object `/cancellation-preview` returns. */
  cancellation?: QuotationCancellationPreview;
  /** Present only while a slot is still movable. */
  reschedule?: Record<string, any>;
};

/**
 * What the last move cost and where the slot came from. Booking-level: the
 * quotation side moves one slot at a time, so there is one record, not one
 * per service as on the order side.
 */
export type QuotationRescheduleDetails = {
  rescheduled: boolean;
  rescheduleCount?: number;
  /** The invoice's whole schedule before/after the move — a multi-day item
   * reschedules every one of its slots together, not just one. */
  previousSlots?: QuotationSlotWindowSummary[];
  currentSlots?: QuotationSlotWindowSummary[];
  rescheduledAt?: string;
  appliedRule?: string;
  chargeAmount?: number;
  serviceFee?: number;
  totalPaid?: number;
  currency?: string;
};

export type QuotationCancellationDetails = {
  cancelled: boolean;
  mode?: string;
  reason?: string;
  adminReason?: string;
  cancelledAt?: string;
  appliedRule?: string;
  chargeAmount?: number;
  serviceFee?: number;
  totalDeduction?: number;
  refundAmount?: number;
  refundStatus?: string;
  currency?: string;
  refund?: {
    status?: string;
    label?: string;
    amount?: number;
    initiatedAt?: string;
  };
};

export type QuotationBookingInvoice = {
  /**
   * The numeric id the reschedule endpoints take. Not in the detail payload
   * yet — only `invoiceNumber` is, and "INV-26" is not id 26 — so both names
   * the backend is likely to use are accepted.
   */
  invoiceId?: number;
  id?: number;
  invoiceNumber: string;
  version: number;
  /** The quotation's own invoice; the rest are services added later. */
  isOriginal: boolean;
  status: string;
  items: QuotationBookingInvoiceItem[];
  itemPrice: number;
  materialPrice: number;
  subtotalAmount: number;
  serviceFee: number;
  vatPercentage: number;
  vatAmount: number;
  totalAmount: number;
  currency: string;
  /** Slots belong to the invoice that sold them, not to the booking. */
  slots: QuotationBookingSlot[];
};

export type QuotationBookingCustomer = {
  customerId: number;
  name?: string;
  email?: string | null;
  phone?: string | null;
  image?: string | null;
};

export type QuotationBookingTimelineStep = {
  id: number;
  slotId?: number;
  status: string;
  remarks?: string;
  createdAt?: string;
  current?: boolean;
};

export type QuotationBookingDetail = {
  bookingReferenceId: string;
  /** Stored status — CONFIRMED | CANCELLED. */
  status: string;
  /** NEW | UPCOMING | IN_PROGRESS | COMPLETED | CANCELLED, derived on read. */
  displayStatus?: string;
  /** PAID | AWAITING_PAYMENT | SUPERSEDED, for the active invoice. */
  paymentStatus?: string;
  customer?: QuotationBookingCustomer;
  address?: QuotationBookingAddress;
  serviceName?: string;
  serviceImage?: string;
  /** A display sum computed on read; the per-invoice figures are canonical. */
  pricing?: {
    invoiceCount: number;
    subtotal: number;
    totalMaterialCost?: number;
    serviceFee?: number;
    vatPercentage: number;
    vatAmount: number;
    totalAmount: number;
    toPayAmount?: number;
    paymentLabel?: string;
    currency: string;
    items?: QuotationPricingItem[];
  };
  additionalInvoiceCount: number;
  serviceCount?: number;
  itemCount?: number;
  assignedStaffCount: number;
  slotHours?: number;
  /** Every item across every invoice, flattened. */
  items?: QuotationBookingInvoiceItem[];
  invoices: QuotationBookingInvoice[];
  timeline: QuotationBookingTimelineStep[];
  actions?: QuotationBookingActions;
  rescheduleDetails?: QuotationRescheduleDetails;
  cancellationDetails?: QuotationCancellationDetails;
  reviewSubmitted?: boolean;
  review?: QuotationBookingReview;
  quoteId?: string;
};

/**
 * One quotation booking in full. Fetches on mount and whenever the reference
 * changes; passing no reference leaves the hook idle, so the details screen can
 * call it unconditionally on the package route too.
 */
export const useQuotationBookingDetail = (bookingReferenceId?: string) => {
  const [detail, setDetail] = useState<QuotationBookingDetail | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(bookingReferenceId));

  const fetchDetail = useCallback(async () => {
    if (!bookingReferenceId) {
      return;
    }

    setIsLoading(true);

    try {
      const response: any = await APIKit().get(
        API_END_POINTS.quotationBookingById(bookingReferenceId),
      );
      console.log(
        'QUOTATION_BOOKING_DETAIL_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );

      setDetail(response?.data?.data ?? null);
    } catch (error: any) {
      console.log(
        'QUOTATION_BOOKING_DETAIL_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      setDetail(null);
      showToast(
        'error',
        // A booking that is not yours 404s exactly like one that does not exist.
        error?.response?.data?.message ??
          error?.message ??
          'Could not load the booking',
        '',
      );
    } finally {
      setIsLoading(false);
    }
  }, [bookingReferenceId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return { detail, isLoading, refetch: fetchDetail };
};
