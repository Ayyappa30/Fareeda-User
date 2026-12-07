import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';
type BookingApiTab = 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export type BookingServiceItem = {
  name: string;
  displayStatus?: string;
};

export type BookingCoordinate = {
  latitude: number;
  longitude: number;
};

export type BookingCard = {
  id: string;
  bookingId: string;
  status: BookingStatus;
  isStaffOnTheWay?: boolean;
  liveTrackingEnabled?: boolean;
  isTodayBooking?: boolean;
  slotLabel: string;
  slotTiming: string;
  orderNumber: string;
  price: string;
  packageCount: string;
  serviceCount: string;
  services: BookingServiceItem[];
  summary: Record<BookingStatus, string>;
  assignedStaffs?: string[];
  contactNumber?: string;
  staffPhone?: string;
  orderStatus?: string;
  displayStatus?: string;
  staffCoordinate?: BookingCoordinate | null;
  customerCoordinate?: BookingCoordinate | null;
  slotId?: string | number | null;
};

type BookingCallbackPayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetBookingsPayload = BookingCallbackPayload & {
  limit?: number;
  page?: number;
  status?: BookingStatus;
};

type GetBookingDetailsPayload = BookingCallbackPayload & {
  bookingId: string | number;
};

type RescheduleBookingPayload = BookingCallbackPayload & {
  bookingId: string | number;
  data?: any;
};

type CancelBookingPackagePayload = BookingCallbackPayload & {
  bookingId: string | number;
  orderItemId: string | number;
  data?: any;
};

// All-or-nothing: if any selected package can't be cancelled, the server
// cancels none of them and names the offending package in `message`.
type CancelBookingPackagesPayload = BookingCallbackPayload & {
  bookingId: string | number;
  orderItemIds: Array<string | number>;
};

type GetPackageCancellationDetailsPayload = BookingCallbackPayload & {
  bookingId: string | number;
  orderItemId: string | number;
};

type BookingReviewStaffRating = {
  staffId: string | number;
  rating: number;
  comment?: string;
};

type SubmitBookingReviewPayload = BookingCallbackPayload & {
  bookingId: string | number;
  orderItemId: string | number;
  data: {
    rating: number;
    comment: string;
    staffRatings?: BookingReviewStaffRating[];
  };
};

type BookingPageState = {
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  page: number;
};

interface BookingState {
  bookingDetails: any;
  bookingsByStatus: Record<BookingStatus, BookingCard[]>;
  cancelBookingPackageIsLoading: boolean;
  cancelBookingPackagesIsLoading: boolean;
  error: string;
  getBookingDetailsIsLoading: boolean;
  pagesByStatus: Record<BookingStatus, BookingPageState>;
  rescheduleBookingIsLoading: boolean;
  submitBookingReviewIsLoading: boolean;
}

const BOOKING_STATUSES: BookingStatus[] = [
  'upcoming',
  'completed',
  'cancelled',
];
const BOOKING_API_TABS: Record<BookingStatus, BookingApiTab> = {
  upcoming: 'UPCOMING',
  completed: 'COMPLETED',
  cancelled: 'CANCELLED',
};

const initialPageState: BookingPageState = {
  hasMore: true,
  isLoading: false,
  isLoadingMore: false,
  page: 0,
};

const initialState: BookingState = {
  bookingDetails: null,
  bookingsByStatus: {
    upcoming: [],
    completed: [],
    cancelled: [],
  },
  cancelBookingPackageIsLoading: false,
  cancelBookingPackagesIsLoading: false,
  error: '',
  getBookingDetailsIsLoading: false,
  rescheduleBookingIsLoading: false,
  submitBookingReviewIsLoading: false,
  pagesByStatus: {
    upcoming: { ...initialPageState },
    completed: { ...initialPageState },
    cancelled: { ...initialPageState },
  },
};

const isSuccessStatus = (status?: number) =>
  !!status && status >= 200 && status < 300;

const normalizeStatus = (value: any): BookingStatus => {
  const normalized = String(value ?? '')
    .toLowerCase()
    .replace(/_/g, '');

  if (
    normalized.includes('complete') ||
    normalized.includes('done') ||
    normalized.includes('finished')
  ) {
    return 'completed';
  }

  if (
    normalized.includes('cancel') ||
    normalized.includes('reject') ||
    normalized.includes('void')
  ) {
    return 'cancelled';
  }

  return 'upcoming';
};

const statusLooksStaffOnTheWay = (value: any) => {
  const normalized = String(value ?? '')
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

const getBookingApiTab = (status: BookingStatus): BookingApiTab =>
  BOOKING_API_TABS[status];

const getBookingItems = (responseData: any) => {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData?.data)) {
    return responseData.data;
  }

  if (Array.isArray(responseData?.data?.data)) {
    return responseData.data.data;
  }

  if (Array.isArray(responseData?.bookings)) {
    return responseData.bookings;
  }

  if (Array.isArray(responseData?.data?.bookings)) {
    return responseData.data.bookings;
  }

  if (Array.isArray(responseData?.items)) {
    return responseData.items;
  }

  if (Array.isArray(responseData?.data?.items)) {
    return responseData.data.items;
  }

  return [];
};

const getBookingMeta = (responseData: any) =>
  responseData?.meta ??
  responseData?.data?.meta ??
  responseData?.pagination ??
  responseData?.data?.pagination ??
  responseData?.data ??
  {};

const buildSummary = (
  status: BookingStatus,
  itemSummary: any,
): Record<BookingStatus, string> => ({
  upcoming: `${Number(
    itemSummary?.slotStatusCount?.upcoming ??
      itemSummary?.upcoming ??
      itemSummary?.slotStatusCount?.inProgress ??
      itemSummary?.slotStatusCount?.pending ??
      itemSummary?.inProgress ??
      itemSummary?.pending ??
      (status === 'upcoming' ? 1 : 0),
  )} - Upcoming`,
  completed: `${Number(
    itemSummary?.slotStatusCount?.completed ??
      itemSummary?.completed ??
      itemSummary?.slotStatusCount?.done ??
      itemSummary?.done ??
      (status === 'completed' ? 1 : 0),
  )} - Completed`,
  cancelled: `${Number(
    itemSummary?.slotStatusCount?.cancelled ??
      itemSummary?.cancelled ??
      itemSummary?.slotStatusCount?.canceled ??
      itemSummary?.canceled ??
      (status === 'cancelled' ? 1 : 0),
  )} - Cancelled`,
});

const formatCountLabel = (value: any, fallbackLabel: string) => {
  if (value === undefined || value === null || value === '') {
    return `0 - ${fallbackLabel}`;
  }

  if (typeof value === 'string' && value.includes(fallbackLabel)) {
    return value;
  }

  return `${value} - ${fallbackLabel}`;
};

const formatPrice = (value: any, currency = 'AED') => {
  if (value === undefined || value === null || value === '') {
    return `${currency} 0`;
  }

  const raw = String(value);
  return raw.toLowerCase().includes(currency.toLowerCase())
    ? raw
    : `${currency} ${raw}`;
};

const formatTimeLabel = (value: any) => {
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

const formatDateLabel = (value: any) => {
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

const getBookingDateValue = (item: any) =>
  item?.slotLabelDate ??
  item?.nextSlot?.slotDate ??
  item?.bookingDate ??
  item?.slotDate ??
  item?.date ??
  '';

const getDateKey = (value: any) => {
  if (!value) {
    return '';
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 10);
  }

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

const isTodayDate = (value: any) => {
  const today = new Date();

  return getDateKey(value) === getDateKey(today);
};

const formatSlotTiming = (item: any) => {
  const nextSlotTime =
    item?.nextSlot?.startTime && item?.nextSlot?.endTime
      ? `${formatTimeLabel(item.nextSlot.startTime)}-${formatTimeLabel(
          item.nextSlot.endTime,
        )}`
      : undefined;
  const explicitTiming =
    item?.slotTiming ??
    item?.nextSlot?.slotTiming ??
    item?.bookingSlot ??
    item?.slot ??
    item?.timeSlot ??
    item?.scheduleSlot;

  if (explicitTiming) {
    return String(explicitTiming);
  }

  const datePart = getBookingDateValue(item);
  const timePart =
    item?.slotLabelTime ??
    nextSlotTime ??
    item?.bookingTime ??
    item?.slotTime ??
    item?.time ??
    '';
  const combined = [formatDateLabel(datePart), timePart]
    .filter(Boolean)
    .join(' | ');

  return combined || 'Not scheduled';
};

const toBookingCoordinate = (lat: any, lng: any): BookingCoordinate | null => {
  const latitude = Number(lat);
  const longitude = Number(lng);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    (latitude === 0 && longitude === 0)
  ) {
    return null;
  }

  return { latitude, longitude };
};

// Staff (van) location for the tracking preview, from the first assigned staff.
const getStaffCoordinate = (item: any): BookingCoordinate | null => {
  const staff =
    (Array.isArray(item?.assignedStaff) ? item.assignedStaff[0] : null) ??
    (Array.isArray(item?.nextSlot?.assignedStaff)
      ? item.nextSlot.assignedStaff[0]
      : null);

  return toBookingCoordinate(staff?.staffLatitude, staff?.staffLongitude);
};

// Destination (customer address) for the tracking preview.
const getCustomerCoordinate = (item: any): BookingCoordinate | null =>
  toBookingCoordinate(item?.address?.latitude, item?.address?.longitude);

const formatServiceItems = (item: any): BookingServiceItem[] => {
  const rawPackages = item?.packages ?? item?.packageNames ?? item?.items ?? [];
  // Each package carries its own displayStatus; fall back to the booking-level
  // status when a package (or a plain-string entry) has none.
  const fallbackStatus = String(
    item?.displayStatus ?? item?.orderStatus ?? item?.status ?? '',
  ).trim();

  if (Array.isArray(rawPackages)) {
    const items = rawPackages
      .map((packageItem: any) => {
        const name = String(
          packageItem?.primaryPackageName ??
            packageItem?.packageName ??
            packageItem?.name ??
            packageItem ??
            '',
        ).trim();

        if (!name) {
          return null;
        }

        return {
          name,
          displayStatus: String(
            packageItem?.displayStatus ??
              packageItem?.status ??
              fallbackStatus ??
              '',
          ).trim(),
        };
      })
      .filter(Boolean) as BookingServiceItem[];

    if (items.length > 0) {
      return items;
    }
  }

  const primaryName = String(item?.primaryPackageName ?? '').trim();
  return primaryName
    ? [{ name: primaryName, displayStatus: fallbackStatus }]
    : [];
};

// Status values that mean a package/slot is the one currently being serviced.
const isActiveServiceStatus = (value: any) => {
  const status = String(value ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  return (
    status.includes('IN_PROGRESS') ||
    status.includes('RIDE_STARTED') ||
    status.includes('ON_THE_WAY') ||
    status.includes('LOCATION_REACHED') ||
    status.includes('SERVICE_IN_PROGRESS') ||
    status.includes('SERVICE_STARTED')
  );
};

// The in-progress card must show only the staff for the ACTIVE package/slot, not
// everyone assigned to the whole booking. Returns the object whose
// `assignedStaff` should be read (active slot → active package → the booking as
// a fallback for non-in-progress bookings).
const getActiveStaffSource = (item: any) => {
  const packages = Array.isArray(item?.packages) ? item.packages : [];
  const activePackage = packages.find(
    (pkg: any) =>
      isActiveServiceStatus(pkg?.displayStatus) ||
      isActiveServiceStatus(pkg?.status) ||
      (Array.isArray(pkg?.slots) &&
        pkg.slots.some((slot: any) => isActiveServiceStatus(slot?.status))),
  );

  if (!activePackage) {
    return item;
  }

  const activeSlot = Array.isArray(activePackage?.slots)
    ? activePackage.slots.find((slot: any) =>
        isActiveServiceStatus(slot?.status),
      )
    : null;

  if (
    activeSlot &&
    Array.isArray(activeSlot?.assignedStaff) &&
    activeSlot.assignedStaff.length > 0
  ) {
    return activeSlot;
  }

  return activePackage;
};

// Collect the staff assigned to EVERY in-progress slot of the booking (a
// subscription can have several slots; only the started one(s) are in progress).
// Slots are gathered from allSlots / each package's slots / nextSlot, de-duped by
// slotId, filtered to active statuses, then their staff de-duped by staffId/name.
const getInProgressSlotStaffs = (item: any) => {
  const slotById = new Map<string, any>();
  const collectSlots = (slots: any) => {
    if (!Array.isArray(slots)) {
      return;
    }
    slots.forEach((slot: any) => {
      if (!slot) {
        return;
      }
      const key = String(slot?.slotId ?? slot?.id ?? JSON.stringify(slot));
      if (!slotById.has(key)) {
        slotById.set(key, slot);
      }
    });
  };

  collectSlots(item?.allSlots);
  if (Array.isArray(item?.packages)) {
    item.packages.forEach((pkg: any) => collectSlots(pkg?.slots));
  }
  if (item?.nextSlot) {
    collectSlots([item.nextSlot]);
  }

  const staffs: any[] = [];
  const seenStaff = new Set<string>();
  const addStaff = (staffList: any) => {
    (Array.isArray(staffList) ? staffList : []).forEach((staff: any) => {
      const staffKey = String(
        staff?.staffId ?? staff?.staffName ?? staff?.name ?? staff ?? '',
      ).trim();
      if (staffKey && !seenStaff.has(staffKey)) {
        seenStaff.add(staffKey);
        staffs.push(staff);
      }
    });
  };

  // Staff attached directly to the in-progress slot(s).
  Array.from(slotById.values())
    .filter(
      slot =>
        isActiveServiceStatus(slot?.status) ||
        isActiveServiceStatus(slot?.displayStatus),
    )
    .forEach(slot => addStaff(slot?.assignedStaff ?? slot?.assignedStaffs));

  // Some list responses carry the crew at package level rather than per slot.
  // When the in-progress slot(s) had none, fall back to the ACTIVE package's
  // staff only — still scoped to the in-progress package, never the whole
  // booking (which is what showed every staff member before).
  if (staffs.length === 0 && Array.isArray(item?.packages)) {
    item.packages
      .filter(
        (pkg: any) =>
          isActiveServiceStatus(pkg?.displayStatus) ||
          isActiveServiceStatus(pkg?.status) ||
          (Array.isArray(pkg?.slots) &&
            pkg.slots.some((slot: any) => isActiveServiceStatus(slot?.status))),
      )
      .forEach((pkg: any) =>
        addStaff(pkg?.assignedStaff ?? pkg?.assignedStaffs),
      );
  }

  return staffs;
};

const formatAssignedStaffs = (item: any) => {
  const rawStaffs =
    item?.assignedStaffs ??
    item?.staffs ??
    item?.staff ??
    item?.assignedStaff ??
    [];

  if (!Array.isArray(rawStaffs)) {
    return [];
  }

  // De-dupe the crew: a subscription lumps every slot's staff at booking level
  // (the same person appears once per slot), so show each staff only once —
  // keyed by staffId when present, otherwise by name.
  const seen = new Set<string>();
  const names: string[] = [];

  rawStaffs.forEach((staff: any) => {
    const name = String(
      staff?.name ?? staff?.staffName ?? staff?.fullName ?? staff ?? '',
    ).trim();

    if (!name) {
      return;
    }

    const dedupeKey =
      staff?.staffId !== undefined && staff?.staffId !== null
        ? `id:${staff.staffId}`
        : `name:${name.toLowerCase()}`;

    if (!seen.has(dedupeKey)) {
      seen.add(dedupeKey);
      names.push(name);
    }
  });

  return names;
};

// The assigned staff's phone number, used by the "Call" button on the
// staff-on-the-way (in-progress) card.
const getStaffPhone = (item: any) => {
  const rawStaffs =
    item?.assignedStaff ??
    item?.assignedStaffs ??
    item?.staffs ??
    item?.staff ??
    [];

  if (!Array.isArray(rawStaffs)) {
    return '';
  }

  const staffWithPhone = rawStaffs.find(
    (staff: any) => staff?.phone ?? staff?.mobileNumber ?? staff?.contactNumber,
  );

  return String(
    staffWithPhone?.phone ??
      staffWithPhone?.mobileNumber ??
      staffWithPhone?.contactNumber ??
      '',
  ).trim();
};

export const mapBookingItem = (
  item: any,
  fallbackStatus: BookingStatus,
  index: number,
): BookingCard => {
  const status = normalizeStatus(
    item?.status ?? item?.bookingStatus ?? item?.orderStatus ?? fallbackStatus,
  );
  // Staff shown on the in-progress card come from the active package/slot only.
  const activeStaffSource = getActiveStaffSource(item);
  // Prefer the staff of the in-progress slot(s) when the slots carry their own
  // assignedStaff — a subscription lumps all slots' staff at booking level, but
  // the card must show only the staff for the slot(s) currently in progress.
  const inProgressSlotStaffs = getInProgressSlotStaffs(item);
  const id = String(
    item?.id ??
      item?.bookingId ??
      item?.orderId ??
      item?._id ??
      `${status}-${index}`,
  );
  const summary = buildSummary(status, item?.summary);
  const orderId = String(
    item?.orderNumber ??
      item?.orderNo ??
      item?.orderCode ??
      item?.bookingCode ??
      id,
  );
  const explicitStaffOnTheWay =
    item?.isStaffOnTheWay ??
    item?.staffOnTheWay ??
    item?.isOngoing ??
    item?.ongoing;
  const timelineItems = [
    ...(Array.isArray(item?.timeline) ? item.timeline : []),
    ...(Array.isArray(item?.timelines) ? item.timelines : []),
    ...(Array.isArray(item?.nextSlot?.timeline) ? item.nextSlot.timeline : []),
  ];
  // The in-progress slot is NOT always `nextSlot` — that points at the first
  // upcoming visit. In a multi-package booking the started ride can live in
  // allSlots[] or packages[].slots[] (e.g. package 2 is RIDE_STARTED while
  // package 1 is still upcoming). Scan those too, or the tracking map is missed.
  const anySlotLooksOnTheWay =
    (Array.isArray(item?.allSlots) &&
      item.allSlots.some(
        (slot: any) =>
          statusLooksStaffOnTheWay(slot?.status) ||
          statusLooksStaffOnTheWay(slot?.displayStatus),
      )) ||
    (Array.isArray(item?.packages) &&
      item.packages.some(
        (pkg: any) =>
          statusLooksStaffOnTheWay(pkg?.status) ||
          statusLooksStaffOnTheWay(pkg?.displayStatus) ||
          (Array.isArray(pkg?.slots) &&
            pkg.slots.some(
              (slot: any) =>
                statusLooksStaffOnTheWay(slot?.status) ||
                statusLooksStaffOnTheWay(slot?.displayStatus),
            )),
      ));
  const statusLooksOnTheWay =
    statusLooksStaffOnTheWay(item?.assignmentStatus) ||
    statusLooksStaffOnTheWay(item?.nextSlot?.status) ||
    statusLooksStaffOnTheWay(item?.slotStatus) ||
    statusLooksStaffOnTheWay(item?.currentStatus) ||
    anySlotLooksOnTheWay ||
    timelineItems.some((timelineItem: any) =>
      statusLooksStaffOnTheWay(timelineItem?.status),
    );
  const isStaffOnTheWay = Boolean(explicitStaffOnTheWay ?? statusLooksOnTheWay);
  // Live tracking is per-package on the API; the list card shows one map for the
  // booking, so enable it when the booking (or any of its packages) allows live
  // tracking — matching the booking-details gate.
  const liveTrackingEnabled = Boolean(
    item?.liveTrackingEnabled ??
      item?.liveTrack ??
      (Array.isArray(item?.packages)
        ? item.packages.some((pkg: any) => pkg?.liveTrackingEnabled)
        : undefined),
  );

  return {
    id,
    bookingId: id,
    status,
    isStaffOnTheWay,
    liveTrackingEnabled,
    isTodayBooking:
      status === 'upcoming' && isTodayDate(getBookingDateValue(item)),
    slotLabel: String(
      item?.slotLabel ??
        item?.bookingLabel ??
        item?.label ??
        (status === 'completed'
          ? 'Completed on'
          : status === 'cancelled'
          ? 'Cancelled slot'
          : 'Upcoming booked slot'),
    ),
    slotTiming: formatSlotTiming(item),
    orderNumber: orderId.startsWith('Order #') ? orderId : `Order #${orderId}`,
    price: formatPrice(
      item?.price ?? item?.amount ?? item?.totalAmount ?? item?.totalPrice,
      item?.currency ?? 'AED',
    ),
    packageCount: formatCountLabel(
      item?.packageCount ?? item?.packagesCount,
      'Packages',
    ),
    serviceCount: formatCountLabel(
      item?.serviceCount ?? item?.servicesCount,
      'Services',
    ),
    services: formatServiceItems(item),
    summary,
    assignedStaffs:
      inProgressSlotStaffs.length > 0
        ? formatAssignedStaffs({ assignedStaff: inProgressSlotStaffs })
        : formatAssignedStaffs(activeStaffSource),
    contactNumber:
      item?.contactNumber ??
      item?.phoneNumber ??
      item?.mobileNumber ??
      item?.customerPhone,
    staffPhone: getStaffPhone(activeStaffSource),
    orderStatus: String(item?.orderStatus ?? item?.bookingStatus ?? '').trim(),
    displayStatus: String(
      item?.displayStatus ?? item?.orderStatus ?? item?.status ?? '',
    ).trim(),
    staffCoordinate: getStaffCoordinate(activeStaffSource),
    customerCoordinate: getCustomerCoordinate(item),
    // Slot id for the active slot, used to subscribe to the live-tracking
    // socket topic (/topic/bookings/{bookingId}/slots/{slotId}).
    slotId:
      item?.nextSlot?.slotId ??
      (Array.isArray(item?.allSlots) ? item.allSlots[0]?.slotId : undefined) ??
      (Array.isArray(item?.slots) ? item.slots[0]?.slotId : undefined) ??
      item?.slotId ??
      null,
  };
};

const getHasMore = (
  responseData: any,
  page: number,
  limit: number,
  itemsLength: number,
) => {
  const meta = getBookingMeta(responseData);

  if (typeof meta?.hasMore === 'boolean') {
    return meta.hasMore;
  }

  if (typeof meta?.hasNextPage === 'boolean') {
    return meta.hasNextPage;
  }

  if (typeof meta?.page === 'number' && typeof meta?.totalPages === 'number') {
    return meta.page < meta.totalPages - 1;
  }

  if (typeof meta?.totalPages === 'number') {
    return page < meta.totalPages - 1;
  }

  const totalItems = meta?.total ?? meta?.totalElements ?? meta?.count;

  if (typeof totalItems === 'number') {
    return (page + 1) * limit < totalItems;
  }

  return itemsLength >= limit;
};

export const getBookingsRequest: any = createAsyncThunk(
  'booking/getBookingsRequest',
  async (payload: GetBookingsPayload | undefined, thunkAPI) => {
    try {
      const page = payload?.page ?? 0;
      const limit = payload?.limit ?? 10;
      const status = normalizeStatus(payload?.status ?? 'upcoming');
      const params: Record<string, string | number> = {
        page,
        size: limit,
        tab: getBookingApiTab(status),
      };

      console.log('GET_BOOKINGS_REQUEST ===>', {
        endpoint: API_END_POINTS.getBookings,
        params,
      });

      const response: any = await APIKit().get(API_END_POINTS.getBookings, {
        params,
      });

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        const responseItems = getBookingItems(responseData);
        const normalizedItems = responseItems.map((item: any, index: number) =>
          mapBookingItem(item, status, index),
        );
        const parsedMeta = getBookingMeta(responseData);
        const hasMore = getHasMore(
          responseData,
          page,
          limit,
          responseItems.length,
        );

        payload?.callBack?.(responseData);

        return {
          hasMore,
          items: normalizedItems.filter(
            (item: BookingCard) => item.status === status,
          ),
          page,
          pageSize: limit,
          status,
          total: parsedMeta?.total ?? parsedMeta?.count ?? undefined,
        };
      }

      const message = response?.data?.message ?? 'Failed to fetch bookings';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getBookingDetailsRequest: any = createAsyncThunk(
  'booking/getBookingDetailsRequest',
  async (payload: GetBookingDetailsPayload, thunkAPI) => {
    try {
      console.log('GET_BOOKING_DETAILS_REQUEST ===>', {
        endpoint: API_END_POINTS.getBookingDetails(payload.bookingId),
        bookingId: payload.bookingId,
      });

      const response: any = await APIKit().get(
        API_END_POINTS.getBookingDetails(payload.bookingId),
      );

      console.log(
        'GET_BOOKING_DETAILS_RESPONSE ===>',
        JSON.stringify(response?.data, null, 2),
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        const bookingDetails = responseData?.data ?? responseData;

        payload?.callBack?.(bookingDetails);
        return bookingDetails;
      }

      const message =
        response?.data?.message ?? 'Failed to fetch booking details';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const rescheduleBookingRequest: any = createAsyncThunk(
  'booking/rescheduleBookingRequest',
  async (payload: RescheduleBookingPayload, thunkAPI) => {
    try {
      console.log('RESCHEDULE_BOOKING_REQUEST ===>', {
        endpoint: API_END_POINTS.rescheduleBooking(payload.bookingId),
        data: payload.data,
      });

      const response: any = await APIKit().patch(
        API_END_POINTS.rescheduleBooking(payload.bookingId),
        payload.data ?? {},
      );

      console.log(
        'RESCHEDULE_BOOKING_RESPONSE ===>',
        JSON.stringify(response?.data, null, 2),
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? responseData;
      }

      const message = response?.data?.message ?? 'Failed to reschedule booking';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const cancelBookingPackageRequest: any = createAsyncThunk(
  'booking/cancelBookingPackageRequest',
  async (payload: CancelBookingPackagePayload, thunkAPI) => {
    try {
      const response: any = await APIKit().patch(
        API_END_POINTS.cancelBookingPackage(
          payload.bookingId,
          payload.orderItemId,
        ),
        payload.data ?? {},
      );

      console.log('CANCEL_BOOKING_PACKAGE_RESPONSE ===>', {
        status: response?.status,
        data: response?.data,
      });

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? responseData;
      }

      const message =
        response?.data?.message ?? 'Failed to cancel booking package';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      console.log('CANCEL_BOOKING_PACKAGE_ERROR ===>', {
        status: error?.response?.status,
        data: error?.response?.data,
        message: error?.message,
      });
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

// Cancel several packages of one booking in a single all-or-nothing request
// (API guide §3.2). On rejection nothing is cancelled and the message already
// names the offending package — the caller keeps the selection on screen and
// shows that exact message rather than a generic failure.
export const cancelBookingPackagesRequest: any = createAsyncThunk(
  'booking/cancelBookingPackagesRequest',
  async (payload: CancelBookingPackagesPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().patch(
        API_END_POINTS.cancelBookingPackages(payload.bookingId),
        { orderItemIds: payload.orderItemIds },
      );

      console.log('CANCEL_BOOKING_PACKAGES_RESPONSE ===>', {
        status: response?.status,
        data: response?.data,
      });

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? responseData;
      }

      const message =
        response?.data?.message ?? 'Failed to cancel the selected packages';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      console.log('CANCEL_BOOKING_PACKAGES_ERROR ===>', {
        status: error?.response?.status,
        data: error?.response?.data,
        message: error?.message,
      });
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

// Package-level cancellation preview: charges/refund for cancelling ONE
// package, fetched when the cancel sheet opens so the refund figures shown
// there come from the server rather than being derived from booking details.
export const getPackageCancellationDetailsRequest: any = createAsyncThunk(
  'booking/getPackageCancellationDetailsRequest',
  async (payload: GetPackageCancellationDetailsPayload, thunkAPI) => {
    const endpoint = API_END_POINTS.packageCancellationDetails(
      payload.bookingId,
      payload.orderItemId,
    );

    console.log('PACKAGE_CANCELLATION_REQUEST ===>', {
      endpoint,
      bookingId: payload.bookingId,
      orderItemId: payload.orderItemId,
    });

    try {
      const response: any = await APIKit().get(endpoint);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        const cancellationDetails = responseData?.data ?? responseData;

        console.log('PACKAGE_CANCELLATION_RESPONSE ===>', {
          status: response?.status,
          packageName: cancellationDetails?.packageName,
          cancellation: cancellationDetails?.actions?.cancellation,
          cancellationDetails,
        });

        payload.callBack?.(cancellationDetails);
        return cancellationDetails;
      }

      const message =
        response?.data?.message ?? 'Failed to fetch cancellation details';
      console.log('PACKAGE_CANCELLATION_FAILED ===>', {
        status: response?.status,
        message,
        data: response?.data,
      });
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      console.log('PACKAGE_CANCELLATION_ERROR ===>', {
        status: error?.response?.status,
        data: error?.response?.data,
        message: error?.message,
      });
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const submitBookingReviewRequest: any = createAsyncThunk(
  'booking/submitBookingReviewRequest',
  async (payload: SubmitBookingReviewPayload, thunkAPI) => {
    try {
      const endpoint = API_END_POINTS.submitPackageReview(
        payload.bookingId,
        payload.orderItemId,
      );

      console.log('SUBMIT_PACKAGE_REVIEW_REQUEST ===>', {
        endpoint,
        bookingId: payload.bookingId,
        orderItemId: payload.orderItemId,
        payload: payload.data,
      });

      const response: any = await APIKit().post(endpoint, payload.data);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? responseData;
      }

      const message =
        response?.data?.message ?? 'Failed to submit booking review';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    resetBookingState: state => {
      state.error = '';

      BOOKING_STATUSES.forEach(status => {
        state.bookingsByStatus[status] = [];
        state.pagesByStatus[status] = { ...initialPageState };
      });
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getBookingsRequest.pending, (state, action) => {
        const status = normalizeStatus(action.meta.arg?.status);
        const page = Number(action.meta.arg?.page ?? 0);

        state.error = '';
        state.pagesByStatus[status].isLoading = page <= 0;
        state.pagesByStatus[status].isLoadingMore = page > 0;
      })
      .addCase(getBookingsRequest.fulfilled, (state, action) => {
        const { hasMore, items, page, status } = action.payload as {
          hasMore: boolean;
          items: BookingCard[];
          page: number;
          status: BookingStatus;
        };
        const currentItems = state.bookingsByStatus[status];
        const nextItems = page <= 0 ? [] : [...currentItems];
        const existingIds = new Set(nextItems.map(item => item.id));

        items.forEach(item => {
          if (!existingIds.has(item.id)) {
            nextItems.push(item);
            existingIds.add(item.id);
          }
        });

        state.bookingsByStatus[status] = nextItems;
        state.pagesByStatus[status].page = page;
        state.pagesByStatus[status].hasMore = hasMore;
        state.pagesByStatus[status].isLoading = false;
        state.pagesByStatus[status].isLoadingMore = false;
      })
      .addCase(getBookingsRequest.rejected, (state, action) => {
        const status = normalizeStatus(action.meta.arg?.status);

        state.pagesByStatus[status].isLoading = false;
        state.pagesByStatus[status].isLoadingMore = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch bookings';
      })
      .addCase(getBookingDetailsRequest.pending, state => {
        state.error = '';
        state.getBookingDetailsIsLoading = true;
      })
      .addCase(getBookingDetailsRequest.fulfilled, (state, action) => {
        state.bookingDetails = action.payload;
        state.getBookingDetailsIsLoading = false;
      })
      .addCase(getBookingDetailsRequest.rejected, (state, action) => {
        state.getBookingDetailsIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch booking details';
      })
      .addCase(rescheduleBookingRequest.pending, state => {
        state.error = '';
        state.rescheduleBookingIsLoading = true;
      })
      .addCase(rescheduleBookingRequest.fulfilled, state => {
        state.rescheduleBookingIsLoading = false;
      })
      .addCase(rescheduleBookingRequest.rejected, (state, action) => {
        state.rescheduleBookingIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to reschedule booking';
      })
      .addCase(cancelBookingPackageRequest.pending, state => {
        state.error = '';
        state.cancelBookingPackageIsLoading = true;
      })
      .addCase(cancelBookingPackageRequest.fulfilled, state => {
        state.cancelBookingPackageIsLoading = false;
      })
      .addCase(cancelBookingPackageRequest.rejected, (state, action) => {
        state.cancelBookingPackageIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to cancel booking package';
      })
      .addCase(cancelBookingPackagesRequest.pending, state => {
        state.error = '';
        state.cancelBookingPackagesIsLoading = true;
      })
      .addCase(cancelBookingPackagesRequest.fulfilled, state => {
        state.cancelBookingPackagesIsLoading = false;
      })
      .addCase(cancelBookingPackagesRequest.rejected, (state, action) => {
        state.cancelBookingPackagesIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to cancel the selected packages';
      })
      .addCase(submitBookingReviewRequest.pending, state => {
        state.error = '';
        state.submitBookingReviewIsLoading = true;
      })
      // .addCase(submitBookingReviewRequest.fulfilled, state => {
      .addCase(submitBookingReviewRequest.fulfilled, (state, action) => {
        state.submitBookingReviewIsLoading = false;
        const metaArg = action.meta.arg;
        const orderItemId = metaArg?.orderItemId ?? metaArg?.data?.orderItemId;

        if (
          state.bookingDetails &&
          Array.isArray(state.bookingDetails.services)
        ) {
          state.bookingDetails.services = state.bookingDetails.services.map(
            (service: any, index: number) => {
              const currentItemId =
                service?.orderItemId ??
                `${state.bookingDetails?.bookingId ?? 'booking'}-${index}`;

              if (
                !orderItemId ||
                String(currentItemId) === String(orderItemId) ||
                state.bookingDetails.services.length === 1
              ) {
                return {
                  ...service,
                  reviewSubmitted: true,
                  review: action.payload ?? {
                    rating: metaArg?.data?.rating,
                    comment: metaArg?.data?.comment,
                    staffRatings: metaArg?.data?.staffRatings,
                  },
                };
              }

              return service;
            },
          );
        }
      })
      .addCase(submitBookingReviewRequest.rejected, (state, action) => {
        state.submitBookingReviewIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to submit booking review';
      });
  },
});

export const { resetBookingState } = bookingSlice.actions;
export default bookingSlice.reducer;
