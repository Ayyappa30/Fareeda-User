import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Pressable,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetModalProvider,
} from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import {
  RouteProp,
  useIsFocused,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import ArrowLineLeftIcon from '../../assets/serviceDetails/arrow-lineleft.svg';
import HomeIcon from '../../assets/serviceDetails/home';
import { AppText, SelectSlotSheet } from '../../components';
import {
  cancelBookingPackageRequest,
  cancelBookingPackagesRequest,
  getBookingDetailsRequest,
  getPackageCancellationDetailsRequest,
  rescheduleBookingRequest,
} from '../../redux/slices/bookingSlice';
import {
  getCartAvailableSlotsRequest,
  getCartSlotAvailabilityRequest,
} from '../../redux/slices/cartSlice';
import {
  CartService,
  CartSlotConfirmPayload,
  SlotSelection,
} from '../cart/components';
import { CART_TIME_SLOTS } from '../cart/staticData';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { NavigationProp, RootStackParamList } from '../../routes';
import { COLORS } from '../../themes';
import { showToast } from '../../components/toastMessage';
import {
  addSocketMessageListener,
  connectBookingSocket,
  subscribeToBooking,
  subscribeToBookingSlot,
  subscribeToUserBookings,
  subscribeToUserQuotationBookings,
} from '../../components/sockets';
import { fetchLocation } from '../../utility/locationService';
import { styles } from './styles';
import { toCoordinate } from './utils';
import {
  useQuotationBookingDetail,
  type QuotationBookingSlot,
} from './useQuotationBookingDetail';
import {
  useQuotationBookingActions,
  type QuotationCancellationPreview,
} from './useQuotationBookingActions';
import { useQuotationReschedule } from './useQuotationReschedule';
import {
  QuotationCancelSheet,
  QuotationConfirmSlotModal,
} from './quotationSheets';
import {
  QuotationAddonCard,
  QuotationInvoiceCard,
  QuotationPriceSummaryCard,
  QuotationReviewCard,
} from './quotationCards';
import { location as PinIcon } from '../../assets/svg';

import {
  BOOKING_PACKAGE_PAGE_SIZE,
  BookingPackageCard,
  BookingSlotItem,
  CancelServiceConfirmDialog,
  CancelBookingSheetContent,
  MultiCancelPackagesSheetContent,
  ConfirmNewSlotModal,
  Coordinate,
  DEFAULT_COORDINATE,
  PackageServiceCard,
  PriceSummaryCard,
  RefundDetailsCard,
  RescheduleConfirmSheetContent,
  RescheduleSlotPricingCard,
  getAvailableDateItems,
  getEtaLabelFromSource,
  getFirstCoordinateFromSources,
  getPriceSummaryFromDetails,
  getRefundDetails,
  getRefundSummaryFromCancellation,
  getRefundSummaryFromDetails,
  getReschedulePayable,
  getRescheduleChargesFromDetails,
  getRescheduleChargesFromPreview,
  getRescheduleConfirmService,
  getRescheduleSlotPricing,
  getRescheduleService,
  getMonthlyRescheduleDateItems,
  getReviewCommentValue,
  getReviewRatingValue,
  getReviewStaffRatingsValue,
  getServiceStatus,
  getSlotParams,
  hasCallHiddenTimelineStatus,
  isSlotReschedulableStatus,
  mapTimelineStatus,
  normalizeAssignedStaffItems,
  normalizeSlotList,
  formatCountText,
  formatSlotTiming,
} from './components';
import { PriceSummaryDetails } from './types';

// A monthly-subscription visit stays "scheduled" until it is either completed
// or already cancelled. The booking-details response carries no explicit
// upcoming/pending flag, so the slot status is the only available signal.
const isScheduledSlot = (slot?: BookingSlotItem | null) => {
  const status = String(slot?.status ?? '')
    .toUpperCase()
    .replace(/[\s-]/g, '_');
  return !status.includes('COMPLETE') && !status.includes('CANCEL');
};

const BookingDetails = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const route = useRoute<RouteProp<RootStackParamList, 'bookingDetails'>>();
  const isFocused = useIsFocused();
  const isFocusedRef = React.useRef(isFocused);

  React.useEffect(() => {
    isFocusedRef.current = isFocused;
  }, [isFocused]);

  const bookingId = route.params?.bookingId;
  const orderId = route.params?.orderId ?? route.params?.serviceId;
  // Arrived from the Quotations tab: a quotation booking is fetched from its
  // own endpoint, and the package request below is skipped (it needs a
  // bookingId, which that route does not pass).
  const bookingReferenceId = route.params?.bookingReferenceId;
  // From a notification tap: which package/visit it was about, so a monthly
  // subscription with multiple slots opens on that slot instead of its
  // default (in-progress/first) one.
  const focusOrderItemId = route.params?.orderItemId;
  const focusSlotId = route.params?.slotId;
  const {
    detail: quotationBookingDetail,
    isLoading: isQuotationBookingLoading,
    refetch: refetchQuotationBooking,
  } = useQuotationBookingDetail(bookingReferenceId);
  const {
    isBusy: isQuotationActionBusy,
    fetchCancellationPreview,
    cancelBooking: cancelQuotationBooking,
    submitReview: submitQuotationReview,
    fetchReschedulePreview,
    fetchConfirmationPreview,
    requestRescheduleSlot,
  } = useQuotationBookingActions(
    bookingReferenceId,
    // A cancel or a settled reschedule changes the booking, so it is re-read
    // rather than patched locally.
    refetchQuotationBooking,
  );
  // Runs the quotation slot through the package flow's own three sheets.
  const quotationReschedule = useQuotationReschedule({
    serviceName: quotationBookingDetail?.serviceName ?? '',
    invoices: quotationBookingDetail?.invoices ?? [],
    fetchReschedulePreview,
    fetchConfirmationPreview,
    requestRescheduleSlot,
    onRescheduled: refetchQuotationBooking,
  });
  // The intent step reuses the package sheet, which renders a
  // BottomSheetScrollView and so must live inside a BottomSheetModal.
  const quotationRescheduleSheetRef = React.useRef<BottomSheetModal>(null);

  // Presented straight from the press, the way the package flow does it — an
  // effect-driven present is not reliable on a freshly mounted sheet.
  const openQuotationReschedule = React.useCallback(
    async (slot: QuotationBookingSlot) => {
      const canProceed = await quotationReschedule.start(slot);

      if (canProceed) {
        quotationRescheduleSheetRef.current?.present();
      }
    },
    [quotationReschedule],
  );

  const confirmQuotationRescheduleIntent = React.useCallback(() => {
    quotationRescheduleSheetRef.current?.dismiss();
    quotationReschedule.confirmIntent();
  }, [quotationReschedule]);

  const closeQuotationRescheduleIntent = React.useCallback(() => {
    quotationRescheduleSheetRef.current?.dismiss();
    quotationReschedule.cancel();
  }, [quotationReschedule]);

  const [quotationCancelPreview, setQuotationCancelPreview] =
    React.useState<QuotationCancellationPreview | null>(null);
  const [isQuotationCancelVisible, setIsQuotationCancelVisible] =
    React.useState(false);

  // The one flag that decides whether cancelling is on offer at all. The
  // `cancellation` block is still sent on a booking that cannot be cancelled —
  // it carries the refusal reason — so its presence is not the signal.
  const canCancelQuotation =
    quotationBookingDetail?.actions?.canCancel === true;

  // Add-ons are shown as one combined card, not one per invoice — otherwise
  // every add-on invoice would repeat the "Add on" title.
  const addonItems = React.useMemo(
    () =>
      (quotationBookingDetail?.invoices ?? [])
        .filter(invoice => !invoice.isOriginal)
        .flatMap(invoice => invoice.items ?? []),
    [quotationBookingDetail?.invoices],
  );

  const openQuotationCancel = React.useCallback(async () => {
    setQuotationCancelPreview(null);
    setIsQuotationCancelVisible(true);

    const preview = await fetchCancellationPreview();

    if (!preview) {
      setIsQuotationCancelVisible(false);
      return;
    }

    setQuotationCancelPreview(preview);
  }, [fetchCancellationPreview]);

  const confirmQuotationCancel = React.useCallback(async () => {
    const didCancel = await cancelQuotationBooking();

    if (didCancel) {
      setIsQuotationCancelVisible(false);
    }
  }, [cancelQuotationBooking]);

  const {
    bookingDetails,
    cancelBookingPackageIsLoading,
    cancelBookingPackagesIsLoading,
    rescheduleBookingIsLoading,
  } = useAppSelector(state => state.booking);
  const { availableSlots, getAvailableSlotsIsLoading } = useAppSelector(
    state => state.cart,
  );
  // User id for the user-level booking topic (/topic/users/{userId}/bookings) —
  // the catch-all channel the backend also publishes monthly ride-starts to.
  // Prefer the customer id from the booking response (always present); the
  // persisted userDetails can still be loading when this screen mounts, which
  // left `if (userId)` false and silently skipped this subscription — breaking
  // instant refresh for monthly subscriptions.
  const reduxUserId = useAppSelector(state => state.common.userDetails?.id);
  const userId = bookingDetails?.customer?.customerId ?? reduxUserId;
  // The quotation route never loads `bookingDetails`, so its topic takes the
  // customer id from its own payload — the persisted userDetails can be null
  // or lack `id`, which left the subscription silently skipped.
  const quotationUserId =
    quotationBookingDetail?.customer?.customerId ?? reduxUserId;

  /**
   * Live activity for this quotation booking. Every frame the customer's
   * bookings produce arrives on one user-level topic, so it is filtered down to
   * this booking by its reference. Frames are display-only per the contract —
   * the booking is re-read over REST rather than patched from the payload.
   */
  React.useEffect(() => {
    if (!bookingReferenceId || !quotationUserId) {
      return;
    }

    let subscription: ReturnType<typeof subscribeToUserQuotationBookings>;
    let retryTimer: ReturnType<typeof setInterval> | undefined;

    const stopRetrying = () => {
      if (retryTimer) {
        clearInterval(retryTimer);
        retryTimer = undefined;
      }
    };

    const attach = () => {
      if (subscription) {
        return;
      }

      subscription = subscribeToUserQuotationBookings(
        quotationUserId,
        (data: any) => {
          console.log('QUOTATION_BOOKING_SOCKET ===>', data);

          // The topic carries every booking the customer holds.
          if (
            data?.bookingReferenceId &&
            String(data.bookingReferenceId) !== String(bookingReferenceId)
          ) {
            return;
          }

          // A position ping updates only the tracking map's marker, not the
          // rest of the screen, and arrives continuously while a crew is
          // travelling — so it is kept out of the REST refetch below.
          if (data?.eventType === 'STAFF_LOCATION') {
            const coordinate = toCoordinate(
              data?.latitude ?? data?.staffLatitude,
              data?.longitude ?? data?.staffLongitude,
            );

            if (
              coordinate &&
              data?.slotId !== undefined &&
              data?.slotId !== null
            ) {
              setQuotationStaffLocationBySlot(current => ({
                ...current,
                [String(data.slotId)]: coordinate,
              }));
            }

            return;
          }

          refetchQuotationBooking();
        },
      );

      if (subscription) {
        stopRetrying();
        console.log('QUOTATION_BOOKING_SOCKET_SUBSCRIBED ===>', {
          userId: quotationUserId,
          destination: `/topic/users/${quotationUserId}/quotation-bookings`,
        });
      }
    };

    const client = connectBookingSocket({
      onConnected: attach,
      onError: error =>
        console.log('QUOTATION_BOOKING_SOCKET_ERROR ===>', error),
    });

    if (client.connected) {
      attach();
    } else {
      // `connectBookingSocket` hands back the existing client when one is
      // already active, dropping the `onConnected` above with it. When another
      // screen opened the socket and it is still handshaking, nothing would
      // ever call `attach` — so the connection is watched until it is up.
      retryTimer = setInterval(() => {
        if (client.connected) {
          attach();
        }
      }, 500);
    }

    return () => {
      stopRetrying();
      // Only this screen's subscription — the STOMP client is a shared
      // singleton other screens are still using.
      subscription?.unsubscribe();
    };
  }, [bookingReferenceId, quotationUserId, refetchQuotationBooking]);

  const details = bookingDetails;
  const bookingHeaderTitle =
    quotationBookingDetail?.bookingReferenceId ??
    details?.orderNumber ??
    orderId ??
    (bookingId ? `Booking #${bookingId}` : 'Booking');
  const bookingTypeText = quotationBookingDetail
    ? quotationBookingDetail?.quoteId ?? ''
    : formatCountText(details?.serviceCount, 'service', 'services');
  // A quotation booking counts invoices, not packages.
  const bookingPackageCountText = quotationBookingDetail
    ? 'Quotation:'
    : formatCountText(details?.packageCount, 'package', 'packages');
  // Both payloads use addressType / formattedAddress / contactNumber, so the
  // address card below renders either without a branch.
  const addressDetails = quotationBookingDetail?.address ?? details?.address;
  // The quotation address now carries the parts a driver actually needs, which
  // `formattedAddress` does not always spell out. Only the quotation payload is
  // read here so the package card stays exactly as it was; each part is sent
  // only when the saved address has it.
  const quotationAddressDetail = React.useMemo(() => {
    const address = quotationBookingDetail?.address;

    return [
      address?.apartmentNumber,
      address?.buildingName,
      address?.street,
      address?.landmark,
    ]
      .map(part => String(part ?? '').trim())
      .filter(Boolean)
      .join(', ');
  }, [quotationBookingDetail?.address]);
  const priceSummary = React.useMemo(
    () => getPriceSummaryFromDetails(details),
    [details],
  );
  const refundSummary = React.useMemo(
    () => getRefundSummaryFromDetails(details),
    [details],
  );
  const rescheduleCharges = React.useMemo(
    () => getRescheduleChargesFromDetails(details),
    [details],
  );
  const reschedulePayable = React.useMemo(
    () => getReschedulePayable(details),
    [details],
  );
  const refundDetails = React.useMemo(
    () => getRefundDetails(details),
    [details],
  );
  const reschedulePricing = React.useMemo(
    () => getRescheduleSlotPricing(details),
    [details],
  );
  const apiPackages = React.useMemo<BookingPackageCard[]>(() => {
    const services = Array.isArray(details?.services) ? details.services : [];
    // A completed booking must never offer Cancel, even when the per-service
    // cancellation flag is still stale-true in the response. orderStatus is the
    // order-level signal the backend sets once the whole booking is done.
    const isOrderCompleted = String(
      details?.orderStatus ?? details?.status ?? details?.bookingStatus ?? '',
    )
      .toUpperCase()
      .includes('COMPLETE');
    return services.map((service: any, index: number) => {
      const serviceAssignedStaffs = Array.isArray(service?.assignedStaff)
        ? normalizeAssignedStaffItems(service.assignedStaff)
        : [];
      const serviceSlots = Array.isArray(service?.slots)
        ? service.slots.map((slot: any, slotIndex: number) => ({
            id: String(
              slot?.slotId ??
                slot?.id ??
                slot?.bookingSlotId ??
                `${details?.bookingId ?? 'booking'}-${index}-${slotIndex}`,
            ),
            slotDate: String(slot?.slotDate ?? slot?.date ?? ''),
            startTime: String(slot?.startTime ?? ''),
            endTime: String(slot?.endTime ?? ''),
            status: String(slot?.status ?? ''),
            current: Boolean(slot?.current),
            // Left undefined (not false) when absent, so the status heuristic
            // still applies to responses that don't send this yet.
            canReschedule:
              typeof slot?.canReschedule === 'boolean'
                ? slot.canReschedule
                : undefined,
            billedAsConsumed: Boolean(slot?.billedAsConsumed),
            expired: Boolean(slot?.expired),
            assignedStaffs: Array.isArray(slot?.assignedStaff)
              ? normalizeAssignedStaffItems(slot.assignedStaff)
              : Array.isArray(slot?.assignedStaffs)
              ? normalizeAssignedStaffItems(slot.assignedStaffs)
              : serviceAssignedStaffs[slotIndex]
              ? [serviceAssignedStaffs[slotIndex]]
              : [],
          }))
        : [];
      const rawSlots = Array.isArray(service?.slots) ? service.slots : [];
      const firstSlot =
        rawSlots.find((slot: any) => Boolean(slot?.current)) ?? rawSlots[0];
      // The "Booked slot" box should reflect the slot the user just rescheduled.
      // The rescheduled slot is returned separately in rescheduleDetails and it
      // moves position in the slots array, so prefer it for the displayed timing
      // (otherwise the box keeps showing an unrelated slot after a reschedule).
      const rescheduledCurrentSlot =
        service?.rescheduleDetails?.rescheduled === true
          ? service?.rescheduleDetails?.currentSlot
          : null;
      const displaySlot = rescheduledCurrentSlot ?? firstSlot;
      const firstSlotAssignedStaffs = Array.isArray(firstSlot?.assignedStaff)
        ? normalizeAssignedStaffItems(firstSlot.assignedStaff)
        : Array.isArray(firstSlot?.assignedStaffs)
        ? normalizeAssignedStaffItems(firstSlot.assignedStaffs)
        : [];
      const displayAssignedStaffs =
        serviceAssignedStaffs.length > 0
          ? serviceAssignedStaffs
          : firstSlotAssignedStaffs;
      const currentSlotStatus =
        firstSlot?.status ??
        service?.status ??
        details?.status ??
        details?.bookingStatus ??
        details?.orderStatus;
      // The reschedule CTA must never show for a service that is already In
      // Progress or Completed (business rule) — regardless of the booking-level
      // reschedule flag, which is shared across packages and can be true just
      // because a DIFFERENT (upcoming) package in the same booking is eligible.
      const normalizedPackageStatus = String(
        service?.displayStatus ?? currentSlotStatus ?? '',
      )
        .toUpperCase()
        .replace(/[\s-]/g, '_');
      const isPackageReschedulable =
        !normalizedPackageStatus.includes('IN_PROGRESS') &&
        !normalizedPackageStatus.includes('RIDE_STARTED') &&
        !normalizedPackageStatus.includes('ON_THE_WAY') &&
        !normalizedPackageStatus.includes('LOCATION_REACHED') &&
        !normalizedPackageStatus.includes('SERVICE_STARTED') &&
        !normalizedPackageStatus.includes('COMPLETE') &&
        !normalizedPackageStatus.includes('CANCEL');
      const orderItemId =
        service?.orderItemId ?? `${details?.bookingId ?? 'booking'}-${index}`;
      const relevantTimeline = Array.isArray(details?.timeline)
        ? details.timeline.filter(
            (timelineItem: any) =>
              String(timelineItem?.orderItemId) === String(orderItemId),
          )
        : [];
      const timelineItems =
        relevantTimeline.length > 0
          ? relevantTimeline
          : Array.isArray(details?.timeline)
          ? details.timeline
          : [];
      // The backend can mark SEVERAL timeline entries as `current: true`
      // (e.g. three STAFF_ASSIGNED rows then RIDE_STARTED). Taking the FIRST
      // one leaves the status stale (STAFF_ASSIGNED) so the en-route/ETA gate
      // never fires. Take the LAST current entry — the most recent status.
      const currentTimelineItem =
        [...timelineItems]
          .reverse()
          .find((timelineItem: any) => Boolean(timelineItem?.current)) ??
        timelineItems[timelineItems.length - 1] ??
        null;
      const staffSources = [
        currentTimelineItem,
        firstSlot,
        ...(Array.isArray(firstSlot?.assignedStaff)
          ? firstSlot.assignedStaff
          : []),
        ...(Array.isArray(firstSlot?.assignedStaffs)
          ? firstSlot.assignedStaffs
          : []),
        ...(Array.isArray(service?.assignedStaff) ? service.assignedStaff : []),
        ...(Array.isArray(service?.assignedStaffs)
          ? service.assignedStaffs
          : []),
        service,
      ];
      const initialStaffCoordinate =
        getFirstCoordinateFromSources(
          staffSources,
          ['staffLatitude', 'currentLatitude'],
          ['staffLongitude', 'currentLongitude'],
        ) ??
        getFirstCoordinateFromSources(
          [
            currentTimelineItem,
            ...(Array.isArray(firstSlot?.assignedStaff)
              ? firstSlot.assignedStaff
              : []),
            ...(Array.isArray(firstSlot?.assignedStaffs)
              ? firstSlot.assignedStaffs
              : []),
            ...(Array.isArray(service?.assignedStaff)
              ? service.assignedStaff
              : []),
            ...(Array.isArray(service?.assignedStaffs)
              ? service.assignedStaffs
              : []),
          ],
          ['latitude', 'lat'],
          ['longitude', 'lng'],
        );
      const initialCustomerCoordinate =
        getFirstCoordinateFromSources(
          [currentTimelineItem, firstSlot, service, details],
          ['customerLatitude', 'addressLatitude'],
          ['customerLongitude', 'addressLongitude'],
        ) ??
        getFirstCoordinateFromSources(
          [details?.address],
          ['latitude', 'lat'],
          ['longitude', 'lng'],
        );
      const initialEtaLabel =
        getEtaLabelFromSource(currentTimelineItem) ||
        getEtaLabelFromSource(firstSlot) ||
        getEtaLabelFromSource(service);
      const variableName = String(service?.variableName ?? '').trim();
      const shouldShowVariableName =
        variableName && variableName.toUpperCase() !== 'SINGLE';
      const isMonthlySubscription = Boolean(
        service?.subscription ??
          service?.monthlySubscription ??
          service?.monthSubscription ??
          service?.isSubscription ??
          serviceSlots.length > 1,
      );

      return {
        id: String(orderItemId),
        packageId: service?.packageId ?? service?.package?.packageId,
        slotId: firstSlot?.slotId ?? firstSlot?.id,
        title: String(
          service?.packageName ?? service?.serviceName ?? 'Service',
        ),
        tag: service?.department
          ? `#${service.department}`
          : service?.serviceName
          ? `#${service.serviceName}`
          : '#Service',
        status: getServiceStatus(currentSlotStatus),
        timeline: mapTimelineStatus(
          details?.timeline,
          currentSlotStatus,
          orderItemId,
          service?.cancellationDetails,
        ),
        // Kept on the card so the monthly-subscription view, which rebuilds the
        // timeline per visit, can tick the refund steps too.
        cancellationDetails: service?.cancellationDetails,
        assignedStaffs: displayAssignedStaffs,
        slotLabel: 'Booked slot',
        slotTiming: formatSlotTiming(displaySlot),
        slots: serviceSlots,
        isMonthlySubscription,
        // Monthly subscriptions reschedule PER VISIT. The booking-level flag and
        // the package status both reflect only the current (in-progress) visit,
        // so they turn false once a visit starts — which wrongly hid reschedule
        // on the still-upcoming visits. For a subscription, keep the package-level
        // CTA enabled while ANY visit is still reschedulable; the per-slot gate in
        // MonthlyScheduleCard then shows it only on those upcoming visits.
        canReschedule: Boolean(
          ((details?.actions?.canReschedule ??
            details?.actions?.reschedule?.allowed) &&
            isPackageReschedulable) ||
            (isMonthlySubscription &&
              serviceSlots.some(
                (slot: { status?: string; canReschedule?: boolean }) =>
                  // Trust the API's per-visit flag when it sends one; fall back
                  // to the status heuristic only when it does not.
                  slot.canReschedule ?? isSlotReschedulableStatus(slot.status),
              )),
        ),
        // Cancel eligibility is PER-PACKAGE: each service carries its own
        // canCancel / cancellation.allowed. Using the booking-level action here
        // leaked the flag onto completed/other packages (a completed service
        // wrongly showed Cancel). Prefer the service's own flag; only fall back
        // to booking-level when the service doesn't provide one.
        canCancel:
          Boolean(
            service?.canCancel ??
              service?.cancellation?.allowed ??
              details?.actions?.cancellation?.allowed,
          ) && !isOrderCompleted,
        currentSlot: firstSlot,
        durationHours: Number(
          service?.durationHours ?? service?.slotHours ?? 1,
        ),
        liveTrackingEnabled: Boolean(
          service?.liveTrackingEnabled ?? details?.liveTrackingEnabled,
        ),
        initialEtaLabel,
        initialStaffCoordinate,
        initialCustomerCoordinate,
        currentTimelineStatus: currentTimelineItem?.status ?? currentSlotStatus,
        shouldHideCallButton: hasCallHiddenTimelineStatus(
          details?.timeline,
          orderItemId,
          currentSlotStatus,
        ),
        staffCount: Number(service?.staffCount ?? 0),
        materialType: Boolean(service?.materialType),
        review: service?.review ?? null,
        canReview: Boolean(
          service?.canReview ??
            service?.isReviewable ??
            service?.reviewEligible,
        ),
        reviewSubmitted: Boolean(service?.reviewSubmitted ?? service?.review),
        reviewRating: getReviewRatingValue(service?.review ?? null),
        reviewComment: getReviewCommentValue(service?.review ?? null),
        reviewStaffRatings: getReviewStaffRatingsValue(service?.review ?? null),
        stats: [
          shouldShowVariableName ? variableName : null,
          `${service?.staffCount ?? 0} staffs`,
          `${service?.durationHours ?? service?.slotHours ?? 0}-Hour`,
        ]
          .filter(Boolean)
          .map(String),
        materials: Array.isArray(service?.materials)
          ? service.materials.map((material: any) => ({
              imageKey: String(material?.image ?? ''),
              product: String(material?.materialName ?? ''),
              // Quantity arrives as a string ("2") and is null when unset.
              quantity:
                material?.quantity === null || material?.quantity === undefined
                  ? ''
                  : String(material.quantity),
              unit: String(material?.unit ?? ''),
            }))
          : [],
        rating: String(displayAssignedStaffs[0]?.rating ?? '0'),
        categoryName: service?.categoryName
          ? String(service.categoryName)
          : undefined,
        actualPrice:
          service?.actualPrice !== undefined && service?.actualPrice !== null
            ? Number(service.actualPrice)
            : undefined,
        ourPrice:
          service?.ourPrice !== undefined && service?.ourPrice !== null
            ? Number(service.ourPrice)
            : undefined,
        variableName: variableName || undefined,
      };
    });
  }, [details]);
  const [currentLocation, setCurrentLocation] =
    React.useState<Coordinate | null>(null);
  // The job's address, falling back to the device's own location the same
  // way the package flow's map does when the address carries no coordinate.
  const quotationCustomerCoordinate =
    toCoordinate(
      quotationBookingDetail?.address?.latitude,
      quotationBookingDetail?.address?.longitude,
    ) ?? currentLocation;
  const [page, setPage] = React.useState(1);
  const [cancelPolicyExpanded, setCancelPolicyExpanded] = React.useState(false);
  const [isCancelSheetOpen, setIsCancelSheetOpen] = React.useState(false);
  const [isRescheduleConfirmSheetOpen, setIsRescheduleConfirmSheetOpen] =
    React.useState(false);
  const [confirmCancelDialogVisible, setConfirmCancelDialogVisible] =
    React.useState(false);
  const [cancelTargetPackage, setCancelTargetPackage] =
    React.useState<BookingPackageCard | null>(null);
  const [reschedulePackage, setReschedulePackage] =
    React.useState<BookingPackageCard | null>(null);
  const [rescheduleAvailableDates, setRescheduleAvailableDates] =
    React.useState<any[]>([]);
  const [selectedRescheduleDate, setSelectedRescheduleDate] = React.useState<
    number | null
  >(null);
  const [selectedRescheduleSlotIndex, setSelectedRescheduleSlotIndex] =
    React.useState<number | null>(null);
  const [hasRescheduleSelectionChanged, setHasRescheduleSelectionChanged] =
    React.useState(false);
  // Live socket data keyed by slotId. Each package has its own slot(s) and its
  // own staff/customer coordinates, so a single shared value would let one
  // package's update overwrite another's — making the second package's map show
  // the wrong location. Keeping it per-slot isolates each package card's data.
  const [bookingSocketDataBySlot, setBookingSocketDataBySlot] = React.useState<
    Record<string, any>
  >({});
  // The quotation equivalent — a STAFF_LOCATION ping is display-only and
  // keyed by slotId the same way, so one invoice's live position can't
  // overwrite another's.
  const [quotationStaffLocationBySlot, setQuotationStaffLocationBySlot] =
    React.useState<Record<string, Coordinate>>({});
  const [reschedulePolicyExpanded, setReschedulePolicyExpanded] =
    React.useState(false);
  const [rescheduleConfirmTarget, setRescheduleConfirmTarget] =
    React.useState<BookingPackageCard | null>(null);
  // The specific visit the user picked in the monthly schedule tabs. For a
  // monthly subscription the reschedule must target THIS slot (its timing is
  // shown in the confirm sheet and its slotId is sent to the API) — not the
  // package's first/current slot.
  const [rescheduleSelectedSlot, setRescheduleSelectedSlot] =
    React.useState<BookingSlotItem | null>(null);
  const [confirmNewSlotVisible, setConfirmNewSlotVisible] =
    React.useState(false);
  const [confirmNewSlotPolicyExpanded, setConfirmNewSlotPolicyExpanded] =
    React.useState(false);
  const [pendingRescheduleSlot, setPendingRescheduleSlot] =
    React.useState<CartSlotConfirmPayload | null>(null);
  // The reschedule-confirmation-preview response fetched when the user taps
  // "Confirm slot". It drives the confirm modal's old/new slot text and the
  // backend-computed charges for the chosen slot. It's display-only (a GET
  // preview) — the actual reschedule still runs at the pay/confirm step.
  const [reschedulePreview, setReschedulePreview] = React.useState<any>(null);
  const cancelSheetRef = React.useRef<BottomSheetModal>(null);
  // Refund summary fetched from the dedicated package-cancellation API when the
  // cancel sheet opens. Falls back to the booking-details-derived summary while
  // it loads (or if the request fails).
  const [cancellationSummary, setCancellationSummary] =
    React.useState<PriceSummaryDetails | null>(null);
  // Server-composed confirm-dialog copy — present only when the cancellation
  // preview sends one (API guide §2.4); rendered verbatim instead of the
  // dialog's own static text.
  const [cancelConfirmationMessage, setCancelConfirmationMessage] =
    React.useState<string | null>(null);
  // Bulk package cancellation (API guide §3.2) — a separate pick-several
  // sheet, then the SAME CancelServiceConfirmDialog as single cancel, with a
  // count-based message and a flag so the OK handler dispatches the bulk
  // endpoint instead of the single one.
  const multiCancelSheetRef = React.useRef<BottomSheetModal>(null);
  const [isMultiCancelSheetOpen, setIsMultiCancelSheetOpen] =
    React.useState(false);
  const [multiCancelSelectedIds, setMultiCancelSelectedIds] = React.useState<
    string[]
  >([]);
  const [isBulkCancelConfirm, setIsBulkCancelConfirm] = React.useState(false);
  const rescheduleConfirmSheetRef = React.useRef<BottomSheetModal>(null);
  // Tracks the package whose slot availability has already been prefetched, so
  // opening the slot picker can reuse it instead of re-fetching.
  const prefetchedRescheduleItemIdRef = React.useRef<string | null>(null);
  // Sheets size to their content; this only caps how tall they may grow
  // (e.g. when the policy accordion is expanded) before scrolling kicks in.
  const cancelSheetMaxHeight = React.useMemo(
    () => Dimensions.get('window').height * 0.9,
    [],
  );

  const rescheduleConfirmService = React.useMemo<CartService | null>(() => {
    if (!rescheduleConfirmTarget) {
      return null;
    }

    return getRescheduleConfirmService(rescheduleConfirmTarget);
  }, [rescheduleConfirmTarget]);

  const rescheduleService = React.useMemo<CartService | null>(() => {
    if (!reschedulePackage) {
      return null;
    }

    return getRescheduleService(reschedulePackage);
  }, [reschedulePackage]);

  const displayedRescheduleSlots = React.useMemo(() => {
    // Monthly subscriptions use a static time list (like the cart) — no time
    // availability API. One-time packages keep using the API-driven slots.
    if (reschedulePackage?.isMonthlySubscription) {
      return CART_TIME_SLOTS;
    }

    return normalizeSlotList(
      Array.isArray(availableSlots) ? availableSlots : [],
    );
  }, [availableSlots, reschedulePackage]);

  const getSlotIdFromBookingPackage = React.useCallback(
    (item: BookingPackageCard) => {
      const slot = item.currentSlot ?? {};

      return (
        slot?.slotId ??
        slot?.id ??
        slot?.bookingSlotId ??
        slot?.slot?.id ??
        slot?.slot?.slotId ??
        slot?.slot_id ??
        slot?.booking_slot_id ??
        null
      );
    },
    [],
  );

  // A monthly-subscription package has multiple slots (e.g. 4 weekly visits).
  // Staff can update status/location on ANY of them, so collect every slot id
  // to subscribe to all their live-tracking topics — not just the current one.
  const getSlotIdsFromBookingPackage = React.useCallback(
    (item: BookingPackageCard) => {
      const slotIds = new Set<string | number>();

      if (Array.isArray(item.slots)) {
        item.slots.forEach(slot => {
          if (slot?.id !== null && slot?.id !== undefined && slot?.id !== '') {
            slotIds.add(slot.id);
          }
        });
      }

      const currentSlotId = getSlotIdFromBookingPackage(item);
      if (
        currentSlotId !== null &&
        currentSlotId !== undefined &&
        currentSlotId !== ''
      ) {
        slotIds.add(currentSlotId);
      }

      return Array.from(slotIds);
    },
    [getSlotIdFromBookingPackage],
  );

  // Return the live socket payload that belongs to THIS package — the most
  // recently updated among its own slot(s). This keeps each package card's map
  // and coordinates isolated so a second package can't show the first's data.
  const getSocketDataForItem = React.useCallback(
    (item: BookingPackageCard) => {
      const slotIds = getSlotIdsFromBookingPackage(item);
      let latest: any = null;

      slotIds.forEach(slotId => {
        const entry = bookingSocketDataBySlot[String(slotId)];
        if (
          entry &&
          (!latest || Number(entry._ts ?? 0) >= Number(latest._ts ?? 0))
        ) {
          latest = entry;
        }
      });

      return latest;
    },
    [bookingSocketDataBySlot, getSlotIdsFromBookingPackage],
  );

  const visiblePackages = React.useMemo(
    () => apiPackages.slice(0, page * BOOKING_PACKAGE_PAGE_SIZE),
    [apiPackages, page],
  );

  const refetchBookingDetails = React.useCallback(() => {
    if (!bookingId) {
      return;
    }

    dispatch(
      getBookingDetailsRequest({
        bookingId,
        callBack: (response: any) => {
          console.log('BOOKING_DETAILS_API_RESPONSE ===>', response);
        },
      }),
    );
  }, [bookingId, dispatch]);

  React.useEffect(() => {
    refetchBookingDetails();
  }, [refetchBookingDetails]);

  // Reliable refresh: refetch whenever ANY socket frame for THIS booking is
  // received — matched by the message's bookingId or the topic path — no matter
  // which screen's subscription caught it. This is what makes the monthly
  // details page refresh instantly on a status change (ride started, service
  // completed, etc.) even when its own per-slot handler didn't fire.
  React.useEffect(() => {
    if (!bookingId) {
      return undefined;
    }

    const unsubscribe = addSocketMessageListener((destination, data: any) => {
      if (!isFocusedRef.current) {
        return;
      }

      const messageBookingId = data?.bookingId ?? data?.booking?.bookingId;
      const matchesBooking =
        (messageBookingId != null &&
          String(messageBookingId) === String(bookingId)) ||
        String(destination).includes(`/topic/bookings/order/${bookingId}`);

      if (matchesBooking) {
        refetchBookingDetails();
      }
    });

    return unsubscribe;
  }, [bookingId, refetchBookingDetails]);

  React.useEffect(() => {
    if (!bookingId) {
      return;
    }

    const bookingSubscriptions: Array<
      ReturnType<typeof subscribeToBookingSlot>
    > = [];

    const attachBookingSubscription = () => {
      bookingSubscriptions.forEach(subscription => {
        subscription?.unsubscribe();
      });
      bookingSubscriptions.length = 0;

      apiPackages.forEach(item => {
        const slotIds = getSlotIdsFromBookingPackage(item);

        slotIds.forEach(slotId => {
          const subscription = subscribeToBookingSlot(
            bookingId,
            slotId,
            data => {
              console.log('BOOKING_SOCKET_SLOT_UPDATE ===>', {
                bookingId,
                slotId,
                data,
                isFocused: isFocusedRef.current,
              });
              console.log(
                `Booking slot topic message JSON for booking ${bookingId}, slot ${slotId}:`,
                JSON.stringify(data, null, 2),
              );

              if (!isFocusedRef.current) {
                console.log(
                  'BOOKING_DETAILS_SOCKET_SKIPPED ===> screen not focused, will refresh on next focus',
                );
                return;
              }

              // Store this slot's payload under its own slotId so each package
              // card reads only its own live data. Stamp the subscribed slotId
              // (so the card can match it) and a timestamp (to pick the latest
              // slot for multi-slot subscription packages).
              setBookingSocketDataBySlot(prev => ({
                ...prev,
                [String(slotId)]:
                  data && typeof data === 'object'
                    ? { slotId, ...data, _ts: Date.now() }
                    : { slotId, value: data, _ts: Date.now() },
              }));
              console.log(
                'BOOKING_DETAILS_SOCKET_REFRESH ===> refetching booking details',
              );
              refetchBookingDetails();
            },
          );

          if (subscription) {
            bookingSubscriptions.push(subscription);
            console.log('BOOKING_SOCKET_SUBSCRIBED ===>', {
              bookingId,
              slotId,
              destination: `/topic/bookings/order/${bookingId}/slots/${slotId}`,
            });
          }
        });
      });

      // Also subscribe to the booking-level topic. Monthly subscriptions update
      // the whole booking (not always a single slot topic), so this catch-all
      // makes the details page refresh instantly for those too. If the message
      // carries a slotId, stamp it so the tracking card updates as well.
      const bookingSubscription = subscribeToBooking(bookingId, (data: any) => {
        console.log('BOOKING_SOCKET_BOOKING_UPDATE ===>', {
          bookingId,
          data,
          isFocused: isFocusedRef.current,
        });

        if (!isFocusedRef.current) {
          return;
        }

        const messageSlotId = data?.slotId;
        if (
          messageSlotId !== null &&
          messageSlotId !== undefined &&
          data &&
          typeof data === 'object'
        ) {
          setBookingSocketDataBySlot(prev => ({
            ...prev,
            [String(messageSlotId)]: {
              ...data,
              slotId: messageSlotId,
              _ts: Date.now(),
            },
          }));
        }

        refetchBookingDetails();
      });

      if (bookingSubscription) {
        bookingSubscriptions.push(bookingSubscription);
        console.log('BOOKING_SOCKET_SUBSCRIBED ===>', {
          bookingId,
          destination: `/topic/bookings/order/${bookingId}`,
        });
      }

      // Also listen on the user-level topic (the same one the bookings list
      // uses). Monthly-subscription staff updates are broadcast here; we refresh
      // when the message concerns THIS booking (or carries no booking id).
      if (userId) {
        const userSubscription = subscribeToUserBookings(
          userId,
          (data: any) => {
            const messageBookingId =
              data?.bookingId ?? data?.booking?.bookingId;
            console.log('BOOKING_SOCKET_USER_UPDATE ===>', {
              userId,
              messageBookingId,
              data,
              isFocused: isFocusedRef.current,
            });

            if (!isFocusedRef.current) {
              return;
            }

            if (
              messageBookingId != null &&
              String(messageBookingId) !== String(bookingId)
            ) {
              return;
            }

            const messageSlotId = data?.slotId;
            if (
              messageSlotId !== null &&
              messageSlotId !== undefined &&
              data &&
              typeof data === 'object'
            ) {
              setBookingSocketDataBySlot(prev => ({
                ...prev,
                [String(messageSlotId)]: {
                  ...data,
                  slotId: messageSlotId,
                  _ts: Date.now(),
                },
              }));
            }

            refetchBookingDetails();
          },
        );

        if (userSubscription) {
          bookingSubscriptions.push(userSubscription);
          console.log('BOOKING_SOCKET_SUBSCRIBED ===>', {
            userId,
            destination: `/topic/users/${userId}/bookings`,
          });
        }
      }
    };

    const client = connectBookingSocket({
      onConnected: () => {
        attachBookingSubscription();
      },
      onError: error => {
        console.log('Booking socket error:', error);
      },
    });

    if (client.connected) {
      attachBookingSubscription();
    }

    return () => {
      // Only tear down THIS screen's subscriptions. The STOMP client is a
      // shared module-level singleton (see components/sockets) — the
      // bookings list screen can be using the same connection at the same
      // time, so calling disconnectBookingSocket() here would kill its
      // socket out from under it.
      bookingSubscriptions.forEach(subscription => {
        subscription?.unsubscribe();
      });
    };
  }, [
    apiPackages,
    bookingId,
    getSlotIdsFromBookingPackage,
    refetchBookingDetails,
    userId,
  ]);

  React.useEffect(() => {
    let isMounted = true;

    fetchLocation()
      .then(location => {
        if (!isMounted) {
          return;
        }

        const fetchedLocation = location as Partial<Coordinate> | null;

        if (
          fetchedLocation &&
          typeof fetchedLocation.latitude === 'number' &&
          typeof fetchedLocation.longitude === 'number'
        ) {
          setCurrentLocation({
            latitude: fetchedLocation.latitude,
            longitude: fetchedLocation.longitude,
          });
          return;
        }

        setCurrentLocation(DEFAULT_COORDINATE);
      })
      .catch(() => {
        if (isMounted) {
          setCurrentLocation(DEFAULT_COORDINATE);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const loadMorePackages = React.useCallback(() => {
    if (page * BOOKING_PACKAGE_PAGE_SIZE >= apiPackages.length) {
      return;
    }

    setPage(currentPage => currentPage + 1);
  }, [apiPackages.length, page]);

  const closeCancelSheet = React.useCallback(() => {
    setCancelPolicyExpanded(false);
    setCancelTargetPackage(null);
    cancelSheetRef.current?.dismiss();
  }, []);

  const closeRescheduleSheet = React.useCallback(() => {
    setReschedulePackage(null);
    setRescheduleAvailableDates([]);
    setSelectedRescheduleDate(null);
    setSelectedRescheduleSlotIndex(null);
    setHasRescheduleSelectionChanged(false);
  }, []);

  const requestRescheduleSlotAvailability = React.useCallback(
    (service: CartService, date: string) => {
      dispatch(
        getCartSlotAvailabilityRequest({
          ...getSlotParams(service),
          date,
        }),
      );
    },
    [dispatch],
  );

  const resetRescheduleSelection = React.useCallback(() => {
    // Open the picker with nothing preselected — the user must pick a fresh
    // date and time.
    setRescheduleAvailableDates([]);
    setSelectedRescheduleDate(null);
    setSelectedRescheduleSlotIndex(null);
    setHasRescheduleSelectionChanged(false);
  }, []);

  const fetchRescheduleSlots = React.useCallback(
    (item: BookingPackageCard, selectedSlot?: BookingSlotItem | null) => {
      // Monthly subscriptions don't use the available-dates API — the dates
      // are static. Ask the server for this visit's actual reschedule window
      // (API guide §3.3) and bound the calendar to it; a visit may move
      // earlier or later within it, just not onto another visit's day. Falls
      // back to the old client-only one-week window if the call fails or the
      // booking predates this endpoint.
      if (item.isMonthlySubscription) {
        const slotId = selectedSlot?.id ?? getSlotIdFromBookingPackage(item);
        if (!bookingId || !slotId) {
          setRescheduleAvailableDates(
            getMonthlyRescheduleDateItems(selectedSlot, item.slots),
          );
          return;
        }

        APIKit()
          .get(API_END_POINTS.reschedulePreview(bookingId, slotId))
          .then((response: any) => {
            const preview = response?.data?.data ?? response?.data;
            console.log('RESCHEDULE_WINDOW_PREVIEW ===>', {
              isMonthlySubscription: item.isMonthlySubscription,
              preview,
            });
            if (preview?.allowed === false) {
              showToast(
                'error',
                preview?.reason ?? 'This visit can no longer be rescheduled',
                '',
              );
              closeRescheduleSheet();
              return;
            }
            setRescheduleAvailableDates(
              getMonthlyRescheduleDateItems(selectedSlot, item.slots, {
                startDate: preview?.rescheduleWindowStartDate,
                endDate: preview?.rescheduleWindowEndDate,
              }),
            );
          })
          .catch((error: any) => {
            console.log('RESCHEDULE_WINDOW_PREVIEW_ERROR ===>', error);
            setRescheduleAvailableDates(
              getMonthlyRescheduleDateItems(selectedSlot, item.slots),
            );
          });
        return;
      }

      const service = getRescheduleService(item);

      dispatch(
        getCartAvailableSlotsRequest({
          ...getSlotParams(service),
          cartItemId: service.id,
          isSubscription: false,
          callBack: (response: any) => {
            setRescheduleAvailableDates(getAvailableDateItems(response));
          },
        }),
      );
    },
    [bookingId, closeRescheduleSheet, dispatch, getSlotIdFromBookingPackage],
  );

  const openRescheduleSheet = React.useCallback(
    (item: BookingPackageCard) => {
      setReschedulePackage(item);

      // Availability is prefetched when the confirm sheet opens, so the picker
      // is ready instantly. Only fetch here if this item wasn't prefetched.
      if (prefetchedRescheduleItemIdRef.current !== item.id) {
        resetRescheduleSelection();
        fetchRescheduleSlots(item, rescheduleSelectedSlot);
      }
    },
    [fetchRescheduleSlots, resetRescheduleSelection, rescheduleSelectedSlot],
  );

  const handleRescheduleDateSelect = React.useCallback(
    (index: number | null, date?: string) => {
      setSelectedRescheduleDate(index);
      setSelectedRescheduleSlotIndex(null);
      setHasRescheduleSelectionChanged(false);

      if (index === null || !date || !rescheduleService) {
        return;
      }

      // Monthly subscriptions show static time slots — skip the availability
      // API entirely. Only one-time packages fetch times for the picked date.
      if (reschedulePackage?.isMonthlySubscription) {
        return;
      }

      requestRescheduleSlotAvailability(rescheduleService, date);
    },
    [reschedulePackage, requestRescheduleSlotAvailability, rescheduleService],
  );

  const handleRescheduleSlotSelect = React.useCallback((index: number) => {
    setSelectedRescheduleSlotIndex(current => {
      const nextValue = current === index ? null : index;
      setHasRescheduleSelectionChanged(nextValue !== null);

      return nextValue;
    });
  }, []);

  // "Confirm slot" in the picker no longer reschedules directly — it opens the
  // "Confirm new slot" modal where the user reviews charges and confirms.
  // "Confirm slot" just opens the "Confirm new slot" modal. The charge preview
  // is already available from the booking-details response (actions.reschedule);
  // the reschedule API is only called from "Pay & Confirm".
  const confirmRescheduleSlot = React.useCallback(
    (slot: CartSlotConfirmPayload) => {
      if (!bookingId || !reschedulePackage || !hasRescheduleSelectionChanged) {
        return;
      }

      const slotId =
        rescheduleSelectedSlot?.id ??
        getSlotIdFromBookingPackage(reschedulePackage);

      setPendingRescheduleSlot(slot);
      setConfirmNewSlotPolicyExpanded(false);
      // Open the modal immediately (it shows the details-derived summary as a
      // fallback), then fetch the preview for the exact slot in the background.
      setReschedulePreview(null);
      setConfirmNewSlotVisible(true);

      if (!slotId) {
        return;
      }

      APIKit()
        .get(
          API_END_POINTS.rescheduleConfirmationPreview(bookingId, slotId, {
            newSlotDate: slot.slotDate,
            newStartTime: slot.startTime,
            newEndTime: slot.endTime,
          }),
        )
        .then((response: any) => {
          const preview = response?.data?.data ?? response?.data;
          console.log(
            'RESCHEDULE_PREVIEW_RESPONSE ===>',
            JSON.stringify(preview, null, 2),
          );
          setReschedulePreview(preview);
        })
        .catch((error: any) => {
          console.log('RESCHEDULE_PREVIEW_ERROR ===>', error);
        });
    },
    [
      bookingId,
      getSlotIdFromBookingPackage,
      hasRescheduleSelectionChanged,
      reschedulePackage,
      rescheduleSelectedSlot,
    ],
  );

  const closeConfirmNewSlot = React.useCallback(() => {
    setConfirmNewSlotVisible(false);
    setConfirmNewSlotPolicyExpanded(false);
    setPendingRescheduleSlot(null);
    setReschedulePreview(null);
  }, []);

  // Dispatches the reschedule API and, on success, closes everything and
  // refreshes the booking details with the new slot.
  const commitReschedule = React.useCallback(
    (
      slot: CartSlotConfirmPayload,
      slotId: any,
      currentBookingId: string | number,
    ) => {
      dispatch(
        rescheduleBookingRequest({
          bookingId: currentBookingId,
          data: {
            slotId,
            slotDate: slot.slotDate,
            startTime: slot.startTime,
            endTime: slot.endTime,
          },
          callBack: () => {
            setConfirmNewSlotVisible(false);
            setPendingRescheduleSlot(null);
            closeRescheduleSheet();
            dispatch(getBookingDetailsRequest({ bookingId: currentBookingId }));
            setTimeout(() => {
              showToast('success', 'Booking rescheduled successfully', '');
            }, 600);
          },
          errCallBack: (error: any) => {
            showToast('error', String(error), '');
          },
        }),
      );
    },
    [closeRescheduleSheet, dispatch],
  );

  // Free reschedule (payable = 0) → reschedule straight away. The paid path is
  // driven by the <StripePayment> button in ConfirmNewSlotModal, which calls the
  // reschedule handlers below only after a successful Stripe payment.
  const submitReschedule = React.useCallback(() => {
    if (!bookingId || !reschedulePackage || !pendingRescheduleSlot) {
      return;
    }
    const slotId =
      rescheduleSelectedSlot?.id ??
      getSlotIdFromBookingPackage(reschedulePackage);
    commitReschedule(pendingRescheduleSlot, slotId, bookingId);
  }, [
    bookingId,
    commitReschedule,
    getSlotIdFromBookingPackage,
    pendingRescheduleSlot,
    reschedulePackage,
    rescheduleSelectedSlot,
  ]);

  // Client secret for the paid reschedule. The reschedule API itself creates the
  // reschedule request (PENDING_PAYMENT) and returns the Stripe clientSecret — no
  // separate create-intent call. The StripePayment button then presents the sheet
  // with it; the backend completes the reschedule once payment succeeds.
  const getReschedulePaymentClientSecret =
    React.useCallback(async (): Promise<string> => {
      const slot = pendingRescheduleSlot;
      if (!bookingId || !reschedulePackage || !slot) {
        throw new Error('Reschedule details are missing. Please try again');
      }

      const slotId =
        rescheduleSelectedSlot?.id ??
        getSlotIdFromBookingPackage(reschedulePackage);
      const response: any = await APIKit().patch(
        API_END_POINTS.rescheduleBooking(bookingId),
        {
          slotId,
          slotDate: slot.slotDate,
          startTime: slot.startTime,
          endTime: slot.endTime,
        },
      );
      const clientSecret = response?.data?.data?.clientSecret;
      if (!clientSecret) {
        throw new Error(
          response?.data?.message ??
            'Unable to start the payment. Please try again',
        );
      }
      return clientSecret;
    }, [
      bookingId,
      getSlotIdFromBookingPackage,
      pendingRescheduleSlot,
      reschedulePackage,
      rescheduleSelectedSlot,
    ]);

  // The confirm/slot sheets are RN Modals; Stripe's sheet cannot present over
  // them, so tear them down (and let the animation finish) before it presents.
  const handleReschedulePayBeforePresent = React.useCallback(async () => {
    setConfirmNewSlotVisible(false);
    setConfirmNewSlotPolicyExpanded(false);
    setReschedulePackage(null);
    await new Promise<void>(resolve => setTimeout(resolve, 350));
  }, []);

  // The reschedule request was already created by getReschedulePaymentClientSecret
  // (status PENDING_PAYMENT); a successful Stripe payment completes it on the
  // backend. So here we only close the flow and refresh the booking details.
  // Defer the work: onSuccess fires while Stripe's native sheet is still
  // dismissing, and mutating state / dispatching during that native transition
  // crashes on Android. Let the sheet finish closing first.
  const handleReschedulePaymentSuccess = React.useCallback(() => {
    setTimeout(() => {
      showToast('success', 'Booking rescheduled successfully', '');
      setConfirmNewSlotVisible(false);
      setPendingRescheduleSlot(null);
      setReschedulePreview(null);
      closeRescheduleSheet();
      if (bookingId) {
        dispatch(getBookingDetailsRequest({ bookingId }));
      }
    }, 600);
  }, [bookingId, closeRescheduleSheet, dispatch]);

  const handleReschedulePaymentError = React.useCallback((error: any) => {
    showToast(
      'error',
      error?.message ?? error?.localizedMessage ?? 'Payment failed',
      '',
    );
  }, []);

  const closeRescheduleConfirmSheet = React.useCallback(() => {
    setReschedulePolicyExpanded(false);
    setRescheduleConfirmTarget(null);
    rescheduleConfirmSheetRef.current?.dismiss();
  }, []);

  const openRescheduleConfirmSheet = React.useCallback(
    (item: BookingPackageCard, selectedSlot?: BookingSlotItem | null) => {
      setRescheduleConfirmTarget(item);
      setRescheduleSelectedSlot(selectedSlot ?? null);
      setReschedulePolicyExpanded(false);
      // Prefetch slot availability now, while the user reads the confirmation,
      // so the slot picker has its dates ready the moment they tap
      // "Yes, Reschedule" instead of loading for several seconds afterwards.
      resetRescheduleSelection();
      prefetchedRescheduleItemIdRef.current = item.id;
      fetchRescheduleSlots(item, selectedSlot ?? null);
      rescheduleConfirmSheetRef.current?.present();
    },
    [fetchRescheduleSlots, resetRescheduleSelection],
  );

  const confirmRescheduleIntent = React.useCallback(() => {
    if (!rescheduleConfirmTarget) {
      return;
    }

    const target = rescheduleConfirmTarget;
    closeRescheduleConfirmSheet();
    openRescheduleSheet(target);
  }, [
    closeRescheduleConfirmSheet,
    openRescheduleSheet,
    rescheduleConfirmTarget,
  ]);

  const handleReschedulePolicyExpandedChange = React.useCallback(
    (expanded: boolean) => {
      // Dynamic sizing re-measures and re-sizes the sheet automatically when
      // the accordion expands/collapses, so no manual snapping is needed.
      setReschedulePolicyExpanded(expanded);
    },
    [],
  );

  const handleRescheduleConfirmSheetChange = React.useCallback(
    (index: number) => {
      setIsRescheduleConfirmSheetOpen(index !== -1);
    },
    [],
  );

  const handleRescheduleConfirmSheetDismiss = React.useCallback(() => {
    setIsRescheduleConfirmSheetOpen(false);
    setReschedulePolicyExpanded(false);
  }, []);

  const renderRescheduleConfirmBackdrop = React.useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.35}
        pressBehavior="close"
        onPress={closeRescheduleConfirmSheet}
        enableTouchThrough={false}
        style={[props.style, styles.cancelSheetBackdrop]}
      />
    ),
    [closeRescheduleConfirmSheet],
  );

  const openCancelSheet = React.useCallback(
    (item: BookingPackageCard) => {
      setCancelTargetPackage(item);
      setCancelPolicyExpanded(false);
      // Drop the previous package's figures so a stale refund summary can't
      // flash while this package's request is in flight — the sheet falls back
      // to the booking-details summary until the response lands.
      setCancellationSummary(null);
      setCancelConfirmationMessage(null);
      // Every cancellation now goes through the detailed cancel bottom sheet
      // first (so the refund/policy summary is always seen); the sheet's own
      // confirm button then raises the OK/Cancel confirmation dialog. Single
      // services used to skip straight to that dialog.
      cancelSheetRef.current?.present();

      if (!bookingId || !item?.id) {
        return;
      }

      dispatch(
        getPackageCancellationDetailsRequest({
          bookingId,
          orderItemId: item.id,
          callBack: (cancellationDetails: any) => {
            setCancellationSummary(
              getRefundSummaryFromCancellation(cancellationDetails),
            );
            setCancelConfirmationMessage(
              cancellationDetails?.actions?.cancellation?.confirmationMessage ??
                cancellationDetails?.cancellation?.confirmationMessage ??
                null,
            );
          },
          errCallBack: (error: any) => {
            // Keep the sheet open on the fallback summary rather than blocking
            // the cancellation outright.
            console.log('PACKAGE_CANCELLATION_DETAILS_ERROR ===>', error);
          },
        }),
      );
    },
    [bookingId, dispatch],
  );

  // Cancelling a monthly-subscription package cancels every remaining
  // scheduled service, so the confirmation warns about that — but only while
  // more than one scheduled visit is left (i.e. some are still upcoming beyond
  // the one being cancelled). Everything else keeps the single-service message.
  const isMonthlyPackageCancellation = React.useMemo(() => {
    if (!cancelTargetPackage) {
      return false;
    }
    const isMonthlySubscription =
      Boolean(cancelTargetPackage.isMonthlySubscription) ||
      (cancelTargetPackage.slots?.length ?? 0) > 1;

    return (
      isMonthlySubscription &&
      (cancelTargetPackage.slots ?? []).filter(isScheduledSlot).length > 1
    );
  }, [cancelTargetPackage]);

  const confirmCancelPackage = React.useCallback(() => {
    if (!bookingId || !cancelTargetPackage || cancelBookingPackageIsLoading) {
      return;
    }

    dispatch(
      cancelBookingPackageRequest({
        bookingId,
        orderItemId: cancelTargetPackage.id,
        callBack: () => {
          // Success → close the modal, toast, and refresh the booking details.
          closeCancelSheet();
          showToast('success', 'Booking cancelled successfully', '');
          dispatch(
            getBookingDetailsRequest({
              bookingId,
            }),
          );
        },
        errCallBack: (error: any) => {
          // Failure → also close the modal and show the error toast.
          closeCancelSheet();
          showToast('error', String(error), '');
        },
      }),
    );
  }, [
    bookingId,
    cancelBookingPackageIsLoading,
    cancelTargetPackage,
    closeCancelSheet,
    dispatch,
  ]);

  // Packages eligible for the multi-select cancel flow — same canCancel flag
  // the single-cancel button already uses.
  const cancellablePackages = React.useMemo(
    () => apiPackages.filter(item => item.canCancel),
    [apiPackages],
  );

  const openMultiCancelSheet = React.useCallback(() => {
    setMultiCancelSelectedIds([]);
    setIsMultiCancelSheetOpen(true);
    multiCancelSheetRef.current?.present();
  }, []);

  const closeMultiCancelSheet = React.useCallback(() => {
    setIsMultiCancelSheetOpen(false);
    multiCancelSheetRef.current?.dismiss();
  }, []);

  const toggleMultiCancelSelection = React.useCallback((id: string) => {
    setMultiCancelSelectedIds(current =>
      current.includes(id)
        ? current.filter(selectedId => selectedId !== id)
        : [...current, id],
    );
  }, []);

  const handleMultiCancelSheetConfirmPress = React.useCallback(() => {
    if (cancelBookingPackagesIsLoading || multiCancelSelectedIds.length === 0) {
      return;
    }
    setIsBulkCancelConfirm(true);
    setConfirmCancelDialogVisible(true);
  }, [cancelBookingPackagesIsLoading, multiCancelSelectedIds.length]);

  const confirmCancelPackages = React.useCallback(() => {
    if (
      !bookingId ||
      multiCancelSelectedIds.length === 0 ||
      cancelBookingPackagesIsLoading
    ) {
      return;
    }

    dispatch(
      cancelBookingPackagesRequest({
        bookingId,
        orderItemIds: multiCancelSelectedIds,
        callBack: () => {
          closeMultiCancelSheet();
          showToast('success', 'Booking cancelled successfully', '');
          dispatch(getBookingDetailsRequest({ bookingId }));
        },
        errCallBack: (error: any) => {
          // All-or-nothing: the message already names the offending package.
          // Keep the sheet open with the selection intact rather than closing
          // or clearing it, so the customer can adjust and retry.
          showToast('error', String(error), '');
        },
      }),
    );
  }, [
    bookingId,
    cancelBookingPackagesIsLoading,
    closeMultiCancelSheet,
    dispatch,
    multiCancelSelectedIds,
  ]);

  // The detailed cancel sheet's confirm button opens the confirmation dialog
  // rather than calling the cancellation API directly.
  const handleCancelSheetConfirmPress = React.useCallback(() => {
    if (cancelBookingPackageIsLoading) {
      return;
    }
    setIsBulkCancelConfirm(false);
    setConfirmCancelDialogVisible(true);
  }, [cancelBookingPackageIsLoading]);

  // Shared confirmation: OK runs the single- or bulk-cancel flow depending on
  // which sheet opened it; Cancel just closes the dialog without cancelling
  // anything.
  const handleConfirmCancelDialogOk = React.useCallback(() => {
    setConfirmCancelDialogVisible(false);
    if (isBulkCancelConfirm) {
      confirmCancelPackages();
      return;
    }
    confirmCancelPackage();
  }, [confirmCancelPackage, confirmCancelPackages, isBulkCancelConfirm]);

  const handleConfirmCancelDialogClose = React.useCallback(() => {
    setConfirmCancelDialogVisible(false);
    // For monthly subscriptions the detailed cancel sheet stays open behind the
    // dialog and still needs the target package, so only clear it otherwise.
    if (!isCancelSheetOpen) {
      setCancelTargetPackage(null);
    }
  }, [isCancelSheetOpen]);

  const handlePolicyExpandedChange = React.useCallback((expanded: boolean) => {
    // Dynamic sizing handles the resize when the accordion toggles.
    setCancelPolicyExpanded(expanded);
  }, []);

  const handleCancelSheetChange = React.useCallback((index: number) => {
    setIsCancelSheetOpen(index !== -1);
  }, []);

  const handleCancelSheetDismiss = React.useCallback(() => {
    setIsCancelSheetOpen(false);
    setCancelPolicyExpanded(false);
  }, []);

  const renderCancelBackdrop = React.useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.35}
        pressBehavior="close"
        onPress={closeCancelSheet}
        enableTouchThrough={false}
        style={[props.style, styles.cancelSheetBackdrop]}
      />
    ),
    [closeCancelSheet],
  );

  // Identical for both routes — `addressDetails` already resolves to whichever
  // payload this screen was opened with.
  const addressCard = (
    <Pressable style={styles.addressCard}>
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
      </View>

      <View style={styles.addressDivider} />

      <View style={styles.homeRow}>
        <HomeIcon width={17} height={17} />
        <AppText
          weight="semibold"
          size={14}
          color={COLORS.liteBlack}
          style={styles.homeTitle}
        >
          {addressDetails?.addressType ?? 'Address'}
        </AppText>
      </View>
      <AppText
        weight="regular"
        size={12}
        color={COLORS.darkGrey}
        style={styles.addressText}
      >
        {addressDetails?.formattedAddress ?? 'Address not available'}
      </AppText>
      {quotationAddressDetail ? (
        <AppText
          weight="regular"
          size={12}
          color={COLORS.darkGrey}
          style={styles.addressText}
        >
          {quotationAddressDetail}
        </AppText>
      ) : null}
      <AppText weight="medium" size={14} style={styles.phoneText}>
        {addressDetails?.contactNumber ?? details?.customer?.phone ?? ''}
      </AppText>
    </Pressable>
  );

  // Bulk cancel only makes sense with more than one cancellable package.
  const listHeader = (
    <>
      {addressCard}
      {cancellablePackages.length > 1 ? (
        <Pressable
          style={styles.multiCancelEntryButton}
          onPress={openMultiCancelSheet}
        >
          <AppText
            weight="medium"
            size={12}
            style={styles.multiCancelEntryButtonText}
          >
            Cancel multiple packages
          </AppText>
        </Pressable>
      ) : null}
    </>
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <BottomSheetModalProvider>
        <SafeAreaView
          style={styles.root}
          edges={['top', 'left', 'right', 'bottom']}
        >
          <View style={styles.screen}>
            {!isCancelSheetOpen &&
            !isRescheduleConfirmSheetOpen &&
            !isMultiCancelSheetOpen ? (
              <View style={styles.header}>
                <Pressable
                  style={styles.backButton}
                  onPress={() => navigation.goBack()}
                >
                  <ArrowLineLeftIcon width={16} height={16} />
                </Pressable>
                <View style={styles.headerContent}>
                  <AppText
                    weight="medium"
                    size={18}
                    color={COLORS.titleColor}
                    style={styles.headerTitle}
                  >
                    {bookingHeaderTitle}
                  </AppText>
                  <View style={styles.bookingMetaRow}>
                    <AppText
                      weight="medium"
                      size={12}
                      style={styles.bookingMetaText}
                    >
                      {bookingPackageCountText}
                    </AppText>
                    <AppText
                      weight="medium"
                      size={12}
                      style={styles.bookingMetaText}
                    >
                      {bookingTypeText}
                    </AppText>
                  </View>
                </View>
              </View>
            ) : null}

            {bookingReferenceId ? (
              // A quotation booking is a list of invoices, each with its own
              // slots and items; the package list below cannot render it.
              <FlatList
                style={styles.list}
                // Add-ons are rendered once, combined, in the footer below —
                // not as their own list row per invoice.
                data={(quotationBookingDetail?.invoices ?? []).filter(
                  invoice => invoice.isOriginal,
                )}
                keyExtractor={invoice => invoice.invoiceNumber}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={addressCard}
                ListEmptyComponent={
                  isQuotationBookingLoading ? (
                    <View style={styles.quotationLoading}>
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    </View>
                  ) : null
                }
                renderItem={({ item }) => (
                  <QuotationInvoiceCard
                    invoice={item}
                    serviceName={quotationBookingDetail?.serviceName ?? ''}
                    customerCoordinate={quotationCustomerCoordinate}
                    staffLocationBySlot={quotationStaffLocationBySlot}
                    bookingTimeline={quotationBookingDetail?.timeline}
                    cancellationDetails={
                      quotationBookingDetail?.cancellationDetails
                    }
                    // The per-slot flag decides which visit may move; this one
                    // says whether the booking allows a move at all.
                    onReschedule={
                      quotationBookingDetail?.actions?.canReschedule === false
                        ? undefined
                        : openQuotationReschedule
                    }
                    // Cancelling takes the whole booking, so the action is
                    // offered once — every card here is the original invoice,
                    // add-ons having been filtered out above — and only while
                    // the server still allows it.
                    onCancel={
                      canCancelQuotation ? openQuotationCancel : undefined
                    }
                  />
                )}
                ListFooterComponent={
                  quotationBookingDetail ? (
                    <View style={styles.summaryFooterWrap}>
                      <QuotationAddonCard items={addonItems} />
                      <QuotationPriceSummaryCard
                        detail={quotationBookingDetail}
                      />
                      {/* Renders nothing until every visit is closed. */}
                      <QuotationReviewCard
                        detail={quotationBookingDetail}
                        isBusy={isQuotationActionBusy}
                        onSubmit={submitQuotationReview}
                      />
                    </View>
                  ) : null
                }
              />
            ) : (
              <FlatList
                style={styles.list}
                data={visiblePackages}
                keyExtractor={item => item.id}
                // Re-render rows when any slot's live socket data changes so each
                // package card picks up its own updated staff/customer location.
                extraData={bookingSocketDataBySlot}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={listHeader}
                renderItem={({ item }) => (
                  <PackageServiceCard
                    item={item}
                    currentLocation={currentLocation}
                    bookingId={bookingId}
                    socketData={getSocketDataForItem(item)}
                    onCancel={openCancelSheet}
                    onReschedule={openRescheduleConfirmSheet}
                    focusSlotId={
                      focusSlotId != null &&
                      (focusOrderItemId == null ||
                        String(focusOrderItemId) === item.id)
                        ? String(focusSlotId)
                        : undefined
                    }
                  />
                )}
                ListFooterComponent={
                  // Hidden while the slot picker is open so the price summary does
                  // not bleed through behind the transparent "Selection new slot"
                  // modal.
                  reschedulePackage ? null : (
                    <View style={styles.summaryFooterWrap}>
                      <PriceSummaryCard summary={priceSummary} embedded />
                      {refundDetails.services.length > 0 ? (
                        <RefundDetailsCard data={refundDetails} embedded />
                      ) : null}
                      {reschedulePricing.services.length > 0 ? (
                        <RescheduleSlotPricingCard
                          data={reschedulePricing}
                          embedded
                        />
                      ) : null}
                    </View>
                  )
                }
                onEndReached={loadMorePackages}
                onEndReachedThreshold={0.35}
                // Windowing so only the visible cards (each can host a MapView)
                // stay mounted — keeps scrolling smooth on long bookings.
                initialNumToRender={3}
                maxToRenderPerBatch={3}
                windowSize={5}
                updateCellsBatchingPeriod={50}
              />
            )}
            <BottomSheetModal
              ref={cancelSheetRef}
              index={0}
              enableDynamicSizing
              maxDynamicContentSize={cancelSheetMaxHeight}
              enablePanDownToClose
              enableOverDrag={false}
              backdropComponent={renderCancelBackdrop}
              backgroundStyle={styles.cancelSheetBackground}
              handleIndicatorStyle={styles.cancelSheetHandle}
              onChange={handleCancelSheetChange}
              onDismiss={handleCancelSheetDismiss}
            >
              <CancelBookingSheetContent
                isCancelling={cancelBookingPackageIsLoading}
                onClose={closeCancelSheet}
                onConfirm={handleCancelSheetConfirmPress}
                policyExpanded={cancelPolicyExpanded}
                onPolicyExpandedChange={handlePolicyExpandedChange}
                refundSummary={cancellationSummary ?? refundSummary}
                isMonthly={(cancelTargetPackage?.slots?.length ?? 0) > 1}
                isPackageCancellation={isMonthlyPackageCancellation}
              />
            </BottomSheetModal>
            <BottomSheetModal
              ref={rescheduleConfirmSheetRef}
              index={0}
              enableDynamicSizing
              maxDynamicContentSize={cancelSheetMaxHeight}
              enablePanDownToClose
              enableOverDrag={false}
              backdropComponent={renderRescheduleConfirmBackdrop}
              backgroundStyle={styles.cancelSheetBackground}
              handleIndicatorStyle={styles.cancelSheetHandle}
              onChange={handleRescheduleConfirmSheetChange}
              onDismiss={handleRescheduleConfirmSheetDismiss}
            >
              <RescheduleConfirmSheetContent
                service={rescheduleConfirmService}
                slotLabel={rescheduleConfirmTarget?.slotLabel ?? 'Booked slot'}
                slotTiming={
                  rescheduleSelectedSlot
                    ? formatSlotTiming(rescheduleSelectedSlot)
                    : rescheduleConfirmTarget?.slotTiming ?? ''
                }
                policyExpanded={reschedulePolicyExpanded}
                onPolicyExpandedChange={handleReschedulePolicyExpandedChange}
                onClose={closeRescheduleConfirmSheet}
                onConfirm={confirmRescheduleIntent}
              />
            </BottomSheetModal>
            <SlotSelection
              availableDates={rescheduleAvailableDates}
              confirmDisabled={
                !hasRescheduleSelectionChanged || rescheduleBookingIsLoading
              }
              confirmLabel={
                rescheduleBookingIsLoading ? 'Rescheduling...' : 'Confirm slot'
              }
              visible={!!reschedulePackage && !confirmNewSlotVisible}
              service={rescheduleService}
              slots={displayedRescheduleSlots}
              selectedDate={selectedRescheduleDate}
              selectedSlotIndex={selectedRescheduleSlotIndex}
              isPrefillLoading={getAvailableSlotsIsLoading}
              isDateLoading={
                rescheduleAvailableDates.length === 0 &&
                getAvailableSlotsIsLoading
              }
              title="Selection new slot"
              dateSectionLabel="Choose your new slot date"
              timeSectionLabel="Choose your new slot time"
              selectedSlotLabel="New selected slot"
              bookedSlot={
                reschedulePackage
                  ? {
                      label: reschedulePackage.slotLabel ?? 'Booked slot',
                      value: rescheduleSelectedSlot
                        ? formatSlotTiming(rescheduleSelectedSlot)
                        : reschedulePackage.slotTiming ?? '',
                    }
                  : null
              }
              onClose={closeRescheduleSheet}
              onConfirm={confirmRescheduleSlot}
              onDateSelect={handleRescheduleDateSelect}
              onSlotSelect={handleRescheduleSlotSelect}
            />
            <ConfirmNewSlotModal
              visible={confirmNewSlotVisible}
              service={rescheduleService}
              oldSlot={{
                label: reschedulePackage?.slotLabel ?? 'Booked slot',
                value:
                  reschedulePreview?.oldSlot?.formattedSlot ??
                  (rescheduleSelectedSlot
                    ? formatSlotTiming(rescheduleSelectedSlot)
                    : reschedulePackage?.slotTiming ?? ''),
              }}
              newSlot={{
                label: 'Booked slot',
                value:
                  reschedulePreview?.newSlot?.formattedSlot ??
                  (pendingRescheduleSlot
                    ? [
                        pendingRescheduleSlot.dateText,
                        pendingRescheduleSlot.timeText,
                      ]
                        .filter(Boolean)
                        .join(' | ')
                    : ''),
              }}
              charges={
                reschedulePreview?.charges
                  ? getRescheduleChargesFromPreview(reschedulePreview.charges)
                  : rescheduleCharges
              }
              requiresPayment={
                reschedulePreview?.charges
                  ? Boolean(reschedulePreview.charges.chargeApplicable) &&
                    Number(reschedulePreview.charges.totalPayable ?? 0) > 0
                  : reschedulePayable > 0
              }
              policyExpanded={confirmNewSlotPolicyExpanded}
              onPolicyExpandedChange={setConfirmNewSlotPolicyExpanded}
              isConfirming={rescheduleBookingIsLoading}
              onCancel={closeConfirmNewSlot}
              onConfirm={submitReschedule}
              payAmount={
                reschedulePreview?.charges?.totalPayable ?? reschedulePayable
              }
              cartId={details?.cartId ?? null}
              getPaymentClientSecret={getReschedulePaymentClientSecret}
              onBeforePayment={handleReschedulePayBeforePresent}
              onPaymentSuccess={handleReschedulePaymentSuccess}
              onPaymentError={handleReschedulePaymentError}
            />
            <CancelServiceConfirmDialog
              visible={confirmCancelDialogVisible}
              onConfirm={handleConfirmCancelDialogOk}
              onCancel={handleConfirmCancelDialogClose}
              isPackageCancellation={isMonthlyPackageCancellation}
              confirmationMessage={
                isBulkCancelConfirm
                  ? `Are you sure you want to cancel ${
                      multiCancelSelectedIds.length
                    } selected package${
                      multiCancelSelectedIds.length === 1 ? '' : 's'
                    }? This will cancel all remaining scheduled services in ${
                      multiCancelSelectedIds.length === 1
                        ? 'it'
                        : 'each of them'
                    }.`
                  : cancelConfirmationMessage
              }
            />
            <BottomSheetModal
              ref={multiCancelSheetRef}
              index={0}
              enableDynamicSizing
              maxDynamicContentSize={cancelSheetMaxHeight}
              enablePanDownToClose
              enableOverDrag={false}
              backdropComponent={renderCancelBackdrop}
              backgroundStyle={styles.cancelSheetBackground}
              handleIndicatorStyle={styles.cancelSheetHandle}
              onChange={index => setIsMultiCancelSheetOpen(index !== -1)}
              onDismiss={() => setIsMultiCancelSheetOpen(false)}
            >
              <MultiCancelPackagesSheetContent
                packages={cancellablePackages}
                selectedIds={multiCancelSelectedIds}
                onToggle={toggleMultiCancelSelection}
                onClose={closeMultiCancelSheet}
                onConfirm={handleMultiCancelSheetConfirmPress}
                isCancelling={cancelBookingPackagesIsLoading}
              />
            </BottomSheetModal>
            {/* Quotation-only; the package sheets above are untouched. */}
            <QuotationCancelSheet
              visible={isQuotationCancelVisible}
              preview={quotationCancelPreview}
              isBusy={isQuotationActionBusy}
              onClose={() => setIsQuotationCancelVisible(false)}
              onConfirm={confirmQuotationCancel}
            />
            {/* The quotation slot reuses the package flow's three sheets:
                confirm intent, pick a new slot, then confirm and pay. */}
            <BottomSheetModal
              ref={quotationRescheduleSheetRef}
              index={0}
              enableDynamicSizing
              maxDynamicContentSize={cancelSheetMaxHeight}
              enablePanDownToClose
              enableOverDrag={false}
              backdropComponent={renderRescheduleConfirmBackdrop}
              backgroundStyle={styles.cancelSheetBackground}
              handleIndicatorStyle={styles.cancelSheetHandle}
              // Swiping it away abandons the reschedule, same as Cancel.
              onDismiss={quotationReschedule.dismissIntent}
            >
              <RescheduleConfirmSheetContent
                service={quotationReschedule.service}
                slotLabel="Booked slot"
                slotTiming={quotationReschedule.currentSlotText}
                slots={quotationReschedule.bookedSlots}
                policyExpanded={quotationReschedule.policyExpanded}
                onPolicyExpandedChange={quotationReschedule.setPolicyExpanded}
                onClose={closeQuotationRescheduleIntent}
                onConfirm={confirmQuotationRescheduleIntent}
              />
            </BottomSheetModal>
            {/* The quotation slot sheet, not the package picker — its layout
                is the one the reschedule design specifies. */}
            <SelectSlotSheet
              visible={quotationReschedule.isPickerVisible}
              categoryTag={`#${quotationBookingDetail?.serviceName ?? ''}`}
              services={
                quotationReschedule.service
                  ? [
                      {
                        id: quotationReschedule.service.id,
                        name: quotationReschedule.service.title,
                        propertyType: quotationReschedule.service.property,
                        staff: quotationReschedule.service.staff,
                        duration: quotationReschedule.service.duration,
                      },
                    ]
                  : []
              }
              bookedSlots={quotationReschedule.bookedSlots}
              dates={quotationReschedule.dateOptions}
              times={quotationReschedule.startTimes}
              totalHours={quotationReschedule.durationHours}
              confirmLabel="Confirm new slot"
              onClose={quotationReschedule.cancel}
              onConfirm={quotationReschedule.confirmSlotSelection}
            />
            <QuotationConfirmSlotModal
              visible={quotationReschedule.isConfirmVisible}
              service={
                quotationReschedule.service
                  ? {
                      category: `#${quotationBookingDetail?.serviceName ?? ''}`,
                      title: quotationReschedule.service.title,
                      price: quotationReschedule.service.price,
                      oldPrice: quotationReschedule.service.oldPrice,
                      property: quotationReschedule.service.property,
                      staff: quotationReschedule.service.staff,
                      duration: quotationReschedule.service.duration,
                    }
                  : null
              }
              oldSlots={quotationReschedule.oldSlots}
              newSlots={quotationReschedule.newSlots}
              charges={quotationReschedule.charges}
              requiresPayment={quotationReschedule.requiresPayment}
              payAmount={quotationReschedule.payAmount}
              // Only an identifier for the payment button; quotations have no
              // cart, so the booking reference stands in.
              bookingReferenceId={bookingReferenceId ?? ''}
              isConfirming={quotationReschedule.isConfirming}
              onCancel={quotationReschedule.backToPicker}
              onConfirm={quotationReschedule.submit}
              getPaymentClientSecret={
                quotationReschedule.getPaymentClientSecret
              }
              onPaymentSuccess={quotationReschedule.handlePaymentSuccess}
              onPaymentError={quotationReschedule.handlePaymentError}
            />
          </View>
        </SafeAreaView>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
};

export default BookingDetails;
