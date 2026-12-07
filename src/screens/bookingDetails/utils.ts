import { getGoogleMapsApiKey } from '../../utility/googleMapsConfig';
import { decodePolyline } from '../../utility/mapPolyline';
import { CartService } from '../cart/components';
import { CART_TIME_SLOTS, CartTimeSlot } from '../cart/staticData';
import {
  AssignedStaffItem,
  BookingPackageCard,
  BookingSlotItem,
  CancellationRefundDetails,
  Coordinate,
  PriceSummaryDetails,
  RefundDetails,
  RefundServiceLine,
  ReschedulePricingLine,
  RescheduleSlotPricing,
  ReviewStaffRating,
  TimelineStep,
} from './types';

export const DEFAULT_COORDINATE: Coordinate = {
  latitude: 25.2048,
  longitude: 55.2708,
};

export const GOOGLE_ROUTES_API_URL =
  'https://routes.googleapis.com/directions/v2:computeRoutes';
export const NORMAL_SLOT_LOOKAHEAD_DAYS = 90;
export const SLOT_DURATION_UNIT = 'HOURS';

export const formatDateNumber = (value: number) =>
  String(value).padStart(2, '0');

export const getDateKey = (date: Date) =>
  `${date.getFullYear()}-${formatDateNumber(
    date.getMonth() + 1,
  )}-${formatDateNumber(date.getDate())}`;

export const getAvailableDateKey = (item: any) => {
  const rawDate =
    item?.date ??
    item?.slotDate ??
    item?.availableDate ??
    item?.bookingDate ??
    item;
  const parsedDate = new Date(rawDate);

  if (Number.isNaN(parsedDate.getTime())) {
    return String(rawDate ?? '');
  }

  return getDateKey(parsedDate);
};

export const getAvailableDateItems = (response: any) => {
  const data = response?.data?.data ?? response?.data ?? response;
  const dateItems =
    data?.availableDates ??
    data?.slots ??
    data?.dates ??
    data?.availableDateList ??
    data?.dateAvailability ??
    [];

  return Array.isArray(dateItems) ? dateItems : [];
};

// For a monthly-subscription reschedule we do NOT call the available-dates API.
// Instead we present a static calendar from today through the lookahead window
// (same behaviour as the cart's monthly flow). Each item carries a `date` key
// in YYYY-MM-DD form so SlotSelection's date parser reads it like an API item.
export const getStaticMonthlyDateItems = (
  days: number = NORMAL_SLOT_LOOKAHEAD_DAYS,
) => {
  const today = new Date();
  const items: { date: string }[] = [];

  for (let offset = 0; offset <= days; offset += 1) {
    const cursor = new Date(today);
    cursor.setDate(today.getDate() + offset);
    items.push({ date: getDateKey(cursor) });
  }

  return items;
};

// Parse a slot's 'YYYY-MM-DD' date into a local Date (midnight). Returns null
// when the value is missing or unparseable.
const parseSlotDateString = (value?: string | null): Date | null => {
  const text = String(value ?? '').trim();
  const matched = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (matched) {
    return new Date(
      Number(matched[1]),
      Number(matched[2]) - 1,
      Number(matched[3]),
    );
  }
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// Dates available when rescheduling a single monthly-subscription visit.
//
// `explicitWindow` is the server's own window (GET .../reschedule-preview,
// `rescheduleWindowStartDate`/`rescheduleWindowEndDate` — API guide §3.3): a
// visit may move to any free date across the whole 49-day cycle, earlier or
// later, not just within its own week. The fallback below — Day 1 (the
// package's first visit) through Day 49 — is used only when the server
// omits either field; it mirrors FR-06 (any open date up to 49 days from
// the first visit), not just the old per-visit week. Past dates are always
// excluded. Falls back further to the full static window if no date at all
// can be determined.
export const getMonthlyRescheduleDateItems = (
  selectedSlot?: { id?: string | number; slotDate?: string | null } | null,
  allSlots?: Array<{ id?: string | number; slotDate?: string | null }>,
  explicitWindow?: {
    startDate?: string | null;
    endDate?: string | null;
  } | null,
) => {
  const baseDate = parseSlotDateString(selectedSlot?.slotDate);
  if (!baseDate) {
    return getStaticMonthlyDateItems();
  }

  const explicitStart = parseSlotDateString(explicitWindow?.startDate);
  const explicitEnd = parseSlotDateString(explicitWindow?.endDate);

  const allVisitDates = (allSlots ?? [])
    .map(slot => parseSlotDateString(slot?.slotDate))
    .filter((date): date is Date => date !== null);
  const firstVisitDate = allVisitDates.length
    ? allVisitDates.reduce((earliest, date) =>
        date < earliest ? date : earliest,
      )
    : baseDate;

  // Window: [first visit date, first visit date + 48 days] — Day 1 to Day 49
  // of the package's whole reschedule validity window (FR-06), not just this
  // visit's own week.
  const windowStart = explicitStart ?? new Date(firstVisitDate);
  const windowEnd = explicitEnd ?? new Date(firstVisitDate);
  if (!explicitEnd) {
    windowEnd.setDate(firstVisitDate.getDate() + 48);
  }

  // The days of every OTHER visit in this package — the rescheduled visit must
  // not land on one of them (e.g. the Sunday visit in a Sat+Sun subscription).
  const otherVisitKeys = new Set(
    (allSlots ?? [])
      .filter(slot => String(slot?.id ?? '') !== String(selectedSlot?.id ?? ''))
      .map(slot => {
        const slotDate = parseSlotDateString(slot?.slotDate);
        return slotDate ? getDateKey(slotDate) : '';
      })
      .filter(Boolean),
  );

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const items: { date: string }[] = [];
  const cursor = new Date(windowStart);
  while (cursor <= windowEnd) {
    const key = getDateKey(cursor);
    if (cursor >= todayStart && !otherVisitKeys.has(key)) {
      items.push({ date: key });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return items;
};

export const isImageUrl = (value: string) => /^https?:\/\//i.test(value.trim());

export const parseTimeHour = (value: any) => {
  const hour = Number(String(value ?? '').split(':')[0]);

  return Number.isFinite(hour) ? hour : null;
};

export const normalizeSlotList = (items: any[]): CartTimeSlot[] => {
  const apiSlots = items
    .map(item => {
      const startHour = parseTimeHour(item?.startTime ?? item?.time);

      if (startHour === null) {
        return null;
      }

      return {
        hour: startHour,
        label: formatTimeLabel(item?.startTime ?? item?.time),
        isUnavailable:
          item?.available === false ||
          item?.disabled === true ||
          item?.availability === false ||
          item?.isAvailable === false ||
          item?.isUnavailable === true,
      };
    })
    .filter(Boolean) as CartTimeSlot[];

  if (apiSlots.length === 0) {
    return CART_TIME_SLOTS;
  }

  const apiSlotByHour = new Map(apiSlots.map(slot => [slot.hour, slot]));

  return CART_TIME_SLOTS.map(defaultSlot => {
    const apiSlot = apiSlotByHour.get(defaultSlot.hour);

    // The API returns only the hours that exist for the selected date, so any
    // hour it does not return is not bookable and must be shown as disabled.
    if (!apiSlot) {
      return { ...defaultSlot, isUnavailable: true };
    }

    return { ...defaultSlot, ...apiSlot };
  });
};

export const getSlotParams = (service: CartService) => ({
  days: NORMAL_SLOT_LOOKAHEAD_DAYS,
  duration: service.durationValue ?? 1,
  durationUnit: service.durationUnit ?? SLOT_DURATION_UNIT,
  packageId: service.packageId ?? service.id,
  staffCount: service.staffCount ?? 0,
});

export const getRescheduleService = (item: BookingPackageCard): CartService => {
  const durationHours =
    item.durationHours && item.durationHours > 0 ? item.durationHours : 1;

  return {
    id: item.id,
    packageId: item.packageId ?? item.id,
    title: item.title,
    category: (item.tag ?? '').replace(/^#/, ''),
    price: item.ourPrice ? `AED ${item.ourPrice}` : '',
    oldPrice:
      item.actualPrice && item.ourPrice && item.actualPrice > item.ourPrice
        ? `AED ${item.actualPrice}`
        : '',
    property: item.variableName?.trim() ?? '',
    staff: `${item.staffCount ?? 0} staffs`,
    staffCount: item.staffCount ?? 0,
    duration: `${durationHours}-Hour`,
    durationUnit: SLOT_DURATION_UNIT,
    durationValue: durationHours,
  };
};

export const getRescheduleConfirmService = (
  item: BookingPackageCard,
): CartService => {
  const durationHours =
    item.durationHours && item.durationHours > 0 ? item.durationHours : 1;
  const category =
    item.categoryName?.trim() || (item.tag ?? '').replace(/^#/, '');
  const hasDiscount =
    typeof item.actualPrice === 'number' &&
    typeof item.ourPrice === 'number' &&
    item.actualPrice > item.ourPrice;
  const variableName = item.variableName?.trim() ?? '';
  const hasPropertyType =
    Boolean(variableName) && variableName.toUpperCase() !== 'SINGLE';

  return {
    id: item.id,
    packageId: item.packageId ?? item.id,
    title: item.title,
    category,
    price: typeof item.ourPrice === 'number' ? `AED ${item.ourPrice}` : '',
    oldPrice: hasDiscount ? `AED ${item.actualPrice}` : '',
    property: hasPropertyType ? variableName : '',
    hasPropertyType,
    priceType: item.variableName,
    staff: `${item.staffCount ?? 0} ${
      (item.staffCount ?? 0) === 1 ? 'staff' : 'staffs'
    }`,
    staffCount: item.staffCount ?? 0,
    duration: `${durationHours}-Hour`,
    durationUnit: SLOT_DURATION_UNIT,
    durationValue: durationHours,
  };
};

export const formatCurrency = (value: any, currency = 'AED') => {
  console.log('formatCurrency value:', value, 'currency:', currency);
  const amount = Number(value ?? 0);

  return `${currency} ${amount.toFixed(2)}`;
};

export const formatCountText = (
  value: any,
  singular: string,
  plural: string,
) => {
  const count = Number(value ?? 0);
  const label = count === 1 ? singular : plural;

  return `${count}-${label}`;
};

export const formatNegativeCurrency = (value: any, currency = 'AED') => {
  const amount = Math.abs(Number(value ?? 0));

  return `- ${currency} ${amount.toFixed(2)}`;
};

export const formatTimeLabel = (value: any) => {
  if (!value) {
    return '';
  }

  const rawValue = String(value).trim();
  const match = rawValue.match(
    /^(\d{1,2})(?::(\d{1,2}))?(?::\d{1,2})?\s*([AaPp]\.?[Mm]\.?)?$/,
  );

  if (!match) {
    return rawValue;
  }

  const hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);

  if (
    !Number.isFinite(hour) ||
    !Number.isFinite(minute) ||
    hour > 23 ||
    minute > 59
  ) {
    return rawValue;
  }

  const explicitPeriod = match[3]?.replace(/\./g, '').toUpperCase();
  const period = explicitPeriod || (hour >= 12 ? 'PM' : 'AM');
  const displayHour =
    explicitPeriod && hour >= 1 && hour <= 12 ? hour : hour % 12 || 12;
  const displayMinute = minute > 0 ? `:${String(minute).padStart(2, '0')}` : '';

  return `${displayHour}${displayMinute}${period}`;
};

export const formatDateLabel = (value: any) => {
  if (!value) {
    return '';
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const day = String(date.getDate()).padStart(2, '0');
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });

  return `${day}-${weekday}`;
};

export const formatSlotTiming = (slot: any) => {
  const date = formatDateLabel(slot?.slotDate);
  const startTime = formatTimeLabel(slot?.startTime);
  const endTime = formatTimeLabel(slot?.endTime);
  const time = [startTime, endTime].filter(Boolean).join('-');

  return [date, time].filter(Boolean).join(' | ') || 'Not scheduled';
};

export const getSlotDate = (slot?: BookingSlotItem | null) => {
  const date = new Date(`${slot?.slotDate ?? ''}T00:00:00`);

  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatMonthlySlotHeader = (slot?: BookingSlotItem | null) => {
  const date = getSlotDate(slot);
  const startTime = formatTimeLabel(slot?.startTime);
  const endTime = formatTimeLabel(slot?.endTime);
  const time = [startTime, endTime].filter(Boolean).join('-');

  if (!date) {
    return time || 'Not scheduled';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const weekday = date
    .toLocaleDateString('en-US', { weekday: 'short' })
    .toUpperCase();

  return [`${day}-${weekday}`, time].filter(Boolean).join(' | ');
};

export const formatMonthlyVisitDate = (slot?: BookingSlotItem | null) => {
  const date = getSlotDate(slot);

  if (!date) {
    return slot?.slotDate ?? '';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = date
    .toLocaleDateString('en-US', { month: 'short' })
    .toUpperCase();

  return `${day}-${month}`;
};

export const getSlotWeekdayLabel = (slot?: BookingSlotItem | null) => {
  const date = getSlotDate(slot);

  return date
    ? date.toLocaleDateString('en-US', { weekday: 'short' })
    : 'Scheduled';
};

export const normalizeAssignedStaffItems = (items: any[] = []) =>
  items
    .map((staff: any) => {
      const name = String(
        staff?.staffName ??
          staff?.name ??
          staff?.fullName ??
          staff?.displayName ??
          '',
      ).trim();

      if (!name) {
        return null;
      }

      return {
        name,
        staffId: staff?.staffId ?? staff?.id,
        image:
          String(
            staff?.image ?? staff?.profileImage ?? staff?.avatar ?? '',
          ).trim() || undefined,
        rating: Number(
          staff?.averageRating ??
            staff?.jobRating ??
            staff?.rating ??
            staff?.avgRating ??
            0,
        ),
        jobsCount: Number(
          staff?.completedJobsCount ??
            staff?.jobCount ??
            staff?.jobsCount ??
            staff?.completedJobs ??
            0,
        ),
        phone:
          String(staff?.phone ?? staff?.mobileNumber ?? '').trim() || undefined,
        contactEnabled: Boolean(staff?.contactEnabled),
      };
    })
    .filter(Boolean) as AssignedStaffItem[];

// Refund progress reported on the package's cancellationDetails. The refund is
// "initiated" the moment the gateway accepts it and "completed" once the money
// has landed; FAILED deliberately matches neither, so a failed refund does not
// tick a step that never happened.
const REFUND_INITIATED_STATUSES = [
  'INITIATED',
  'PENDING',
  'PROCESSING',
  'IN_PROGRESS',
];
const REFUND_COMPLETED_STATUSES = [
  'COMPLETED',
  'REFUNDED',
  'SUCCEEDED',
  'SUCCESS',
];

export const mapTimelineStatus = (
  timeline: any[] = [],
  serviceStatus?: string,
  orderItemId?: string | number,
  cancellationDetails?: CancellationRefundDetails,
): TimelineStep[] => {
  const defaultSteps = SOCKET_TIMELINE_LABELS;

  // Scope the timeline to THIS package FIRST. A multi-package booking has
  // interleaved timeline entries for every orderItem, so reading the whole list
  // let one cancelled package flip the OTHER packages to the cancelled timeline
  // too. Cancelled/status detection must be scoped to this orderItem.
  const safeTimeline = Array.isArray(timeline) ? timeline : [];
  const scopedTimeline =
    orderItemId === undefined || orderItemId === null
      ? safeTimeline
      : safeTimeline.filter(
          item => String(item?.orderItemId) === String(orderItemId),
        );

  // Cancelled services use a different timeline: confirmed → assigned →
  // cancelled → refund initiated → refund completed.
  const timelineStatuses = scopedTimeline.map(item =>
    String(item?.status ?? '')
      .toUpperCase()
      .replace(/[\s-]/g, '_'),
  );
  const hasTimelineStatus = (keyword: string) =>
    timelineStatuses.some(status => status.includes(keyword));
  const isCancelled =
    String(serviceStatus ?? '')
      .toUpperCase()
      .includes('CANCEL') || hasTimelineStatus('CANCEL');

  if (isCancelled) {
    const staffAssigned = hasTimelineStatus('ASSIGN');
    // The booking timeline only carries the confirmed/cancelled entries — the
    // refund never appears in it. Its progress is reported on the package's
    // cancellationDetails, so read that as well or the refund steps stay
    // pending forever on a cancelled, already-refunded booking.
    const refundStatus = String(
      cancellationDetails?.refundStatus ??
        cancellationDetails?.refund?.status ??
        '',
    )
      .toUpperCase()
      .replace(/[\s-]/g, '_');
    const refundCompleted =
      hasTimelineStatus('REFUND_COMPLETED') ||
      hasTimelineStatus('REFUNDED') ||
      REFUND_COMPLETED_STATUSES.includes(refundStatus);
    const refundInitiated =
      refundCompleted ||
      hasTimelineStatus('REFUND_INITIATED') ||
      hasTimelineStatus('REFUND') ||
      REFUND_INITIATED_STATUSES.includes(refundStatus);

    return [
      { label: 'Booking Confirmed', state: 'done' },
      { label: 'Staff assigned', state: staffAssigned ? 'done' : 'pending' },
      { label: 'Booking cancelled', state: 'cancelled' },
      {
        label: 'Refund Initiated',
        state: refundInitiated ? 'done' : 'pending',
      },
      {
        label: 'Refund Completed',
        state: refundCompleted ? 'done' : 'pending',
      },
    ];
  }

  if (!Array.isArray(timeline) || timeline.length === 0) {
    const activeIndex = getSocketTimelineIndex(serviceStatus);
    const isCompleted = activeIndex >= defaultSteps.length - 1;

    return defaultSteps.map((label, index) => ({
      label,
      state: isCompleted
        ? 'done'
        : index < activeIndex
        ? 'done'
        : index === activeIndex
        ? 'active'
        : 'pending',
    }));
  }

  const timelineItems =
    scopedTimeline.length > 0 ? scopedTimeline : safeTimeline;
  const statusIndex = timelineItems.reduce((highestIndex, item) => {
    const nextIndex = getSocketTimelineIndex(item?.status);

    return Math.max(highestIndex, nextIndex);
  }, getSocketTimelineIndex(serviceStatus));
  const currentItem = timelineItems.find(item => item?.current);
  const currentStatusIndex =
    currentItem === undefined
      ? statusIndex
      : getSocketTimelineIndex(currentItem?.status);
  const activeIndex = Math.max(statusIndex, currentStatusIndex);
  const isCompleted =
    timelineItems.some(item =>
      String(item?.status ?? '')
        .toUpperCase()
        .includes('COMPLETE'),
    ) ||
    String(serviceStatus ?? '')
      .toUpperCase()
      .includes('COMPLETE');

  return defaultSteps.map((label, index) => ({
    label,
    state: isCompleted
      ? 'done'
      : index < activeIndex
      ? 'done'
      : index === activeIndex
      ? 'active'
      : 'pending',
  }));
};

export const SOCKET_TIMELINE_LABELS = [
  'Booking Confirmed',
  'Staff assigned',
  'On the way',
  'Location Reached',
  'Service in progress',
  'Service completed',
];

export const getSocketTimelineIndex = (status?: string) => {
  const normalized = String(status ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  const compact = normalized.replace(/_/g, '');

  if (normalized.includes('CANCEL')) {
    return 0;
  }

  if (
    normalized.includes('SERVICE_REVIEWED') ||
    normalized.includes('REVIEWED')
  ) {
    return 5;
  }

  if (
    normalized.includes('SERVICE_COMPLETED') ||
    normalized.includes('COMPLETED')
  ) {
    return 5;
  }

  if (normalized.includes('LOCATION_REACHED')) {
    return 3;
  }

  if (normalized.includes('COMPLETE')) {
    return 5;
  }

  if (normalized.includes('RIDE_STARTED') || compact.includes('RIDESTARTED')) {
    return 2;
  }

  if (normalized.includes('IN_PROGRESS') || normalized.includes('STARTED')) {
    return 4;
  }

  if (normalized.includes('ON_THE_WAY') || normalized.includes('TRAVEL')) {
    return 2;
  }

  if (normalized.includes('ASSIGNED') || normalized.includes('ACCEPTED')) {
    return 1;
  }

  if (normalized.includes('CONFIRM')) {
    return 0;
  }

  return 0;
};

export const getSocketTimeline = (
  status?: string,
  etaLabel?: string,
): TimelineStep[] => {
  const activeIndex = getSocketTimelineIndex(status);

  return SOCKET_TIMELINE_LABELS.map((label, index) => ({
    label,
    state:
      index < activeIndex
        ? 'done'
        : index === activeIndex
        ? 'active'
        : 'pending',
    badge: label === 'On the way' && etaLabel ? etaLabel : undefined,
  }));
};

export const isSocketStatusCompleted = (status?: string) =>
  String(status ?? '')
    .toUpperCase()
    .includes('COMPLETE');

// The staff workflow emits SERVICE_COMPLETED when the work is finished, then
// SERVICE_REVIEWED, and only finally COMPLETED ("Slot completed by captain").
// Substring matching on "COMPLETE" therefore matches SERVICE_COMPLETED and
// fires two steps early. This is an EXACT match on the final state, used only
// to decide when the review section becomes visible.
export const isPackageFullyCompletedStatus = (status?: string) =>
  String(status ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]/g, '_') === 'COMPLETED';

export const isSocketLocationReached = (status?: string) =>
  String(status ?? '')
    .toUpperCase()
    .includes('LOCATION_REACHED');

export const isRideStartedStatus = (status?: string) => {
  const normalized = String(status ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  const compact = normalized.replace(/_/g, '');

  return (
    normalized.includes('RIDE_STARTED') ||
    compact.includes('RIDESTARTED') ||
    normalized === 'RIDE_STARTED'
  );
};

export const isCallHiddenStatus = (status?: string) => {
  const normalized = String(status ?? '').toUpperCase();

  return (
    normalized.includes('LOCATION_REACHED') ||
    normalized.includes('SERVICE_IN_PROGRESS') ||
    normalized.includes('SERVICE_COMPLETED')
  );
};

// A visit/slot is reschedulable while it has NOT started, completed, or been
// cancelled. Used so a monthly subscription whose current visit is in progress
// still exposes reschedule on its upcoming visits (the booking-level
// `reschedule.allowed` flag reflects only the current visit and turns false).
export const isSlotReschedulableStatus = (status?: string) => {
  const normalized = String(status ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');

  const hasStarted =
    normalized.includes('IN_PROGRESS') ||
    normalized.includes('RIDE_STARTED') ||
    normalized.includes('ON_THE_WAY') ||
    normalized.includes('LOCATION_REACHED') ||
    normalized.includes('SERVICE_IN_PROGRESS') ||
    normalized.includes('SERVICE_STARTED');

  return (
    !hasStarted &&
    !normalized.includes('COMPLETE') &&
    !normalized.includes('CANCEL')
  );
};

export const isSocketOnTheWay = (status?: string) => {
  const normalized = String(status ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  const compact = normalized.replace(/_/g, '');

  return (
    normalized.includes('ON_THE_WAY') ||
    normalized.includes('RIDE_STARTED') ||
    compact.includes('ONTHEWAY') ||
    compact.includes('RIDESTARTED') ||
    normalized.includes('TRAVEL')
  );
};

export const hasCallHiddenTimelineStatus = (
  timeline: any[] = [],
  orderItemId?: string | number,
  serviceStatus?: string,
) => {
  const matchingTimeline =
    orderItemId === undefined || orderItemId === null
      ? timeline
      : timeline.filter(
          item => String(item?.orderItemId) === String(orderItemId),
        );
  const timelineItems =
    matchingTimeline.length > 0 ? matchingTimeline : timeline;

  return (
    timelineItems.some(item => isCallHiddenStatus(item?.status)) ||
    isCallHiddenStatus(serviceStatus)
  );
};

export const toCoordinate = (
  latitude: any,
  longitude: any,
): Coordinate | null => {
  // Guard against null/undefined/empty BEFORE Number(): Number(null) and
  // Number('') are both 0 (a finite value), which would otherwise turn a
  // "no location" staff record (staffLatitude: null) into the {0,0} null-island
  // coordinate and draw a wrong path from off West Africa to the customer.
  if (
    latitude === null ||
    latitude === undefined ||
    latitude === '' ||
    longitude === null ||
    longitude === undefined ||
    longitude === ''
  ) {
    return null;
  }

  const lat = Number(latitude);
  const lng = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  // {0,0} is never a real service location — treat it as "no location".
  if (lat === 0 && lng === 0) {
    return null;
  }

  return {
    latitude: lat,
    longitude: lng,
  };
};

export const getCoordinateFromSource = (
  source: any,
  latitudeKeys: string[],
  longitudeKeys: string[],
): Coordinate | null => {
  if (!source) {
    return null;
  }

  for (const latitudeKey of latitudeKeys) {
    for (const longitudeKey of longitudeKeys) {
      const coordinate = toCoordinate(
        source?.[latitudeKey],
        source?.[longitudeKey],
      );

      if (coordinate) {
        return coordinate;
      }
    }
  }

  return null;
};

export const getFirstCoordinateFromSources = (
  sources: any[],
  latitudeKeys: string[],
  longitudeKeys: string[],
) => {
  for (const source of sources) {
    const coordinate = getCoordinateFromSource(
      source,
      latitudeKeys,
      longitudeKeys,
    );

    if (coordinate) {
      return coordinate;
    }
  }

  return null;
};

export const getEtaLabelFromSource = (source: any) => {
  const explicitEta =
    source?.eta ??
    source?.etaText ??
    source?.estimatedEta ??
    source?.estimatedArrival ??
    source?.estimatedArrivalTime;

  if (explicitEta) {
    return String(explicitEta);
  }

  const etaMinutes = Number(source?.etaMinutes ?? source?.estimatedMinutes);

  return Number.isFinite(etaMinutes) && etaMinutes > 0
    ? `${Math.ceil(etaMinutes)} mins`
    : '';
};

export const getDistanceInKm = (from: Coordinate, to: Coordinate) => {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latitudeDistance = toRadians(to.latitude - from.latitude);
  const longitudeDistance = toRadians(to.longitude - from.longitude);
  const startLatitude = toRadians(from.latitude);
  const endLatitude = toRadians(to.latitude);
  const haversine =
    Math.sin(latitudeDistance / 2) * Math.sin(latitudeDistance / 2) +
    Math.cos(startLatitude) *
      Math.cos(endLatitude) *
      Math.sin(longitudeDistance / 2) *
      Math.sin(longitudeDistance / 2);

  return (
    earthRadiusKm *
    2 *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
};

export const getSocketEtaLabel = (
  socketData: any,
  staffCoordinate?: Coordinate | null,
  customerCoordinate?: Coordinate | null,
) => {
  const explicitEta =
    socketData?.eta ??
    socketData?.etaText ??
    socketData?.estimatedEta ??
    socketData?.estimatedArrival ??
    socketData?.estimatedArrivalTime;

  if (explicitEta) {
    return String(explicitEta);
  }

  const etaMinutes = Number(
    socketData?.etaMinutes ?? socketData?.estimatedMinutes,
  );

  if (Number.isFinite(etaMinutes) && etaMinutes > 0) {
    return `${Math.ceil(etaMinutes)} mins`;
  }

  if (!staffCoordinate || !customerCoordinate) {
    return '';
  }

  const averageCitySpeedKmph = 30;
  const minutes = Math.max(
    1,
    Math.ceil(
      (getDistanceInKm(staffCoordinate, customerCoordinate) /
        averageCitySpeedKmph) *
        60,
    ),
  );

  return `${minutes} mins`;
};

export const formatRoutesApiDuration = (duration?: string) => {
  const seconds = Number(String(duration ?? '').replace('s', ''));

  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '';
  }

  return `${Math.max(1, Math.ceil(seconds / 60))} mins`;
};

export const fetchRoutesApiDetails = async (
  staffCoordinate: Coordinate,
  customerCoordinate: Coordinate,
) => {
  const apiKey = await getGoogleMapsApiKey();
  const response = await fetch(GOOGLE_ROUTES_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask':
        'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
    },
    body: JSON.stringify({
      origin: {
        location: {
          latLng: {
            latitude: staffCoordinate.latitude,
            longitude: staffCoordinate.longitude,
          },
        },
      },
      destination: {
        location: {
          latLng: {
            latitude: customerCoordinate.latitude,
            longitude: customerCoordinate.longitude,
          },
        },
      },
      travelMode: 'DRIVE',
      routingPreference: 'TRAFFIC_AWARE',
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.log('ROUTES_API_ERROR ===>', {
      status: response.status,
      body: errorBody,
      apiKeyLength: apiKey?.length,
    });
    throw new Error(`Routes API failed with status ${response.status}`);
  }

  const data = await response.json();
  const route = data?.routes?.[0];
  const encodedPolyline = route?.polyline?.encodedPolyline;
  console.log('ROUTES_API_SUCCESS ===>', {
    hasRoute: Boolean(route),
    hasEncodedPolyline: Boolean(encodedPolyline),
    pointCount: encodedPolyline ? decodePolyline(encodedPolyline).length : 0,
  });

  return {
    etaLabel: formatRoutesApiDuration(route?.duration),
    routeCoordinates: encodedPolyline ? decodePolyline(encodedPolyline) : [],
  };
};

export const getServiceStatus = (
  status?: string,
): BookingPackageCard['status'] =>
  String(status ?? '')
    .toLowerCase()
    .includes('complete')
    ? 'completed'
    : 'inProgress';

export const normalizeReviewRating = (value: any) => {
  const rating = Number(value ?? 0);

  if (!Number.isFinite(rating)) {
    return 0;
  }

  return Math.max(0, Math.min(5, Math.round(rating)));
};

export const getReviewRatingValue = (reviewSource: any) =>
  normalizeReviewRating(
    reviewSource?.rating ??
      reviewSource?.reviewRating ??
      reviewSource?.overallRating ??
      reviewSource?.serviceRating ??
      0,
  );

export const getReviewCommentValue = (reviewSource: any) =>
  String(
    reviewSource?.comment ??
      reviewSource?.reviewComment ??
      reviewSource?.feedback ??
      '',
  ).trim();

export const getReviewStaffRatingsValue = (
  reviewSource: any,
): ReviewStaffRating[] => {
  const rawStaffRatings =
    reviewSource?.staffRatings ??
    reviewSource?.reviewStaffRatings ??
    reviewSource?.staffReviews ??
    reviewSource?.review?.staffRatings ??
    [];

  if (!Array.isArray(rawStaffRatings)) {
    return [];
  }

  return rawStaffRatings
    .map((item: any, index: number) => ({
      staffId: item?.staffId ?? item?.id ?? index,
      name:
        String(item?.name ?? item?.staffName ?? item?.fullName ?? '').trim() ||
        undefined,
      rating: normalizeReviewRating(item?.rating ?? item?.reviewRating ?? 0),
      comment:
        String(item?.comment ?? item?.reviewComment ?? '').trim() || undefined,
    }))
    .filter((item: ReviewStaffRating) => Boolean(item.staffId || item.name));
};

export const getPriceSummaryFromDetails = (
  details: any,
): PriceSummaryDetails => {
  const currency = details?.actions?.cancellation?.currency ?? 'AED';
  const pricing = details?.pricing ?? {};
  const packageLines = Array.isArray(pricing?.package) ? pricing.package : [];
  const serviceFee = Number(pricing?.serviceFee ?? 0);

  // The booking-details summary shows what was already settled as "Paid";
  // an unpaid booking still shows the outstanding "To pay" amount.
  // Cancelled bookings were already paid before cancellation, so they also
  // show "Paid" (matching Booked and Completed).
  const paymentStatus = String(details?.paymentStatus ?? '').toUpperCase();
  const bookingStatus = String(
    details?.status ?? details?.bookingStatus ?? details?.orderStatus ?? '',
  ).toUpperCase();
  const isCancelled = bookingStatus.includes('CANCEL');
  const isPaid =
    isCancelled ||
    /PAID|SUCCESS|COMPLETED|CAPTURED/.test(paymentStatus) ||
    Number(pricing?.toPayAmount ?? 0) <= 0;

  // Same detection the booking-details screen uses for its service rows, minus
  // the slot-count fallback: the summary must not label a plain multi-slot
  // booking as a subscription discount.
  const services = Array.isArray(details?.services) ? details.services : [];
  const hasMonthlySubscription = services.some((service: any) =>
    Boolean(service?.subscribed),
  );

  // The subscription discount is reported separately when the API breaks it
  // out; otherwise the booking's single discount figure is the subscription
  // one, since that is the only discount applied to these bookings.
  const subscriptionDiscount =
    pricing?.subscriptionDiscount ??
    pricing?.subscriptionDiscountAmount ??
    pricing?.discountAmount;

  return {
    title: 'Price summary',
    lines: [
      ...packageLines.map((item: any) => ({
        label: String(item?.packagename ?? 'Package'),
        oldValue: formatCurrency(item?.actualPrice, currency),
        value: formatCurrency(item?.ourPrice, currency),
      })),
      {
        label: 'Sub Total ',
        value: formatCurrency(
          pricing?.subtotal ?? pricing?.totalAmount,
          currency,
        ),
        valueStyle: 'strong',
      },

      // Both discount rows belong to the monthly-subscription flow: a normal
      // package carries no subscription discount, so neither the discount
      // amount nor the discounted total is shown for it.
      ...(hasMonthlySubscription
        ? [
            {
              label: 'Discount price',
              value: formatNegativeCurrency(subscriptionDiscount, currency),
              valueStyle: 'muted' as const,
              // Caption shown under the amount.
              note: '30% Off (Only for Monthly Subscription)',
            },
            {
              label: 'Discounted Total',
              value: formatCurrency(pricing?.discountedPrice, currency),
              valueStyle: 'muted' as const,
            },
          ]
        : []),
      {
        // The flat AED 2 struck-through "was" price only ever applied to a
        // one-time booking's fee — a monthly subscription's fee has no such
        // flat amount to strike through (API guide, §2.2), so it just shows
        // Free/the real amount with nothing crossed out.
        label: 'Service fee',
        oldValue:
          serviceFee === 0 && !hasMonthlySubscription
            ? formatCurrency(2, currency)
            : undefined,
        value: serviceFee === 0 ? 'Free' : formatCurrency(serviceFee, currency),
      },
      {
        label: `VAT ${pricing?.vatPercentage ?? 0}%`,
        value: formatCurrency(pricing?.vatAmount, currency),
        valueStyle: 'muted',
      },
    ],
    totalLabel: isPaid ? 'Paid' : 'To pay',
    totalValue: formatCurrency(
      isPaid
        ? pricing?.totalAmount ?? pricing?.toPayAmount
        : pricing?.toPayAmount ?? pricing?.totalAmount,
      currency,
    ),
  };
};

// Maps the dedicated package-cancellation API response
// (GET .../packages/{orderItemId}/cancellation) into the refund summary shown
// in the cancel sheet. Accepts either the full response `data` (with
// actions.cancellation) or the cancellation object directly.
// Maps the package-level cancellation API response
// (GET .../packages/{orderItemId}/cancellation) onto the refund summary shown
// in the Cancel Service? sheet. The response carries no paid amount, so it's
// reconstructed from the figures it does return: what was paid for this
// package is the refund plus whatever is being deducted from it.
export const getRefundSummaryFromCancellation = (
  source: any,
): PriceSummaryDetails => {
  const cancellation =
    source?.actions?.cancellation ?? source?.cancellation ?? source ?? {};
  // The charge/refund figures sit on `cancellation`, but the package totals and
  // visit counts sit on a SEPARATE `cancellationDetails` object. Reading them
  // off `cancellation` returns undefined, which is why the visit rows never
  // appeared and the paid amount had to be reconstructed.
  const details = source;

  const currency = 'AED';
  const refundAmount = Number(cancellation?.refundAmount ?? 0);
  const totalDeduction = Number(
    cancellation?.totalDeduction ??
      Number(cancellation?.chargeAmount ?? 0) +
        Number(cancellation?.serviceFee ?? 0),
  );

  // What the customer actually paid for the package, VAT included. Taken
  // straight from the response rather than reconstructed from refund +
  // deductions, which only matched while nothing had been deducted.
  const paidAmount = Number(details?.totalPackageAmountWithVat);

  // Monthly-subscription cancellations deduct the visits already completed
  // (non-refundable) and refund only the remaining ones.
  const totalVisits = Number(
    details?.visitCount ??
      details?.totalVisits ??
      details?.totalVisitCount ??
      0,
  );
  const completedVisits = Number(
    details?.completedVisits ??
      details?.completedVisitCount ??
      details?.visitsCompleted ??
      0,
  );
  const remainingVisits = Number(
    details?.remainingVisits ??
      details?.remainingVisitCount ??
      Math.max(totalVisits - completedVisits, 0),
  );
  const completedVisitsAmount = Number(
    details?.completedVisitAmount ??
      details?.completedVisitsAmount ??
      details?.visitDeduction ??
      0,
  );
  const isMonthlySubscription = Boolean(
    details?.isSubscription ??
      details?.monthlySubscription ??
      details?.subscription ??
      totalVisits > 1,
  );

  return {
    title: 'Refund details',
    lines: [
      {
        label: 'Paid amount',
        value: formatCurrency(paidAmount, currency),
      },
      // Only monthly subscriptions show the completed-visits deduction.
      ...(isMonthlySubscription
        ? [
            {
              label: `Visits completed (${completedVisits} of ${totalVisits})`,
              value: formatNegativeCurrency(completedVisitsAmount, currency),
            },
          ]
        : []),
      {
        label: 'Cancellation charges',
        value: formatNegativeCurrency(cancellation?.chargeAmount, currency),
      },
      {
        // `gatewayCharge` is the current name for this figure; `serviceFee` is
        // kept as a fallback for a response that predates the rename. Labelled
        // generically since what it means differs by booking type (the
        // payment gateway's own charge for a subscription, a flat fee for a
        // one-time booking) — see the API guide, §2.2.
        label: 'Fee',
        value: formatNegativeCurrency(
          cancellation?.gatewayCharge ?? cancellation?.serviceFee,
          currency,
        ),
      },
    ],
    totalLabel: isMonthlySubscription
      ? `Refundable amount`
      : 'Refundable amount',
    totalValue: formatCurrency(refundAmount, currency),
  };
};

export const getRefundSummaryFromDetails = (
  details: any,
): PriceSummaryDetails => {
  const cancellation =
    details?.actions?.cancellation ??
    details?.services?.[0]?.cancellation ??
    {};
  const currency = cancellation?.currency ?? 'AED';

  return {
    title: 'Refund details',
    lines: [
      {
        label: 'Paid amount',
        value: formatCurrency(details?.pricing?.totalAmount, currency),
      },
      {
        label: 'Cancellation charges',
        value: formatCurrency(cancellation?.chargeAmount, currency),
      },
    ],
    totalLabel: 'Refundable amount',
    totalValue: formatCurrency(cancellation?.refundAmount, currency),
  };
};

const getRescheduleAction = (details: any) =>
  details?.actions?.reschedule ?? details?.services?.[0]?.reschedule ?? {};

// Amount the user must pay to reschedule (0 when no charge applies).
export const getReschedulePayable = (details: any): number => {
  const reschedule = getRescheduleAction(details);
  const chargeAmount = Number(reschedule?.chargeAmount ?? 0);
  const serviceFee = Number(reschedule?.serviceFee ?? 0);
  const totalPayable = Number(
    reschedule?.totalPayable ?? chargeAmount + serviceFee,
  );

  return Number.isFinite(totalPayable) && totalPayable > 0 ? totalPayable : 0;
};

export const getRescheduleChargesFromDetails = (
  details: any,
): PriceSummaryDetails => {
  const reschedule = getRescheduleAction(details);
  const currency = reschedule?.currency ?? 'AED';
  const chargeAmount = Number(reschedule?.chargeAmount ?? 0);
  const serviceFee = Number(reschedule?.serviceFee ?? 0);
  const totalPayable = Number(
    reschedule?.totalPayable ?? chargeAmount + serviceFee,
  );

  return {
    title: 'Reschedule Summary',
    lines: [
      {
        label: 'Reschedule Charge',
        value: formatCurrency(chargeAmount, currency),
      },
      {
        label: 'Service Fee',
        value: formatCurrency(serviceFee, currency),
      },
    ],
    totalLabel: 'Total amount',
    totalValue: formatCurrency(totalPayable, currency),
  };
};

// Build the reschedule summary from the reschedule-confirmation-preview API's
// `charges` object (computed by the backend for the exact chosen slot).
export const getRescheduleChargesFromPreview = (
  charges: any,
): PriceSummaryDetails => {
  const currency = charges?.currency ?? 'AED';
  const chargeAmount = Number(
    charges?.rescheduleCharge ?? charges?.chargeAmount ?? 0,
  );
  const serviceFee = Number(charges?.serviceFee ?? 0);
  const totalPayable = Number(
    charges?.totalPayable ?? charges?.totalAmount ?? chargeAmount + serviceFee,
  );

  return {
    title: 'Reschedule Summary',
    lines: [
      {
        label: 'Reschedule Charge',
        value: formatCurrency(chargeAmount, currency),
      },
      {
        label: 'Service Fee',
        value: formatCurrency(serviceFee, currency),
      },
    ],
    totalLabel: 'Total amount',
    totalValue: formatCurrency(totalPayable, currency),
  };
};

// NOTE: field names below are best-effort against the booking-details response.
// Confirm them against a real cancelled/rescheduled booking payload.
const isCancelledService = (service: any) => {
  // The authoritative flag is `cancellationDetails.cancelled` on the service.
  // The `cancellation` object is only a policy preview present on every service
  // (it describes what a refund WOULD be), so it must not drive this check.
  if (service?.cancellationDetails?.cancelled === true) {
    return true;
  }
  const status = String(service?.status ?? service?.slotStatus ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  return status.includes('CANCEL');
};

const isRescheduledService = (service: any) => {
  // The authoritative flag is `rescheduleDetails.rescheduled` on the service.
  if (service?.rescheduleDetails?.rescheduled === true) {
    return true;
  }
  const status = String(service?.status ?? service?.slotStatus ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  return (
    status.includes('RESCHEDUL') ||
    !!service?.reschedule?.newSlot ||
    !!service?.rescheduledFrom ||
    !!service?.previousSlot
  );
};

const getServiceName = (service: any) =>
  String(service?.packageName ?? service?.serviceName ?? 'Service');

const getSlotText = (slot: any) => {
  if (!slot) {
    return '';
  }
  return formatSlotTiming(slot);
};

export const getRefundDetails = (details: any): RefundDetails => {
  const services = Array.isArray(details?.services) ? details.services : [];
  const currency = details?.actions?.cancellation?.currency ?? 'AED';

  const lines: RefundServiceLine[] = services
    .filter(isCancelledService)
    .map((service: any) => {
      const cancellation =
        service?.cancellationDetails ??
        service?.cancellation ??
        service?.refund ??
        {};
      return {
        name: getServiceName(service),
        // What the customer actually paid for this package, i.e. inclusive of
        // VAT. Read from service.cancellation explicitly — the `cancellation`
        // above resolves to cancellationDetails first, which doesn't carry
        // packagePriceWithVat. Falls back to the pre-VAT price if absent.
        price: formatCurrency(
          service?.cancellation?.packagePriceWithVat ??
            cancellation?.packagePriceWithVat ??
            service?.ourPrice ??
            cancellation?.paidAmount ??
            cancellation?.amount,
          currency,
        ),
        cancellationCharge: formatNegativeCurrency(
          cancellation?.chargeAmount ?? cancellation?.cancellationCharge,
          currency,
        ),
        serviceFee: formatNegativeCurrency(
          cancellation?.serviceFee ?? cancellation?.serviceCharge,
          currency,
        ),
        refundLabel: 'Refund Amount',
        refundAmount: formatCurrency(cancellation?.refundAmount, currency),
      };
    });

  // Sum the per-service refund amounts so partial cancellations total correctly,
  // falling back to the booking-level action value.
  const refundTotal = lines.reduce((sum, line) => {
    const value =
      Number(String(line.refundAmount).replace(/[^0-9.]/g, '')) || 0;
    return sum + value;
  }, 0);

  return {
    services: lines,
    totalLabel: 'Total Refund',
    totalValue: formatCurrency(
      refundTotal ||
        details?.actions?.cancellation?.refundAmount ||
        details?.pricing?.totalRefund,
      currency,
    ),
  };
};

export const getRescheduleSlotPricing = (
  details: any,
): RescheduleSlotPricing => {
  const services = Array.isArray(details?.services) ? details.services : [];
  const currency = details?.actions?.reschedule?.currency ?? 'AED';

  const lines: ReschedulePricingLine[] = services
    .filter(isRescheduledService)
    .map((service: any) => {
      const reschedule =
        service?.rescheduleDetails ?? service?.reschedule ?? {};
      const rescheduleCharge = Number(
        reschedule?.chargeAmount ?? reschedule?.rescheduleCharge ?? 0,
      );
      const serviceFee = Number(
        reschedule?.serviceFee ?? reschedule?.serviceCharge ?? 0,
      );
      return {
        name: getServiceName(service),
        oldSlot: getSlotText(
          reschedule?.previousSlot ?? service?.previousSlot ?? service?.oldSlot,
        ),
        newSlot: getSlotText(
          reschedule?.currentSlot ??
            reschedule?.newSlot ??
            service?.currentSlot ??
            service?.slots?.[0],
        ),
        rescheduleCharge: formatCurrency(rescheduleCharge, currency),
        serviceFee: formatCurrency(serviceFee, currency),
        totalLabel: 'Total amount',
        totalValue: formatCurrency(
          reschedule?.totalPaid ??
            reschedule?.totalAmount ??
            rescheduleCharge + serviceFee,
          currency,
        ),
      };
    });

  const total = lines.reduce((sum, line) => {
    const value = Number(String(line.totalValue).replace(/[^0-9.]/g, '')) || 0;
    return sum + value;
  }, 0);

  return {
    services: lines,
    totalLabel: 'Total amount',
    totalValue: formatCurrency(total, currency),
  };
};

export const BOOKING_PACKAGE_PAGE_SIZE = 1;
