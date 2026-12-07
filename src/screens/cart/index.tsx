import React from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  StatusBar,
  View,
} from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetModalProvider,
} from '@gorhom/bottom-sheet';

import { AppText } from '../../components';
import ToastMessage, { showToast } from '../../components/toastMessage';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  addCartItemRequest,
  clearGuestCart,
  createCartSlotRequest,
  deleteCartItemRequest,
  deleteCartSlotRequest,
  getCartAvailableSlotsRequest,
  getCartItemsRequest,
  getCartSelectedSlotRequest,
  getCartSlotAvailabilityRequest,
  isGuestCartItemId,
  removeGuestCartItem,
  updateCartSlotRequest,
  updateCartAddressRequest,
} from '../../redux/slices/cartSlice';
import { STORAGE_KEYS } from '../../constants/storage';
import { getStorageValue } from '../../utility/asyncstorage';
import { getCustomerAddressRequest } from '../../redux/slices/locationSlice';
import { navigateWithoutDuplicates, NavigationProp } from '../../routes';
import { COLORS } from '../../themes';
import {
  CartHeader,
  CartAddressDetails,
  CartAddressItem,
  CartEmptyState,
  CartPriceSummary,
  CartService,
  CartSelectedSlot,
  CartSlotConfirmPayload,
  EmptyCart,
  FilledCart,
  MultiServiceModal,
  SlotSelection,
  SubscriptionOfferModal,
  SubscriptionSlotSelection,
} from './components';
import SavedAddressesSheet from '../../components/savedAddressesSheet';
import { CART_TIME_SLOTS, formatCartTimeLabel } from './staticData';
import { styles } from './styles';
import StripePayment from '../../components/stripePayment/StripePayment';

const API_WEEKDAY_SHORT_NAMES = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];
const API_WEEKDAY_FULL_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const NORMAL_SLOT_LOOKAHEAD_DAYS = 90;
const SLOT_DURATION_UNIT = 'HOURS';

const SkeletonBlock = ({
  style,
  radius = 12,
}: {
  style?: any;
  radius?: number;
}) => {
  const shimmer = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1300,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, [shimmer]);

  return (
    <View style={[styles.skeletonBase, { borderRadius: radius }, style]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.skeletonShimmer,
          {
            transform: [
              {
                skewX: '-18deg',
              },
              {
                translateX: shimmer.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-180, 180],
                }),
              },
            ],
          },
        ]}
      />
    </View>
  );
};

const CartSkeleton = () => (
  <View style={styles.loadingContainer}>
    <View style={styles.loadingHeader}>
      <SkeletonBlock style={styles.loadingHeaderTitle} />
      <SkeletonBlock style={styles.loadingHeaderButton} radius={22} />
    </View>

    <View style={styles.loadingAddressCard}>
      <SkeletonBlock style={styles.loadingAddressLineWide} />
      <SkeletonBlock style={styles.loadingAddressLine} />
      <SkeletonBlock style={styles.loadingAddressLineShort} />
    </View>

    <View style={styles.loadingSection}>
      <SkeletonBlock style={styles.loadingSectionTitle} />
      <SkeletonBlock style={styles.loadingServiceCard} />
      <SkeletonBlock style={styles.loadingServiceCard} />
      <SkeletonBlock style={styles.loadingServiceCard} />
    </View>
  </View>
);

const getApiData = (response: any) => response?.data ?? response;

const getApiAddressList = (response: any) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.addresses)) {
    return response.data.addresses;
  }

  if (Array.isArray(response?.addresses)) {
    return response.addresses;
  }

  return [];
};

const mapApiAddressToCartItem = (
  item: any,
  index: number,
  selectedAddressId?: string | number | null,
): CartAddressItem => {
  const addressType = String(item?.addressType ?? 'Others').toLowerCase();
  const title =
    addressType === 'office'
      ? 'Office'
      : addressType === 'home'
      ? 'Home'
      : 'Others';
  const addressLine = [
    item?.formattedAddress,
    item?.apartmentOrVillaNo,
    item?.streetName,
    item?.buildingOrVillaName,
    item?.landmark,
    item?.city,
    item?.country,
  ]
    .filter(Boolean)
    .join(', ');

  return {
    id: String(item?.addressId ?? item?.id ?? `api-address-${index}`),
    iconType:
      title === 'Home' ? 'home' : title === 'Office' ? 'office' : 'location',
    title,
    address: addressLine || item?.formattedAddress || '-',
    phone: item?.contactNumber ?? '',
    selected:
      selectedAddressId !== undefined && selectedAddressId !== null
        ? String(item?.addressId ?? item?.id ?? '') ===
          String(selectedAddressId)
        : Boolean(item?.selected ?? item?.isDefault ?? item?.defaultAddress),
    apartment: item?.apartmentOrVillaNo ?? '',
    street: item?.streetName ?? '',
    building: item?.buildingOrVillaName ?? '',
    city: item?.city ?? '',
    country: item?.country ?? '',
    landmark: item?.landmark ?? '',
    latitude: item?.latitude ?? 0,
    longitude: item?.longitude ?? 0,
  };
};

const getCartAddressDetailsFromItem = (
  item: CartAddressItem,
): CartAddressDetails => ({
  addressId: item.id,
  addressType: item.title,
  address: item.address.trim(),
  phoneNumber: item.phone.trim(),
});

const toCurrencyText = (value: any, currency = 'AED') => {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return `${currency} 0`;
  }

  return `${currency} ${amount}`;
};

const normalizeCategoryText = (value: any) => {
  const category = String(value ?? '').trim();

  if (!category) {
    return '#Service';
  }

  return category.startsWith('#') ? category : `#${category}`;
};

const normalizeStaffText = (value: any) => {
  const staffCount = Number(value ?? 0);

  if (!Number.isFinite(staffCount) || staffCount <= 0) {
    return '-';
  }

  return `${staffCount} ${staffCount === 1 ? 'staff' : 'staffs'}`;
};

const normalizeDurationText = (duration: any, durationUnit: any) => {
  const durationValue = Number(duration ?? 0);
  const unit = String(durationUnit ?? 'Hour').trim() || 'Hour';

  if (!Number.isFinite(durationValue) || durationValue <= 0) {
    return `1 - ${unit}`;
  }

  return `${durationValue} - ${unit}`;
};

const normalizeNumber = (value: any, fallback = 0) => {
  const parsedValue = Number(value ?? fallback);
  return Number.isFinite(parsedValue) ? parsedValue : fallback;
};

const normalizeBoolean = (value: any) => {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    return value.trim().toLowerCase() === 'true';
  }

  return Boolean(value);
};

const parseDurationHours = (value: any) => {
  const matchedDuration = String(value ?? '').match(/\d+/);
  const parsedDuration = matchedDuration ? Number(matchedDuration[0]) : 0;
  return Number.isFinite(parsedDuration) ? parsedDuration : 0;
};

const getCartPackageId = (item: any) =>
  item?.packageId ??
  item?.package?.packageId ??
  item?.package?.id ??
  item?.packageDetails?.packageId ??
  item?.packageDetails?.id;

const showUnavailableServiceToast = () => {
  showToast('error', 'Remove the unavailable service from the cart', '', {
    position: 'bottom',
  });
};

const formatDateNumber = (value: number) => value.toString().padStart(2, '0');

const parseApiDate = (value: any) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatApiDateText = (value: any) => {
  const date = parseApiDate(value);

  if (!date) {
    return String(value ?? '');
  }

  return `${formatDateNumber(date.getDate())}/${formatDateNumber(
    date.getMonth() + 1,
  )} ${API_WEEKDAY_SHORT_NAMES[date.getDay()]}`.toUpperCase();
};

const getDateKey = (value: any) => {
  const date = parseApiDate(value);

  if (!date) {
    return String(value ?? '');
  }

  return `${date.getFullYear()}-${formatDateNumber(
    date.getMonth() + 1,
  )}-${formatDateNumber(date.getDate())}`;
};

const formatApiVisitDate = (date: Date) =>
  `${formatDateNumber(date.getDate())}/${formatDateNumber(
    date.getMonth() + 1,
  )}`;

const getSubscriptionCalendarItems = () => {
  const today = new Date();
  const endDate = new Date(today);
  endDate.setMonth(endDate.getMonth() + 3);

  const items: { key: string }[] = [];
  const cursor = new Date(today);

  while (cursor <= endDate) {
    items.push({
      key: getDateKey(cursor),
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return items;
};

const getMonthlyBaseDateKeys = (slotDates: any[]) => {
  const seenWeekdays = new Set<string>();
  const baseDateKeys: string[] = [];

  slotDates.forEach(value => {
    const parsedDate = parseApiDate(value);

    if (!parsedDate) {
      return;
    }

    const weekdayKey = String(parsedDate.getDay());

    if (seenWeekdays.has(weekdayKey)) {
      return;
    }

    seenWeekdays.add(weekdayKey);
    baseDateKeys.push(getDateKey(parsedDate));
  });

  return baseDateKeys;
};

const getMonthlyBaseDateIndexes = (slotDates: any[]) => {
  const calendarItems = getSubscriptionCalendarItems();
  const baseDateKeys = getMonthlyBaseDateKeys(slotDates);

  return baseDateKeys
    .map(dateKey => calendarItems.findIndex(item => item.key === dateKey))
    .filter(index => index >= 0);
};

const parseTimeHour = (value: any) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const timeText = String(value ?? '').trim();
  const matchedTime = timeText.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);

  if (!matchedTime) {
    return null;
  }

  let hour = Number(matchedTime[1]);
  const period = matchedTime[3]?.toUpperCase();

  if (!Number.isFinite(hour)) {
    return null;
  }

  if (period === 'PM' && hour < 12) {
    hour += 12;
  }

  if (period === 'AM' && hour === 12) {
    hour = 0;
  }

  return hour;
};

const getSlotIndexFromHour = (hour: number | null) => {
  if (hour === null) {
    return null;
  }

  const normalizedHour = hour % 24;
  const slotIndex = CART_TIME_SLOTS.findIndex(
    slot => slot.hour === normalizedHour,
  );
  return slotIndex >= 0 ? slotIndex : null;
};

const formatApiTimeText = (value: any) => {
  const hour = parseTimeHour(value);

  if (hour === null) {
    return String(value ?? '');
  }

  const normalizedHour = hour % 24;
  const period = normalizedHour >= 12 ? 'PM' : 'AM';
  const displayHour = normalizedHour % 12 || 12;

  return `${displayHour}${period}`;
};

const buildApiTimeRange = (slot: any) => {
  const startTime = formatApiTimeText(slot?.startTime);
  const endTime = formatApiTimeText(slot?.endTime);

  return startTime && endTime
    ? `${startTime}-${endTime}`
    : startTime || endTime;
};

const buildApiSubscriptionDays = (slot: any) => {
  const slotDate = parseApiDate(slot?.slotDate);

  if (!slotDate) {
    return undefined;
  }

  return [
    {
      weekday: API_WEEKDAY_FULL_NAMES[slotDate.getDay()].toUpperCase(),
      visits: Array.from({ length: 4 }, (_, visitIndex) => {
        const visitDate = new Date(slotDate);
        visitDate.setDate(slotDate.getDate() + visitIndex * 7);

        return {
          label: formatDateNumber(visitIndex + 1),
          dateText: formatApiVisitDate(visitDate),
        };
      }),
    },
  ];
};

const buildApiSubscriptionDaysFromSlots = (slots: any[]) => {
  if (!Array.isArray(slots) || slots.length === 0) {
    return undefined;
  }

  const groupedByWeekday = new Map<
    string,
    { weekday: string; visits: { label: string; dateText: string }[] }
  >();

  slots.forEach(slot => {
    const slotDate = parseApiDate(slot?.slotDate);

    if (!slotDate) {
      return;
    }

    const weekday = API_WEEKDAY_FULL_NAMES[slotDate.getDay()].toUpperCase();
    const existingGroup = groupedByWeekday.get(weekday);
    const visit = {
      label: formatDateNumber((existingGroup?.visits.length ?? 0) + 1),
      dateText: formatApiVisitDate(slotDate),
    };

    if (existingGroup) {
      existingGroup.visits.push(visit);
      return;
    }

    groupedByWeekday.set(weekday, {
      weekday,
      visits: [visit],
    });
  });

  return Array.from(groupedByWeekday.values());
};

const getSelectedSlotItems = (item: any) => {
  const slot = item?.selectedSlot ?? item?.slot ?? item?.bookingSlot;

  if (Array.isArray(slot)) {
    return slot.filter(Boolean);
  }

  return slot ? [slot] : [];
};

const normalizeCartService = (item: any, index: number): CartService => {
  const currency = item?.currency || 'AED';
  const propertyType =
    item?.property ??
    item?.propertyType ??
    item?.selectedPlan?.label ??
    item?.variationName ??
    item?.planName;
  const monthSubscription = normalizeBoolean(
    item?.monthSubscription ??
      item?.package?.monthSubscription ??
      item?.packageDetails?.monthSubscription,
  );
  const materialTypeValue =
    item?.materialType ?? item?.withMaterial ?? item?.usingMaterial;

  return {
    id: String(
      item?.id ?? item?.cartItemId ?? item?._id ?? `cart-item-${index}`,
    ),
    packageId: getCartPackageId(item),
    priceType:
      item?.priceType ??
      item?.pricing?.priceType ??
      item?.package?.priceType ??
      item?.packagePriceType,
    title:
      item?.title ??
      item?.serviceTitle ??
      item?.packageName ??
      item?.package?.packageName ??
      item?.serviceName ??
      'Selected service',
    category: normalizeCategoryText(
      item?.category ??
        item?.serviceCategory ??
        item?.categoryName ??
        item?.package?.categoryName,
    ),
    price:
      item?.price ??
      toCurrencyText(
        item?.discountedPrice ?? item?.totalPrice ?? item?.ourPrice,
        currency,
      ),
    oldPrice:
      item?.oldPrice ??
      toCurrencyText(
        item?.originalPrice ?? item?.actualPrice ?? item?.totalPrice,
        currency,
      ),
    property: propertyType ?? '-',
    materialType:
      materialTypeValue === undefined || materialTypeValue === null
        ? undefined
        : normalizeBoolean(materialTypeValue),
    hasPropertyType: Boolean(String(propertyType ?? '').trim()),
    staff: item?.staff ?? normalizeStaffText(item?.staffCount),
    staffCount: normalizeNumber(item?.staffCount),
    duration:
      item?.selectedDuration?.label ??
      item?.requiredTime ??
      (item?.durationUnit
        ? normalizeDurationText(item?.duration, item?.durationUnit)
        : item?.duration
        ? normalizeDurationText(item.duration, 'Hour')
        : '1 - Hour'),
    durationValue: normalizeNumber(item?.duration),
    durationUnit: item?.durationUnit,
    hasSubscription: normalizeBoolean(item?.hasSubscription),
    monthSubscription,
    available:
      item?.available === undefined || item?.available === null
        ? undefined
        : normalizeBoolean(item.available),
    availabilityStatus: item?.availabilityStatus,
    availabilityMessage: item?.availabilityMessage,
  };
};

const normalizeCartServices = (response: any): CartService[] => {
  const data = getApiData(response);
  const items = Array.isArray(data)
    ? data
    : data?.items ?? data?.cartItems ?? data?.services ?? [];

  return Array.isArray(items) ? items.map(normalizeCartService) : [];
};

const getCartItemArray = (response: any) => {
  const data = getApiData(response);
  const items = Array.isArray(data)
    ? data
    : data?.items ?? data?.cartItems ?? data?.services ?? [];

  return Array.isArray(items) ? items : [];
};

const normalizeCartAddress = (
  response: any,
): CartAddressDetails | undefined => {
  const data = getApiData(response);
  const address =
    data?.selectedAddress ?? data?.addressDetails ?? data?.cartAddress;

  if (!address) {
    return undefined;
  }

  const addressLine =
    String(address?.formattedAddress ?? '').trim() ||
    String(address?.addressLine ?? '').trim() ||
    String(address?.address ?? '').trim() ||
    [
      address?.apartmentOrVillaNo,
      address?.streetName,
      address?.buildingOrVillaName,
      address?.landmark,
      address?.city,
      address?.country,
    ]
      .filter(Boolean)
      .join(', ')
      .trim() ||
    String(address?.city ?? '').trim();

  if (!addressLine) {
    return undefined;
  }

  return {
    addressId: address?.addressId ?? address?.id,
    addressType: address?.label || address?.addressType || 'Location',
    address: addressLine,
    phoneNumber: address?.contactNumber || '',
  };
};

const getSelectedCartAddressId = (response: any) => {
  const data = getApiData(response);
  const address = data?.selectedAddress;
  return address?.addressId ?? address?.id ?? null;
};

const normalizeCartEmptyState = (response: any): CartEmptyState | undefined => {
  const data = getApiData(response);
  return data?.emptyState;
};

const normalizeCartPriceSummary = (
  response: any,
): CartPriceSummary | undefined => {
  const data = getApiData(response);
  return data?.priceSummary;
};

const normalizeCartCheckout = (
  response: any,
): CartCheckoutState | undefined => {
  const data = getApiData(response);
  return data?.checkout;
};

const normalizeApiSlotIndex = (slot: any) => {
  const startHour = parseTimeHour(slot?.startTime);

  if (startHour === null) {
    return 0;
  }

  const slotIndex = CART_TIME_SLOTS.findIndex(
    timeSlot => timeSlot.hour === startHour,
  );
  return slotIndex >= 0 ? slotIndex : 0;
};

const isSubscriptionCartItem = (item: any, slot: any) => {
  const bookingType = String(
    slot?.bookingType ?? item?.bookingType ?? '',
  ).toLowerCase();

  return Boolean(
    slot?.hasSubscription ||
      slot?.isRecurring ||
      bookingType.includes('monthly') ||
      bookingType.includes('subscription') ||
      bookingType.includes('recurring'),
  );
};

const normalizeCartSelectedSlots = (
  response: any,
): Record<string, CartSelectedSlot> =>
  getCartItemArray(response).reduce(
    (
      selectedSlotMap: Record<string, CartSelectedSlot>,
      item: any,
      index: number,
    ) => {
      const service = normalizeCartService(item, index);
      const selectedSlotItems = getSelectedSlotItems(item);
      const slot = selectedSlotItems[0];

      if (!slot) {
        return selectedSlotMap;
      }

      const isSubscriptionSlot = Boolean(
        slot?.isSubscription ||
          slot?.hasSubscription ||
          slot?.isRecurring ||
          isSubscriptionCartItem(item, slot),
      );
      const subscriptionSlotIds = selectedSlotItems
        .map(selectedSlotItem => selectedSlotItem?.slotId)
        .filter(
          (value): value is string | number =>
            value !== undefined && value !== null,
        );
      const subscriptionSlotDates = selectedSlotItems
        .map(selectedSlotItem => selectedSlotItem?.slotDate)
        .filter(Boolean);

      selectedSlotMap[service.id] = {
        serviceId: service.id,
        slotId:
          slot?.slotId ??
          slot?.id ??
          slot?.cartSlotId ??
          slot?.bookingSlotId ??
          slot?._id,
        dateIndex: Number(slot?.dateIndex ?? 0),
        slotIndex: Number(slot?.slotIndex ?? normalizeApiSlotIndex(slot)),
        // Keep the real booked date so editing can prefill it instead of
        // defaulting to today (dateIndex 0).
        slotDate: slot?.slotDate,
        dateText: slot?.dateText ?? formatApiDateText(slot?.slotDate),
        timeText: slot?.timeText ?? buildApiTimeRange(slot),
        isSubscription: isSubscriptionSlot,
        hasSubscription: normalizeBoolean(slot?.hasSubscription),
        subscriptionBaseDateIndexes: slot?.subscriptionBaseDateIndexes ?? [0],
        subscriptionDays:
          slot?.subscriptionDays ??
          (selectedSlotItems.length > 1
            ? buildApiSubscriptionDaysFromSlots(selectedSlotItems)
            : isSubscriptionSlot
            ? buildApiSubscriptionDays(slot)
            : undefined),
        subscriptionSlotIds: subscriptionSlotIds.length
          ? subscriptionSlotIds
          : undefined,
        subscriptionSlotDates: subscriptionSlotDates.length
          ? subscriptionSlotDates
          : undefined,
      };

      return selectedSlotMap;
    },
    {},
  );

const isExplicitlyAvailable = (item: any) =>
  item?.availability === true ||
  item?.available === true ||
  item?.isAvailable === true;

const isApiSlotUnavailable = (item: any) => {
  if (
    item?.isUnavailable ||
    item?.unavailable ||
    item?.booked ||
    item?.disabled ||
    item?.availability === false ||
    item?.available === false ||
    item?.isAvailable === false
  ) {
    return true;
  }

  if (isExplicitlyAvailable(item)) {
    return false;
  }

  return Boolean(
    Number(item?.remainingCapacity ?? 1) <= 0 ||
      Number(item?.availableStaffCount ?? 1) <= 0,
  );
};

const normalizeSlotList = (items: any[]) => {
  const apiSlots = items
    .map(item => {
      const hour =
        parseTimeHour(item?.hour) ??
        parseTimeHour(item?.startHour) ??
        parseTimeHour(item?.startTime);
      const endHour =
        parseTimeHour(item?.endHour) ?? parseTimeHour(item?.endTime) ?? null;

      if (hour === null) {
        return null;
      }

      return {
        hour,
        endHour: endHour ?? undefined,
        startTime: item?.startTime,
        endTime: item?.endTime,
        label: item?.label ?? item?.timeLabel ?? formatCartTimeLabel(hour),
        isUnavailable: isApiSlotUnavailable(item),
      };
    })
    .filter(Boolean) as typeof CART_TIME_SLOTS;

  if (apiSlots.length === 0) {
    return [];
  }

  const apiSlotByHour = new Map(apiSlots.map(slot => [slot.hour, slot]));

  return CART_TIME_SLOTS.map(defaultSlot => {
    const apiSlot = apiSlotByHour.get(defaultSlot.hour);

    if (!apiSlot) {
      return {
        ...defaultSlot,
        isUnavailable: true,
      };
    }

    return {
      ...defaultSlot,
      label: apiSlot.label,
      endHour: apiSlot.endHour,
      startTime: apiSlot.startTime,
      endTime: apiSlot.endTime,
      isUnavailable: apiSlot.isUnavailable,
    };
  });
};

const getNormalSlotParams = (service: CartService) => ({
  days: NORMAL_SLOT_LOOKAHEAD_DAYS,
  duration:
    service.durationValue && service.durationValue > 0
      ? service.durationValue
      : parseDurationHours(service.duration),
  durationUnit: SLOT_DURATION_UNIT,
  packageId: service.packageId ?? service.id,
  staffCount: service.staffCount ?? 0,
});

const getAvailableDateItems = (response: any) => {
  const data = getApiData(response);
  const dateItems =
    data?.availableDates ??
    data?.slots ??
    data?.dates ??
    data?.availableDateList ??
    data?.dateAvailability ??
    [];

  return Array.isArray(dateItems) ? dateItems : [];
};

const normalizeApiSelectedSlot = (
  response: any,
  fallbackSlot: CartSelectedSlot,
): CartSelectedSlot => {
  const data = getApiData(response);
  const slotSource =
    data?.data ?? data?.slot ?? data?.selectedSlot ?? data ?? {};
  const slotItems = Array.isArray(slotSource)
    ? slotSource.filter(Boolean)
    : [slotSource];
  const slot = slotItems[0] ?? {};
  const subscriptionSlotDates = slotItems
    .map(selectedSlotItem => selectedSlotItem?.slotDate)
    .filter(Boolean);
  const subscriptionSlotIds = slotItems
    .map(selectedSlotItem => selectedSlotItem?.slotId)
    .filter(
      (value): value is string | number =>
        value !== undefined && value !== null,
    );
  const subscriptionDays = slotItems.length
    ? buildApiSubscriptionDaysFromSlots(slotItems)
    : fallbackSlot.subscriptionDays;
  const primarySlotDate =
    subscriptionSlotDates[0] ?? slot?.slotDate ?? fallbackSlot.slotDate;

  return {
    ...fallbackSlot,
    isSubscription: Boolean(
      slot?.isSubscription ||
        slot?.hasSubscription ||
        slot?.isRecurring ||
        isSubscriptionCartItem({ bookingType: slot?.bookingType }, slot) ||
        subscriptionSlotDates.length,
    ),
    hasSubscription:
      slot?.hasSubscription ?? fallbackSlot.hasSubscription ?? undefined,
    slotId:
      slot?.slotId ??
      slot?.id ??
      slot?.cartSlotId ??
      slot?.bookingSlotId ??
      slot?._id ??
      fallbackSlot.slotId,
    dateIndex: Number(slot?.dateIndex ?? fallbackSlot.dateIndex),
    slotIndex:
      getSlotIndexFromHour(parseTimeHour(slot?.startTime)) ??
      Number(slot?.slotIndex ?? fallbackSlot.slotIndex),
    dateText:
      slot?.dateText ??
      (primarySlotDate
        ? formatApiDateText(primarySlotDate)
        : fallbackSlot.dateText),
    timeText: slot?.timeText ?? fallbackSlot.timeText,
    slotDate: primarySlotDate,
    subscriptionBaseDateIndexes:
      slot?.subscriptionBaseDateIndexes ??
      fallbackSlot.subscriptionBaseDateIndexes,
    subscriptionDays: slot?.subscriptionDays ?? subscriptionDays,
    subscriptionSlotIds:
      slot?.subscriptionSlotIds ??
      (subscriptionSlotIds.length
        ? subscriptionSlotIds
        : fallbackSlot.subscriptionSlotIds),
    subscriptionSlotDates:
      slot?.subscriptionSlotDates ??
      (subscriptionSlotDates.length
        ? subscriptionSlotDates
        : fallbackSlot.subscriptionSlotDates),
  };
};

const buildSlotSubmissionPayload = (
  slot: CartSlotConfirmPayload,
  isMonthlySubscription: boolean,
  includeSlotId: boolean,
  slotId?: string | number,
  existingSubscriptionSlotDates?: Array<string>,
  existingSubscriptionSlotIds?: Array<string | number>,
) => {
  const bookingType = isMonthlySubscription
    ? 'SUBSCRIPTION'
    : slot.bookingType ?? 'ONE_TIME';
  const resolvedSlotId = slotId ?? slot.slotId;
  const subscriptionSlotIdMap = new Map<string, string | number>();

  existingSubscriptionSlotDates?.forEach((existingDate, index) => {
    const existingSlotId = existingSubscriptionSlotIds?.[index];

    if (
      existingDate &&
      existingSlotId !== undefined &&
      existingSlotId !== null
    ) {
      subscriptionSlotIdMap.set(existingDate, existingSlotId);
    }
  });

  if (!isMonthlySubscription) {
    return {
      ...(includeSlotId && resolvedSlotId !== undefined
        ? { slotId: resolvedSlotId }
        : {}),
      slotDate: slot.slotDate,
      startTime: slot.startTime,
      endTime: slot.endTime,
      bookingType,
    };
  }

  const slotDates = Array.isArray(slot.subscriptionSlotDates)
    ? slot.subscriptionSlotDates
    : slot.slotDate
    ? [slot.slotDate]
    : [];

  return slotDates.map(slotDate => {
    const existingMonthlySlotId = subscriptionSlotIdMap.get(slotDate);

    return {
      ...(includeSlotId && existingMonthlySlotId !== undefined
        ? { slotId: existingMonthlySlotId }
        : {}),
      slotDate,
      startTime: slot.startTime,
      endTime: slot.endTime,
      bookingType,
    };
  });
};

type MonthlySelectionMode = 'normal' | 'subscription';

type CartCheckoutState = {
  blockingReason?: string | null;
  canProceedToPay?: boolean;
};

const isCartServiceUnavailable = (service?: CartService | null) =>
  service?.available === false ||
  String(service?.availabilityStatus ?? '').toUpperCase() === 'UNAVAILABLE';

const Cart = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { userDetails } = useAppSelector(state => state.auth);
  const {
    availableSlots,
    getAvailableSlotsIsLoading,
    getCartItemsIsLoading,
    guestItems,
    updateCartAddressIsLoading,
  } = useAppSelector(state => state.cart);
  // null while the stored token is still being read, so the first render does
  // not flash the guest cart at a signed-in user (or vice versa).
  const [isGuest, setIsGuest] = React.useState<boolean | null>(null);
  const isSyncingGuestCartRef = React.useRef(false);
  const { getCustomerAddressIsLoading } = useAppSelector(
    state => state.location,
  );
  const routeParams = route.params as
    | {
        backBehavior?: 'home' | 'goBack';
        services?: CartService[];
        addressDetails?: CartAddressDetails;
      }
    | undefined;
  const routeServices = (routeParams?.services ?? []) || [];
  const [services, setServices] = React.useState<CartService[]>(routeServices);
  const [addressDetails, setAddressDetails] = React.useState<
    CartAddressDetails | undefined
  >(undefined);
  const [savedAddresses, setSavedAddresses] = React.useState<CartAddressItem[]>(
    [],
  );
  const [cardId, setCardId] = React.useState<string | number>('');
  const [selectedCartAddressId, setSelectedCartAddressId] = React.useState<
    string | number | null
  >(null);
  const appliedRouteAddressIdRef = React.useRef<string | number | null>(null);
  const [addressSheetVisible, setAddressSheetVisible] = React.useState(false);
  const [isFetchingAddresses, setIsFetchingAddresses] = React.useState(false);
  const [emptyState, setEmptyState] = React.useState<
    CartEmptyState | undefined
  >(undefined);
  const [priceSummary, setPriceSummary] = React.useState<
    CartPriceSummary | undefined
  >(undefined);
  const [checkoutState, setCheckoutState] = React.useState<
    CartCheckoutState | undefined
  >(undefined);
  const [showServiceChooser, setShowServiceChooser] = React.useState(false);
  const [slotService, setSlotService] = React.useState<CartService | null>(
    null,
  );
  const [subscriptionPromptService, setSubscriptionPromptService] =
    React.useState<CartService | null>(null);
  const [subscriptionSlotService, setSubscriptionSlotService] =
    React.useState<CartService | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<number | null>(null);
  const [selectedSlotIndex, setSelectedSlotIndex] = React.useState<
    number | null
  >(null);
  const [selectedSubscriptionDateIndexes, setSelectedSubscriptionDateIndexes] =
    React.useState<number[]>([]);
  const [normalAvailableDates, setNormalAvailableDates] = React.useState<any[]>(
    [],
  );
  const [selectedSlots, setSelectedSlots] = React.useState<
    Record<string, CartSelectedSlot>
  >({});
  const [footerHeight, setFooterHeight] = React.useState(0);
  const [monthlySelectionModes, setMonthlySelectionModes] = React.useState<
    Record<string, MonthlySelectionMode>
  >({});
  const monthlySelectionModesRef = React.useRef(monthlySelectionModes);
  const [editingSelectedSlotApiDate, setEditingSelectedSlotApiDate] =
    React.useState<string | null>(null);
  const [isEditingSlotPrefillLoading, setIsEditingSlotPrefillLoading] =
    React.useState(false);
  const [hasEditingSelectedSlotResponse, setHasEditingSelectedSlotResponse] =
    React.useState(false);
  const [, setEditingCartItemId] = React.useState<string | null>(null);
  const [_editingSlotServiceId, setEditingSlotServiceId] = React.useState<
    string | null
  >(null);
  const deleteSheetRef = React.useRef<BottomSheetModal>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<{
    type: 'service' | 'slot';
    id: string;
  } | null>(null);
  const deleteSheetSnapPoints = React.useMemo(() => [180], []);
  const prefillAvailabilityRequestKeyRef = React.useRef<string | null>(null);
  // The edit flow prefills the slot's original date exactly once. Without this
  // one-shot guard, the prefill effect re-runs on every manual date tap and
  // snaps the selection back to the original date (and double-fires availability).
  const hasPrefilledEditDateRef = React.useRef(false);
  const autoApplyingAddressRef = React.useRef(false);
  // Auto-applying a default address is a one-shot per cart session. Without this
  // guard the effect re-runs forever for users with no saved addresses (each
  // fetch sets savedAddresses to a fresh [], changing the memoized fetcher's
  // identity), which keeps the loading flags busy and blocks the address tap.
  const hasAttemptedAddressAutoApplyRef = React.useRef(false);
  React.useEffect(() => {
    monthlySelectionModesRef.current = monthlySelectionModes;
  }, [monthlySelectionModes]);
  const applyMonthlySelectionModeOverrides = React.useCallback(
    (slots: Record<string, CartSelectedSlot>) =>
      Object.entries(slots).reduce<Record<string, CartSelectedSlot>>(
        (acc, [serviceId, slot]) => {
          const mode = monthlySelectionModesRef.current[serviceId];

          if (!mode) {
            acc[serviceId] = slot;
            return acc;
          }

          acc[serviceId] =
            mode === 'normal'
              ? {
                  ...slot,
                  isSubscription: false,
                  hasSubscription: false,
                  bookingType: 'ONE_TIME',
                }
              : {
                  ...slot,
                  isSubscription: true,
                  hasSubscription: true,
                  bookingType: 'SUBSCRIPTION',
                };

          return acc;
        },
        {},
      ),
    [],
  );
  const displayedSlots = React.useMemo(() => {
    const normalizedSlots = Array.isArray(availableSlots)
      ? normalizeSlotList(availableSlots)
      : [];

    return normalizedSlots.length ? normalizedSlots : CART_TIME_SLOTS;
  }, [availableSlots]);
  const addressSheetItems = React.useMemo(
    () =>
      savedAddresses.length
        ? [
            ...savedAddresses,
            {
              id: 'add-address',
              iconType: 'location' as const,
              title: 'Add another address',
              address: 'Choose a location on map',
              phone: '',
            },
          ]
        : [],
    [savedAddresses],
  );
  // Read through a ref so syncing (which clears the list) doesn't change this
  // callback's identity and re-trigger the focus effect that calls it.
  const guestItemsRef = React.useRef(guestItems);
  guestItemsRef.current = guestItems;

  // Replays the device-only cart against the (now authenticated) cart API and
  // drops the local copy, so a guest cart survives login without duplicating.
  const syncGuestCart = React.useCallback(async () => {
    const pendingItems = guestItemsRef.current;

    if (isSyncingGuestCartRef.current || pendingItems.length === 0) {
      return false;
    }

    isSyncingGuestCartRef.current = true;

    try {
      for (const guestItem of pendingItems) {
        await dispatch(addCartItemRequest({ data: guestItem.payload }));
      }

      dispatch(clearGuestCart());
      return true;
    } finally {
      isSyncingGuestCartRef.current = false;
    }
  }, [dispatch]);

  const refreshCart = React.useCallback(() => {
    dispatch(
      getCartItemsRequest({
        callBack: (response: any) => {
          console.log('GET_CART_ITEMS_RESULT ===>', response);
          const cartAddressDetails = normalizeCartAddress(response);
          const cartSelectedAddressId = getSelectedCartAddressId(response);
          setCardId(response?.data?.cartId);
          setServices(normalizeCartServices(response));
          setAddressDetails(cartAddressDetails);
          setSelectedCartAddressId(cartSelectedAddressId);
          setEmptyState(normalizeCartEmptyState(response));
          setPriceSummary(normalizeCartPriceSummary(response));
          setCheckoutState(normalizeCartCheckout(response));
          setSelectedSlots(
            applyMonthlySelectionModeOverrides(
              normalizeCartSelectedSlots(response),
            ),
          );
        },
        errCallBack: (error: any) => {
          console.log('GET_CART_ITEMS_ERROR ===>', error);
        },
      }),
    );
  }, [dispatch, applyMonthlySelectionModeOverrides]);

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      setAddressDetails(undefined);
      setSavedAddresses([]);
      setSelectedCartAddressId(null);
      setAddressSheetVisible(false);

      const loadCart = async () => {
        const accessToken = (
          await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)
        )?.trim();

        if (!isActive) {
          return;
        }

        setIsGuest(!accessToken);

        // Logged out: the cart API is user-scoped, so render the device cart.
        if (!accessToken) {
          return;
        }

        await syncGuestCart();

        if (isActive) {
          refreshCart();
        }
      };

      loadCart();

      return () => {
        isActive = false;
      };
    }, [refreshCart, syncGuestCart]),
  );

  // Keep the rendered list in step with the device cart while logged out.
  React.useEffect(() => {
    if (!isGuest) {
      return;
    }

    setServices(
      guestItems.map((guestItem, index) =>
        normalizeCartService(guestItem.display, index),
      ),
    );
    setPriceSummary(undefined);
    setCheckoutState(undefined);
    setSelectedSlots({});
  }, [guestItems, isGuest]);

  React.useEffect(() => {
    const returnedAddress = routeParams?.addressDetails;
    const returnedAddressId = returnedAddress?.addressId;

    if (
      returnedAddressId === undefined ||
      returnedAddressId === null ||
      appliedRouteAddressIdRef.current === returnedAddressId
    ) {
      return;
    }

    appliedRouteAddressIdRef.current = returnedAddressId;
    setAddressDetails(returnedAddress);
    setSelectedCartAddressId(returnedAddressId);

    dispatch(
      updateCartAddressRequest({
        addressId: returnedAddressId,
        callBack: (response: any) => {
          console.log('Cart route address applied:', response);
          refreshCart();
        },
        errCallBack: (error: any) => {
          console.log('Cart route address apply failed:', error);
          showToast('error', error, '');
        },
      }),
    );
  }, [dispatch, refreshCart, routeParams?.addressDetails]);

  const openMapFlow = React.useCallback(() => {
    setAddressSheetVisible(false);
    navigation.navigate('selectLocation', { returnTo: 'cart' });
  }, [navigation]);

  const fetchSavedAddressesForSelection = React.useCallback(async () => {
    if (!userDetails) {
      return [];
    }

    if (isFetchingAddresses || getCustomerAddressIsLoading) {
      return savedAddresses;
    }

    setIsFetchingAddresses(true);

    try {
      const action = await dispatch(
        getCustomerAddressRequest({
          callBack: (response: any) => {
            console.log('Cart screen fetched customer addresses:', response);
          },
          errCallBack: (error: any) => {
            console.log('Cart screen customer addresses fetch failed:', error);
          },
        }),
      );

      if (!getCustomerAddressRequest.fulfilled.match(action)) {
        return [];
      }

      const apiAddresses = getApiAddressList(action.payload);
      const mappedAddresses = apiAddresses.map((address: any, index: number) =>
        mapApiAddressToCartItem(address, index, selectedCartAddressId),
      );
      setSavedAddresses(mappedAddresses);
      return mappedAddresses;
    } finally {
      setIsFetchingAddresses(false);
    }
  }, [
    dispatch,
    getCustomerAddressIsLoading,
    isFetchingAddresses,
    selectedCartAddressId,
    savedAddresses,
    userDetails,
  ]);

  // Address, slots and payment are all account-scoped — a guest is sent to the
  // login step instead, and lands back on the cart with their items intact.
  const promptLoginForCheckout = React.useCallback(() => {
    navigation.navigate('login', { returnTo: { screen: 'cart' } });
  }, [navigation]);

  const handleAddressPress = React.useCallback(async () => {
    if (isGuest) {
      promptLoginForCheckout();
      return;
    }

    if (!userDetails) {
      openMapFlow();
      return;
    }

    // A fetch is already running → open the sheet so the tap is responsive; it
    // shows a spinner then either the saved addresses or the empty state.
    if (isFetchingAddresses || getCustomerAddressIsLoading) {
      setAddressSheetVisible(true);
      return;
    }

    const addresses = savedAddresses.length
      ? savedAddresses
      : await fetchSavedAddressesForSelection();

    // New user with no saved addresses → go straight to the address creation
    // screen. Existing users pick/add from the sheet.
    if (!addresses.length) {
      openMapFlow();
      return;
    }

    setAddressSheetVisible(true);
  }, [
    fetchSavedAddressesForSelection,
    getCustomerAddressIsLoading,
    isFetchingAddresses,
    isGuest,
    openMapFlow,
    promptLoginForCheckout,
    savedAddresses,
    userDetails,
  ]);

  const handleSelectAddress = React.useCallback(
    async (item: CartAddressItem) => {
      if (updateCartAddressIsLoading || isFetchingAddresses) {
        return;
      }

      const updateCartAction = await dispatch(
        updateCartAddressRequest({
          addressId: item.id,
          callBack: (response: any) => {
            console.log('Cart screen cart address updated:', response);
          },
          errCallBack: (error: any) => {
            console.log('Cart screen cart address update failed:', error);
            showToast('error', error, '');
          },
        }),
      );

      if (!updateCartAddressRequest.fulfilled.match(updateCartAction)) {
        return;
      }

      setSavedAddresses(current =>
        current.map(address => ({
          ...address,
          selected: address.id === item.id,
        })),
      );
      setSelectedCartAddressId(item.id);
      setAddressDetails(getCartAddressDetailsFromItem(item));
      setAddressSheetVisible(false);
      refreshCart();
    },
    [dispatch, isFetchingAddresses, refreshCart, updateCartAddressIsLoading],
  );

  React.useEffect(() => {
    const hasCartAddress = Boolean(addressDetails?.address?.trim());

    if (
      !userDetails ||
      services.length === 0 ||
      hasCartAddress ||
      hasAttemptedAddressAutoApplyRef.current ||
      autoApplyingAddressRef.current ||
      isFetchingAddresses ||
      getCustomerAddressIsLoading ||
      updateCartAddressIsLoading
    ) {
      return;
    }

    hasAttemptedAddressAutoApplyRef.current = true;
    autoApplyingAddressRef.current = true;

    fetchSavedAddressesForSelection()
      .then(addresses => {
        const selectedAddress =
          addresses.find((address: CartAddressItem) => address.selected) ??
          addresses[0];

        if (!selectedAddress) {
          return;
        }

        setSavedAddresses(current =>
          current.map((address: CartAddressItem) => ({
            ...address,
            selected: address.id === selectedAddress.id,
          })),
        );
        setSelectedCartAddressId(selectedAddress.id);
        setAddressDetails(getCartAddressDetailsFromItem(selectedAddress));

        if (
          String(selectedCartAddressId ?? '') === String(selectedAddress.id)
        ) {
          return;
        }

        dispatch(
          updateCartAddressRequest({
            addressId: selectedAddress.id,
            callBack: (response: any) => {
              console.log('Cart default saved address applied:', response);
            },
            errCallBack: (error: any) => {
              console.log('Cart default saved address apply failed:', error);
            },
          }),
        );
      })
      .finally(() => {
        autoApplyingAddressRef.current = false;
      });
  }, [
    addressDetails,
    dispatch,
    fetchSavedAddressesForSelection,
    getCustomerAddressIsLoading,
    isFetchingAddresses,
    selectedCartAddressId,
    services.length,
    updateCartAddressIsLoading,
    userDetails,
  ]);

  const handleAddAddress = React.useCallback(() => {
    setAddressSheetVisible(false);
    navigation.navigate('selectLocation', { returnTo: 'cart' });
  }, [navigation]);

  const resetSlotSelection = () => {
    setSelectedDate(null);
    setSelectedSlotIndex(null);
    setSelectedSubscriptionDateIndexes([]);
    setNormalAvailableDates([]);
    setEditingSelectedSlotApiDate(null);
    setIsEditingSlotPrefillLoading(false);
    setHasEditingSelectedSlotResponse(false);
    prefillAvailabilityRequestKeyRef.current = null;
    hasPrefilledEditDateRef.current = false;
  };

  const closeSlotSelection = () => {
    setSlotService(null);
    setSubscriptionSlotService(null);
    resetSlotSelection();
  };

  const resetSelectionFlowAfterDelete = (serviceId: string) => {
    setSelectedSlots(current => {
      const nextSlots = { ...current };
      delete nextSlots[serviceId];
      return nextSlots;
    });
    setMonthlySelectionModes(current => {
      const nextModes = { ...current };
      delete nextModes[serviceId];
      return nextModes;
    });
    setSubscriptionPromptService(null);
    setShowServiceChooser(false);
    closeSlotSelection();
  };

  const requestSlotAvailability = React.useCallback(
    (service: CartService, date: string) => {
      const selectionMode = monthlySelectionModesRef.current[service.id];
      const isNormalOverride =
        service.monthSubscription && selectionMode === 'normal';

      if (
        !date ||
        !service ||
        (service.monthSubscription && !isNormalOverride)
      ) {
        console.log('NORMAL_SLOT_AVAILABILITY_API_SKIP ===>', {
          reason: !date
            ? 'missing_date'
            : !service
            ? 'missing_service'
            : 'subscription_mode_blocked',
          cartItemId: service?.id,
          date,
          serviceMonthSubscription: service?.monthSubscription,
          selectionMode,
        });
        return;
      }

      console.log('NORMAL_SLOT_AVAILABILITY_API_CALL ===>', {
        source: 'edit',
        cartItemId: service.id,
        date,
        selectionMode,
        serviceMonthSubscription: service.monthSubscription,
        isNormalOverride,
        ...getNormalSlotParams(service),
      });

      dispatch(
        getCartSlotAvailabilityRequest({
          ...getNormalSlotParams(service),
          date,
          callBack: (response: any) => {
            console.log('GET_NORMAL_SLOT_TIME_AVAILABILITY ===>', response);
          },
          errCallBack: (error: any) => {
            console.log('GET_NORMAL_SLOT_TIME_AVAILABILITY_ERROR ===>', error);
          },
        }),
      );
    },
    [dispatch],
  );

  const openSlotSelection = (service: CartService) => {
    resetSlotSelection();
    setEditingCartItemId(null);
    setEditingSlotServiceId(null);
    dispatch(
      getCartAvailableSlotsRequest({
        ...getNormalSlotParams(service),
        cartItemId: service.id,
        isSubscription: false,
        callBack: (response: any) => {
          console.log('GET_NORMAL_SLOT_AVAILABLE_DATES ===>', response);
          setNormalAvailableDates(getAvailableDateItems(response));
        },
        errCallBack: (error: any) => {
          console.log('GET_AVAILABLE_CART_SLOTS_ERROR ===>', error);
        },
      }),
    );
    setSlotService(service);
  };

  const openSlotSelectionForEdit = (
    service: CartService,
    slot: CartSelectedSlot,
  ) => {
    console.log('clicked');
    const selectedMode = monthlySelectionModes[service.id];
    const isMonthlyService =
      !!service.monthSubscription &&
      (selectedMode === 'subscription' ||
        (!!slot.isSubscription && selectedMode !== 'normal'));
    setEditingSlotServiceId(service.id);
    // New edit session → allow the prefill to run once for this slot.
    hasPrefilledEditDateRef.current = false;
    prefillAvailabilityRequestKeyRef.current = null;
    const editingSlotRawDate =
      slot.slotDate ?? slot.subscriptionSlotDates?.[0] ?? null;
    // Normalise to the YYYY-MM-DD key so it matches the available-dates keys
    // (which are compared via getDateKey) regardless of any time component.
    setEditingSelectedSlotApiDate(
      editingSlotRawDate ? getDateKey(editingSlotRawDate) : null,
    );
    setIsEditingSlotPrefillLoading(true);
    setHasEditingSelectedSlotResponse(false);
    console.log('OPEN_SLOT_SELECTION_FOR_EDIT ===>', {
      cartItemId: service.id,
      slotId: slot.slotId,
      isSubscription: slot.isSubscription,
    });
    console.log('GET_CART_SELECTED_SLOT_REQUEST_PARAMS ===>', {
      cartItemId: service.id,
      slotId: slot.slotId,
      isSubscription: isMonthlyService,
    });
    dispatch(
      getCartSelectedSlotRequest({
        cartItemId: service.id,
        slotId: slot.slotId,
        isSubscription: isMonthlyService,
        callBack: (response: any) => {
          console.log('GET_CART_SELECTED_SLOT_RESPONSE ===>', response);
          const selectedSlot = normalizeApiSelectedSlot(response, slot);
          const adjustedSelectedSlot =
            selectedMode === 'normal'
              ? {
                  ...selectedSlot,
                  isSubscription: false,
                  hasSubscription: false,
                  bookingType: 'ONE_TIME',
                }
              : selectedMode === 'subscription'
              ? {
                  ...selectedSlot,
                  isSubscription: true,
                  hasSubscription: true,
                  bookingType: 'SUBSCRIPTION',
                }
              : selectedSlot;
          setHasEditingSelectedSlotResponse(true);
          setSelectedDate(adjustedSelectedSlot.dateIndex);
          setSelectedSlotIndex(adjustedSelectedSlot.slotIndex);
          setSelectedSlots(current => ({
            ...current,
            [service.id]: adjustedSelectedSlot,
          }));
          if (!isMonthlyService && adjustedSelectedSlot.slotDate) {
            console.log('EDIT_SLOT_PREFILL_SELECTED_DATE ===>', {
              cartItemId: service.id,
              slotDate: adjustedSelectedSlot.slotDate,
              slotId: adjustedSelectedSlot.slotId,
            });
          }
          if (isMonthlyService) {
            const responseSlotData = getApiData(response);
            const responseSelectedSlots = Array.isArray(
              responseSlotData?.selectedSlot,
            )
              ? responseSlotData.selectedSlot.filter(Boolean)
              : Array.isArray(responseSlotData?.slot)
              ? responseSlotData.slot.filter(Boolean)
              : Array.isArray(responseSlotData)
              ? responseSlotData.filter(Boolean)
              : [];
            const responseSlotDates = responseSelectedSlots
              .map((selectedSlotItem: any) => selectedSlotItem?.slotDate)
              .filter(Boolean);
            const baseDateIndexes = getMonthlyBaseDateIndexes(
              responseSlotDates.length
                ? responseSlotDates
                : slot.subscriptionSlotDates ?? [],
            );
            setSelectedSubscriptionDateIndexes(
              baseDateIndexes.length
                ? baseDateIndexes
                : adjustedSelectedSlot.subscriptionBaseDateIndexes ?? [
                    adjustedSelectedSlot.dateIndex,
                  ],
            );
            setIsEditingSlotPrefillLoading(false);
          }
        },
        errCallBack: (error: any) => {
          console.log('GET_SELECTED_CART_SLOT_ERROR ===>', error);
          setIsEditingSlotPrefillLoading(false);
        },
      }),
    );
    dispatch(
      getCartAvailableSlotsRequest({
        ...getNormalSlotParams(service),
        cartItemId: service.id,
        isSubscription: isMonthlyService,
        callBack: (response: any) => {
          console.log('GET_EDIT_SLOT_AVAILABLE_DATES_RESPONSE ===>', {
            isMonthlyService,
            response,
          });
          setNormalAvailableDates(getAvailableDateItems(response));
        },
        errCallBack: (error: any) => {
          console.log('GET_AVAILABLE_CART_SLOTS_ERROR ===>', error);
          setIsEditingSlotPrefillLoading(false);
        },
      }),
    );

    if (isMonthlyService) {
      setSelectedSubscriptionDateIndexes(
        slot.subscriptionBaseDateIndexes ?? [slot.dateIndex],
      );
      setSubscriptionSlotService(service);
      return;
    }

    setSlotService(service);
  };

  React.useEffect(() => {
    if (
      subscriptionSlotService ||
      !slotService ||
      !hasEditingSelectedSlotResponse ||
      !normalAvailableDates.length
    ) {
      return;
    }

    // Prefill the original date only once. After that, the user's manual date
    // taps drive the selection — this effect must not snap it back.
    if (hasPrefilledEditDateRef.current) {
      return;
    }
    hasPrefilledEditDateRef.current = true;

    const getApiDateKey = (dateItem: any) =>
      getDateKey(
        dateItem?.date ??
          dateItem?.slotDate ??
          dateItem?.availableDate ??
          dateItem,
      );
    const matchedDateIndex = editingSelectedSlotApiDate
      ? normalAvailableDates.findIndex(
          date => getApiDateKey(date) === editingSelectedSlotApiDate,
        )
      : -1;

    if (matchedDateIndex >= 0) {
      setSelectedDate(matchedDateIndex);
    }

    const resolvedDate =
      editingSelectedSlotApiDate ??
      (selectedDate !== null
        ? getApiDateKey(normalAvailableDates[selectedDate])
        : null);

    if (resolvedDate) {
      const requestKey = `${slotService.id}-${resolvedDate}`;

      if (prefillAvailabilityRequestKeyRef.current !== requestKey) {
        prefillAvailabilityRequestKeyRef.current = requestKey;
        requestSlotAvailability(slotService, resolvedDate);
      }
    }

    setIsEditingSlotPrefillLoading(false);
  }, [
    editingSelectedSlotApiDate,
    hasEditingSelectedSlotResponse,
    normalAvailableDates,
    requestSlotAvailability,
    selectedDate,
    slotService,
    subscriptionSlotService,
  ]);

  React.useEffect(() => {
    if (
      subscriptionSlotService ||
      !slotService ||
      !hasEditingSelectedSlotResponse ||
      selectedDate === null ||
      !normalAvailableDates.length
    ) {
      return;
    }

    const selectedDateItem = normalAvailableDates[selectedDate];

    if (!selectedDateItem) {
      return;
    }

    const date = getDateKey(
      selectedDateItem?.date ??
        selectedDateItem?.slotDate ??
        selectedDateItem?.availableDate ??
        selectedDateItem,
    );

    if (!date) {
      return;
    }

    const requestKey = `${slotService.id}-${date}`;

    if (prefillAvailabilityRequestKeyRef.current === requestKey) {
      return;
    }

    prefillAvailabilityRequestKeyRef.current = requestKey;
    requestSlotAvailability(slotService, date);
  }, [
    hasEditingSelectedSlotResponse,
    normalAvailableDates,
    requestSlotAvailability,
    selectedDate,
    slotService,
    subscriptionSlotService,
  ]);

  const maybeOpenSubscriptionPrompt = (service: CartService) => {
    resetSlotSelection();

    if (service.monthSubscription) {
      setSubscriptionPromptService(service);
      return;
    }

    openSlotSelection(service);
  };

  const handleSubscriptionCardPress = (service: CartService) => {
    if (isGuest) {
      promptLoginForCheckout();
      return;
    }

    resetSlotSelection();
    setSubscriptionPromptService(service);
  };

  const continueFromSubscriptionPrompt = () => {
    if (!subscriptionPromptService) {
      return;
    }

    const service = subscriptionPromptService;
    setSubscriptionPromptService(null);
    setMonthlySelectionModes(current => ({
      ...current,
      [service.id]: 'normal',
    }));
    openSlotSelection(service);
  };

  const openSubscriptionSlotSelection = () => {
    if (!subscriptionPromptService) {
      return;
    }

    const service = subscriptionPromptService;
    setSubscriptionPromptService(null);
    resetSlotSelection();
    setMonthlySelectionModes(current => ({
      ...current,
      [service.id]: 'subscription',
    }));
    dispatch(
      getCartAvailableSlotsRequest({
        cartItemId: service.id,
        isSubscription: true,
        errCallBack: (error: any) => {
          console.log('GET_SUBSCRIPTION_CART_SLOTS_ERROR ===>', error);
        },
      }),
    );
    setSubscriptionSlotService(service);
  };

  const closeSubscriptionPrompt = () => {
    setSubscriptionPromptService(null);
  };

  const handleSlotSelect = (index: number) => {
    setSelectedSlotIndex(current => (current === index ? null : index));
  };

  const handleDateSelect = (index: number | null, date?: string) => {
    if (index === null) {
      console.log('NORMAL_SLOT_DATE_CLEAR ===>');
      setSelectedDate(null);
      setSelectedSlotIndex(null);
      return;
    }

    if (selectedDate === index) {
      console.log('NORMAL_SLOT_DATE_RESELECT ===>', {
        index,
        date,
      });
    }

    console.log('NORMAL_SLOT_DATE_SELECTED ===>', {
      index,
      date,
      serviceId: slotService?.id,
    });
    setSelectedDate(index);
    setSelectedSlotIndex(null);

    if (!date || !slotService) {
      console.log('NORMAL_SLOT_DATE_SKIP_REQUEST ===>', {
        reason: !date ? 'missing_date' : 'missing_service',
        index,
        date,
        serviceId: slotService?.id,
      });
      return;
    }

    prefillAvailabilityRequestKeyRef.current = `${slotService.id}-${date}`;
    requestSlotAvailability(slotService, date);
  };

  const handleSubscriptionDateSelect = (index: number) => {
    setSelectedSubscriptionDateIndexes(current => {
      if (current.includes(index) || current.length >= 7) {
        return current;
      }

      return [...current, index].sort((first, second) => first - second);
    });
  };

  const handleSubscriptionDateRemove = (index: number) => {
    setSelectedSubscriptionDateIndexes(current =>
      current.filter(dateIndex => dateIndex !== index),
    );
    setSelectedSlotIndex(null);
  };

  const confirmSelectedSlot = (
    service: CartService | null,
    slot: CartSlotConfirmPayload,
    isSubscription: boolean,
  ) => {
    if (!service) {
      return;
    }

    const selectedSlot = {
      ...slot,
      slotId: selectedSlots[service.id]?.slotId,
      subscriptionSlotIds: selectedSlots[service.id]?.subscriptionSlotIds,
      serviceId: service.id,
      isSubscription,
      hasSubscription: isSubscription,
      bookingType:
        isSubscription && service.monthSubscription
          ? 'SUBSCRIPTION'
          : slot.bookingType,
    };
    const existingSlotId = selectedSlots[service.id]?.slotId;
    const slotPayload = buildSlotSubmissionPayload(
      slot,
      isSubscription && !!service.monthSubscription,
      !!existingSlotId,
      existingSlotId,
      selectedSlots[service.id]?.subscriptionSlotDates,
      selectedSlots[service.id]?.subscriptionSlotIds,
    );
    console.log('CART_SLOT_SUBMIT_PAYLOAD ===>', {
      cartItemId: service.id,
      slotId: existingSlotId,
      includeSlotId: !!existingSlotId,
      subscriptionSlotIds: selectedSlots[service.id]?.subscriptionSlotIds,
      isSubscription: isSubscription && !!service.monthSubscription,
      payload: slotPayload,
    });
    const slotRequest = existingSlotId
      ? updateCartSlotRequest
      : createCartSlotRequest;
    const logPrefix = existingSlotId ? 'UPDATE_CART_SLOT' : 'CREATE_CART_SLOT';

    dispatch(
      slotRequest({
        cartItemId: service.id,
        slotId: existingSlotId,
        isSubscription: isSubscription && !!service.monthSubscription,
        data: slotPayload,
        callBack: (response: any) => {
          console.log(`${logPrefix}_RESULT ===>`, response);
          setSelectedSlots(current => ({
            ...current,
            [service.id]: selectedSlot,
          }));
          setMonthlySelectionModes(current => ({
            ...current,
            [service.id]:
              isSubscription && service.monthSubscription
                ? 'subscription'
                : 'normal',
          }));
          setEditingCartItemId(null);
          setEditingSlotServiceId(null);
          closeSlotSelection();
          refreshCart();
        },
        errCallBack: (error: any) => {
          console.log(`${logPrefix}_ERROR ===>`, error);
          showToast('error', error, '');
        },
      }),
    );
  };

  const handleBack = () => {
    if (routeParams?.backBehavior === 'goBack' && navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'userBottomTab',
            params: {
              screen: 'home',
            },
          },
        ],
      }),
    );
  };

  const handleExplore = () => {
    handleBack();
  };

  const handleSelectSlot = () => {
    if (services.length > 1) {
      setShowServiceChooser(true);
      return;
    }

    const service = services[0];

    if (isCartServiceUnavailable(service)) {
      showUnavailableServiceToast();
      return;
    }

    const selectedSlot = service ? selectedSlots[service.id] : undefined;

    if (service && selectedSlot) {
      openSlotSelectionForEdit(service, selectedSlot);
      return;
    }

    if (service) {
      maybeOpenSubscriptionPrompt(service);
    }
  };

  const hasCartAddress = Boolean(addressDetails?.address?.trim());
  const hasUnavailableService = services.some(isCartServiceUnavailable);
  const availableServices = services.filter(
    service => !isCartServiceUnavailable(service),
  );
  const allAvailableServicesHaveSlots =
    availableServices.length > 0 &&
    availableServices.every(service => Boolean(selectedSlots[service.id]));
  const shouldPromptDeleteUnavailableService =
    hasUnavailableService && allAvailableServicesHaveSlots;
  const canProceedToPayment = Boolean(
    checkoutState?.canProceedToPay && hasCartAddress,
  );
  const canShowPaymentButton =
    !isGuest && canProceedToPayment && !hasUnavailableService;
  const footerSlotButtonLabel = isGuest
    ? 'Login to continue'
    : !hasCartAddress
    ? 'Add address'
    : canProceedToPayment || shouldPromptDeleteUnavailableService
    ? 'Proceed to pay'
    : services.length === 1 && selectedSlots[services[0]?.id]
    ? 'Edit slot'
    : 'Select slot';

  const footerButtonAmount =
    canShowPaymentButton && priceSummary
      ? priceSummary.finalPayableAmount ?? priceSummary.subtotal ?? 0
      : 0;

  const handleFooterSlotAction = () => {
    // Checkout is the first step that needs an account. The guest cart is
    // persisted, so it is restored and pushed to the server after login.
    if (isGuest) {
      navigation.navigate('login', { returnTo: { screen: 'cart' } });
      return;
    }

    if (hasUnavailableService) {
      console.log('CART_FOOTER_SLOT_ACTION_UNAVAILABLE_SERVICE ===>');
      showUnavailableServiceToast();
      return;
    }
    if (!hasCartAddress) {
      handleAddressPress();
      return;
    }

    if (
      hasUnavailableService &&
      (canProceedToPayment || shouldPromptDeleteUnavailableService)
    ) {
      showUnavailableServiceToast();
      return;
    }

    if (hasUnavailableService && services.length === 1) {
      showUnavailableServiceToast();
      return;
    }

    handleSelectSlot();
  };

  const handleFooterLayout = React.useCallback((event: LayoutChangeEvent) => {
    setFooterHeight(event.nativeEvent.layout.height);
  }, []);

  const handleChooseService = (service: CartService) => {
    setShowServiceChooser(false);

    if (isCartServiceUnavailable(service)) {
      showUnavailableServiceToast();
      return;
    }

    const selectedSlot = selectedSlots[service.id];

    if (selectedSlot) {
      openSlotSelectionForEdit(service, selectedSlot);
      return;
    }

    maybeOpenSubscriptionPrompt(service);
  };

  const closeDeleteConfirmation = React.useCallback(() => {
    deleteSheetRef.current?.dismiss();
  }, []);

  const renderDeleteBackdrop = React.useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.55}
        pressBehavior="close"
        onPress={closeDeleteConfirmation}
        enableTouchThrough={false}
        style={[props.style, styles.deleteSheetBackdrop]}
      />
    ),
    [closeDeleteConfirmation],
  );

  // Cleanup shared state whenever the modal is dismissed (swipe-down, backdrop
  // tap, or programmatic dismiss).
  const handleDeleteSheetDismiss = React.useCallback(() => {
    setDeleteTarget(null);
  }, []);

  const handleDelete = (id: string) => {
    setDeleteTarget({ type: 'service', id });
    deleteSheetRef.current?.present();
  };

  const confirmDelete = () => {
    if (!deleteTarget) {
      return;
    }

    if (deleteTarget.type === 'service' && isGuestCartItemId(deleteTarget.id)) {
      dispatch(removeGuestCartItem(deleteTarget.id));
      closeDeleteConfirmation();
      return;
    }

    if (deleteTarget.type === 'service') {
      dispatch(
        deleteCartItemRequest({
          cartItemId: deleteTarget.id,
          callBack: (response: any) => {
            console.log('DELETE_CART_ITEM_RESULT ===>', response);
            resetSelectionFlowAfterDelete(deleteTarget.id);
            refreshCart();
          },
          errCallBack: (error: any) => {
            showToast('error', error, '');
          },
        }),
      );
    } else {
      const selectedSlot = selectedSlots[deleteTarget.id];

      dispatch(
        deleteCartSlotRequest({
          cartItemId: deleteTarget.id,
          slotId: selectedSlot?.slotId,
          callBack: (response: any) => {
            console.log('DELETE_CART_SLOT_RESULT ===>', response);
            resetSelectionFlowAfterDelete(deleteTarget.id);
            refreshCart();
          },
          errCallBack: (error: any) => {
            console.log('DELETE_CART_SLOT_ERROR ===>', error);
            showToast('error', error, '');
          },
        }),
      );
    }

    closeDeleteConfirmation();
  };

  const handleEditService = (service: CartService) => {
    const hasEditableMaterial = service.materialType !== undefined;
    const packageId = service.packageId;

    if (
      String(service.priceType ?? '').toLowerCase() === 'single' &&
      !hasEditableMaterial
    ) {
      return;
    }

    if (!packageId) {
      showToast('error', 'Package id missing. Please try again', '');
      return;
    }

    navigateWithoutDuplicates(navigation, 'packageDetails', {
      id: String(packageId),
      backBehavior: 'goBack',
      editCartItem: {
        cartItemId: service.id,
        propertyType: service.property,
        materialType: service.materialType,
        staffCount: service.staffCount,
        duration: service.durationValue,
        durationUnit: service.durationUnit,
        priceType: service.priceType,
      },
    });
  };

  const handleDeleteSelectedSlot = (serviceId: string) => {
    setDeleteTarget({ type: 'slot', id: serviceId });
    deleteSheetRef.current?.present();
  };
  return (
    <GestureHandlerRootView style={styles.root}>
      <BottomSheetModalProvider>
        <SafeAreaView
          style={styles.screen}
          edges={['top', 'left', 'right', 'bottom']}
        >
          <StatusBar
            barStyle="dark-content"
            backgroundColor={COLORS.backgroundGrey}
          />
          <CartHeader title="Cart" onBack={handleBack} />
          {(getCartItemsIsLoading || isGuest === null) &&
          services.length === 0 ? (
            <CartSkeleton />
          ) : services.length === 0 ? (
            <EmptyCart emptyState={emptyState} onExplore={handleExplore} />
          ) : (
            <FilledCart
              services={services}
              addressDetails={addressDetails}
              priceSummary={priceSummary}
              selectedSlots={selectedSlots}
              bottomContentInset={footerHeight}
              onAddressPress={handleAddressPress}
              onEditService={handleEditService}
              onSubscriptionPress={handleSubscriptionCardPress}
              onDelete={handleDelete}
              onEditSlot={openSlotSelectionForEdit}
              onDeleteSlot={handleDeleteSelectedSlot}
            />
          )}
          {services.length > 0 ? (
            <SafeAreaView
              edges={['bottom']}
              style={styles.floatingFooter}
              onLayout={handleFooterLayout}
            >
              {!canShowPaymentButton && (
                <Pressable
                  style={styles.primaryButton}
                  onPress={handleFooterSlotAction}
                >
                  <AppText
                    weight="medium"
                    size={12}
                    color={COLORS.white}
                    style={styles.primaryButtonText}
                  >
                    {footerSlotButtonLabel}
                  </AppText>
                </Pressable>
              )}
              {/* Stripe connect */}
              {canShowPaymentButton && (
                <StripePayment
                  amount={footerButtonAmount}
                  id={cardId}
                  onSuccess={res => {
                    console.log('Success', res);
                    navigation.dispatch(
                      CommonActions.reset({
                        index: 0,
                        routes: [
                          {
                            name: 'paymentStatus',
                            params: { status: 'success' },
                          },
                        ],
                      }),
                    );
                  }}
                  onError={err => {
                    console.log('Error', err);
                    navigation.dispatch(
                      CommonActions.reset({
                        index: 0,
                        routes: [
                          {
                            name: 'paymentStatus',
                            params: { status: 'failure' },
                          },
                        ],
                      }),
                    );
                  }}
                  style={styles.stripePaymentButton}
                  textStyle={styles.stripePaymentText}
                />
              )}
            </SafeAreaView>
          ) : null}
          <MultiServiceModal
            visible={showServiceChooser}
            services={services}
            selectedSlots={selectedSlots}
            onClose={() => setShowServiceChooser(false)}
            onSelect={handleChooseService}
          />
          <SavedAddressesSheet
            visible={addressSheetVisible}
            items={addressSheetItems as any}
            isLoading={isFetchingAddresses || getCustomerAddressIsLoading}
            primaryActionLabel={
              savedAddresses.length ? 'Add another address' : 'Add address'
            }
            onClose={() => setAddressSheetVisible(false)}
            onAddAddress={handleAddAddress}
            onSelectItem={handleSelectAddress as any}
            onPrimaryAction={handleAddAddress}
          />
          <SlotSelection
            availableDates={normalAvailableDates}
            visible={!!slotService}
            service={slotService}
            slots={displayedSlots}
            selectedDate={selectedDate}
            selectedSlotIndex={selectedSlotIndex}
            retainedDateKey={editingSelectedSlotApiDate}
            isDateLoading={
              getAvailableSlotsIsLoading && normalAvailableDates.length === 0
            }
            isPrefillLoading={isEditingSlotPrefillLoading}
            onClose={closeSlotSelection}
            onConfirm={slot => confirmSelectedSlot(slotService, slot, false)}
            onDateSelect={handleDateSelect}
            onSlotSelect={handleSlotSelect}
          />
          <SubscriptionSlotSelection
            visible={!!subscriptionSlotService}
            service={subscriptionSlotService}
            slots={displayedSlots}
            selectedDateIndexes={selectedSubscriptionDateIndexes}
            selectedSlotIndex={selectedSlotIndex}
            isPrefillLoading={isEditingSlotPrefillLoading}
            onClose={closeSlotSelection}
            onConfirm={slot =>
              confirmSelectedSlot(subscriptionSlotService, slot, true)
            }
            onDateSelect={handleSubscriptionDateSelect}
            onDateRemove={handleSubscriptionDateRemove}
            onSlotSelect={handleSlotSelect}
          />
          <SubscriptionOfferModal
            visible={!!subscriptionPromptService}
            onUnlock={openSubscriptionSlotSelection}
            onSkip={continueFromSubscriptionPrompt}
            onClose={closeSubscriptionPrompt}
          />
          <BottomSheetModal
            ref={deleteSheetRef}
            index={0}
            snapPoints={deleteSheetSnapPoints}
            enableDynamicSizing={false}
            enablePanDownToClose
            enableOverDrag={false}
            backdropComponent={renderDeleteBackdrop}
            backgroundStyle={styles.deleteSheetBackground}
            handleIndicatorStyle={styles.deleteSheetHandle}
            onDismiss={handleDeleteSheetDismiss}
          >
            <SafeAreaView edges={['bottom']} style={styles.deleteSheetContent}>
              <AppText
                weight="semibold"
                size={18}
                color={COLORS.black1}
                style={styles.deleteModalTitle}
              >
                {deleteTarget?.type === 'slot'
                  ? 'Remove Slot?'
                  : 'Remove Service?'}
              </AppText>
              <AppText
                weight="regular"
                size={13}
                color={COLORS.grey}
                style={styles.deleteModalMessage}
              >
                {deleteTarget?.type === 'slot'
                  ? 'Are you sure you want to delete this slot?'
                  : 'Are you sure you want to delete this service?'}
              </AppText>

              <SafeAreaView edges={[]} style={styles.deleteModalActions}>
                <Pressable
                  style={styles.cancelDeleteButton}
                  onPress={closeDeleteConfirmation}
                >
                  <AppText weight="medium" size={12} color={COLORS.grey}>
                    Cancel
                  </AppText>
                </Pressable>
                <Pressable
                  style={styles.confirmDeleteButton}
                  onPress={confirmDelete}
                >
                  <AppText weight="medium" size={12} color={COLORS.white}>
                    Remove
                  </AppText>
                </Pressable>
              </SafeAreaView>
            </SafeAreaView>
          </BottomSheetModal>
          {/* <ToastMessage /> */}
        </SafeAreaView>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default Cart;
