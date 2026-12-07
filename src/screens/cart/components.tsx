import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { moderateScale } from 'react-native-size-matters';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Line,
  Rect,
  Stop,
} from 'react-native-svg';

import ArrowLineLeftIcon from '../../assets/serviceDetails/arrow-lineleft.svg';
import CalendarIcon from '../../assets/calendar.svg';
import EditIcon from '../../assets/serviceDetails/edit.svg';
import Home2Icon from '../../assets/serviceDetails/home-2.svg';
import HomeIcon from '../../assets/serviceDetails/home';
import PeopleIcon from '../../assets/serviceDetails/people.svg';
import TimerIcon from '../../assets/serviceDetails/timer.svg';
import TrashIcon from '../../assets/serviceDetails/trash.svg';
import ArrowLeftBlackIcon from '../../assets/svg/arrow-left-black.svg';
import ArrowRightBlackIcon from '../../assets/svg/arrow-right-black.svg';
import ArrowDownFaqIcon from '../../assets/svg/arrow-down-faq.svg';
import ArrowUpFaqIcon from '../../assets/svg/arrow-up-faq.svg';
import Close from '../../assets/svg/closeSquare.svg';
import CrossWhiteIcon from '../../assets/svg/cross-white.svg';
import PencilWhiteIcon from '../../assets/svg/pencil-white.svg';
import TrashWhiteIcon from '../../assets/svg/trash-white.svg';
import { location as PinIcon, search as SearchIcon } from '../../assets/svg';
import { AppText } from '../../components';
import ToastMessage, { showToast } from '../../components/toastMessage';
import { COLORS } from '../../themes';
import { styles } from './styles';
import Calendar from '../../assets/serviceDetails/calendar-white.svg';
import {
  addressHome as AddressHomeIcon,
  addressOffice as AddressOfficeIcon,
  location3d as Location3dIcon,
  whitePlusIcon as WhitePlusIcon,
} from '../../assets/svg';
import {
  CART_CANCELLATION_MINIMIZE_LABEL,
  CART_CANCELLATION_MONTHLY_SERVICE_TITLE,
  CART_CANCELLATION_ONE_TIME_SERVICE_TITLE,
  CART_CANCELLATION_POLICY_BULLETS,
  CART_CANCELLATION_POLICY_LABEL,
  CART_CANCELLATION_POLICY_SUBTITLE,
  CART_CANCELLATION_POLICY_TITLE,
  CART_MONTHLY_CANCELLATION_POLICY_BULLETS,
  CART_MONTHLY_RESCHEDULING_POLICY_BULLETS,
  CART_RESCHEDULING_POLICY_BULLETS,
  CART_RESCHEDULING_POLICY_LABEL,
  CartTimeSlot,
  formatCartTimeLabel,
} from './staticData';
import Toast from 'react-native-toast-message';

const emptyCartImage = require('../../assets/cart-worker.png');
const subscriptionGreenBg = require('../../assets/subscription-green-bg.png');
const greenBg = require('../../assets/green-bg.png');
const greenLightBg = require('../../assets/green-light-bg.png');
const greenLightHalfBg = require('../../assets/green-light-half-bg.png');
const dateAnimationImage = require('../../assets/date-animation.png');
const slotHorizontalPadding = moderateScale(16);
const dateGridGap = moderateScale(8);
const dateCircleSize =
  (Dimensions.get('window').width -
    slotHorizontalPadding * 2 -
    dateGridGap * 4) /
  5;

// The time-slot grid wraps by flexbox, not a fixed column count — how many
// chips fit per row depends on the device's actual width (5 on a small
// screen, 6 on a larger one), so the connector line can't assume a constant.
// Tracking each chip's real x position lets us detect a row wrap (its x
// resets to <= the previous chip's x) instead of guessing with `% 6`.
const useChipRowStarts = () => {
  const [itemXPositions, setItemXPositions] = React.useState<number[]>([]);
  const handleItemLayout = React.useCallback((index: number, x: number) => {
    setItemXPositions(prev => {
      if (prev[index] === x) {
        return prev;
      }
      const next = [...prev];
      next[index] = x;
      return next;
    });
  }, []);
  const isRowStart = React.useCallback(
    (index: number) => {
      if (index === 0) {
        return true;
      }
      const currentX = itemXPositions[index];
      const previousX = itemXPositions[index - 1];
      if (currentX === undefined || previousX === undefined) {
        return false;
      }
      return currentX <= previousX;
    },
    [itemXPositions],
  );
  return { handleItemLayout, isRowStart };
};

export type CartService = {
  id: string;
  packageId?: string | number;
  priceType?: string;
  title: string;
  category: string;
  price: string;
  oldPrice: string;
  property: string;
  materialType?: boolean;
  hasPropertyType?: boolean;
  staff: string;
  staffCount?: number;
  duration: string;
  durationUnit?: string;
  durationValue?: number;
  hasSubscription?: boolean;
  monthSubscription?: boolean;
  available?: boolean;
  availabilityStatus?: string;
  availabilityMessage?: string;
};

export type CartAddressDetails = {
  addressId?: string | number;
  addressType?: string;
  address?: string;
  phoneNumber?: string;
};

export type CartAddressItem = {
  id: string;
  iconType: 'home' | 'office' | 'location';
  title: string;
  address: string;
  phone: string;
  selected?: boolean;
  apartment?: string;
  street?: string;
  building?: string;
  city?: string;
  country?: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
};

export type CartEmptyState = {
  title?: string;
  description?: string;
  ctaText?: string;
};

export type CartPriceSummary = {
  subtotal?: number;
  totalDiscount?: number;
  packageDiscount?: number;
  subscriptionDiscount?: number;
  discountedTotal?: number;
  totalMaterialCost?: number;
  serviceFee?: number;
  tax?: number;
  finalPayableAmount?: number;
  currency?: string;
};

export type CartSelectedSlot = {
  serviceId: string;
  slotId?: string | number;
  subscriptionSlotIds?: Array<string | number>;
  dateIndex: number;
  slotIndex: number;
  dateText: string;
  timeText: string;
  slotDate?: string;
  startTime?: string;
  endTime?: string;
  bookingType?: string;
  isSubscription: boolean;
  hasSubscription?: boolean;
  subscriptionBaseDateIndexes?: number[];
  subscriptionDays?: CartSubscriptionDay[];
  subscriptionSlotDates?: string[];
};

export type CartSlotConfirmPayload = Omit<
  CartSelectedSlot,
  'serviceId' | 'isSubscription'
>;

export type CartSubscriptionVisit = {
  label: string;
  dateText: string;
};

export type CartSubscriptionDay = {
  weekday: string;
  visits: CartSubscriptionVisit[];
};

type HeaderProps = {
  title: string;
  onBack: () => void;
};

type ServiceCardProps = {
  item: CartService;
  compact?: boolean;
  showActions?: boolean;
  showSelect?: boolean;
  hideSubscriptionPromoCard?: boolean;
  hideSelectedSlotPreview?: boolean;
  slotActionLabel?: string;
  selectedSlot?: CartSelectedSlot;
  onEdit?: () => void;
  onDelete?: () => void;
  onSelect?: () => void;
  onSubscriptionPress?: () => void;
  onEditSlot?: () => void;
  onDeleteSlot?: () => void;
};

type FilledCartProps = {
  services: CartService[];
  addressDetails?: CartAddressDetails;
  priceSummary?: CartPriceSummary;
  selectedSlots: Record<string, CartSelectedSlot>;
  bottomContentInset?: number;
  onAddressPress: () => void;
  onEditService: (service: CartService) => void;
  onSubscriptionPress: (service: CartService) => void;
  onDelete: (id: string) => void;
  onEditSlot: (service: CartService, slot: CartSelectedSlot) => void;
  onDeleteSlot: (serviceId: string) => void;
};

type MultiServiceModalProps = {
  visible: boolean;
  services: CartService[];
  selectedSlots: Record<string, CartSelectedSlot>;
  onClose: () => void;
  onSelect: (service: CartService) => void;
};

type SubscriptionOfferModalProps = {
  visible: boolean;
  onUnlock: () => void;
  onSkip: () => void;
  onClose: () => void;
};

type CartAddressSheetProps = {
  visible: boolean;
  addresses: CartAddressItem[];
  isLoading?: boolean;
  onClose: () => void;
  onAddAddress: () => void;
  onSelectAddress: (item: CartAddressItem) => void;
};

type SlotSelectionProps = {
  availableDates?: any[];
  confirmDisabled?: boolean;
  confirmLabel?: string;
  visible: boolean;
  service: CartService | null;
  slots: CartTimeSlot[];
  selectedDate: number | null;
  selectedSlotIndex: number | null;
  retainedDateKey?: string | null;
  isDateLoading?: boolean;
  isPrefillLoading?: boolean;
  title?: string;
  dateSectionLabel?: string;
  timeSectionLabel?: string;
  selectedSlotLabel?: string;
  bookedSlot?: { label: string; value: string } | null;
  onClose: () => void;
  onConfirm: (slot: CartSlotConfirmPayload) => void;
  onDateSelect: (index: number | null, date?: string) => void;
  onSlotSelect: (index: number) => void;
};

type SubscriptionSlotSelectionProps = Omit<
  SlotSelectionProps,
  'selectedDate' | 'onDateSelect'
> & {
  selectedDateIndexes: number[];
  onDateSelect: (index: number) => void;
  onDateRemove: (index: number) => void;
};

const SERVICE_PAGE_SIZE = 5;
const CART_DISCOUNT_AMOUNT = 150;
// VAT rate used only when logged out, where there is no server summary to read.
// Must stay in step with the "VAT 5%" row label and with the backend.
const VAT_RATE = 0.05;
const MONTH_WINDOW_SIZE = 3;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_SHORT_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_FULL_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const parseCurrencyAmount = (value: string) => {
  const parsed = Number(value.replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatCurrency = (amount: number, currency = 'AED') =>
  `${currency} ${amount.toFixed(2)}`;

const formatWholeCurrency = (amount: number, currency = 'AED') =>
  `${currency} ${amount.toFixed(2)}`;

const formatDateNumber = (value: number) => value.toString().padStart(2, '0');

type SlotDateItem = {
  day: string;
  label: string;
  monthOffset: number;
  date: Date;
};

const getMonthOffset = (date: Date, startDate: Date) =>
  (date.getFullYear() - startDate.getFullYear()) * 12 +
  date.getMonth() -
  startDate.getMonth();

const getThreeMonthDateItems = () => {
  const today = new Date();
  const endDate = new Date(today);
  endDate.setMonth(endDate.getMonth() + MONTH_WINDOW_SIZE);

  const dates: SlotDateItem[] = [];
  const cursor = new Date(today);

  while (cursor <= endDate) {
    dates.push({
      day: `${formatDateNumber(cursor.getDate())}/${formatDateNumber(
        cursor.getMonth() + 1,
      )}`,
      label: WEEKDAY_SHORT_NAMES[cursor.getDay()],
      monthOffset: getMonthOffset(cursor, today),
      date: new Date(cursor),
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
};

const getMonthNameByOffset = (monthOffset: number) => {
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);

  return MONTH_NAMES[date.getMonth()];
};

const getDateKey = (date: Date) =>
  `${date.getFullYear()}-${formatDateNumber(
    date.getMonth() + 1,
  )}-${formatDateNumber(date.getDate())}`;

const formatApiClockTime = (hour: number) =>
  `${formatDateNumber(hour % 24)}:00:00`;

const getAvailableDateKey = (item: any) => {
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

const parseApiCalendarDate = (value: any) => {
  const dateText = String(value ?? '').trim();
  const matchedDate = dateText.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (matchedDate) {
    return new Date(
      Number(matchedDate[1]),
      Number(matchedDate[2]) - 1,
      Number(matchedDate[3]),
    );
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
};

const getApiDateItems = (items: any[] | undefined): SlotDateItem[] => {
  if (!Array.isArray(items)) {
    return [];
  }

  const today = new Date();

  return items
    .map(item => {
      const date = parseApiCalendarDate(
        item?.date ?? item?.slotDate ?? item?.availableDate ?? item,
      );

      if (!date) {
        return null;
      }

      return {
        day: `${formatDateNumber(date.getDate())}/${formatDateNumber(
          date.getMonth() + 1,
        )}`,
        label: item?.day ?? WEEKDAY_SHORT_NAMES[date.getDay()],
        monthOffset: getMonthOffset(date, today),
        date,
      };
    })
    .filter(Boolean) as SlotDateItem[];
};

const isDateAvailabilityFalse = (item: any) =>
  item?.availability === false ||
  item?.available === false ||
  item?.isAvailable === false;

const getDurationHours = (duration: string) => {
  const matchedDuration = duration.match(/\d+/);
  const parsedDuration = matchedDuration ? Number(matchedDuration[0]) : 1;

  return Number.isFinite(parsedDuration) && parsedDuration > 0
    ? parsedDuration
    : 1;
};

const formatFooterDate = (date: { day: string; label: string }) =>
  `${date.day} ${date.label}`.toUpperCase();

const formatSubscriptionDate = (date: SlotDateItem) => date.day;

const getSubscriptionVisitsForDate = (
  dates: SlotDateItem[],
  baseDateIndex: number,
): CartSubscriptionDay => {
  const baseDate = dates[baseDateIndex];
  const visits = Array.from({ length: 4 }, (_, visitIndex) => {
    const visitDate = dates[baseDateIndex + visitIndex * 7] ?? baseDate;

    return {
      label: formatDateNumber(visitIndex + 1),
      dateText: formatSubscriptionDate(visitDate),
    };
  });

  return {
    weekday: WEEKDAY_FULL_NAMES[baseDate.date.getDay()].toUpperCase(),
    visits,
  };
};

const getSubscriptionVisitMap = (
  dates: SlotDateItem[],
  baseDateIndexes: number[],
) => {
  const visitMap = new Map<number, string>();

  baseDateIndexes.forEach(baseDateIndex => {
    Array.from({ length: 4 }, (_, visitIndex) => {
      const visitDateIndex = baseDateIndex + visitIndex * 7;

      if (visitDateIndex < dates.length) {
        visitMap.set(visitDateIndex, formatDateNumber(visitIndex + 1));
      }
    });
  });

  return visitMap;
};

// Each selected day repeats weekly for 4 weeks (start, +1, +2, +3 weeks), so a
// single day yields 4 visits and picking 2 days yields up to 8 visits total.
// The last weekly visit of any selected day lands 21 days after that day, so
// the overflow check is per-day (validating each day covers the 8-visit case).
const SUBSCRIPTION_WEEKS_PER_DAY = 4;
const SUBSCRIPTION_LAST_VISIT_OFFSET_DAYS =
  (SUBSCRIPTION_WEEKS_PER_DAY - 1) * 7;

// True when a selected day's full 4-week schedule stays within the booking
// window — i.e. its final weekly visit is still inside `dates`. Days near the
// end of the window whose schedule would overflow are invalid to select.
const isSubscriptionScheduleWithinWindow = (
  dates: SlotDateItem[],
  index: number,
) => index + SUBSCRIPTION_LAST_VISIT_OFFSET_DAYS < dates.length;

const SUBSCRIPTION_TIME_SLOTS: CartTimeSlot[] = Array.from(
  { length: 16 },
  (_, index) => {
    const hour = 8 + index;

    return {
      hour,
      label: formatCartTimeLabel(hour),
    };
  },
);
const SUBSCRIPTION_SHIFT_END_HOUR = 23;

// Slot cutoffs follow Dubai time (the service timezone), not the device clock.
// Dubai (Asia/Dubai) is a fixed UTC+4 offset with no DST, so shifting "now" by
// +4h and reading the UTC fields yields Dubai wall-clock values on any device —
// no dependency on the JS engine's Intl timezone support.
const DUBAI_UTC_OFFSET_MS = 4 * 60 * 60 * 1000;
const getDubaiNow = () => new Date(Date.now() + DUBAI_UTC_OFFSET_MS);
const isDubaiToday = (date: Date) => {
  const dubaiNow = getDubaiNow();
  return (
    date.getFullYear() === dubaiNow.getUTCFullYear() &&
    date.getMonth() === dubaiNow.getUTCMonth() &&
    date.getDate() === dubaiNow.getUTCDate()
  );
};

// A slot must start at least this long from now to be bookable today.
export const BOOKING_LEAD_MINUTES = 30;

// Earliest hour still bookable today in Dubai time. e.g. at 15:30 the 16:00
// slot is exactly 30 minutes away and stays selectable; at 15:31 it is only 29
// minutes away, so it drops and 17:00 becomes the earliest.
export const getEarliestBookableHour = () => {
  const dubaiNow = getDubaiNow();
  const minutesSinceMidnight =
    dubaiNow.getUTCHours() * 60 + dubaiNow.getUTCMinutes();

  return Math.ceil((minutesSinceMidnight + BOOKING_LEAD_MINUTES) / 60);
};

const getFutureSubscriptionSlotsForDate = (
  subscriptionSlots: CartTimeSlot[],
  selectedDate: SlotDateItem | null,
  keepVisibleHour?: number | null,
) => {
  if (!selectedDate || !isDubaiToday(selectedDate.date)) {
    return subscriptionSlots;
  }

  const earliestHour = getEarliestBookableHour();
  return subscriptionSlots.filter(
    slot => slot.hour >= earliestHour || slot.hour === keepVisibleHour,
  );
};

const isSlotRangeAvailable = (
  slots: CartTimeSlot[],
  slotIndex: number,
  durationHours: number,
) => {
  const slot = slots[slotIndex];

  if (!slot || slot.isUnavailable) {
    return false;
  }

  if (slot.endHour !== undefined) {
    return slot.endHour > slot.hour;
  }

  const rangeEndHour = slot.hour + durationHours;
  // Chips are hour-POINTS, not ranges — an N-hour booking starting here is
  // only fully renderable (and bookable) when a chip exists for every
  // boundary from the start through the end, N+1 points for N segments.
  // Checking only `durationHours` points (start .. start+durationHours-1)
  // let a start get accepted even when its own end boundary fell off the
  // end of the grid — e.g. picking "9 AM" for a 3-hour service treated hour
  // 9 as available because 9, 10, and 11 all exist, never checking that 12
  // (the actual end boundary) does, so the highlight silently lost its last
  // hour and accepted an incomplete 9-11 AM range instead of 8-11 AM.
  const hasCompleteRange = Array.from(
    { length: durationHours + 1 },
    (_, rangeIndex) => slot.hour + rangeIndex,
  ).every(rangeHour => slots.some(timeSlot => timeSlot.hour === rangeHour));
  const hasUnavailableSlotInRange = slots.some(
    timeSlot =>
      !!timeSlot.isUnavailable &&
      timeSlot.hour >= slot.hour &&
      timeSlot.hour < rangeEndHour,
  );

  return hasCompleteRange && !hasUnavailableSlotInRange;
};

const getSlotEndHour = (slot: CartTimeSlot, durationHours: number) =>
  slot.endHour ?? slot.hour + durationHours;

const getSelectableBoundaryStartIndex = (
  slots: CartTimeSlot[],
  boundaryHour: number,
  durationHours: number,
) => {
  for (let index = slots.length - 1; index >= 0; index -= 1) {
    const slot = slots[index];

    if (
      slot.hour < boundaryHour &&
      getSlotEndHour(slot, durationHours) >= boundaryHour &&
      isSlotRangeAvailable(slots, index, durationHours)
    ) {
      return index;
    }
  }

  return -1;
};

const findFallbackSlotIndex = (
  slots: CartTimeSlot[],
  slotIndex: number,
  durationHours: number,
) => {
  for (
    let candidateIndex = slotIndex;
    candidateIndex >= 0;
    candidateIndex -= 1
  ) {
    if (isSlotRangeAvailable(slots, candidateIndex, durationHours)) {
      return candidateIndex;
    }
  }

  return null;
};

export const CartHeader = ({ title, onBack }: HeaderProps) => (
  <View style={styles.header}>
    <Pressable style={styles.backButton} onPress={onBack}>
      <ArrowLineLeftIcon width={16} height={16} />
    </Pressable>
    <AppText
      weight="medium"
      size={18}
      color={COLORS.titleColor}
      style={styles.headerTitle}
    >
      {title}
    </AppText>
    <View style={styles.headerSpacer} />
  </View>
);

const ServiceStats = ({ item }: { item: CartService }) => {
  return (
    <View style={styles.statsRow}>
      {item.hasPropertyType ? (
        <View style={styles.statPill}>
          <Home2Icon width={13} height={13} />
          <AppText
            weight="medium"
            color={COLORS.liteBlack}
            size={12}
            style={styles.statText}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.property}
          </AppText>
        </View>
      ) : null}
      {item.hasPropertyType ? <View style={styles.statDivider} /> : null}
      {/* <View
        style={
          item.hasPropertyType
            ? styles.statPillCenter
            : styles.statPillWithoutProperty
        }
      >
        <Home2Icon width={13} height={13} />
        <AppText
          weight="medium"
          color={COLORS.liteBlack}
          size={12}
          style={styles.statText}
        >
          {item.priceType}
        </AppText>
      </View> */}
      <View style={styles.statPill}>
        <PeopleIcon width={13} height={13} />
        <AppText
          weight="medium"
          color={COLORS.liteBlack}
          size={12}
          style={styles.statText}
        >
          {item.staff}
        </AppText>
      </View>
      <View style={styles.statDivider} />
      <View style={styles.statPill}>
        <TimerIcon width={13} height={13} />
        <AppText
          weight="medium"
          color={COLORS.liteBlack}
          size={12}
          style={styles.statText}
        >
          {item.duration}
        </AppText>
      </View>
    </View>
  );
};

export const ServiceCard = ({
  item,
  compact = false,
  showActions = true,
  showSelect = false,
  hideSubscriptionPromoCard = false,
  hideSelectedSlotPreview = false,
  slotActionLabel,
  selectedSlot,
  onEdit,
  onDelete,
  onSelect,
  onSubscriptionPress,
  onEditSlot,
  onDeleteSlot,
}: ServiceCardProps) => {
  const hasEditableMaterial = item.materialType !== undefined;
  const canEditService =
    String(item.priceType ?? '').toLowerCase() !== 'single' ||
    hasEditableMaterial;
  const selectSlotLabel =
    slotActionLabel ?? (selectedSlot ? 'Edit slot' : 'Select slot');
  const shouldShowBaseServiceCard = true;
  const isServiceUnavailable =
    item.available === false ||
    String(item.availabilityStatus ?? '').toUpperCase() === 'UNAVAILABLE';
  const availabilityMessage =
    item.availabilityMessage || 'The service is not available at the moment';
  const shouldShowSubscribeCard =
    !!item.monthSubscription &&
    !selectedSlot &&
    !isServiceUnavailable &&
    !hideSubscriptionPromoCard;
  const shouldUseMonthlySelectedSlotCard =
    !!item.monthSubscription && !!selectedSlot?.isSubscription;
  const selectedSlotContent = selectedSlot ? (
    shouldUseMonthlySelectedSlotCard ? (
      <SubscriptionSelectedSlotCard
        slot={selectedSlot}
        onEdit={onEditSlot ?? (() => undefined)}
        onDelete={onDeleteSlot ?? (() => undefined)}
      />
    ) : (
      <NormalSelectedSlotCard
        slot={selectedSlot}
        onEdit={onEditSlot ?? (() => undefined)}
        onDelete={onDeleteSlot ?? (() => undefined)}
      />
    )
  ) : null;

  if (!shouldShowBaseServiceCard && !shouldShowSubscribeCard) {
    return null;
  }
  return (
    <View style={[styles.serviceCard, compact && styles.serviceCardCompact]}>
      {isServiceUnavailable ? (
        <ServiceAvailabilityMessage message={availabilityMessage} />
      ) : null}
      <>
        <View style={styles.serviceTopRow}>
          <View style={styles.serviceTitleBlock}>
            <AppText
              weight="medium"
              size={10}
              color={COLORS.primary}
              style={[
                styles.categoryText,
                isServiceUnavailable && styles.serviceUnavailableContent,
              ]}
            >
              {item.category}
            </AppText>
            <View style={styles.serviceInfoRow}>
              <View
                style={[
                  styles.serviceInfoText,
                  isServiceUnavailable && styles.serviceUnavailableContent,
                ]}
              >
                <AppText
                  weight="medium"
                  size={14}
                  color={COLORS.black2}
                  style={styles.serviceTitle}
                  numberOfLines={1}
                >
                  {item.title}
                </AppText>
                {/* <View style={styles.priceRow}>
                  <AppText
                    weight="medium"
                    color={COLORS.textBlack}
                    size={12}
                    style={styles.priceText}
                  >
                    {item.price}
                  </AppText>
                  <AppText
                    size={10}
                    weight="regular"
                    color={COLORS.grey1}
                    style={styles.oldPriceText}
                  >
                    {item.oldPrice}
                  </AppText>
                </View> */}
              </View>
              {showActions ? (
                <View style={styles.actionRow}>
                  {canEditService && !isServiceUnavailable ? (
                    <Pressable style={styles.circleIconButton} onPress={onEdit}>
                      <EditIcon width={14} height={14} />
                    </Pressable>
                  ) : null}
                  <Pressable style={styles.circleIconButton} onPress={onDelete}>
                    <TrashIcon width={14} height={14} />
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>
          {showSelect && !isServiceUnavailable ? (
            <Pressable style={styles.smallSelectButton} onPress={onSelect}>
              <Calendar width={16} height={16} />
              <AppText
                weight="medium"
                size={12}
                color={COLORS.white}
                style={styles.smallSelectText}
              >
                {selectSlotLabel}
              </AppText>
            </Pressable>
          ) : null}
        </View>
        <View style={isServiceUnavailable && styles.serviceUnavailableContent}>
          <ServiceStats item={item} />
        </View>
      </>
      {!hideSelectedSlotPreview && !isServiceUnavailable
        ? selectedSlotContent
        : null}
      {shouldShowSubscribeCard ? (
        <SubscribeCard onUnlock={onSubscriptionPress} />
      ) : null}
    </View>
  );
};

export const EmptyCart = ({
  emptyState,
  onExplore,
}: {
  emptyState?: CartEmptyState;
  onExplore: () => void;
}) => (
  <View style={styles.emptyWrap}>
    <Image source={emptyCartImage} style={styles.emptyImage} />
    <View style={styles.emptyCopy}>
      <AppText
        size={14}
        weight="medium"
        color={COLORS.textBlack}
        style={styles.emptyText}
      >
        {/* {emptyState?.title ||
          emptyState?.description || */}
        It looks like you haven't selected any services.
        {/* } */}
      </AppText>
      <Pressable style={styles.exploreButton} onPress={onExplore}>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.white}
          style={styles.exploreText}
        >
          {emptyState?.ctaText || 'Explore services'}
        </AppText>
        <SearchIcon width={16} height={16} color={COLORS.white} />
      </Pressable>
    </View>
  </View>
);

const AddressCard = ({
  addressDetails,
  onPress,
}: {
  addressDetails?: CartAddressDetails;
  onPress: () => void;
}) => {
  const hasAddress = Boolean(addressDetails?.address?.trim());
  const addressType =
    addressDetails?.addressType?.trim() || 'Tap to select address';
  const address = addressDetails?.address?.trim() || 'No address selected';
  const phoneNumber = addressDetails?.phoneNumber?.trim();

  return (
    <Pressable style={styles.addressCard} onPress={onPress}>
      <View style={styles.addressHeader}>
        <View style={styles.addressLabelRow}>
          <PinIcon width={16} height={16} />
          <AppText
            color={COLORS.textDark}
            weight="regular"
            size={12}
            style={styles.addressLabel}
          >
            Service providing address
          </AppText>
        </View>
        {hasAddress ? (
          <View style={styles.addressActionIcon}>
            <EditIcon width={16} height={16} />
          </View>
        ) : null}
      </View>
      {hasAddress ? (
        <>
          <View style={styles.addressDivider} />
          <View style={styles.homeRow}>
            <HomeIcon width={17} height={17} />
            <AppText
              weight="semibold"
              size={14}
              color={COLORS.liteBlack}
              style={styles.homeTitle}
            >
              {addressType}
            </AppText>
          </View>
          <AppText
            weight="regular"
            size={12}
            color={COLORS.darkGrey}
            style={styles.addressText}
          >
            {address}
          </AppText>
          {phoneNumber ? (
            <AppText weight="medium" size={14} style={styles.phoneText}>
              {phoneNumber}
            </AppText>
          ) : null}
        </>
      ) : (
        <AppText
          weight="regular"
          size={12}
          color={COLORS.grey}
          style={styles.addressPlaceholderText}
        >
          Tap to choose an address for this cart
        </AppText>
      )}
    </Pressable>
  );
};

const renderAddressIcon = (iconType: CartAddressItem['iconType']) => {
  if (iconType === 'home') {
    return <AddressHomeIcon width={22} height={22} />;
  }

  if (iconType === 'office') {
    return <AddressOfficeIcon width={22} height={22} />;
  }

  return (
    <View style={styles.sheetLocationIconWrap}>
      <Location3dIcon width={22} height={22} />
    </View>
  );
};

export const CartAddressSelectionSheet = ({
  visible,
  addresses,
  isLoading = false,
  onClose,
  onAddAddress,
  onSelectAddress,
}: CartAddressSheetProps) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <Pressable style={styles.modalBackdropPressable} onPress={onClose} />
        <View style={styles.addressSheetPanel}>
          <View style={styles.modalHandle} />
          <AppText weight="medium" size={16} style={styles.modalTitle}>
            Select address
          </AppText>
          <AppText size={12} weight="regular" style={styles.modalSubtitle}>
            Choose the address you want to use for this cart.
          </AppText>
          <View style={styles.modalDivider} />
          {isLoading ? (
            <View style={styles.addressSheetLoader}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : (
            <FlatList
              data={addresses}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.addressSheetListContent}
              ItemSeparatorComponent={() => (
                <View style={styles.addressSheetSeparator} />
              )}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.86}
                  style={[
                    styles.addressSheetCard,
                    item.selected && styles.addressSheetCardSelected,
                  ]}
                  onPress={() => onSelectAddress(item)}
                >
                  <View style={styles.addressSheetHeader}>
                    {renderAddressIcon(item.iconType)}
                    <AppText
                      weight="medium"
                      size={14}
                      style={styles.addressSheetTitle}
                    >
                      {item.title}
                    </AppText>
                  </View>
                  <AppText
                    weight="regular"
                    size={12}
                    color={COLORS.grey}
                    style={styles.addressSheetText}
                    numberOfLines={3}
                  >
                    {item.address}
                  </AppText>
                  {item.phone ? (
                    <AppText
                      weight="medium"
                      size={12}
                      color={COLORS.black1}
                      style={styles.addressSheetPhone}
                      numberOfLines={1}
                    >
                      {item.phone}
                    </AppText>
                  ) : null}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.addressSheetEmptyWrap}>
                  <AppText
                    weight="medium"
                    size={14}
                    style={styles.addressSheetEmptyTitle}
                  >
                    No saved addresses yet
                  </AppText>
                  <AppText
                    weight="regular"
                    size={12}
                    color={COLORS.grey}
                    style={styles.addressSheetEmptyText}
                  >
                    Add a location to keep your service address ready.
                  </AppText>
                </View>
              }
            />
          )}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.sheetAddAddressCard}
            onPress={onAddAddress}
          >
            <View style={styles.sheetAddAddressIcon}>
              <WhitePlusIcon width={18} height={18} />
            </View>
            <AppText
              weight="medium"
              size={14}
              color={COLORS.primary}
              style={styles.sheetAddAddressText}
            >
              Add another address
            </AppText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const SubscribeCard = ({ onUnlock }: { onUnlock?: () => void }) => (
  <ImageBackground
    source={subscriptionGreenBg}
    resizeMode="cover"
    style={styles.subscribeCard}
    imageStyle={styles.subscribeBackground}
  >
    <View style={styles.subscribeBadge}>
      <AppText
        weight="regular"
        color={COLORS.liteBlack}
        size={10}
        style={styles.subscribeBadgeText}
      >
        Monthly Subscription
      </AppText>
    </View>
    <AppText weight="semibold" size={18} style={styles.subscribeTitle}>
      Subscribe now and get 30% off
    </AppText>
    <AppText size={12} weight="regular" style={styles.subscribeText}>
      Visits are automatically scheduled based on your selected days.
    </AppText>
    <Pressable style={styles.priorityButton} onPress={onUnlock}>
      <AppText
        weight="medium"
        size={12}
        color={COLORS.black1}
        style={styles.priorityText}
      >
        Unlock Priority Slots
      </AppText>
    </Pressable>
  </ImageBackground>
);

const SlotCardActions = ({
  onEdit,
  onDelete,
  light = false,
}: {
  onEdit: () => void;
  onDelete: () => void;
  light?: boolean;
}) => (
  <View style={styles.selectedSlotCardActions}>
    <Pressable
      style={[
        styles.selectedSlotIconButton,
        light && styles.subscriptionSlotActionButton,
      ]}
      onPress={onEdit}
    >
      {light ? (
        <PencilWhiteIcon width={26} height={26} />
      ) : (
        <EditIcon width={14} height={14} />
      )}
    </Pressable>
    <Pressable
      style={[
        styles.selectedSlotIconButton,
        light && styles.subscriptionSlotActionButton,
      ]}
      onPress={onDelete}
    >
      {light ? (
        <TrashWhiteIcon width={26} height={26} />
      ) : (
        <TrashIcon width={14} height={14} />
      )}
    </Pressable>
  </View>
);

const ServiceAvailabilityMessage = ({ message }: { message: string }) => (
  <AppText
    weight="medium"
    size={12}
    style={styles.serviceAvailabilityMessageText}
  >
    {message}
  </AppText>
);

const NormalSelectedSlotCard = ({
  slot,
  onEdit,
  onDelete,
}: {
  slot: CartSelectedSlot;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <View style={styles.normalSelectedSlotCard}>
    <View style={styles.selectedSlotCalendarIcon}>
      <Calendar width={18} height={18} />
    </View>
    <View style={styles.selectedSlotContentBlock}>
      <AppText
        size={10}
        weight="regular"
        color={COLORS.grey1}
        style={styles.selectedSlotCardLabel}
      >
        Selected slot
      </AppText>
      <View style={styles.selectedSlotInlineRow}>
        <AppText weight="medium" size={12} style={styles.selectedSlotDateValue}>
          {slot.dateText}
        </AppText>
        <View style={styles.selectedSlotVerticalDivider} />
        <AppText weight="medium" size={12} style={styles.selectedSlotTimeValue}>
          {slot.timeText}
        </AppText>
      </View>
    </View>
    <SlotCardActions onEdit={onEdit} onDelete={onDelete} />
  </View>
);

// Shared by SubscriptionSelectedSlotCard and SubscriptionDatePreview — was
// previously duplicated inline in both, which is how a fix to one silently
// never reached the other.
const SubscriptionVisitGrid = ({
  subscriptionDays,
}: {
  subscriptionDays: CartSubscriptionDay[];
}) => {
  // 1–3 days stretch to fill the card width. More than 3 scrolls
  // horizontally with a fixed column width instead of squeezing every
  // column to fit the screen, which is what clipped the weekday names and
  // dates.
  const useFixedWidth = subscriptionDays.length > 3;
  const columns = subscriptionDays.map(day => (
    <View
      key={day.weekday}
      style={[
        styles.subscriptionSelectedColumn,
        useFixedWidth
          ? styles.subscriptionSelectedColumnFixedWidth
          : styles.subscriptionSelectedColumnFlexWidth,
        subscriptionDays.length === 1 &&
          styles.subscriptionSelectedColumnSingle,
      ]}
    >
      <View style={styles.subscriptionSelectedWeekdayHeader}>
        <AppText
          weight="semibold"
          size={12}
          numberOfLines={1}
          style={styles.subscriptionSelectedWeekday}
        >
          {day.weekday}
        </AppText>
      </View>
      {day.visits.map(visit => (
        <View
          key={`${day.weekday}-${visit.label}`}
          style={styles.subscriptionVisitRow}
        >
          <View style={styles.subscriptionVisitNumber}>
            <AppText
              weight="medium"
              size={10}
              style={styles.subscriptionVisitNumberText}
            >
              {visit.label}
            </AppText>
          </View>
          <AppText
            weight="medium"
            size={12}
            numberOfLines={1}
            style={styles.subscriptionVisitDate}
          >
            {visit.dateText}
          </AppText>
        </View>
      ))}
    </View>
  ));

  if (!useFixedWidth) {
    return <View style={styles.subscriptionSelectedGrid}>{columns}</View>;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.subscriptionSelectedGridScroll}
      contentContainerStyle={styles.subscriptionSelectedGridScrollContent}
    >
      {columns}
    </ScrollView>
  );
};

const SubscriptionSelectedSlotCard = ({
  slot,
  onEdit,
  onDelete,
}: {
  slot: CartSelectedSlot;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <ImageBackground
    source={greenLightBg}
    resizeMode="stretch"
    style={styles.subscriptionDatePreviewCard}
    imageStyle={styles.subscriptionSelectedSlotBackground}
  >
    <SubscriptionCardGlowIcon />
    <View style={styles.subscriptionDatePreviewHeader}>
      <View style={styles.subscriptionSelectedBadge}>
        <Image
          source={dateAnimationImage}
          style={styles.subscriptionSelectedBadgeIcon}
        />
        <AppText
          weight="regular"
          size={10}
          color={COLORS.liteBlack}
          style={styles.subscriptionSelectedBadgeText}
        >
          Monthly Subscription
        </AppText>
      </View>
    </View>
    <View style={styles.subscriptionSelectedActions}>
      <SlotCardActions onEdit={onEdit} onDelete={onDelete} light />
    </View>

    <SubscriptionVisitGrid subscriptionDays={slot.subscriptionDays ?? []} />
    <View style={styles.subscriptionSelectedSlotTimeRow}>
      <AppText
        weight="medium"
        size={12}
        style={styles.subscriptionSelectedSlotTime}
      >
        Slot time: {slot.timeText}
      </AppText>
    </View>
  </ImageBackground>
);

const SubscriptionCardGlowIcon = () => (
  <Svg
    width={86}
    height={86}
    viewBox="0 0 86 86"
    style={styles.subscriptionCardGlowIcon}
  >
    <Defs>
      <SvgLinearGradient id="subscriptionCardGlow" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
        <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
      </SvgLinearGradient>
    </Defs>
    <Circle
      cx={8}
      cy={8}
      r={34}
      fill="url(#subscriptionCardGlow)"
      opacity={0.95}
    />
    <Line
      x1={8}
      y1={8}
      x2={76}
      y2={8}
      stroke="#FFFFFF"
      strokeWidth={1}
      opacity={0.35}
    />
    <Line
      x1={8}
      y1={8}
      x2={56}
      y2={56}
      stroke="#FFFFFF"
      strokeWidth={1}
      opacity={0.35}
    />
    <Line
      x1={8}
      y1={8}
      x2={8}
      y2={76}
      stroke="#FFFFFF"
      strokeWidth={1}
      opacity={0.35}
    />
  </Svg>
);

const SubscriptionDatePreview = ({
  subscriptionDays,
  showConfirmButton = false,
  onConfirm,
}: {
  subscriptionDays: CartSubscriptionDay[];
  showConfirmButton?: boolean;
  onConfirm?: () => void;
}) =>
  subscriptionDays.length ? (
    <ImageBackground
      source={greenLightBg}
      resizeMode="stretch"
      style={styles.subscriptionDatePreviewCard}
      imageStyle={styles.subscriptionSelectedSlotBackground}
    >
      <SubscriptionCardGlowIcon />
      <View style={styles.subscriptionDatePreviewHeader}>
        <View style={styles.subscriptionSelectedBadge}>
          <Image
            source={dateAnimationImage}
            style={styles.subscriptionSelectedBadgeIcon}
          />
          <AppText
            weight="regular"
            size={10}
            color={COLORS.liteBlack}
            style={styles.subscriptionSelectedBadgeText}
          >
            Monthly Subscription
          </AppText>
        </View>
      </View>
      <SubscriptionVisitGrid subscriptionDays={subscriptionDays} />
      {showConfirmButton ? (
        <Pressable
          style={styles.subscriptionDatePreviewConfirmButton}
          onPress={onConfirm}
        >
          <AppText
            weight="medium"
            size={12}
            style={styles.subscriptionDatePreviewConfirmText}
          >
            Confirm slot
          </AppText>
        </Pressable>
      ) : null}
    </ImageBackground>
  ) : null;

export const SubscriptionOfferModal = ({
  visible,
  onUnlock,
  onSkip,
  onClose,
}: SubscriptionOfferModalProps) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}
  >
    <View style={styles.subscriptionModalBackdrop}>
      <Pressable style={styles.modalBackdropPressable} onPress={onClose} />
      <ImageBackground
        source={greenBg}
        resizeMode="cover"
        style={styles.subscriptionOfferCard}
        imageStyle={styles.subscriptionOfferBackground}
      >
        <Image
          source={dateAnimationImage}
          style={styles.subscriptionOfferImage}
        />
        <View style={styles.subscriptionOfferBadge}>
          <Image
            source={dateAnimationImage}
            style={styles.subscriptionOfferBadgeIcon}
          />
          <AppText
            weight="regular"
            size={10}
            color={COLORS.liteBlack}
            style={styles.subscriptionOfferBadgeText}
          >
            Monthly Subscription
          </AppText>
        </View>
        <AppText
          weight="semibold"
          size={20}
          color={COLORS.white}
          style={styles.subscriptionOfferTitle}
        >
          Subscribe now and get 30% off
        </AppText>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.borderGrey1}
          style={styles.subscriptionOfferSubtitle}
        >
          Visits are automatically scheduled based on your selected days.
        </AppText>
        <View style={styles.subscriptionOfferDivider} />
        <AppText
          weight="regular"
          size={10}
          color={COLORS.white}
          style={styles.subscriptionOfferDescription}
        >
          Your total service count is calculated based on your weekday
          selections — each selected day gets 4 weekly visits (e.g., 1 day/week
          = 4 visits, up to 7 days/week = 28 visits). Each visit is charged
          individually
        </AppText>
        <View style={styles.subscriptionOfferActions}>
          <Pressable style={styles.subscriptionOfferButton} onPress={onUnlock}>
            <AppText
              weight="medium"
              size={12}
              color={COLORS.black1}
              style={styles.subscriptionOfferButtonText}
            >
              Unlock Priority Slots
            </AppText>
          </Pressable>
          <Pressable
            style={styles.subscriptionOfferSkipButton}
            onPress={onSkip}
          >
            <AppText
              weight="medium"
              size={12}
              color={COLORS.white}
              style={styles.subscriptionOfferSkipText}
            >
              Skip benefits
            </AppText>
          </Pressable>
        </View>
      </ImageBackground>
    </View>
  </Modal>
);

export const SubscriptionSlotSelection = ({
  visible,
  service,
  slots: _slots,
  selectedDateIndexes,
  selectedSlotIndex,
  isPrefillLoading = false,
  onClose,
  onConfirm,
  onDateSelect,
  onDateRemove,
  onSlotSelect,
}: SubscriptionSlotSelectionProps) => {
  const dateScrollRef = React.useRef<ScrollView>(null);
  // Only update the month label from scroll events while the user is physically
  // dragging. Arrow-tap scrolls are programmatic and never fire onScrollBeginDrag,
  // so they can't make the label flicker through the months they animate past.
  const isUserDraggingRef = React.useRef(false);
  const [activeMonthOffset, setActiveMonthOffset] = React.useState(0);
  const dates = React.useMemo(() => getThreeMonthDateItems(), []);
  const maxMonthOffset = React.useMemo(
    () =>
      dates.reduce(
        (maxOffset, date) => Math.max(maxOffset, date.monthOffset),
        0,
      ),
    [dates],
  );
  const primarySelectedDate = selectedDateIndexes[0] ?? null;
  const dateGridColumnCount = Math.ceil(dates.length / 2);
  const dateGridWidth =
    dateCircleSize * dateGridColumnCount +
    dateGridGap * Math.max(0, dateGridColumnCount - 1);
  const dateGridColumnWidth = dateCircleSize + dateGridGap;
  const dateGridViewportWidth = dateCircleSize * 5 + dateGridGap * 4;
  const durationHours = service ? getDurationHours(service.duration) : 1;
  const subscriptionSlots = React.useMemo(() => SUBSCRIPTION_TIME_SLOTS, []);
  const selectedSlot =
    selectedSlotIndex === null ? null : subscriptionSlots[selectedSlotIndex];
  const [isVisitInfoExpanded, setIsVisitInfoExpanded] = React.useState(false);
  const { handleItemLayout: handleSlotLayout, isRowStart: isSlotRowStart } =
    useChipRowStarts();
  const selectedEndHour = selectedSlot
    ? selectedSlot.hour + durationHours
    : null;
  const hasContinuousBookingHours =
    selectedEndHour !== null && selectedEndHour <= SUBSCRIPTION_SHIFT_END_HOUR;
  const selectedDateItem =
    primarySelectedDate === null ? null : dates[primarySelectedDate];
  const visibleSubscriptionSlots = React.useMemo(
    () =>
      getFutureSubscriptionSlotsForDate(
        subscriptionSlots,
        selectedDateItem,
        selectedSlot?.hour ?? null,
      ),
    [selectedDateItem, selectedSlot?.hour, subscriptionSlots],
  );
  const isSelectedSlotVisible = selectedSlot
    ? visibleSubscriptionSlots.some(slot => slot.hour === selectedSlot.hour)
    : false;
  const subscriptionVisitMap = React.useMemo(
    () => getSubscriptionVisitMap(dates, selectedDateIndexes),
    [dates, selectedDateIndexes],
  );
  const subscriptionDays = React.useMemo(
    () =>
      selectedDateIndexes.map(dateIndex =>
        getSubscriptionVisitsForDate(dates, dateIndex),
      ),
    [dates, selectedDateIndexes],
  );
  // The "how it's scheduled" explainer used to have two fixed versions (1 day
  // and 2 days); now any count from 1 to 7 is possible, so the text is built
  // from the actual selection instead (defaulting to the 1-day phrasing before
  // anything is picked yet).
  const selectedDayCount = Math.max(selectedDateIndexes.length, 1);
  const selectedVisitCount = selectedDayCount * SUBSCRIPTION_WEEKS_PER_DAY;
  const subscriptionVisitSummaryLabel = `${selectedDayCount} Day${
    selectedDayCount === 1 ? '' : 's'
  } / Week (${selectedVisitCount} Visits):`;
  const subscriptionVisitSummaryText =
    selectedDayCount === 1
      ? 'The date you select will be your first visit. Your remaining 3 visits will be automatically scheduled on the same day each week for the next 3 weeks.'
      : `Select your preferred visit days. Each selected day repeats weekly for 4 weeks, giving you a total of ${selectedVisitCount} visits.`;
  const hasCompleteSelection =
    selectedDateIndexes.length > 0 &&
    !!selectedSlot &&
    isSelectedSlotVisible &&
    selectedEndHour !== null;

  React.useEffect(() => {
    if (visible) {
      setActiveMonthOffset(0);
      setIsVisitInfoExpanded(false);
      requestAnimationFrame(() => {
        dateScrollRef.current?.scrollTo({ x: 0, animated: false });
      });
    }
  }, [visible]);

  const scrollToMonth = (monthOffset: number) => {
    const clampedMonthOffset = Math.min(
      maxMonthOffset,
      Math.max(0, monthOffset),
    );
    const monthStartIndex = dates.findIndex(
      date => date.monthOffset === clampedMonthOffset,
    );

    setActiveMonthOffset(clampedMonthOffset);

    if (monthStartIndex < 0) {
      return;
    }

    const columnIndex = Math.floor(monthStartIndex / 2);
    dateScrollRef.current?.scrollTo({
      x: columnIndex * (dateCircleSize + dateGridGap),
      animated: true,
    });
  };

  const handleSubscriptionDateScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    // Ignore programmatic (arrow-tap) scrolls — only track the month while the
    // user is actively dragging, so the label never flickers through months.
    if (!dates.length || !isUserDraggingRef.current) {
      return;
    }

    const centerX =
      event.nativeEvent.contentOffset.x + dateGridViewportWidth / 2;
    const visibleColumnIndex = Math.min(
      dateGridColumnCount - 1,
      Math.max(0, Math.floor(centerX / dateGridColumnWidth)),
    );
    const visibleDateIndex = Math.min(dates.length - 1, visibleColumnIndex * 2);
    const visibleMonthOffset = dates[visibleDateIndex]?.monthOffset ?? 0;

    setActiveMonthOffset(current =>
      current === visibleMonthOffset ? current : visibleMonthOffset,
    );
  };

  const handleDateSelect = (index: number) => {
    if (selectedDateIndexes.includes(index)) {
      onDateRemove(index);
      return;
    }

    if (
      // Up to all 7 weekdays may be selected — every weekday already appears
      // once in the 7-day window below, so this cap is really just a guard.
      selectedDateIndexes.length >= 7 ||
      // Block start/second dates whose 4-week schedule would fall outside the
      // configured booking window.
      !isSubscriptionScheduleWithinWindow(dates, index) ||
      (primarySelectedDate !== null &&
        (index < primarySelectedDate || index > primarySelectedDate + 6))
    ) {
      return;
    }

    onDateSelect(index);
    setActiveMonthOffset(dates[index]?.monthOffset ?? 0);
  };

  const handleTimeSlotPress = (index: number) => {
    const slot = subscriptionSlots[index];

    if (!slot) {
      return;
    }

    const fallbackIndex = findFallbackSlotIndex(
      subscriptionSlots,
      index,
      durationHours,
    );

    if (fallbackIndex === null) {
      showToast('error', 'Staff not available for selected timeslot', '');
      return;
    }

    // For today, the duration-fitting fallback can walk back into the current /
    // past hour to fit the full duration. That both lets a past time be booked
    // and makes that past slot reappear in the grid (changing the visible slot
    // count on selection). Reject it — a valid start must still be in the future.
    const fallbackSlot = subscriptionSlots[fallbackIndex];
    const isTodaySelected = Boolean(
      selectedDateItem && isDubaiToday(selectedDateItem.date),
    );

    if (
      isTodaySelected &&
      fallbackSlot &&
      fallbackSlot.hour < getEarliestBookableHour()
    ) {
      showToast('error', 'Staff not available for selected timeslot', '');
      return;
    }

    onSlotSelect(fallbackIndex);
  };

  const handleConfirm = () => {
    if (
      primarySelectedDate === null ||
      selectedSlotIndex === null ||
      !selectedDateItem ||
      !selectedSlot ||
      selectedEndHour === null
    ) {
      return;
    }

    if (!hasContinuousBookingHours) {
      showToast('error', 'Staff not available for selected timeslot', '');
      return;
    }

    onConfirm({
      dateIndex: primarySelectedDate,
      slotIndex: selectedSlotIndex,
      dateText: subscriptionDays.map(day => day.weekday).join(', '),
      timeText: `${selectedSlot.label.replace(' ', '')}-${formatCartTimeLabel(
        selectedEndHour,
      ).replace(' ', '')}`,
      slotDate: getDateKey(selectedDateItem.date),
      startTime: formatApiClockTime(selectedSlot.hour),
      endTime: formatApiClockTime(selectedSlot.hour + durationHours),
      bookingType: 'SUBSCRIPTION',
      subscriptionBaseDateIndexes: selectedDateIndexes,
      subscriptionDays,
      subscriptionSlotDates: selectedDateIndexes.flatMap(
        dateIndex =>
          Array.from({ length: 4 }, (_, visitIndex) => {
            const visitDate =
              dates[dateIndex + visitIndex * 7] ?? dates[dateIndex];
            return visitDate ? getDateKey(visitDate.date) : null;
          }).filter(Boolean) as string[],
      ),
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <Pressable style={styles.modalBackdropPressable} onPress={onClose} />
        <SafeAreaView style={styles.subscriptionSlotScreen} edges={['bottom']}>
          <ImageBackground
            source={greenLightHalfBg}
            resizeMode="stretch"
            style={styles.subscriptionSlotHeader}
            imageStyle={styles.subscriptionSlotHeaderBackground}
          >
            <View style={styles.subscriptionSlotHeaderTitleRow}>
              <AppText
                weight="medium"
                size={20}
                color={COLORS.white}
                style={styles.subscriptionSlotTitle}
              >
                Selection slot for
              </AppText>
              <View style={styles.subscriptionSlotBadge}>
                <Image
                  source={dateAnimationImage}
                  style={styles.subscriptionSlotBadgeIcon}
                />
                <AppText
                  weight="regular"
                  size={10}
                  color={COLORS.liteBlack}
                  style={styles.subscriptionSlotBadgeText}
                >
                  Monthly Subscription
                </AppText>
              </View>
            </View>
            <Pressable
              style={styles.subscriptionSlotCloseButton}
              onPress={onClose}
            >
              <CrossWhiteIcon width={30} height={30} />
            </Pressable>
          </ImageBackground>
          <ScrollView
            style={styles.slotScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.subscriptionSlotContent}
          >
            {service ? (
              <ServiceCard
                item={service}
                showActions={false}
                hideSubscriptionPromoCard
              />
            ) : null}
            <View style={styles.pickerHeader}>
              <View style={styles.pickerLabelRow}>
                <CalendarIcon width={12} height={12} />
                <AppText size={12} weight="medium" style={styles.pickerLabel}>
                  Choose your date
                </AppText>
              </View>
              <View style={[styles.monthRow, styles.subscriptionMonthRow]}>
                <Pressable
                  hitSlop={10}
                  disabled={activeMonthOffset === 0}
                  onPress={() => scrollToMonth(activeMonthOffset - 1)}
                >
                  <ArrowLeftBlackIcon
                    width={18}
                    height={18}
                    opacity={activeMonthOffset === 0 ? 0.35 : 1}
                  />
                </Pressable>
                <AppText size={12} style={styles.monthText}>
                  {getMonthNameByOffset(activeMonthOffset)}
                </AppText>
                <Pressable
                  hitSlop={10}
                  disabled={activeMonthOffset === maxMonthOffset}
                  onPress={() => scrollToMonth(activeMonthOffset + 1)}
                >
                  <ArrowRightBlackIcon
                    width={18}
                    height={18}
                    opacity={activeMonthOffset === maxMonthOffset ? 0.35 : 1}
                  />
                </Pressable>
              </View>
            </View>
            <View style={styles.subscriptionVisitInfo}>
              <Svg
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                style={styles.subscriptionVisitInfoBackground}
              >
                <Defs>
                  <SvgLinearGradient
                    id="subscriptionInfoBg"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <Stop offset="0" stopColor="#FFFFFF" />
                    <Stop offset="1" stopColor="#FFFBCF" />
                  </SvgLinearGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill="url(#subscriptionInfoBg)"
                />
              </Svg>
              <Pressable
                style={styles.subscriptionVisitInfoPressable}
                onPress={() => setIsVisitInfoExpanded(value => !value)}
              >
                <View style={styles.subscriptionVisitInfoHeader}>
                  <AppText
                    weight="semibold"
                    size={12}
                    color={COLORS.liteBlack}
                    style={styles.subscriptionVisitTitle}
                  >
                    How your subscription visits are scheduled?
                  </AppText>
                  {isVisitInfoExpanded ? (
                    <ArrowUpFaqIcon width={14} height={14} />
                  ) : (
                    <ArrowDownFaqIcon width={14} height={14} />
                  )}
                </View>
                <View style={styles.subscriptionVisitSummaryRow}>
                  <View style={styles.subscriptionVisitSummaryTextWrap}>
                    <AppText
                      weight="regular"
                      size={10}
                      color={COLORS.darkGrey}
                      style={styles.subscriptionVisitText}
                      numberOfLines={isVisitInfoExpanded ? undefined : 1}
                    >
                      <AppText
                        weight="medium"
                        size={10}
                        color={COLORS.black1}
                        style={styles.subscriptionVisitTextHighlight}
                      >
                        {subscriptionVisitSummaryLabel}
                      </AppText>{' '}
                      {subscriptionVisitSummaryText}
                    </AppText>
                  </View>
                </View>
                {isVisitInfoExpanded ? (
                  <>
                    <AppText
                      weight="medium"
                      size={10}
                      color={COLORS.black1}
                      style={[
                        styles.subscriptionVisitText,
                        styles.subscriptionVisitTextHighlight,
                        styles.subscriptionVisitExampleLabel,
                      ]}
                    >
                      Example:
                    </AppText>
                    <AppText
                      weight="regular"
                      size={10}
                      color={COLORS.textBlack}
                      style={styles.subscriptionVisitText}
                    >
                      Select 7 July (Monday) - Visits on 7, 14, 21, and 28 July.
                    </AppText>
                  </>
                ) : null}
                {isVisitInfoExpanded ? (
                  <>
                    <AppText
                      weight="medium"
                      size={10}
                      color={COLORS.black1}
                      style={[
                        styles.subscriptionVisitText,
                        styles.subscriptionVisitTextHighlight,
                        styles.subscriptionVisitExampleLabel,
                      ]}
                    >
                      Example:
                    </AppText>
                    <AppText
                      weight="regular"
                      size={10}
                      color={COLORS.textBlack}
                      style={styles.subscriptionVisitText}
                    >
                      Choose Monday &amp; Thursday - Visits will be scheduled
                      every Monday and Thursday for 4 weeks.
                    </AppText>
                  </>
                ) : null}
              </Pressable>
            </View>
            <ScrollView
              ref={dateScrollRef}
              horizontal
              nestedScrollEnabled
              onScroll={handleSubscriptionDateScroll}
              onScrollBeginDrag={() => {
                isUserDraggingRef.current = true;
              }}
              onScrollEndDrag={() => {
                isUserDraggingRef.current = false;
              }}
              onMomentumScrollEnd={() => {
                isUserDraggingRef.current = false;
              }}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              style={styles.subscriptionDateScroll}
              contentContainerStyle={styles.subscriptionDateScrollContent}
            >
              <View
                style={[
                  styles.dateGrid,
                  styles.subscriptionDateGrid,
                  { width: dateGridWidth },
                ]}
              >
                {dates.map((date, index) => {
                  const isBaseSelected = selectedDateIndexes.includes(index);
                  const isAutoSelected = subscriptionVisitMap.has(index);
                  const isSecondRow = index % 2 === 1;
                  const isOutsideSelectionWeek =
                    primarySelectedDate !== null &&
                    (index < primarySelectedDate ||
                      index > primarySelectedDate + 6);
                  // A date is only selectable if its own 4-week subscription
                  // schedule stays inside the 3-month booking window.
                  const wouldExceedWindow = !isSubscriptionScheduleWithinWindow(
                    dates,
                    index,
                  );
                  const isDisabled =
                    (!isBaseSelected && isAutoSelected) ||
                    (!isAutoSelected &&
                      (selectedDateIndexes.length >= 7 ||
                        isOutsideSelectionWeek ||
                        wouldExceedWindow));
                  const isMutedDisabled = isDisabled && !isAutoSelected;

                  return (
                    <View
                      key={`${date.day}-${date.label}`}
                      style={styles.subscriptionDateCell}
                    >
                      <Pressable
                        style={[
                          styles.dateCircle,
                          styles.subscriptionDateCircle,
                          isAutoSelected && styles.dateCircleActive,
                          isBaseSelected &&
                            styles.subscriptionDateCircleSelected,
                          isBaseSelected &&
                            (isSecondRow
                              ? styles.subscriptionDateCircleSelectedSecondRow
                              : styles.subscriptionDateCircleSelectedTopRow),
                          isMutedDisabled && styles.dateCircleDisabled,
                        ]}
                        disabled={isDisabled}
                        onPress={() => handleDateSelect(index)}
                      >
                        {isBaseSelected ? (
                          <Pressable
                            hitSlop={8}
                            style={[
                              styles.subscriptionDateRemoveButton,
                              styles.subscriptionDateRemoveButtonTopRow,
                            ]}
                            onPress={() => onDateRemove(index)}
                          >
                            <CrossWhiteIcon width={26} height={26} />
                          </Pressable>
                        ) : null}
                        <AppText
                          size={12}
                          color={COLORS.grey}
                          style={[
                            styles.dateDay,
                            isAutoSelected && styles.dateDayActive,
                            isBaseSelected &&
                              !isSecondRow &&
                              styles.subscriptionDateTextWithTopRemove,
                          ]}
                        >
                          {date.day}
                        </AppText>
                        <AppText
                          size={12}
                          color={COLORS.grey}
                          style={[
                            styles.dateLabel,
                            isAutoSelected && styles.dateDayActive,
                          ]}
                        >
                          {date.label}
                        </AppText>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
            <View style={styles.pickerLabelRow}>
              <TimerIcon width={13} height={13} />
              <AppText size={12} weight="medium" style={styles.pickerLabel}>
                Select your time
              </AppText>
            </View>
            <View style={styles.dottedDivider} />
            <View style={styles.slotGrid}>
              {subscriptionSlots.map(slot => {
                const slotIndex = subscriptionSlots.findIndex(
                  timeSlot => timeSlot.hour === slot.hour,
                );
                // A slot absent from visibleSubscriptionSlots is a past hour for
                // the selected date when that date is today (Dubai time). Keep it
                // in the grid but disable it so it can't be selected.
                const isPastSlot = !visibleSubscriptionSlots.some(
                  timeSlot => timeSlot.hour === slot.hour,
                );
                const isSelectedRange =
                  !!selectedSlot &&
                  selectedEndHour !== null &&
                  slot.hour >= selectedSlot.hour &&
                  slot.hour <= selectedEndHour;
                const isPreviousSelected =
                  !isSlotRowStart(slotIndex) &&
                  !!selectedSlot &&
                  selectedEndHour !== null &&
                  subscriptionSlots[slotIndex - 1]?.hour >= selectedSlot.hour &&
                  subscriptionSlots[slotIndex - 1]?.hour <= selectedEndHour &&
                  isSelectedRange;

                return (
                  <View
                    key={`${slot.label}-${slot.hour}`}
                    style={styles.timePillWrap}
                    onLayout={e =>
                      handleSlotLayout(slotIndex, e.nativeEvent.layout.x)
                    }
                  >
                    {isSelectedRange && isPreviousSelected ? (
                      <View style={styles.timePillConnector} />
                    ) : null}
                    <Pressable
                      style={[
                        styles.timePill,
                        isSelectedRange && styles.timePillActive,
                        isPastSlot && styles.timePillDisabled,
                      ]}
                      disabled={isPastSlot}
                      onPress={() => handleTimeSlotPress(slotIndex)}
                    >
                      <AppText
                        size={12}
                        style={[
                          styles.timeText,
                          isSelectedRange && styles.timeTextActive,
                          isPastSlot && styles.timeTextDisabled,
                        ]}
                      >
                        {slot.label}
                      </AppText>
                    </Pressable>
                  </View>
                );
              })}
            </View>
            <SubscriptionDatePreview
              subscriptionDays={subscriptionDays}
              showConfirmButton={hasCompleteSelection}
              onConfirm={handleConfirm}
            />
          </ScrollView>
          {isPrefillLoading ? (
            <View style={styles.slotPrefillLoader}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <AppText
                weight="medium"
                size={12}
                color={COLORS.grey}
                style={styles.slotPrefillLoaderText}
              >
                Loading slot details...
              </AppText>
            </View>
          ) : null}
        </SafeAreaView>
        {/* Mount the toast only while the modal is open so it (re)registers as
            the active react-native-toast-message instance — otherwise a toast
            fired from inside this modal shows on another screen's instance,
            rendering behind the modal.

            Kept OUTSIDE the sheet: inside it, the toast is clipped by the
            sheet's bounds and painted beneath its content on Android. The
            wrapper stacks it above the sheet, and box-none lets touches pass
            through to the slot picker underneath. */}
        {visible ? (
          <View pointerEvents="box-none" style={styles.toastOverlay}>
            <ToastMessage />
          </View>
        ) : null}
      </View>
    </Modal>
  );
};

const PolicyBullet = ({ text }: { text: string }) => (
  <View style={styles.infoBulletRow}>
    <View style={styles.infoBulletDot} />
    <AppText weight="regular" size={10} style={styles.infoBulletText}>
      {text}
    </AppText>
  </View>
);

const CancellationInfoCard = () => {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <View style={[styles.infoCard, styles.infoBlock]}>
      <Pressable
        onPress={() => setExpanded(current => !current)}
        style={({ pressed }) => [pressed && styles.infoCardPressed]}
      >
        <View style={styles.infoHeaderRow}>
          <View style={styles.infoTitleWrap}>
            <AppText weight="semibold" size={14} style={styles.infoTitle}>
              {CART_CANCELLATION_POLICY_TITLE}
            </AppText>
            <View style={styles.infoSubtitleRow}>
              <AppText weight="medium" size={10} style={styles.infoText}>
                {CART_CANCELLATION_POLICY_SUBTITLE}
              </AppText>
              {!expanded ? <ArrowDownFaqIcon width={14} height={14} /> : null}
            </View>
          </View>
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.infoExpandedContent}>
          <View style={styles.infoDivider} />
          <AppText weight="semibold" size={12} style={styles.infoSectionTitle}>
            {CART_CANCELLATION_ONE_TIME_SERVICE_TITLE}
          </AppText>

          <AppText weight="medium" size={10} style={styles.infoPolicyLabel}>
            {CART_CANCELLATION_POLICY_LABEL}
          </AppText>
          {CART_CANCELLATION_POLICY_BULLETS.map(text => (
            <PolicyBullet key={text} text={text} />
          ))}

          <AppText
            weight="medium"
            size={10}
            style={[styles.infoPolicyLabel, styles.infoGroupSpacing]}
          >
            {CART_RESCHEDULING_POLICY_LABEL}
          </AppText>
          {CART_RESCHEDULING_POLICY_BULLETS.map(text => (
            <PolicyBullet key={text} text={text} />
          ))}

          <View style={styles.infoDivider} />

          <AppText weight="medium" size={12} style={styles.infoSectionTitle}>
            {CART_CANCELLATION_MONTHLY_SERVICE_TITLE}
          </AppText>

          <AppText weight="medium" size={10} style={styles.infoPolicyLabel}>
            {CART_CANCELLATION_POLICY_LABEL}
          </AppText>
          {CART_MONTHLY_CANCELLATION_POLICY_BULLETS.map(text => (
            <PolicyBullet key={text} text={text} />
          ))}

          <AppText
            weight="medium"
            size={10}
            style={[styles.infoPolicyLabel, styles.infoGroupSpacing]}
          >
            {CART_RESCHEDULING_POLICY_LABEL}
          </AppText>
          {CART_MONTHLY_RESCHEDULING_POLICY_BULLETS.map(text => (
            <PolicyBullet key={text} text={text} />
          ))}

          <Pressable
            onPress={() => setExpanded(false)}
            style={({ pressed }) => [
              styles.infoMinimizeButton,
              pressed && styles.infoMinimizeButtonPressed,
            ]}
          >
            <AppText weight="regular" size={12} style={styles.infoMinimizeText}>
              {CART_CANCELLATION_MINIMIZE_LABEL}
            </AppText>
            <ArrowUpFaqIcon width={14} height={14} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};

const PriceSummaryCard = ({
  priceSummary,
  services,
}: {
  priceSummary?: CartPriceSummary;
  services: CartService[];
}) => {
  const fallbackTotalPrice = services.reduce(
    (sum, service) => sum + parseCurrencyAmount(service.price),
    0,
  );
  const currency = priceSummary?.currency || 'AED';
  const totalPrice =
    typeof priceSummary?.subtotal === 'number'
      ? priceSummary.subtotal
      : fallbackTotalPrice;
  // Whether the cart contains at least one monthly-subscription package — used
  // to show the "Sub. discount (Only monthly sub)" row.
  // Item flags come from the cart API and are not always present. If the server
  // has reported a subscription discount, that is proof enough on its own —
  // otherwise a logged-in cart shows no discount row despite being charged one.
  const hasSubscription =
    services.some(
      service => service.monthSubscription || service.hasSubscription,
    ) ||
    (typeof priceSummary?.subscriptionDiscount === 'number' &&
      priceSummary.subscriptionDiscount > 0);
  // Discounts, service fee and VAT all come from the API. Nothing is estimated
  // client-side: with no summary these stay 0 and their rows are not rendered,
  // rather than showing invented figures.
  const packageDiscount =
    typeof priceSummary?.packageDiscount === 'number'
      ? priceSummary.packageDiscount
      : 0;

  // Monthly-subscription discount, straight from the API. It reports 0 until
  // the slots are chosen and it can work the discount out, so the row shows
  // "AED 0.00" until then without anything being estimated here.
  const subscriptionDiscount =
    typeof priceSummary?.subscriptionDiscount === 'number'
      ? priceSummary.subscriptionDiscount
      : 0;
  // Subtotal after all discounts.
  const discountedTotal =
    typeof priceSummary?.discountedTotal === 'number'
      ? priceSummary.discountedTotal
      : totalPrice - packageDiscount - subscriptionDiscount;
  const hasAnyDiscount =
    packageDiscount > 0 || subscriptionDiscount > 0 || hasSubscription;
  // Logged out there is no server summary, so VAT is worked out here at the
  // rate the row states. e.g. 5% of 599 = 29.95. Rounded to 2dp because
  // floating point gives 29.950000000000003.
  const vatPrice =
    typeof priceSummary?.tax === 'number'
      ? priceSummary.tax
      : Math.round(Math.max(discountedTotal, 0) * VAT_RATE * 100) / 100;
  const toPay =
    typeof priceSummary?.finalPayableAmount === 'number'
      ? priceSummary.finalPayableAmount
      : discountedTotal + vatPrice;

  return (
    <View style={styles.priceSummaryCard}>
      <AppText weight="regular" size={10} style={styles.priceSummaryTitle}>
        Price summary
      </AppText>
      <View style={styles.priceSummaryDivider} />
      {services.map(service => (
        <View key={`summary-${service.id}`} style={styles.priceSummaryRow}>
          <AppText
            weight="medium"
            size={12}
            style={styles.priceSummaryServiceName}
            numberOfLines={1}
          >
            {service.title}
          </AppText>
          <View style={styles.priceSummaryAmountRow}>
            <AppText
              weight="regular"
              size={10}
              style={styles.priceSummaryOldPrice}
            >
              {service.oldPrice}
            </AppText>
            <AppText weight="medium" size={12} style={styles.priceSummaryPrice}>
              {service.price}
            </AppText>
          </View>
        </View>
      ))}
      {/* With a single package the sub total just repeats that package's own
          price, so it only earns its place once there is more than one. */}
      {/* {services.length > 1 ? ( */}
      <View style={styles.priceSummaryRow}>
        <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
          {hasSubscription ? 'Sub total' : 'Sub total'}
        </AppText>
        <AppText weight="medium" size={12} style={styles.priceSummaryPrice}>
          {formatWholeCurrency(totalPrice, currency)}
        </AppText>
      </View>
      {/* // ) : null} */}

      {hasSubscription ? (
        <View style={styles.priceSummaryDiscountBlock}>
          <View style={styles.priceSummaryDiscountRow}>
            <AppText
              weight="regular"
              size={12}
              style={styles.priceSummaryLabel}
            >
              Discount price
            </AppText>
            <AppText
              weight="regular"
              size={10}
              style={styles.priceSummaryMutedValue}
            >
              -{formatCurrency(subscriptionDiscount, currency)}
            </AppText>
          </View>
          <AppText
            weight="regular"
            size={10}
            style={styles.priceSummarySubscriptionNote}
          >
            30% Off (Only for Monthly Subscription)
          </AppText>
        </View>
      ) : null}

      {/* Shown only for a monthly-subscription cart — a normal package has no
          subscription discount, so the discounted total would just repeat the
          sub total. */}
      {hasSubscription ? (
        <View style={styles.priceSummaryRow}>
          <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
            Discounted Total
          </AppText>
          <AppText weight="medium" size={12} style={styles.priceSummaryPrice}>
            {/* Subtotal after the discounts, not the discount itself — i.e.
                package price minus the 30% subscription amount. */}
            {formatWholeCurrency(discountedTotal, currency)}
          </AppText>
        </View>
      ) : null}

      {/* {typeof serviceFee === 'number' ? ( */}
      <View style={styles.priceSummaryRow}>
        <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
          Service fee
        </AppText>
        <View style={styles.priceSummaryAmountRow}>
          <AppText
            weight="regular"
            size={10}
            style={styles.priceSummaryOldPrice}
          >
            AED 2.00
          </AppText>
          <AppText weight="medium" size={12} style={styles.priceSummaryPrice}>
            Free
          </AppText>
        </View>
      </View>
      {/* ) : null} */}
      {/* {vatPrice > 0 ? ( */}
      <View style={styles.priceSummaryRow}>
        <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
          VAT 5%
        </AppText>
        <AppText
          weight="regular"
          size={10}
          style={styles.priceSummaryMutedValue}
        >
          {formatCurrency(vatPrice, currency)}
        </AppText>
      </View>
      {/* ) : null} */}
      <View style={styles.priceSummaryTotalRow}>
        <AppText
          weight="semibold"
          size={14}
          style={styles.priceSummaryTotalLabel}
        >
          To pay
        </AppText>
        <AppText
          weight="semibold"
          size={14}
          style={styles.priceSummaryTotalValue}
        >
          {formatCurrency(toPay, currency)}
        </AppText>
      </View>
    </View>
  );
};

export const FilledCart = ({
  services,
  addressDetails,
  priceSummary,
  selectedSlots,
  bottomContentInset = 0,
  onAddressPress,
  onEditService,
  onSubscriptionPress,
  onDelete,
  onEditSlot,
  onDeleteSlot,
}: FilledCartProps) => {
  const [visiblePage, setVisiblePage] = React.useState(1);
  const visibleServices = services.slice(0, visiblePage * SERVICE_PAGE_SIZE);
  const canLoadMoreServices = visibleServices.length < services.length;
  const listBottomInset = Math.max(
    bottomContentInset + moderateScale(12),
    moderateScale(60),
  );

  React.useEffect(() => {
    setVisiblePage(1);
  }, [services.length]);

  const loadMoreServices = () => {
    if (canLoadMoreServices) {
      setVisiblePage(current => current + 1);
    }
  };

  return (
    <FlatList
      data={visibleServices}
      keyExtractor={item => item.id}
      renderItem={({ item }) => {
        const selectedSlot = selectedSlots[item.id];

        return (
          <View style={styles.serviceBlock}>
            <ServiceCard
              item={item}
              onEdit={() => onEditService(item)}
              onDelete={() => onDelete(item.id)}
              onSubscriptionPress={() => onSubscriptionPress(item)}
              selectedSlot={selectedSlot}
              onEditSlot={() => selectedSlot && onEditSlot(item, selectedSlot)}
              onDeleteSlot={() => onDeleteSlot(item.id)}
            />
          </View>
        );
      }}
      ListHeaderComponent={
        <>
          <AddressCard
            addressDetails={addressDetails}
            onPress={onAddressPress}
          />
          <AppText
            weight="regular"
            size={12}
            color={COLORS.grey1}
            style={styles.sectionLabel}
          >
            Selected Services
          </AppText>
        </>
      }
      ListFooterComponent={
        <>
          <CancellationInfoCard />
          <PriceSummaryCard services={services} priceSummary={priceSummary} />
        </>
      }
      onEndReached={loadMoreServices}
      onEndReachedThreshold={0.35}
      showsVerticalScrollIndicator={false}
      scrollIndicatorInsets={{ bottom: listBottomInset }}
      contentContainerStyle={[
        styles.filledContent,
        { paddingBottom: listBottomInset },
      ]}
    />
  );
};

export const MultiServiceModal = ({
  visible,
  services,
  selectedSlots,
  onClose,
  onSelect,
}: MultiServiceModalProps) => (
  <Modal
    visible={visible}
    transparent
    animationType="slide"
    onRequestClose={onClose}
  >
    <View style={styles.modalBackdrop}>
      <Pressable style={styles.modalBackdropPressable} onPress={onClose} />
      <View style={styles.multiSheet}>
        <View style={styles.modalHandle} />
        <AppText weight="medium" size={16} style={styles.modalTitle}>
          Choose your convenient slot
        </AppText>
        <AppText size={12} weight="regular" style={styles.modalSubtitle}>
          Customize your booking based on property type, duration, and staff
          requirements.
        </AppText>
        <View style={styles.modalDivider} />
        <ScrollView
          style={styles.multiServiceScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.multiServiceList}
          nestedScrollEnabled
        >
          {services.map(service => (
            <ServiceCard
              key={service.id}
              item={service}
              compact
              showActions={false}
              showSelect
              hideSelectedSlotPreview
              hideSubscriptionPromoCard
              slotActionLabel={
                selectedSlots[service.id] ? 'Edit slot' : 'Select slot'
              }
              onSelect={() => onSelect(service)}
            />
          ))}
        </ScrollView>
      </View>
      {/* Mount the toast only while the modal is open so it (re)registers as
          the active react-native-toast-message instance — otherwise a toast
          fired from inside this modal shows on another screen's instance,
          rendering behind the modal. */}
      {visible ? <ToastMessage /> : null}
    </View>
  </Modal>
);

export const SlotSelection = ({
  availableDates,
  confirmDisabled = false,
  confirmLabel = 'Confirm slot',
  visible,
  service,
  slots,
  selectedDate,
  selectedSlotIndex,
  retainedDateKey,
  isDateLoading = false,
  isPrefillLoading = false,
  title = 'Selection slot for',
  dateSectionLabel = 'Choose your date',
  timeSectionLabel = 'Select your time',
  selectedSlotLabel = 'Selected slot',
  bookedSlot = null,
  onClose,
  onConfirm,
  onDateSelect,
  onSlotSelect,
}: SlotSelectionProps) => {
  const dateScrollRef = React.useRef<ScrollView>(null);
  // Only update the month label from scroll events while the user is physically
  // dragging. Arrow-tap scrolls are programmatic and never fire onScrollBeginDrag,
  // so they can't make the label flicker through the months they animate past.
  const isUserDraggingRef = React.useRef(false);
  const { width: windowWidth } = useWindowDimensions();
  const [activeMonthOffset, setActiveMonthOffset] = React.useState(0);
  const { handleItemLayout: handleSlotLayout, isRowStart: isSlotRowStart } =
    useChipRowStarts();
  const dates = React.useMemo(
    () => getApiDateItems(availableDates),
    [availableDates],
  );
  const maxMonthOffset = React.useMemo(
    () =>
      dates.reduce(
        (maxOffset, date) => Math.max(maxOffset, date.monthOffset),
        0,
      ),
    [dates],
  );
  const dateGridColumnCount = Math.ceil(dates.length / 2);
  const responsiveDateCircleSize =
    (windowWidth - slotHorizontalPadding * 2 - dateGridGap * 4) / 5;
  const dateGridWidth =
    responsiveDateCircleSize * dateGridColumnCount +
    dateGridGap * Math.max(0, dateGridColumnCount - 1);
  const dateGridColumnWidth = dateCircleSize + dateGridGap;
  const dateGridViewportWidth = dateCircleSize * 5 + dateGridGap * 4;
  const durationHours = service ? getDurationHours(service.duration) : 1;
  const selectedSlot =
    selectedSlotIndex === null ? null : slots[selectedSlotIndex];
  const selectedEndHour = selectedSlot
    ? getSlotEndHour(selectedSlot, durationHours)
    : null;
  const selectedDateItem = selectedDate === null ? null : dates[selectedDate];
  const hasCompleteSelection =
    !!selectedDateItem && !!selectedSlot && selectedEndHour !== null;
  const shouldShowTimeSelection = selectedDate !== null;
  // Monthly reschedule uses static time slots, so past hours must be disabled
  // client-side when the selected date is today in Dubai (the service timezone).
  const isSelectedDateDubaiToday =
    !!selectedDateItem && isDubaiToday(selectedDateItem.date);
  const earliestBookableHour = getEarliestBookableHour();
  const unavailableDateKeys = React.useMemo(
    () =>
      new Set(
        (availableDates ?? [])
          .filter(isDateAvailabilityFalse)
          .map(getAvailableDateKey)
          .filter(dateKey => dateKey !== retainedDateKey)
          .filter(Boolean),
      ),
    [availableDates, retainedDateKey],
  );

  React.useEffect(() => {
    if (visible) {
      setActiveMonthOffset(0);
      requestAnimationFrame(() => {
        dateScrollRef.current?.scrollTo({ x: 0, animated: false });
      });
    }
  }, [visible]);

  const scrollToMonth = (monthOffset: number) => {
    const clampedMonthOffset = Math.min(
      maxMonthOffset,
      Math.max(0, monthOffset),
    );
    const monthStartIndex = dates.findIndex(
      date => date.monthOffset === clampedMonthOffset,
    );

    setActiveMonthOffset(clampedMonthOffset);

    if (monthStartIndex < 0) {
      return;
    }

    const columnIndex = Math.floor(monthStartIndex / 2);
    dateScrollRef.current?.scrollTo({
      x: columnIndex * (responsiveDateCircleSize + dateGridGap),
      animated: true,
    });
  };

  const handleDateScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    // Ignore programmatic (arrow-tap) scrolls — only track the month while the
    // user is actively dragging, so the label never flickers through months.
    if (!dates.length || !isUserDraggingRef.current) {
      return;
    }

    const centerX =
      event.nativeEvent.contentOffset.x + dateGridViewportWidth / 2;
    const visibleColumnIndex = Math.min(
      dateGridColumnCount - 1,
      Math.max(0, Math.floor(centerX / dateGridColumnWidth)),
    );
    const visibleDateIndex = Math.min(dates.length - 1, visibleColumnIndex * 2);
    const visibleMonthOffset = dates[visibleDateIndex]?.monthOffset ?? 0;

    setActiveMonthOffset(current =>
      current === visibleMonthOffset ? current : visibleMonthOffset,
    );
  };

  const handleDateSelect = (index: number) => {
    if (unavailableDateKeys.has(getDateKey(dates[index].date))) {
      return;
    }

    console.log('NORMAL_SLOT_DATE_TAP ===>', {
      index,
      date: getDateKey(dates[index].date),
      label: dates[index].label,
    });
    onDateSelect(index, getDateKey(dates[index].date));
    setActiveMonthOffset(dates[index]?.monthOffset ?? 0);
  };

  const handleTimeSlotPress = (index: number) => {
    const fallbackIndex = findFallbackSlotIndex(slots, index, durationHours);

    if (fallbackIndex === null) {
      showToast('error', 'Staff not available for selected timeslot', '');
      return;
    }

    onSlotSelect(fallbackIndex);
  };

  const handleConfirm = () => {
    if (
      selectedDate === null ||
      selectedSlotIndex === null ||
      !selectedDateItem ||
      !selectedSlot ||
      selectedEndHour === null
    ) {
      return;
    }

    onConfirm({
      dateIndex: selectedDate,
      slotIndex: selectedSlotIndex,
      dateText: formatFooterDate(selectedDateItem),
      timeText: `${selectedSlot.label.replace(' ', '')}-${formatCartTimeLabel(
        selectedEndHour,
      ).replace(' ', '')}`,
      slotDate: getDateKey(selectedDateItem.date),
      startTime:
        selectedSlot.startTime ?? formatApiClockTime(selectedSlot.hour),
      endTime: selectedSlot.endTime ?? formatApiClockTime(selectedEndHour),
      bookingType: 'ONE_TIME',
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <Pressable style={styles.modalBackdropPressable} onPress={onClose} />
        <View style={styles.slotScreen}>
          <StatusBar barStyle="dark-content" />
          <View style={styles.slotHeader}>
            <AppText weight="medium" size={20} style={styles.slotHeaderTitle}>
              {title}
            </AppText>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <Close style={styles.close} height={10} width={10} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.slotScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.slotContent}
          >
            {service ? (
              <ServiceCard
                item={service}
                showActions={false}
                hideSubscriptionPromoCard
              />
            ) : null}
            {bookedSlot ? (
              <View style={styles.slotBookedBanner}>
                <AppText
                  weight="regular"
                  size={12}
                  style={styles.slotBookedBannerLabel}
                >
                  {bookedSlot.label}
                </AppText>
                <AppText
                  weight="semibold"
                  size={16}
                  style={styles.slotBookedBannerValue}
                >
                  {bookedSlot.value}
                </AppText>
              </View>
            ) : null}
            <View style={styles.pickerHeader}>
              <View style={styles.pickerLabelRow}>
                <CalendarIcon width={14} height={14} />
                <AppText size={12} weight="medium" style={styles.pickerLabel}>
                  {dateSectionLabel}
                </AppText>
              </View>
              <View style={styles.monthRow}>
                <Pressable
                  hitSlop={10}
                  disabled={activeMonthOffset === 0}
                  onPress={() => scrollToMonth(activeMonthOffset - 1)}
                >
                  <ArrowLeftBlackIcon
                    width={14}
                    height={14}
                    opacity={activeMonthOffset === 0 ? 0.35 : 1}
                  />
                </Pressable>
                <AppText size={10} style={styles.monthText}>
                  {getMonthNameByOffset(activeMonthOffset)}
                </AppText>
                <Pressable
                  hitSlop={10}
                  disabled={activeMonthOffset === maxMonthOffset}
                  onPress={() => scrollToMonth(activeMonthOffset + 1)}
                >
                  <ArrowRightBlackIcon
                    width={14}
                    height={14}
                    opacity={activeMonthOffset === maxMonthOffset ? 0.35 : 1}
                  />
                </Pressable>
              </View>
            </View>
            <View style={styles.dottedDivider} />
            {isDateLoading ? (
              <View style={styles.dateLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <AppText
                  weight="medium"
                  size={12}
                  color={COLORS.grey}
                  style={styles.dateLoaderText}
                >
                  Loading dates...
                </AppText>
              </View>
            ) : (
              <ScrollView
                ref={dateScrollRef}
                horizontal
                nestedScrollEnabled
                onScroll={handleDateScroll}
                onScrollBeginDrag={() => {
                  isUserDraggingRef.current = true;
                }}
                onScrollEndDrag={() => {
                  isUserDraggingRef.current = false;
                }}
                onMomentumScrollEnd={() => {
                  isUserDraggingRef.current = false;
                }}
                scrollEventThrottle={16}
                showsHorizontalScrollIndicator={false}
              >
                <View style={[styles.dateGrid, { width: dateGridWidth }]}>
                  {dates.map((date, index) => {
                    const isUnavailable = unavailableDateKeys.has(
                      getDateKey(date.date),
                    );

                    return (
                      <Pressable
                        key={`${date.day}-${date.label}`}
                        disabled={isUnavailable}
                        style={[
                          styles.dateCircle,
                          selectedDate === index && styles.dateCircleActive,
                          isUnavailable && styles.dateCircleDisabled,
                        ]}
                        onPress={() => handleDateSelect(index)}
                      >
                        <AppText
                          size={10}
                          style={[
                            styles.dateDay,
                            selectedDate === index && styles.dateDayActive,
                          ]}
                        >
                          {date.day}
                        </AppText>
                        <AppText
                          size={10}
                          style={[
                            styles.dateLabel,
                            selectedDate === index && styles.dateDayActive,
                          ]}
                        >
                          {date.label}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            )}
            {shouldShowTimeSelection ? (
              <>
                <View style={styles.pickerLabelRow}>
                  <TimerIcon width={14} height={14} />
                  <AppText size={12} weight="medium" style={styles.pickerLabel}>
                    {timeSectionLabel}
                  </AppText>
                </View>
                <View style={styles.dottedDivider} />
                <View style={styles.slotGrid}>
                  {slots.map((slot, index) => {
                    const isSelectedRange =
                      !!selectedSlot &&
                      selectedEndHour !== null &&
                      slot.hour >= selectedSlot.hour &&
                      slot.hour <= selectedEndHour;
                    const isPreviousSelected =
                      !isSlotRowStart(index) &&
                      !!selectedSlot &&
                      selectedEndHour !== null &&
                      slots[index - 1]?.hour >= selectedSlot.hour &&
                      slots[index - 1]?.hour <= selectedEndHour &&
                      isSelectedRange;
                    const isUnavailable = !!slot.isUnavailable;
                    // Today, a slot needs BOOKING_LEAD_MINUTES of notice: at
                    // 15:30 the 16:00 slot still qualifies, at 15:31 it does not.
                    const isPastSlot =
                      isSelectedDateDubaiToday &&
                      slot.hour < earliestBookableHour;
                    const boundaryStartIndex = getSelectableBoundaryStartIndex(
                      slots,
                      slot.hour,
                      durationHours,
                    );
                    const isEndBoundarySelectable =
                      isUnavailable && boundaryStartIndex >= 0;
                    const isPressDisabled =
                      isPastSlot || (isUnavailable && !isEndBoundarySelectable);
                    const isVisuallyDisabled =
                      isPastSlot || (isUnavailable && !isEndBoundarySelectable);

                    return (
                      <View
                        key={`${slot.label}-${slot.hour}`}
                        style={styles.timePillWrap}
                        onLayout={e =>
                          handleSlotLayout(index, e.nativeEvent.layout.x)
                        }
                      >
                        {isSelectedRange && isPreviousSelected ? (
                          <View style={styles.timePillConnector} />
                        ) : null}
                        <Pressable
                          style={[
                            styles.timePill,
                            isSelectedRange && styles.timePillActive,
                            isVisuallyDisabled &&
                              !isSelectedRange &&
                              styles.timePillDisabled,
                          ]}
                          disabled={isPressDisabled}
                          onPress={() =>
                            handleTimeSlotPress(
                              isEndBoundarySelectable
                                ? boundaryStartIndex
                                : index,
                            )
                          }
                        >
                          <AppText
                            size={14}
                            weight="regular"
                            style={[
                              styles.timeText,
                              isSelectedRange && styles.timeTextActive,
                              isVisuallyDisabled &&
                                !isSelectedRange &&
                                styles.timeTextDisabled,
                            ]}
                          >
                            {slot.label}
                          </AppText>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              </>
            ) : null}
          </ScrollView>
          {isPrefillLoading && !isDateLoading ? (
            <View style={styles.slotPrefillLoader}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <AppText
                weight="medium"
                size={12}
                color={COLORS.grey}
                style={styles.slotPrefillLoaderText}
              >
                Loading slot details...
              </AppText>
            </View>
          ) : null}
          <View style={styles.slotFooter}>
            <View style={styles.selectedSlotInfo}>
              {hasCompleteSelection ? (
                <>
                  <AppText
                    size={10}
                    weight="regular"
                    color={COLORS.grey1}
                    style={styles.selectedLabel}
                  >
                    {selectedSlotLabel}
                  </AppText>
                  <View style={styles.selectedSlotRow}>
                    <View style={styles.selectedBorder}>
                      <AppText
                        weight="medium"
                        size={12}
                        color={COLORS.black1}
                        style={styles.selectedDateText}
                      >
                        {formatFooterDate(selectedDateItem)}
                      </AppText>
                      <View style={styles.selectedBorderSeparator} />
                    </View>
                    <AppText
                      weight="medium"
                      size={12}
                      color={COLORS.black1}
                      style={styles.selectedSlotText}
                    >
                      {selectedSlot.label.replace(' ', '')} -{' '}
                      {formatCartTimeLabel(selectedEndHour).replace(' ', '')}
                    </AppText>
                  </View>
                </>
              ) : null}
            </View>
            <Pressable
              style={[
                styles.confirmButton,
                (!hasCompleteSelection || confirmDisabled) &&
                  styles.confirmButtonDisabled,
              ]}
              disabled={!hasCompleteSelection || confirmDisabled}
              onPress={handleConfirm}
            >
              <AppText
                weight="medium"
                size={12}
                color={COLORS.white}
                style={styles.confirmText}
              >
                {confirmLabel}
              </AppText>
            </Pressable>
          </View>
        </View>
        {/* Mount the toast only while the modal is open so it (re)registers as
            the active react-native-toast-message instance — otherwise a toast
            fired from inside this modal shows on another screen's instance,
            rendering behind the modal.

            The wrapper stacks it above slotScreen explicitly instead of relying
            on the library's own zIndex. box-none lets touches through to the
            sheet, so the (invisible) full-screen wrapper does not eat taps. */}
        {visible ? (
          <View pointerEvents="box-none" style={styles.toastOverlay}>
            <ToastMessage />
          </View>
        ) : null}
      </View>
    </Modal>
  );
};
