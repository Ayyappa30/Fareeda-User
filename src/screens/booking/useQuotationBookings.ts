import { useCallback, useRef, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import type { QuoteListItem, QuoteSlot } from '../../redux/slices/quoteSlice';
import type { BookingStatus } from './staticData';

export const QUOTATION_BOOKING_PAGE_SIZE = 10;

type ApiSlot = {
  slotId: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  /** UPCOMING | IN_PROGRESS | COMPLETED | CANCELLED. */
  displayStatus?: string;
};

type ApiQuotationBooking = {
  bookingReferenceId: string;
  status: string;
  /** UPCOMING | IN_PROGRESS | COMPLETED | CANCELLED, derived server-side. */
  displayStatus?: string;
  paymentStatus?: string;
  totalAmount: number;
  currency: string;
  serviceName?: string;
  /** The item the booking is named after, and every item it covers. */
  primaryItemName?: string;
  allItemNames?: string[];
  primaryVariableName?: string;
  itemCount?: number;
  /** Items beyond the ones listed in `allItemNames`. */
  additionalItemCount?: number;
  nextSlot?: ApiSlot | null;
  /** The booking's whole schedule — completed and cancelled slots included. */
  allSlots?: ApiSlot[];
  slotStatusCount?: { upcoming: number; completed: number; cancelled: number };
};

/**
 * The status tabs are the app's own three; the endpoint takes the order-side
 * vocabulary. "Upcoming" maps to ACTIVE so a booking whose crew is already
 * travelling (IN_PROGRESS) stays on the tab the customer is watching.
 */
const TAB_QUERY: Record<BookingStatus, string> = {
  upcoming: 'ACTIVE',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
};

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** "2026-09-18" -> "18/09" */
const toSlotDate = (isoDate: string) => {
  const [, month, day] = (isoDate ?? '').split('-');

  return month && day ? `${day}/${month}` : '';
};

const toSlotDay = (isoDate: string) => {
  const [year, month, day] = (isoDate ?? '').split('-').map(Number);

  if (!year || !month || !day) {
    return '';
  }

  return DAY_NAMES[new Date(year, month - 1, day).getDay()] ?? '';
};

/** "18:22:00" -> "6:22PM" */
const toSlotHour = (time: string) => {
  const [hoursPart, minutesPart] = (time ?? '').split(':');
  const hour = Number(hoursPart);
  const minutes = Number(minutesPart);

  if (Number.isNaN(hour) || Number.isNaN(minutes)) {
    return '';
  }

  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const period = hour < 12 ? 'AM' : 'PM';

  return `${displayHour}:${String(minutes).padStart(2, '0')}${period}`;
};

const toSlot = (slot: ApiSlot): QuoteSlot => ({
  date: toSlotDate(slot.slotDate),
  day: toSlotDay(slot.slotDate),
  time: `${toSlotHour(slot.startTime)} - ${toSlotHour(slot.endTime)}`,
});

/**
 * The card's own dates, oldest first. Slots still ahead (or in progress) are
 * shown in preference to ones already done — but once every slot IS done
 * (a fully completed or fully cancelled booking), there's nothing left to
 * prioritize, so the actual schedule is shown instead of being dropped
 * entirely: a completed/cancelled card gets the same date-row design as an
 * upcoming one, just with its own (completed/cancelled) dates.
 */
const toRelevantSlots = (booking: ApiQuotationBooking): ApiSlot[] => {
  const all =
    booking.allSlots ?? (booking.nextSlot ? [booking.nextSlot] : []);
  const sorted = [...all].sort((a, b) =>
    a.slotDate !== b.slotDate
      ? a.slotDate.localeCompare(b.slotDate)
      : a.startTime.localeCompare(b.startTime),
  );
  const upcoming = sorted.filter(
    slot => slot.displayStatus !== 'COMPLETED' && slot.displayStatus !== 'CANCELLED',
  );

  return upcoming.length > 0 ? upcoming : sorted;
};

/**
 * Only the first two dates are shown in full; a third slot onward collapses
 * into "+N day(s)". The text fallback only fires when a booking carries no
 * slot data at all (no `allSlots`, no `nextSlot`) — otherwise the actual
 * dates are always shown, upcoming or not.
 */
const toSlotBadge = (booking: ApiQuotationBooking, relevantCount: number) => {
  if (relevantCount > 2) {
    const remaining = relevantCount - 2;

    return `+${remaining} ${remaining === 1 ? 'day' : 'days'}`;
  }

  if (relevantCount > 0) {
    return undefined;
  }

  const counts = booking.slotStatusCount;
  const cancelled = counts?.cancelled ?? 0;
  const completed = counts?.completed ?? 0;

  if (cancelled) {
    return `${cancelled} cancelled`;
  }

  return completed ? `${completed} completed` : undefined;
};

/**
 * The bullet list on the card. `allItemNames` is capped server-side, so any
 * remainder is named rather than dropped. The remainder is measured against
 * `itemCount` rather than trusted from `additionalItemCount` directly — that
 * field no longer tracks what's missing from `allItemNames` (it can be set
 * even when every item is already named).
 */
const toItemLines = (booking: ApiQuotationBooking) => {
  const names = (booking.allItemNames ?? []).filter(Boolean);

  if (!names.length) {
    return booking.primaryItemName ? [booking.primaryItemName] : [];
  }

  const remaining = Math.max(
    Number(booking.itemCount ?? names.length) - names.length,
    0,
  );

  return remaining > 0 ? [...names, `+${remaining} more`] : names;
};

const toQuoteListItem = (booking: ApiQuotationBooking): QuoteListItem => {
  const relevantSlots = toRelevantSlots(booking);

  return {
    id: booking.bookingReferenceId,
    quoteNumber: booking.bookingReferenceId,
    // The derived status is what the tabs filter on, so the chip matches it.
    status: booking.displayStatus ?? booking.status,
    service: booking.serviceName ?? '',
    propertyType: booking.primaryVariableName ?? '',
    categoryTitle: booking.serviceName ?? '',
    slots: relevantSlots.slice(0, 2).map(toSlot),
    slotBadge: toSlotBadge(booking, relevantSlots.length),
    orderNumber: `Order #${booking.bookingReferenceId}`,
    // Counts PAID invoices only, per the endpoint's own note.
    price: `${booking.currency ?? 'AED'} ${Number(
      booking.totalAmount ?? 0,
    ).toFixed(2)}`,
    items: toItemLines(booking),
  };
};

/**
 * My-bookings quotations, one page at a time. The tab is a server filter, so
 * switching tabs refetches from page 0 rather than filtering in the client.
 */
export const useQuotationBookings = () => {
  const [quotes, setQuotes] = useState<QuoteListItem[]>([]);
  // Every tab response carries `inProgress` — the bookings happening now,
  // whichever tab is open — so it is kept from the latest response rather than
  // fetched separately.
  const [inProgressQuotes, setInProgressQuotes] = useState<QuoteListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const pageRef = useRef(0);
  const tabRef = useRef<BookingStatus>('upcoming');
  // Guards against a scroll firing another page while one is in flight.
  const isFetchingRef = useRef(false);

  const fetchPage = useCallback(async (tab: BookingStatus, page: number) => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    const isFirstPage = page === 0;

    if (isFirstPage) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const response: any = await APIKit().get(
        API_END_POINTS.quotationBookings({
          tab: TAB_QUERY[tab],
          page,
          size: QUOTATION_BOOKING_PAGE_SIZE,
        }),
      );
      console.log(
        'QUOTATION_BOOKINGS_RESPONSE ===>',
        tab,
        page,
        JSON.stringify(response?.data),
      );

      const data = response?.data?.data;
      const mapped: QuoteListItem[] = (data?.bookings ?? []).map(
        toQuoteListItem,
      );

      tabRef.current = tab;
      pageRef.current = page;
      setQuotes(current => (isFirstPage ? mapped : [...current, ...mapped]));
      setHasMore(page + 1 < Number(data?.totalPages ?? 0));

      // Page 2 onwards repeats the same `inProgress` array, so only the first
      // page of a tab refreshes the strip.
      if (isFirstPage) {
        setInProgressQuotes(
          (Array.isArray(data?.inProgress) ? data.inProgress : []).map(
            toQuoteListItem,
          ),
        );
      }
    } catch (error: any) {
      console.log(
        'QUOTATION_BOOKINGS_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );

      if (isFirstPage) {
        setQuotes([]);
        setInProgressQuotes([]);
        setHasMore(false);
      }

      showToast(
        'error',
        error?.response?.data?.message ??
          error?.message ??
          'Could not load quotations',
        '',
      );
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  const fetchQuotations = useCallback(
    (tab: BookingStatus) => fetchPage(tab, 0),
    [fetchPage],
  );

  const loadMore = useCallback(() => {
    if (!hasMore || isFetchingRef.current) {
      return;
    }

    fetchPage(tabRef.current, pageRef.current + 1);
  }, [hasMore, fetchPage]);

  return {
    quotes,
    inProgressQuotes,
    isLoading,
    isLoadingMore,
    hasMore,
    fetchQuotations,
    loadMore,
  };
};
