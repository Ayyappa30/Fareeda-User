import React from 'react';
import {
  FlatList,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import BriefcaseIcon from '../../assets/serviceDetails/briefcase.svg';
import Home2Icon from '../../assets/serviceDetails/home-2.svg';
import PeopleIcon from '../../assets/serviceDetails/people.svg';
import TimerIcon from '../../assets/serviceDetails/timer.svg';
import { location as PinIcon } from '../../assets/svg';
import Productimage1Icon from '../../assets/svg/Productimage-1';
import Productimage2Icon from '../../assets/svg/Productimage-2.svg';
import Productimage3Icon from '../../assets/svg/Productimage-3';
import Productimage4Icon from '../../assets/svg/Productimage-4';
import SuccessTickIcon from '../../assets/svg/Success-tik.svg';
import WrongTickIcon from '../../assets/svg/wrong-tick.svg';
import CalendarEditIcon from '../../assets/svg/calendar-edit.svg';
import CallGreenIcon from '../../assets/svg/call-green.svg';
import ClockGreenIcon from '../../assets/svg/clock-green.svg';
import RedVanIcon from '../../assets/svg/red-van';
import StaffImageIcon from '../../assets/svg/staff-image.svg';
import StaffSectionIcon from '../../assets/svg/staff-section';
import StarIcon from '../../assets/svg/star.svg';
import { AppText } from '../../components';
import { showToast } from '../../components/toastMessage';
import { RatingPromptCard, SubmittedReviewCard } from './reviewCards';
import { styles } from './styles';
import {
  AssignedStaffItem,
  BookingPackageCard,
  BookingSlotItem,
  CancellationRefundDetails,
  Coordinate,
  MaterialItem,
  TimelineStep,
} from './types';
import {
  DEFAULT_COORDINATE,
  fetchRoutesApiDetails,
  formatMonthlySlotHeader,
  formatMonthlyVisitDate,
  getSlotDate,
  getSlotWeekdayLabel,
  getSocketEtaLabel,
  getSocketTimeline,
  isImageUrl,
  isPackageFullyCompletedStatus,
  isRideStartedStatus,
  isSlotReschedulableStatus,
  isSocketLocationReached,
  isSocketOnTheWay,
  isSocketStatusCompleted,
  mapTimelineStatus,
  normalizeAssignedStaffItems,
  toCoordinate,
} from './utils';
import COLORS from '../../themes/colors';
import { truncateText } from '../../utility/common';

// Package titles are cut to a character count rather than to the available
// width, so every card truncates at the same point regardless of the glyphs.
const PACKAGE_TITLE_MAX_LENGTH = 22;

export const AssignedStaffRow = ({ staff }: { staff: AssignedStaffItem }) => (
  <View style={styles.assignedStaffRow}>
    {staff.image ? (
      <Image source={{ uri: staff.image }} style={styles.assignedStaffImage} />
    ) : (
      <StaffImageIcon width={38} height={38} />
    )}
    <View style={styles.assignedStaffNameWrap}>
      <AppText weight="medium" size={14} style={styles.assignedStaffName}>
        {staff.name}
      </AppText>
      <View style={styles.assignedStaffMetaRow}>
        <View style={styles.ratingRow}>
          <StarIcon width={10} height={10} />
          <AppText
            weight="medium"
            size={12}
            style={styles.assignedStaffMetaText}
          >
            {typeof staff.rating === 'number' ? staff.rating.toFixed(1) : '0.0'}
          </AppText>
        </View>
        <View style={styles.ratingRow}>
          <BriefcaseIcon width={10} height={10} />
          <AppText
            weight="regular"
            size={12}
            style={styles.assignedStaffMetaText}
          >
            {`${staff.jobsCount ?? 0}+ jobs`}
          </AppText>
        </View>
      </View>
    </View>
  </View>
);

// Opens the phone dialer with the staff number. The `tel:` scheme only opens
// the dialer (no CALL_PHONE permission needed), so there is no alert/permission
// prompt — same behaviour as the bookings list.
export const dialStaffPhone = (phone?: string) => {
  const sanitizedPhone = String(phone ?? '').trim();

  if (!sanitizedPhone) {
    showToast('error', 'Phone number not available', '');
    return;
  }

  Linking.openURL(`tel:${sanitizedPhone}`).catch(() => {
    showToast('error', 'Unable to open the phone dialer', '');
  });
};

export const TimelineRow = ({
  step,
  isLast,
}: {
  step: TimelineStep;
  isLast: boolean;
}) => {
  const isCancelled = step.state === 'cancelled';
  const isHighlighted = step.state === 'done' || step.state === 'active';

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <View style={styles.timelineTickWrap}>
          {isCancelled ? (
            <WrongTickIcon width={18} height={18} />
          ) : isHighlighted ? (
            <SuccessTickIcon width={18} height={18} />
          ) : (
            <View style={styles.timelinePendingDot} />
          )}
        </View>
        {!isLast ? (
          <View
            style={[
              styles.timelineConnector,
              isHighlighted && styles.timelineConnectorActive,
              isCancelled && styles.timelineConnectorCancelled,
            ]}
          />
        ) : null}
      </View>
      <View style={styles.timelineContent}>
        <AppText
          weight="regular"
          size={12}
          style={[
            styles.timelineLabel,
            isHighlighted && styles.timelineLabelDone,
            isCancelled && styles.timelineLabelCancelled,
          ]}
        >
          {step.label}
        </AppText>
        {step.badge ? (
          <View style={styles.timelineBadge}>
            <ClockGreenIcon width={14} height={14} />
            <AppText
              weight="regular"
              size={12}
              style={styles.timelineBadgeText}
            >
              {step.badge}
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
};

export const MonthlyScheduleCard = ({
  slots = [],
  timeline,
  assignedStaffs = [],
  onSelectedStaffsChange,
  canReschedule = false,
  onReschedule,
  cancellationDetails,
  focusSlotId,
}: {
  slots?: BookingSlotItem[];
  timeline: TimelineStep[];
  assignedStaffs?: AssignedStaffItem[];
  onSelectedStaffsChange?: (staffs: AssignedStaffItem[]) => void;
  canReschedule?: boolean;
  onReschedule?: (selectedSlot?: BookingSlotItem | null) => void;
  cancellationDetails?: CancellationRefundDetails;
  /** From a notification tap: open on this visit instead of the usual
   * in-progress/first-active default. */
  focusSlotId?: string;
}) => {
  // Sort the visits chronologically — the API returns the slots in an arbitrary
  // order (rescheduled slots move around), so without this the visit strip shows
  // dates out of sequence instead of today → next → next.
  const normalizedSlots = React.useMemo(() => {
    if (slots.length === 0) {
      return [];
    }

    return [...slots].sort((a, b) => {
      const timeA = getSlotDate(a)?.getTime() ?? 0;
      const timeB = getSlotDate(b)?.getTime() ?? 0;
      if (timeA !== timeB) {
        return timeA - timeB;
      }
      return String(a?.startTime ?? '').localeCompare(
        String(b?.startTime ?? ''),
      );
    });
  }, [slots]);
  const normalizedAssignedStaffs = React.useMemo(
    () => normalizeAssignedStaffItems(assignedStaffs),
    [assignedStaffs],
  );
  const slotStaffsById = React.useMemo(() => {
    return normalizedSlots.reduce<Record<string, AssignedStaffItem[]>>(
      (acc, slot, index) => {
        const inlineStaffs = Array.isArray(slot.assignedStaffs)
          ? slot.assignedStaffs
          : [];
        const fallbackStaff = normalizedAssignedStaffs[index]
          ? [normalizedAssignedStaffs[index]]
          : [];

        acc[slot.id] = inlineStaffs.length > 0 ? inlineStaffs : fallbackStaff;
        return acc;
      },
      {},
    );
  }, [normalizedAssignedStaffs, normalizedSlots]);
  const weekdayLabels = React.useMemo(() => {
    const labels = normalizedSlots.map(slot => getSlotWeekdayLabel(slot));

    return Array.from(new Set(labels));
  }, [normalizedSlots]);
  // Pick the slot the user cares about right now for a monthly subscription:
  // the in-progress visit first, then the API's "current" flag, then the first
  // not-yet-completed visit (so a completed initial slot is skipped), then the
  // first slot — so opening the screen lands on the active/in-progress tab.
  const isSlotInProgressStatus = (slot: BookingSlotItem) => {
    const status = String(slot?.status ?? '')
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
  const isSlotCompletedStatus = (slot: BookingSlotItem) =>
    String(slot?.status ?? '')
      .toUpperCase()
      .includes('COMPLETE');
  const isSlotCancelledStatus = (slot: BookingSlotItem) =>
    String(slot?.status ?? '')
      .toUpperCase()
      .includes('CANCEL');
  // The visit to highlight + tick when the screen opens. A notification tap
  // naming a specific visit wins outright — that's the one the user tapped
  // to see, not whichever the usual heuristic would land on. Otherwise an
  // in-progress visit wins first, so the highlighted tab matches the
  // live-tracking map (which follows the in-progress ride) instead of
  // landing on a different upcoming tab. Otherwise fall back to the earliest
  // still-active "booking confirmed" visit (not completed / in-progress /
  // cancelled), then the API "current" flag, then the first slot.
  const focusedSlot = focusSlotId
    ? normalizedSlots.find(slot => slot.id === focusSlotId)
    : undefined;
  const currentSlot =
    focusedSlot ??
    normalizedSlots.find(isSlotInProgressStatus) ??
    normalizedSlots.find(
      slot =>
        !isSlotCompletedStatus(slot) &&
        !isSlotInProgressStatus(slot) &&
        !isSlotCancelledStatus(slot),
    ) ??
    normalizedSlots.find(slot => Boolean(slot.current)) ??
    normalizedSlots[0] ??
    null;
  const initialSelectedWeekday = currentSlot
    ? getSlotWeekdayLabel(currentSlot)
    : weekdayLabels[0] ?? '';
  const initialSelectedSlotId = currentSlot?.id ?? normalizedSlots[0]?.id ?? '';
  const [selectedWeekday, setSelectedWeekday] = React.useState(
    initialSelectedWeekday,
  );
  const [selectedSlotId, setSelectedSlotId] = React.useState(
    initialSelectedSlotId,
  );

  React.useEffect(() => {
    if (!selectedWeekday || !weekdayLabels.includes(selectedWeekday)) {
      setSelectedWeekday(initialSelectedWeekday);
    }

    if (
      !selectedSlotId ||
      !normalizedSlots.some(slot => slot.id === selectedSlotId)
    ) {
      setSelectedSlotId(initialSelectedSlotId);
    }
  }, [
    initialSelectedSlotId,
    initialSelectedWeekday,
    normalizedSlots,
    selectedSlotId,
    selectedWeekday,
    weekdayLabels,
  ]);

  const selectedWeekdaySlots = selectedWeekday
    ? normalizedSlots.filter(
        slot => getSlotWeekdayLabel(slot) === selectedWeekday,
      )
    : normalizedSlots;
  const displaySlots =
    selectedWeekdaySlots.length > 0 ? selectedWeekdaySlots : normalizedSlots;
  const selectedSlot =
    displaySlots.find(slot => slot.id === selectedSlotId) ??
    displaySlots[0] ??
    currentSlot;
  const selectedSlotStaffs = React.useMemo(
    () => (selectedSlot ? slotStaffsById[selectedSlot.id] ?? [] : []),
    [selectedSlot, slotStaffsById],
  );
  // The parent injects the live ETA as a badge on the "On the way" step of the
  // `timeline` prop. Rebuilding the timeline from the selected slot's status
  // drops that badge, so re-apply it — but only when the SELECTED visit is the
  // one actually in progress, so an upcoming visit never shows a live ETA.
  const etaBadge = timeline.find(step => step.label === 'On the way')?.badge;
  const isSelectedSlotEnRoute = selectedSlot
    ? isSlotInProgressStatus(selectedSlot)
    : false;
  const baseSelectedTimeline = selectedSlot?.status
    ? mapTimelineStatus([], selectedSlot.status, undefined, cancellationDetails)
    : timeline;
  const selectedTimeline =
    isSelectedSlotEnRoute && etaBadge
      ? baseSelectedTimeline.map(step =>
          step.label === 'On the way' ? { ...step, badge: etaBadge } : step,
        )
      : baseSelectedTimeline;

  // Reschedule is per-visit: it must be hidden for a slot that is already
  // completed, in progress, or cancelled — only a still-pending visit is
  // eligible, even though the package-level canReschedule stays true because
  // OTHER visits in the subscription are still reschedulable.
  // The API's per-visit `canReschedule` decides when present; the status checks
  // remain as the fallback for responses that don't carry it.
  const isSelectedSlotReschedulable =
    !!selectedSlot &&
    !selectedSlot.expired &&
    (typeof selectedSlot.canReschedule === 'boolean'
      ? selectedSlot.canReschedule
      : !isSlotCompletedStatus(selectedSlot) &&
        !isSlotInProgressStatus(selectedSlot) &&
        !isSlotCancelledStatus(selectedSlot));

  React.useEffect(() => {
    onSelectedStaffsChange?.(selectedSlotStaffs);
  }, [onSelectedStaffsChange, selectedSlotStaffs]);

  return (
    <View style={styles.monthlyScheduleWrap}>
      <View style={styles.monthlyUpcomingSlot}>
        <View style={styles.monthlyUpcomingCopy}>
          <AppText
            weight="regular"
            size={13}
            style={styles.monthlyUpcomingLabel}
          >
            Booked slot
          </AppText>
          <AppText
            weight="semibold"
            size={16}
            style={styles.monthlyUpcomingValue}
            numberOfLines={1}
          >
            {formatMonthlySlotHeader(selectedSlot)}
          </AppText>
        </View>
        {canReschedule && isSelectedSlotReschedulable ? (
          <Pressable
            style={styles.rescheduleButton}
            onPress={() => onReschedule?.(selectedSlot)}
          >
            <AppText
              weight="regular"
              size={12}
              style={styles.rescheduleButtonText}
            >
              Reschedule slot
            </AppText>
            <CalendarEditIcon width={18} height={18} />
          </Pressable>
        ) : null}
      </View>

      {weekdayLabels.length > 0 ? (
        <View style={styles.monthlyWeekdayTabs}>
          {weekdayLabels.map(label => {
            const isSelected = selectedWeekday === label;

            return (
              <Pressable
                key={label}
                style={[
                  styles.monthlyWeekdayTab,
                  isSelected && styles.monthlyWeekdayTabActive,
                ]}
                onPress={() => {
                  const slotsForWeekday = normalizedSlots.filter(
                    slot => getSlotWeekdayLabel(slot) === label,
                  );
                  const nextSelectedSlot =
                    slotsForWeekday.find(slot => Boolean(slot.current)) ??
                    slotsForWeekday[0];

                  setSelectedWeekday(label);
                  setSelectedSlotId(nextSelectedSlot?.id ?? '');
                }}
              >
                <AppText
                  weight="regular"
                  size={13}
                  numberOfLines={1}
                  style={[
                    styles.monthlyWeekdayText,
                    isSelected && styles.monthlyWeekdayTextActive,
                  ]}
                >
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {displaySlots.length > 0 ? (
        <View style={styles.monthlyVisitStrip}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.monthlyVisitList}
          >
            {displaySlots.map((slot, index) => {
              const isSelected = selectedSlot?.id === slot.id;
              const isCurrentSlot = currentSlot?.id === slot.id;
              const visitNumber = String(index + 1).padStart(2, '0');

              return (
                <Pressable
                  key={`${slot.id}-${index}`}
                  style={[
                    styles.monthlyVisitItem,
                    isSelected && styles.monthlyVisitItemActive,
                  ]}
                  onPress={() => setSelectedSlotId(slot.id)}
                >
                  <View style={styles.monthlyVisitItemContent}>
                    {isCurrentSlot ? (
                      <View style={styles.monthlyVisitTick}>
                        <SuccessTickIcon width={16} height={16} />
                      </View>
                    ) : (
                      <View style={styles.monthlyVisitNumber}>
                        <AppText
                          weight="semibold"
                          size={10}
                          style={styles.monthlyVisitNumberText}
                        >
                          {visitNumber}
                        </AppText>
                      </View>
                    )}
                    <AppText
                      weight={isSelected ? 'medium' : 'regular'}
                      size={12}
                      style={[
                        styles.monthlyVisitDate,
                        isSelected && styles.monthlyVisitDateActive,
                      ]}
                    >
                      {formatMonthlyVisitDate(slot)}
                    </AppText>
                    {slot.expired ? (
                      <AppText
                        weight="medium"
                        size={10}
                        style={styles.monthlyVisitStatusExpired}
                      >
                        Expired
                      </AppText>
                    ) : slot.billedAsConsumed ? (
                      <AppText
                        weight="medium"
                        size={10}
                        style={styles.monthlyVisitStatusCharged}
                      >
                        Charged
                      </AppText>
                    ) : null}
                  </View>
                  <View
                    style={[
                      styles.monthlyVisitUnderline,
                      isSelected && styles.monthlyVisitUnderlineActive,
                    ]}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.monthlyTimelineCard}>
        {selectedTimeline.map((step, index) => (
          <TimelineRow
            key={step.label}
            step={step}
            isLast={index === selectedTimeline.length - 1}
          />
        ))}
      </View>
    </View>
  );
};

export const StatPill = ({
  icon,
  label,
  isMiddle = false,
  hasRightDivider = false,
}: {
  icon: React.ReactNode;
  label: string;
  isMiddle?: boolean;
  hasRightDivider?: boolean;
}) => (
  <View
    style={[
      styles.statPill,
      isMiddle && styles.statPillCenter,
      hasRightDivider && styles.statPillRightDivider,
    ]}
  >
    {icon}
    <AppText
      weight="medium"
      color={COLORS.liteBlack}
      size={12}
      style={styles.statText}
      numberOfLines={1}
      ellipsizeMode="tail"
      // children={undefined}
    >
      {label}
    </AppText>
  </View>
);

export const MapPreviewCard = ({
  staffCoordinate,
  customerCoordinate,
  routeCoordinates = [],
}: {
  staffCoordinate?: Coordinate | null;
  customerCoordinate?: Coordinate | null;
  routeCoordinates?: Coordinate[];
}) => {
  const mapProvider = Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;
  const safeStaffCoordinate =
    staffCoordinate ?? customerCoordinate ?? DEFAULT_COORDINATE;
  const safeCustomerCoordinate =
    customerCoordinate ?? staffCoordinate ?? DEFAULT_COORDINATE;
  // const centerLatitude =
  //   (safeStaffCoordinate.latitude + safeCustomerCoordinate.latitude) / 2;
  // const centerLongitude =
  //   (safeStaffCoordinate.longitude + safeCustomerCoordinate.longitude) / 2;
  const showRoute =
    Boolean(staffCoordinate) &&
    Boolean(customerCoordinate) &&
    (safeStaffCoordinate.latitude !== safeCustomerCoordinate.latitude ||
      safeStaffCoordinate.longitude !== safeCustomerCoordinate.longitude);
  const mapRouteCoordinates =
    routeCoordinates.length > 1
      ? routeCoordinates
      : showRoute
      ? [safeStaffCoordinate, safeCustomerCoordinate]
      : [safeCustomerCoordinate];

  const mapCoordinates = [
    safeStaffCoordinate,
    safeCustomerCoordinate,
    ...mapRouteCoordinates,
  ];
  const latitudeValues = mapCoordinates.map(point => point.latitude);
  const longitudeValues = mapCoordinates.map(point => point.longitude);
  const minLatitude = Math.min(...latitudeValues);
  const maxLatitude = Math.max(...latitudeValues);
  const minLongitude = Math.min(...longitudeValues);
  const maxLongitude = Math.max(...longitudeValues);
  const latitudeDelta = Math.max(0.01, (maxLatitude - minLatitude) * 1.6);
  const longitudeDelta = Math.max(0.01, (maxLongitude - minLongitude) * 1.6);
  const mapRegion = {
    latitude: (minLatitude + maxLatitude) / 2,
    longitude: (minLongitude + maxLongitude) / 2,
    latitudeDelta,
    longitudeDelta,
  };

  return (
    <View style={styles.mapCard}>
      <MapView
        provider={mapProvider}
        style={styles.mapView}
        initialRegion={mapRegion}
        region={mapRegion}
        showsCompass={false}
        showsBuildings={true}
        showsIndoorLevelPicker={false}
        showsUserLocation={false}
        showsMyLocationButton={false}
        toolbarEnabled={false}
      >
        {showRoute ? (
          <Polyline
            coordinates={mapRouteCoordinates}
            strokeColor={COLORS.primary}
            strokeWidth={2}
          />
        ) : null}
        {staffCoordinate ? (
          <Marker coordinate={safeStaffCoordinate} anchor={{ x: 0.5, y: 0.5 }}>
            <RedVanIcon width={26} height={16} />
          </Marker>
        ) : null}
        <Marker coordinate={safeCustomerCoordinate} anchor={{ x: 0.5, y: 0.5 }}>
          <PinIcon width={24} height={24} color={COLORS.statusRed} />
        </Marker>
      </MapView>
    </View>
  );
};

// Returns null when there is nothing to show, so the caller can drop the image
// frame instead of rendering an empty one. `image: null` from the API arrives
// here as '', which previously fell through to a placeholder that printed the
// (empty) key inside a 112x112 box.
const MATERIAL_ICONS: Record<
  string,
  React.FC<{ width: number; height: number }>
> = {
  'productimage-1': Productimage1Icon,
  'productimage-2': Productimage2Icon,
  'productimage-3': Productimage3Icon,
  'productimage-4': Productimage4Icon,
};

const hasMaterialImage = (imageKey: string) =>
  isImageUrl(imageKey) || Boolean(MATERIAL_ICONS[imageKey]);

const renderMaterialImage = (imageKey: string) => {
  if (isImageUrl(imageKey)) {
    return (
      <Image
        source={{ uri: imageKey }}
        style={styles.materialPreviewImage}
        resizeMode="contain"
      />
    );
  }

  const Icon = MATERIAL_ICONS[imageKey];

  return Icon ? <Icon width={112} height={112} /> : null;
};

// The API can return a material with every field null (name, quantity, unit and
// image), which would render as a blank tile under a heading. Such an entry has
// nothing to tell the user, so it is dropped.
const hasMaterialContent = (item: MaterialItem) =>
  Boolean(item.product || item.quantity || hasMaterialImage(item.imageKey));

export const MaterialsCard = ({
  items,
  title,
}: {
  items: MaterialItem[];
  title: string;
}) => {
  // Drop entries with nothing to show, then hide the card (title included) if
  // that leaves none — rather than rendering a heading over an empty list.
  const visibleItems = Array.isArray(items)
    ? items.filter(hasMaterialContent)
    : [];

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <View style={styles.materialsCard}>
      <View style={styles.materialsHeader}>
        <AppText weight="semibold" size={14} style={styles.materialsTitle}>
          {title}
        </AppText>
      </View>
      <FlatList
        data={visibleItems}
        horizontal
        keyExtractor={(item, index) =>
          `${item.imageKey}-${item.product}-${index}`
        }
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.materialsListContent}
        renderItem={({ item }) => {
          const materialImage = renderMaterialImage(item.imageKey);
          console.log('materialImage', materialImage);

          if (materialImage === null && !item.product && !item.quantity) {
            return null;
          }

          return (
            <View style={styles.materialItemCard}>
              {/* Omitted entirely when there is no image, rather than rendering an
                empty framed box. */}
              {materialImage != null ? (
                <View style={styles.materialImageWrap}>{materialImage}</View>
              ) : null}
              <AppText
                weight="regular"
                size={13}
                style={styles.materialProduct}
                numberOfLines={2}
              >
                {item.product}
              </AppText>
              {item.quantity ? (
                <AppText
                  weight="regular"
                  size={11}
                  style={styles.materialQuantity}
                >
                  {item.unit
                    ? `Quantity: ${item.quantity} ${item.unit}`
                    : `Quantity: ${item.quantity}`}
                </AppText>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
};

export const PackageServiceCard = ({
  item,
  currentLocation,
  bookingId,
  socketData,
  onCancel,
  onReschedule,
  focusSlotId,
}: {
  item: BookingPackageCard;
  currentLocation: Coordinate | null;
  bookingId?: string | number;
  socketData?: any;
  onCancel: (item: BookingPackageCard) => void;
  onReschedule: (
    item: BookingPackageCard,
    selectedSlot?: BookingSlotItem | null,
  ) => void;
  /** From a notification tap: open the monthly schedule on this visit. */
  focusSlotId?: string;
}) => {
  const staffs = item.assignedStaffs ?? [];
  // const firstStaffPhone = staffs.find(staff => staff.phone)?.phone;
  const materials = item.materials ?? [];
  const materialsTitle = "Materials We'll Use";
  const reviewSubmitted = Boolean(item.reviewSubmitted);
  const isCompleted = item.status === 'completed';

  const isInProgress = item.status === 'inProgress';
  // A single (non-monthly) package has exactly one slot, so its Reschedule
  // button should follow that slot's own `canReschedule` directly — the
  // package-level flag reflects the whole booking's status, which can stay
  // true after this one visit itself is no longer reschedulable (or the
  // reverse). Monthly subscriptions are untouched here: their package-level
  // `canReschedule` ("is ANY visit still reschedulable") already ANDs with
  // its own per-visit gate inside MonthlyScheduleCard.
  const singlePackageSlot = item.slots?.[0];
  const canReschedule = item.isMonthlySubscription
    ? Boolean(item.canReschedule)
    : typeof singlePackageSlot?.canReschedule === 'boolean'
    ? singlePackageSlot.canReschedule
    : isSlotReschedulableStatus(singlePackageSlot?.status);
  //   const shouldShowRescheduleAction = false;
  const canCancel = Boolean(item.canCancel);
  const canShowLiveTracking = Boolean(item.liveTrackingEnabled);
  const socketSlotId = socketData?.slotId;
  const socketOrderItemId = socketData?.orderItemId;
  const itemSlotId =
    item.slotId ?? item.currentSlot?.slotId ?? item.currentSlot?.id;
  // A monthly-subscription package has multiple slots (weekly visits). The
  // staff can be en route for ANY of them, and there is one card per package,
  // so a socket update for any of this package's slots belongs to this card —
  // not just the single "current" slotId.
  const itemSlotIds = Array.isArray(item.slots)
    ? item.slots.map(slot => String(slot.id))
    : [];
  const isSocketForCurrentItem =
    socketData != null &&
    ((socketSlotId !== null &&
      socketSlotId !== undefined &&
      (String(socketSlotId) === String(itemSlotId ?? '') ||
        itemSlotIds.includes(String(socketSlotId)))) ||
      (socketOrderItemId !== null &&
        socketOrderItemId !== undefined &&
        String(socketOrderItemId) === String(item.id)) ||
      // No identifiers in message → scoped topic, belongs to this card
      (socketSlotId == null && socketOrderItemId == null));

  const isSocketCompleted =
    isSocketForCurrentItem && isSocketStatusCompleted(socketData?.status);
  const hasReachedLocation =
    isSocketForCurrentItem && isSocketLocationReached(socketData?.status);
  // const shouldHideCallForSocketStatus =
  //   isSocketForCurrentItem && isCallHiddenStatus(socketData?.status);

  // Show the write-review container once the service is completed — via the
  // live socket status OR the API status — and it hasn't been reviewed yet.
  // We intentionally do NOT gate on the API `canReview` flag: it lags behind the
  // just-completed state (stays false), which was preventing the review
  // container from ever appearing when the booking reached the completed state.
  //
  // A monthly subscription has multiple visits (4 or 8 slots). The review is a
  // single review for the whole package, so it must only appear once EVERY
  // visit is completed — not after one slot completes. So for monthly we require
  // all slots to be completed and ignore the single-slot socket-completed flag.
  const isMonthlySubscription = Boolean(item.isMonthlySubscription);
  const subscriptionSlots = Array.isArray(item.slots) ? item.slots : [];
  const allSubscriptionSlotsCompleted =
    subscriptionSlots.length > 0 &&
    subscriptionSlots.every(slot =>
      isPackageFullyCompletedStatus(slot?.status),
    );
  // For a one-time package, treat it as review-ready when the status is
  // completed (API or live socket) OR the API explicitly marks it reviewable
  // (item.canReview) — the latter appears the instant the service is completed,
  // so the review shows without waiting on a status re-derivation. Used as an
  // extra trigger (OR), never a gate. Monthly still requires ALL visits done.
  // Gate on the FINAL COMPLETED state only. Previously this used
  // `isCompleted || isSocketCompleted || Boolean(item.canReview)`, all of which
  // fire before the workflow finishes: the first two match SERVICE_COMPLETED by
  // substring, and canReview was an OR that bypassed completion entirely.
  const isServiceCompleted = isMonthlySubscription
    ? allSubscriptionSlotsCompleted
    : isPackageFullyCompletedStatus(item.currentTimelineStatus) ||
      (isSocketForCurrentItem &&
        isPackageFullyCompletedStatus(socketData?.status));
  const shouldShowWriteReview = !reviewSubmitted && isServiceCompleted;
  const shouldShowSubmittedReview = reviewSubmitted;
  const shouldShowRatingCard =
    shouldShowWriteReview || shouldShowSubmittedReview;

  const shouldShowMonthlySchedule = Boolean(item.isMonthlySubscription);
  const reviewSectionLabel = 'Rate our service/package';
  // Use live socket status when available; fall back to the status already
  // known from the booking-details API response (currentTimelineStatus).
  // Previously this used `isSocketForCurrentItem && socketData?.status` which
  // collapsed to boolean false when the socket hadn't matched yet, making
  // isSocketOnTheWay/isRideStartedStatus always return false.
  const currentTrackingStatus = isSocketForCurrentItem
    ? socketData?.status ?? item.currentTimelineStatus
    : item.currentTimelineStatus;
  const isCurrentStatusOnTheWay = isSocketOnTheWay(currentTrackingStatus);
  const isCurrentStatusRideStarted = isRideStartedStatus(currentTrackingStatus);
  // const reviewSectionLabel =
  //   item.status === 'completed'
  //     ? 'Your reviews/ratings'
  //     : 'Rate our service/package';
  // Show the map as soon as the staff is en route (RIDE_STARTED or ON_THE_WAY).
  // Uses the live socket status when we have it, otherwise this service's own
  // current status from the API — so every service/package in a multi-service
  // booking previews its own map independently.
  const enRouteStatus = isSocketForCurrentItem
    ? socketData?.status
    : item.currentTimelineStatus;
  const isEnRoute = isSocketOnTheWay(enRouteStatus);
  const socketStaffCoordinate = toCoordinate(
    socketData?.latitude ?? socketData?.staffLatitude,
    socketData?.longitude ?? socketData?.staffLongitude,
  );
  const socketCustomerCoordinate = toCoordinate(
    socketData?.customerLatitude,
    socketData?.customerLongitude,
  );
  const staffCoordinate = isSocketForCurrentItem
    ? socketStaffCoordinate ?? item.initialStaffCoordinate ?? null
    : item.initialStaffCoordinate ?? null;
  const customerCoordinate = isSocketForCurrentItem
    ? socketCustomerCoordinate ??
      item.initialCustomerCoordinate ??
      currentLocation
    : item.initialCustomerCoordinate ?? currentLocation;
  const staffLatitude = staffCoordinate?.latitude;
  const staffLongitude = staffCoordinate?.longitude;
  const customerLatitude = customerCoordinate?.latitude;
  const customerLongitude = customerCoordinate?.longitude;
  const isTrackingStatus =
    isCurrentStatusOnTheWay || isCurrentStatusRideStarted;
  // const hasSocketStaffLocation =
  //   isSocketForCurrentItem && Boolean(socketStaffCoordinate);

  const shouldShowTrackingMap =
    isInProgress &&
    isTrackingStatus &&
    // Live tracking must be enabled for this service — when the API returns
    // liveTrackingEnabled: false we do not show the tracking map at all.
    canShowLiveTracking &&
    Boolean(staffCoordinate) &&
    Boolean(customerCoordinate) &&
    !isSocketCompleted &&
    !hasReachedLocation;
  const [routesEtaLabel, setRoutesEtaLabel] = React.useState('');
  const [routesCoordinates, setRoutesCoordinates] = React.useState<
    Coordinate[]
  >([]);
  const shouldFetchRoutesDetails =
    shouldShowTrackingMap &&
    staffLatitude !== undefined &&
    staffLongitude !== undefined &&
    customerLatitude !== undefined &&
    customerLongitude !== undefined;

  React.useEffect(() => {
    let isActive = true;

    if (
      !shouldFetchRoutesDetails ||
      staffLatitude === undefined ||
      staffLongitude === undefined ||
      customerLatitude === undefined ||
      customerLongitude === undefined
    ) {
      setRoutesEtaLabel('');
      setRoutesCoordinates([]);
      return () => {
        isActive = false;
      };
    }

    fetchRoutesApiDetails(
      { latitude: staffLatitude, longitude: staffLongitude },
      { latitude: customerLatitude, longitude: customerLongitude },
    )
      .then(routeDetails => {
        if (!isActive) {
          return;
        }

        setRoutesEtaLabel(routeDetails.etaLabel);
        setRoutesCoordinates(routeDetails.routeCoordinates);
      })
      .catch(error => {
        if (!isActive) {
          return;
        }

        console.log('GOOGLE_ROUTES_API_ERROR ===>', error);
        setRoutesEtaLabel('');
        setRoutesCoordinates([]);
      });

    return () => {
      isActive = false;
    };
  }, [
    shouldFetchRoutesDetails,
    staffLatitude,
    staffLongitude,
    customerLatitude,
    customerLongitude,
  ]);

  // Use the same en-route gate as the map/call button (socket status when live,
  // else this service's API status) so the ETA shows even before a socket
  // message arrives — not only when a live socket update is present.
  const etaLabel = isEnRoute
    ? routesEtaLabel ||
      getSocketEtaLabel(
        isSocketForCurrentItem ? socketData : { eta: item.initialEtaLabel },
        staffCoordinate,
        customerCoordinate,
      )
    : '';

  const socketTimeline = isSocketForCurrentItem
    ? getSocketTimeline(socketData?.status, etaLabel)
    : etaLabel
    ? item.timeline.map(step =>
        step.label === 'On the way' ? { ...step, badge: etaLabel } : step,
      )
    : item.timeline;
  const statIcons = [
    <Home2Icon width={13} height={13} />,
    <PeopleIcon width={13} height={13} />,
    <TimerIcon width={13} height={13} />,
  ];
  const statItems = item.stats.filter(Boolean);
  const middleStatIndex =
    statItems.length > 2 ? Math.floor(statItems.length / 2) : -1;
  const [monthlySelectedStaffs, setMonthlySelectedStaffs] = React.useState<
    AssignedStaffItem[]
  >([]);
  // Call is available while the staff is en route (RIDE_STARTED / ON_THE_WAY)
  // and hides once they reach the location. Uses socket status when live, else
  // this service's current status from the API (so it shows before any socket
  // message arrives too).
  const shouldShowCallButton =
    isInProgress && !isSocketCompleted && isEnRoute && !hasReachedLocation;
  const displayAssignedStaffs = shouldShowMonthlySchedule
    ? monthlySelectedStaffs
    : staffs;
  const shouldShowAssignedStaff = displayAssignedStaffs.length > 0;
  const firstStaffPhone = displayAssignedStaffs.find(
    staff => staff.phone,
  )?.phone;
  // Single-slot bookings only. For monthly subscriptions the "Booked slot" box
  // (with its reschedule chip) lives inside MonthlyScheduleCard instead, so this
  // must stay gated off for them — otherwise there are two "Booked slot" boxes.
  const slotSection = !shouldShowMonthlySchedule ? (
    <View
      style={[styles.slotChip, canReschedule && styles.slotChipWithActions]}
    >
      {canReschedule ? (
        <View style={[styles.slotChipCopy, styles.slotChipCopyWithActions]}>
          <AppText
            weight="regular"
            size={12}
            style={[styles.slotChipText, styles.slotChipTextWithActions]}
          >
            {item.slotLabel}
          </AppText>
          <AppText
            weight="semibold"
            size={16}
            style={styles.slotChipValue}
            numberOfLines={1}
          >
            {item.slotTiming}
          </AppText>
        </View>
      ) : (
        <>
          <AppText weight="medium" size={12} style={styles.slotChipText}>
            {item.slotLabel}
          </AppText>
          <AppText
            weight="semibold"
            size={16}
            style={styles.slotChipValue}
            numberOfLines={1}
          >
            {item.slotTiming}
          </AppText>
        </>
      )}
      {canReschedule ? (
        <View style={styles.slotActions}>
          <Pressable
            style={styles.rescheduleButton}
            onPress={() => onReschedule(item)}
          >
            <AppText
              weight="regular"
              size={12}
              style={styles.rescheduleButtonText}
            >
              Reschedule slot
            </AppText>
            <CalendarEditIcon width={18} height={18} />
          </Pressable>
        </View>
      ) : null}
    </View>
  ) : null;

  <View style={styles.statsRow}>
    {statItems.map((stat, index) => (
      <StatPill
        key={`${stat}-${index}`}
        icon={statIcons[index] ?? statIcons[statIcons.length - 1]}
        label={stat}
        isMiddle={index === middleStatIndex}
        hasRightDivider={statItems.length === 2 && index === 0}
      />
    ))}
  </View>;

  const timelineSection = shouldShowMonthlySchedule ? (
    <MonthlyScheduleCard
      slots={item.slots}
      timeline={socketTimeline}
      assignedStaffs={item.assignedStaffs}
      onSelectedStaffsChange={setMonthlySelectedStaffs}
      canReschedule={canReschedule}
      onReschedule={slot => onReschedule(item, slot)}
      cancellationDetails={item.cancellationDetails}
      focusSlotId={focusSlotId}
    />
  ) : (
    <View style={styles.timelineCard}>
      {socketTimeline.map((step, index) => (
        <TimelineRow
          key={step.label}
          step={step}
          isLast={index === socketTimeline.length - 1}
        />
      ))}
    </View>
  );

  const serviceDetailsSection =
    statItems.length > 0 ? (
      <View style={styles.statsRow}>
        {statItems.map((stat, index) => (
          <StatPill
            key={`${stat}-${index}`}
            icon={statIcons[index] ?? statIcons[statIcons.length - 1]}
            label={stat}
            isMiddle={index === middleStatIndex}
            hasRightDivider={statItems.length === 2 && index === 0}
          />
        ))}
      </View>
    ) : null;
  const materialsSection =
    materials.length > 0 ? (
      <MaterialsCard items={materials} title={materialsTitle} />
    ) : null;
  const assignedStaffCard = shouldShowAssignedStaff ? (
    <View style={styles.staffCard}>
      <View style={styles.staffHeader}>
        <AppText weight="regular" size={11} style={styles.staffHeaderText}>
          Assigned staffs
        </AppText>
        <StaffSectionIcon style={styles.staffIcon} width={46} height={46} />
      </View>
      <View style={styles.staffList}>
        {displayAssignedStaffs.map((staff, index) => (
          <AssignedStaffRow
            key={`staff-${index}-${staff.staffId ?? staff.name}`}
            staff={staff}
          />
        ))}
      </View>
      {shouldShowCallButton ? (
        <Pressable
          style={styles.callButton}
          onPress={() => dialStaffPhone(firstStaffPhone)}
        >
          <AppText weight="regular" size={12} style={styles.callButtonText}>
            Call
          </AppText>
          <CallGreenIcon width={16} height={16} />
        </Pressable>
      ) : null}
    </View>
  ) : null;

  return (
    <View style={styles.packageCard}>
      <View style={styles.packageHeader}>
        <AppText
          weight="medium"
          size={20}
          style={styles.packageTitle}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {truncateText(item.title, PACKAGE_TITLE_MAX_LENGTH)}
        </AppText>
        <AppText weight="medium" size={10} style={styles.packageTag}>
          {item.tag}
        </AppText>
      </View>

      {shouldShowRatingCard ? (
        shouldShowSubmittedReview ? (
          <SubmittedReviewCard />
        ) : shouldShowWriteReview ? (
          <RatingPromptCard
            bookingId={bookingId}
            orderItemId={item.id}
            staffs={staffs}
            reviewSectionLabel={reviewSectionLabel}
          />
        ) : null
      ) : null}

      {shouldShowTrackingMap ? (
        <>
          <MapPreviewCard
            staffCoordinate={staffCoordinate}
            customerCoordinate={customerCoordinate}
            routeCoordinates={routesCoordinates}
          />
          {timelineSection}
          {assignedStaffCard}
          {slotSection}
          {serviceDetailsSection}
          {materialsSection}
        </>
      ) : (
        <>
          {slotSection}
          {timelineSection}
          {serviceDetailsSection}
          {materialsSection}
          {assignedStaffCard}
        </>
      )}

      {canCancel ? (
        <Pressable
          style={styles.packageCancelButton}
          onPress={() => onCancel(item)}
        >
          <AppText
            weight="regular"
            size={12}
            style={styles.packageCancelButtonText}
          >
            Cancel
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
};
