import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';

import { AppText } from '../../components';
import ServiceAttributePill from '../../components/serviceAttributePill';
import { showToast } from '../../components/toastMessage';
import SlotConnector from '../../assets/quote-slot-connector.svg';
import ArrowDownFaqIcon from '../../assets/svg/arrow-down-faq.svg';
import ArrowUpFaqIcon from '../../assets/svg/arrow-up-faq.svg';
import CallGreenIcon from '../../assets/svg/call-green.svg';
import ReviewPencilIcon from '../../assets/svg/review-pencil';
import StaffSectionIcon from '../../assets/svg/staff-section';
import { calendarEdit as CalendarEditIcon } from '../../assets/svg';
import { COLORS } from '../../themes';
import { styles } from './styles';
import { quotationStyles } from './quotationStyles';
import {
  AssignedStaffRow,
  dialStaffPhone,
  MapPreviewCard,
  TimelineRow,
} from './packageCard';
import { RescheduleSlotPricingCard } from './summaryCards';
import {
  fetchRoutesApiDetails,
  isRideStartedStatus,
  isSocketLocationReached,
  isSocketOnTheWay,
  isSocketStatusCompleted,
  mapTimelineStatus,
  toCoordinate,
} from './utils';
import {
  ReviewOptionsRow,
  StaffReviewRow,
  SubmittedReviewCard,
} from './reviewCards';
import type { Coordinate, RescheduleSlotPricing, TimelineStep } from './types';
import type {
  QuotationReviewPayload,
  QuotationSlotWindowSummary,
} from './useQuotationBookingActions';
import type {
  QuotationAssignedStaff,
  QuotationBookingDetail,
  QuotationBookingInvoice,
  QuotationBookingSlot,
  QuotationBookingTimelineStep,
  QuotationCancellationDetails,
} from './useQuotationBookingDetail';

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** Minimum gap between live-tracking route recalculations — staff location
 * pings arrive far more often than this. */
const ROUTES_REFRESH_INTERVAL_MS = 20000;

/** "2026-09-18" -> "18/09" */
const toShortDate = (isoDate: string) => {
  const [, month, day] = (isoDate ?? '').split('-');

  return month && day ? `${day}/${month}` : '';
};

const toDayName = (isoDate: string) => {
  const [year, month, day] = (isoDate ?? '').split('-').map(Number);

  if (!year || !month || !day) {
    return '';
  }

  return DAY_NAMES[new Date(year, month - 1, day).getDay()] ?? '';
};

/** "18:22:00" -> "6:22PM" */
const toHourLabel = (time: string) => {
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

const toTimeRange = (slot: QuotationBookingSlot) =>
  `${toHourLabel(slot.startTime)} - ${toHourLabel(slot.endTime)}`;

/**
 * "18-Fri | 8-3PM". The server sends this label ready-made on reschedule
 * windows; it is only rebuilt when an older payload omits it.
 */
const toSlotLabel = (slot?: QuotationSlotWindowSummary) => {
  if (!slot) {
    return '';
  }

  if (slot.formattedSlot) {
    return slot.formattedSlot;
  }

  return `${toShortDate(slot.slotDate)} - ${toDayName(
    slot.slotDate,
  )} | ${toHourLabel(slot.startTime)}-${toHourLabel(slot.endTime)}`;
};

const formatAmount = (amount: number, currency: string) =>
  `${currency} ${Number(amount ?? 0).toFixed(2)}`;

/**
 * How far a slot has progressed, on the package flow's own six-step row:
 * Booking Confirmed · Staff assigned · On the way · Location Reached ·
 * Service in progress · Service completed — or, once cancelled, the same
 * resolver's other row: Booking Confirmed · Staff assigned · Booking
 * cancelled · Refund Initiated · Refund Completed. Both product lines emit
 * the same tracking vocabulary, so the same resolver reads it.
 * `trackingStatus` is the per-visit signal; the stored `status` (SELECTED /
 * CONFIRMED) only says the slot exists, so it is read as a fallback for a
 * payload that predates the tracking field.
 */
const toTimelineSteps = (
  slot: QuotationBookingSlot | undefined,
  bookingTimeline: QuotationBookingTimelineStep[] | undefined,
  cancellationDetails: QuotationCancellationDetails | undefined,
  etaLabel?: string,
): TimelineStep[] => {
  // The booking's timeline carries every slot's entries interleaved; a
  // multi-slot invoice must only read the ones for the slot being shown, or
  // one slot's cancellation would flip every other slot's row too.
  const scopedTimeline = (bookingTimeline ?? []).filter(
    entry => slot?.slotId === undefined || entry.slotId === slot.slotId,
  );
  const steps = mapTimelineStatus(
    scopedTimeline,
    slot?.trackingStatus ?? slot?.status,
    undefined,
    cancellationDetails,
  );

  return etaLabel
    ? steps.map(step =>
        step.label === 'On the way' ? { ...step, badge: etaLabel } : step,
      )
    : steps;
};

/**
 * The crew on one visit, in the shape the shared staff row reads. The phone is
 * carried only while the server says the customer may use it.
 */
const QuotationCrewCard = ({ slot }: { slot?: QuotationBookingSlot }) => {
  const crew = slot?.assignedStaff ?? [];

  if (!crew.length) {
    return null;
  }

  // The captain takes the call; without one the first assignment does.
  const contact = crew.find(staff => staff.captain && staff.contactEnabled);
  const callable = contact ?? crew.find(staff => staff.contactEnabled);

  return (
    <View style={styles.staffCard}>
      <View style={styles.staffHeader}>
        <AppText weight="regular" size={11} style={styles.staffHeaderText}>
          Assigned staffs
        </AppText>
        <StaffSectionIcon style={styles.staffIcon} width={46} height={46} />
      </View>
      <View style={styles.staffList}>
        {crew.map(staff => (
          <AssignedStaffRow
            key={staff.assignmentId ?? staff.staffId}
            staff={{
              name: staff.staffName,
              staffId: staff.staffId,
              image: staff.image ?? undefined,
              rating: staff.averageRating,
              jobsCount: staff.completedJobsCount,
              phone: staff.phone ?? undefined,
              contactEnabled: staff.contactEnabled,
            }}
          />
        ))}
      </View>
      {callable?.phone ? (
        <Pressable
          style={styles.callButton}
          onPress={() => dialStaffPhone(callable.phone ?? undefined)}
        >
          <AppText weight="regular" size={12} style={styles.callButtonText}>
            Call
          </AppText>
          <CallGreenIcon width={16} height={16} />
        </Pressable>
      ) : null}
    </View>
  );
};

/** The billed items, in the shape both the full card and the add-on card
 * render them. */
const QuotationInvoiceItemsList = ({
  items,
}: {
  items: QuotationBookingInvoice['items'];
}) => (
  <View>
    {items.map((item, index) => (
      <View
        key={`${item.itemName}-${index}`}
        style={[
          quotationStyles.itemRow,
          index !== items.length - 1 && quotationStyles.itemRowDivider,
        ]}
      >
        <AppText style={quotationStyles.itemName}>{item.itemName}</AppText>
        <ServiceAttributePill
          propertyType={item.variableName}
          staff={`${item.staffCount} staffs`}
          duration={`${item.durationHours} - Hour`}
        />
      </View>
    ))}
  </View>
);

/** One invoice: its slots, its progress, and the items it sold. */
export const QuotationInvoiceCard = ({
  invoice,
  serviceName,
  customerCoordinate,
  staffLocationBySlot,
  bookingTimeline,
  cancellationDetails,
  onReschedule,
  onCancel,
}: {
  invoice: QuotationBookingInvoice;
  serviceName: string;
  /** The address the job is booked at — the map's fixed destination pin. */
  customerCoordinate?: Coordinate | null;
  /** Live socket positions, keyed by slotId — see the same-shaped map the
   * package flow keeps, `bookingSocketDataBySlot`. */
  staffLocationBySlot?: Record<string, Coordinate>;
  /** The booking's own timeline — carries the cancelled/refund steps once
   * the booking is cancelled, same as the package flow. */
  bookingTimeline?: QuotationBookingTimelineStep[];
  cancellationDetails?: QuotationCancellationDetails;
  onReschedule?: (slot: QuotationBookingSlot) => void;
  onCancel?: () => void;
}) => {
  const slots = invoice.slots ?? [];
  // Whichever visit is happening right now should be the one the customer
  // sees first — defaulting to index 0 always landed on the earliest slot,
  // which is the completed one once any visit has actually started. This
  // only runs once, on mount (a lazy initializer, not a synced value), so
  // tapping between day tabs afterward isn't fought by a refetch putting it
  // back.
  const [activeSlotIndex, setActiveSlotIndex] = React.useState(() => {
    const inProgressIndex = slots.findIndex(
      slot => slot.displayStatus === 'IN_PROGRESS',
    );

    return inProgressIndex === -1 ? 0 : inProgressIndex;
  });
  const activeSlot = slots[activeSlotIndex] ?? slots[0];

  // The staff record's own coordinate is a snapshot from the last REST read;
  // a live socket ping for this slot, when there is one, takes over from it.
  const initialStaffCoordinate = toCoordinate(
    activeSlot?.assignedStaff?.[0]?.staffLatitude,
    activeSlot?.assignedStaff?.[0]?.staffLongitude,
  );
  const liveStaffCoordinate =
    activeSlot?.slotId !== undefined
      ? staffLocationBySlot?.[String(activeSlot.slotId)]
      : undefined;
  const staffCoordinate = liveStaffCoordinate ?? initialStaffCoordinate;
  const trackingStatus = activeSlot?.trackingStatus ?? activeSlot?.status;
  const isEnRoute =
    isSocketOnTheWay(trackingStatus) || isRideStartedStatus(trackingStatus);
  const shouldShowTrackingMap =
    isEnRoute &&
    Boolean(activeSlot?.liveTrackingEnabled) &&
    Boolean(staffCoordinate) &&
    Boolean(customerCoordinate) &&
    !isSocketLocationReached(trackingStatus) &&
    !isSocketStatusCompleted(trackingStatus);

  const [routesCoordinates, setRoutesCoordinates] = React.useState<
    Coordinate[]
  >([]);
  const [routesEtaLabel, setRoutesEtaLabel] = React.useState('');
  const staffLatitude = staffCoordinate?.latitude;
  const staffLongitude = staffCoordinate?.longitude;
  const customerLatitude = customerCoordinate?.latitude;
  const customerLongitude = customerCoordinate?.longitude;
  // A live location ping arrives every few seconds while the crew is
  // travelling, which sits in this effect's own dependency list. Without a
  // throttle, every ping restarts the effect and tears down the previous
  // one before its request could resolve — the map never got a chance to
  // show a real route, only ever the straight-line fallback. These refs
  // track the last request that was actually SENT (not the last render),
  // so a throttled-out rerun can't invalidate a request that's still in
  // flight the way an `isActive`-per-effect flag would.
  const lastRoutesFetchAtRef = React.useRef(0);
  const routesFetchIdRef = React.useRef(0);

  React.useEffect(() => {
    if (
      !shouldShowTrackingMap ||
      staffLatitude === undefined ||
      staffLongitude === undefined ||
      customerLatitude === undefined ||
      customerLongitude === undefined
    ) {
      // Deliberately NOT cleared here. Tracking can read as "off" for a
      // moment while the booking refetches — a status field or coordinate
      // comes back briefly undefined mid-request — without the visit
      // actually being over. Wiping the route on every such blip forced a
      // slow refetch-from-scratch (and the straight-line fallback in the
      // meantime) far more often than the crew's actual position changed.
      // The map already hides itself whenever `shouldShowTrackingMap` is
      // false, so a stale route sitting in state here is invisible until
      // tracking genuinely resumes — at which point it's reused instead of
      // restarting from an empty state.
      return;
    }

    const now = Date.now();

    if (now - lastRoutesFetchAtRef.current < ROUTES_REFRESH_INTERVAL_MS) {
      return;
    }

    lastRoutesFetchAtRef.current = now;
    const fetchId = ++routesFetchIdRef.current;

    fetchRoutesApiDetails(
      { latitude: staffLatitude, longitude: staffLongitude },
      { latitude: customerLatitude, longitude: customerLongitude },
    )
      .then(routeDetails => {
        // Stale only if a NEWER request has actually started since — a
        // throttled-out effect rerun never bumps this, so this fetch still
        // wins even though its own effect instance has since been "cleaned up".
        if (routesFetchIdRef.current === fetchId) {
          setRoutesCoordinates(routeDetails.routeCoordinates);
          setRoutesEtaLabel(routeDetails.etaLabel);
        }
      })
      .catch(error => {
        if (routesFetchIdRef.current === fetchId) {
          // Left as whatever it already was — a slightly stale route is
          // still closer to reality than snapping back to a straight line
          // over one failed refresh, and the next scheduled attempt will
          // correct it.
          console.log('QUOTATION_ROUTES_API_ERROR ===>', error);
        }
      });
  }, [
    shouldShowTrackingMap,
    staffLatitude,
    staffLongitude,
    customerLatitude,
    customerLongitude,
  ]);

  // The ETA badge belongs on the "On the way" step whether or not the map
  // itself can render (e.g. the crew is en route but the API hasn't marked
  // this slot `liveTrackingEnabled` yet) — so it reads off `isEnRoute`, not
  // `shouldShowTrackingMap`.
  const etaLabel = isEnRoute ? routesEtaLabel : '';
  const timeline = React.useMemo(
    () =>
      toTimelineSteps(
        activeSlot,
        bookingTimeline,
        cancellationDetails,
        etaLabel,
      ),
    [activeSlot, bookingTimeline, cancellationDetails, etaLabel],
  );

  return (
    <View style={quotationStyles.card}>
      <AppText style={quotationStyles.cardTitle}>{serviceName}</AppText>

      {shouldShowTrackingMap ? (
        routesCoordinates.length > 1 ? (
          <MapPreviewCard
            staffCoordinate={staffCoordinate}
            customerCoordinate={customerCoordinate}
            routeCoordinates={routesCoordinates}
          />
        ) : (
          // The real route hasn't come back yet — a straight line between
          // the two points isn't the actual road route, so it's a spinner
          // until there's a real polyline to show, not a placeholder that
          // could be mistaken for one.
          <View style={styles.mapCard}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        )
      ) : null}

      {slots.length > 0 ? (
        <View style={quotationStyles.slotBox}>
          <View style={quotationStyles.slotHeaderRow}>
            <AppText style={quotationStyles.slotHeaderLabel}>
              Booked slot
            </AppText>
            {/* Offered only while the server still allows a move. */}
            {activeSlot?.canReschedule && onReschedule ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reschedule slot"
                onPress={() => onReschedule(activeSlot)}
                style={quotationStyles.rescheduleChip}
              >
                <AppText style={quotationStyles.rescheduleChipText}>
                  Reschedule slot
                </AppText>
                <CalendarEditIcon width={14} height={14} />
              </Pressable>
            ) : null}
          </View>

          <View style={quotationStyles.slotList}>
            {slots.map((slot, index) => (
              <React.Fragment key={slot.slotId}>
                {index > 0 ? (
                  <SlotConnector
                    width={8}
                    height={14}
                    color={COLORS.white}
                    style={quotationStyles.slotConnector}
                  />
                ) : null}
                <View style={quotationStyles.slotRow}>
                  <View style={quotationStyles.slotDateBox}>
                    <AppText style={quotationStyles.slotDateText}>
                      {toShortDate(slot.slotDate)}
                    </AppText>
                    <AppText style={quotationStyles.slotDateText}>
                      {toDayName(slot.slotDate)}
                    </AppText>
                  </View>
                  <AppText style={quotationStyles.slotTimeText}>
                    {toTimeRange(slot)}
                  </AppText>
                </View>
              </React.Fragment>
            ))}
          </View>
        </View>
      ) : null}

      {/* One tab per slot; the timeline below follows the chosen day. */}
      {slots.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={quotationStyles.dayTabsScroll}
          contentContainerStyle={quotationStyles.dayTabsRow}
        >
          {slots.map((slot, index) => {
            const isActive = index === activeSlotIndex;

            return (
              <Pressable
                key={slot.slotId}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveSlotIndex(index)}
                style={[
                  quotationStyles.dayTab,
                  isActive && quotationStyles.dayTabActive,
                ]}
              >
                <AppText
                  style={
                    isActive
                      ? quotationStyles.dayTabTextActive
                      : quotationStyles.dayTabText
                  }
                >
                  {`${toShortDate(slot.slotDate)} - ${toDayName(
                    slot.slotDate,
                  )}`}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View style={styles.timelineCard}>
        {timeline.map((step, index) => (
          <TimelineRow
            key={step.label}
            step={step}
            isLast={index === timeline.length - 1}
          />
        ))}
      </View>

      {/* Follows the chosen day — each visit has its own crew. */}
      <QuotationCrewCard slot={activeSlot} />

      <QuotationInvoiceItemsList items={invoice.items} />

      {onCancel ? (
        <Pressable
          accessibilityRole="button"
          onPress={onCancel}
          style={quotationStyles.cancelButton}
        >
          <AppText style={quotationStyles.cancelButtonLabel}>Cancel</AppText>
        </Pressable>
      ) : null}
    </View>
  );
};

/**
 * Every add-on invoice's items, under one "Add on" card — add-ons ride along
 * on the original invoice's schedule, so there's no progress of their own to
 * show, and billing them separately per invoice would repeat the title once
 * per add-on.
 */
export const QuotationAddonCard = ({
  items,
}: {
  items: QuotationBookingInvoice['items'];
}) => {
  if (!items.length) {
    return null;
  }

  return (
    <View style={quotationStyles.card}>
      <AppText style={quotationStyles.cardTitle}>Add on</AppText>
      <QuotationInvoiceItemsList items={items} />
    </View>
  );
};

const InvoiceSummarySection = ({
  invoice,
}: {
  invoice: QuotationBookingInvoice;
}) => (
  <>
    {invoice.items.map((item, index) => (
      <View
        key={`${item.itemName}-${index}`}
        style={quotationStyles.summaryGroup}
      >
        <View style={quotationStyles.summaryRow}>
          <AppText style={quotationStyles.itemLabel}>{item.itemName}</AppText>
          <AppText style={quotationStyles.itemAmount}>
            {formatAmount(item.itemRate, invoice.currency)}
          </AppText>
        </View>
        {/* Always shown, including at zero — the design lists it per item. */}
        <View style={quotationStyles.summaryRow}>
          <AppText style={quotationStyles.materialLabel}>
            + Material price
          </AppText>
          <AppText style={quotationStyles.materialAmount}>
            {formatAmount(item.materialPrice, invoice.currency)}
          </AppText>
        </View>
      </View>
    ))}

    <View style={quotationStyles.summaryRow}>
      <AppText style={quotationStyles.totalLabel}>Sub total price</AppText>
      <AppText style={quotationStyles.totalValue}>
        {formatAmount(invoice.subtotalAmount, invoice.currency)}
      </AppText>
    </View>

    <View style={quotationStyles.summaryRow}>
      <AppText style={quotationStyles.totalLabel}>Service fee</AppText>
      <View style={quotationStyles.feeGroup}>
        <AppText style={quotationStyles.feeValue}>
          {invoice.serviceFee
            ? formatAmount(invoice.serviceFee, invoice.currency)
            : 'Free'}
        </AppText>
      </View>
    </View>

    <View style={quotationStyles.summaryRow}>
      <AppText style={quotationStyles.totalLabel}>
        {`VAT ${invoice.vatPercentage}%`}
      </AppText>
      <AppText style={quotationStyles.vatValue}>
        {formatAmount(invoice.vatAmount, invoice.currency)}
      </AppText>
    </View>

    <View style={quotationStyles.summaryRow}>
      <AppText style={quotationStyles.paidLabel}>
        {invoice.status === 'PAID' ? 'Paid' : 'Total'}
      </AppText>
      <AppText style={quotationStyles.paidValue}>
        {formatAmount(invoice.totalAmount, invoice.currency)}
      </AppText>
    </View>
  </>
);

/** Every date in a schedule, joined into one line — the fallback text for
 * when the card can't render the multi-row list (e.g. no dates at all). */
const toSlotLabels = (slots?: QuotationSlotWindowSummary[]) =>
  (slots ?? []).map(toSlotLabel).filter(Boolean).join(', ');

/**
 * The last move, in the shape the shared reschedule card renders. A
 * multi-day item reschedules its whole schedule together, so both the old
 * and new side can carry several dates, not just one.
 */
const toReschedulePricing = (
  detail: QuotationBookingDetail,
): RescheduleSlotPricing | null => {
  const reschedule = detail.rescheduleDetails;

  if (!reschedule?.rescheduled) {
    return null;
  }

  const currency = reschedule.currency ?? 'AED';
  const chargeAmount = Number(reschedule.chargeAmount ?? 0);
  const serviceFee = Number(reschedule.serviceFee ?? 0);
  const total = Number(reschedule.totalPaid ?? chargeAmount + serviceFee);
  // `rescheduleDetails` names no item and its slots carry no `slotId` to
  // trace back to one — a reschedule always replaces the original invoice's
  // own schedule, so that invoice's line items name the work.
  const invoice =
    detail.invoices?.find(entry => entry.isOriginal) ?? detail.invoices?.[0];
  const name =
    (invoice?.items ?? [])
      .map(item => item.itemName?.trim())
      .filter(Boolean)
      .join(', ') ||
    detail.serviceName ||
    'Service';
  const totalValue = formatAmount(total, currency);

  return {
    services: [
      {
        name,
        oldSlot: toSlotLabels(reschedule.previousSlots),
        newSlot: toSlotLabels(reschedule.currentSlots),
        oldSlots: reschedule.previousSlots,
        newSlots: reschedule.currentSlots,
        rescheduleCharge: formatAmount(chargeAmount, currency),
        serviceFee: serviceFee ? formatAmount(serviceFee, currency) : 'Free',
        totalLabel: 'Total amount',
        totalValue,
      },
    ],
    totalLabel: 'Total amount',
    totalValue,
  };
};

type QuotationRefundDetails = {
  paidValue: string;
  chargeValue: string;
  serviceFeeValue: string;
  refundValue: string;
};

/** What was paid, what the cancellation policy deducted, and what comes
 * back — only meaningful once the booking has actually been cancelled. */
const toRefundDetails = (
  detail: QuotationBookingDetail,
): QuotationRefundDetails | null => {
  const cancellation = detail.cancellationDetails;

  if (!cancellation?.cancelled) {
    return null;
  }

  const currency = cancellation.currency ?? detail.pricing?.currency ?? 'AED';
  const paidAmount = Number(
    detail.pricing?.totalAmount ?? detail.pricing?.toPayAmount ?? 0,
  );
  const chargeAmount = Number(cancellation.chargeAmount ?? 0);
  const serviceFee = Number(cancellation.serviceFee ?? 0);
  const refundAmount = Number(
    cancellation.refund?.amount ?? cancellation.refundAmount ?? 0,
  );

  return {
    paidValue: formatAmount(paidAmount, currency),
    chargeValue: `-${formatAmount(chargeAmount, currency)}`,
    serviceFeeValue: `-${formatAmount(serviceFee, currency)}`,
    refundValue: formatAmount(refundAmount, currency),
  };
};

/** "Refund Details" — Paid, what the policy deducted, and the amount coming
 * back. Shown under the price summary once the booking is cancelled. */
const QuotationRefundDetailsCard = ({
  data,
}: {
  data: QuotationRefundDetails;
}) => {
  // Collapsed by default — the breakdown behind the total, same as the
  // reschedule-pricing card just above it.
  const [expanded, setExpanded] = React.useState(false);

  return (
    <View style={quotationStyles.summaryCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={[
          quotationStyles.summarySectionHeader,
          quotationStyles.refundSectionHeader,
        ]}
        onPress={() => setExpanded(current => !current)}
      >
        <AppText style={quotationStyles.summarySectionTitle}>
          Refund Details
        </AppText>
        {expanded ? (
          <ArrowUpFaqIcon width={14} height={14} />
        ) : (
          <ArrowDownFaqIcon width={14} height={14} />
        )}
      </Pressable>

      {expanded ? (
        <>
          <View style={quotationStyles.summaryRow}>
            <AppText style={quotationStyles.refundPaidLabel}>Paid</AppText>
            <AppText style={quotationStyles.refundPaidValue}>
              {data.paidValue}
            </AppText>
          </View>

          <View style={quotationStyles.summaryRow}>
            <AppText style={quotationStyles.refundLineLabel}>
              Cancellation Charge
            </AppText>
            <AppText style={quotationStyles.refundLineValue}>
              {data.chargeValue}
            </AppText>
          </View>

          <View style={quotationStyles.summaryRow}>
            <AppText style={quotationStyles.refundLineLabel}>
              Service Fee
            </AppText>
            <AppText style={quotationStyles.refundLineValue}>
              {data.serviceFeeValue}
            </AppText>
          </View>
        </>
      ) : null}

      <View style={quotationStyles.summaryRow}>
        <AppText style={quotationStyles.refundTotalLabel}>
          Refund Amount
        </AppText>
        <AppText style={quotationStyles.refundTotalValue}>
          {data.refundValue}
        </AppText>
      </View>
    </View>
  );
};

/**
 * The original invoice under "Price summary", each later one under its own
 * "Addons" heading, then the booking's computed total.
 */
export const QuotationPriceSummaryCard = ({
  detail,
}: {
  detail: QuotationBookingDetail;
}) => {
  const invoices = detail.invoices ?? [];
  const currency = detail.pricing?.currency ?? invoices[0]?.currency ?? 'AED';
  const reschedulePricing = React.useMemo(
    () => toReschedulePricing(detail),
    [detail],
  );
  const refundDetails = React.useMemo(() => toRefundDetails(detail), [detail]);

  return (
    <View style={quotationStyles.summaryCard}>
      {invoices.map((invoice, index) => (
        <React.Fragment key={invoice.invoiceNumber}>
          <View style={quotationStyles.summarySectionHeader}>
            <AppText style={quotationStyles.summarySectionTitle}>
              {index === 0 ? 'Price summary' : 'Addons'}
            </AppText>
          </View>
          <InvoiceSummarySection invoice={invoice} />
        </React.Fragment>
      ))}

      {/* Only meaningful once more than one invoice has been billed. */}
      {invoices.length > 1 ? (
        <View style={quotationStyles.summaryRow}>
          <AppText style={quotationStyles.grandTotalLabel}>
            {/* "Paid" while settled, "To pay" while an invoice is open — the
                wording comes from the server so both read the same everywhere. */}
            {detail.pricing?.paymentLabel
              ? `Totally ${detail.pricing.paymentLabel.toLowerCase()}`
              : 'Totally paid'}
          </AppText>
          <AppText style={quotationStyles.grandTotalValue}>
            {formatAmount(
              detail.pricing?.toPayAmount ?? detail.pricing?.totalAmount ?? 0,
              currency,
            )}
          </AppText>
        </View>
      ) : null}

      {/* Nested at the foot of the summary, collapsed to its total until the
          customer opens it — the same card the package flow shows. */}
      {reschedulePricing ? (
        <RescheduleSlotPricingCard data={reschedulePricing} embedded />
      ) : null}

      {/* Only once the booking has actually been cancelled. */}
      {refundDetails ? (
        <QuotationRefundDetailsCard data={refundDetails} />
      ) : null}
    </View>
  );
};

/** The crew across every visit, once each — a staff member may work several. */
const toReviewStaff = (detail: QuotationBookingDetail) => {
  const seen = new Map<number, QuotationAssignedStaff>();

  (detail.invoices ?? []).forEach(invoice =>
    (invoice.slots ?? []).forEach(slot =>
      (slot.assignedStaff ?? []).forEach(staff => {
        if (staff?.staffId !== undefined && !seen.has(staff.staffId)) {
          seen.set(staff.staffId, staff);
        }
      }),
    ),
  );

  return Array.from(seen.values());
};

/**
 * The booking-level review, offered once every visit is closed. Uses the same
 * pieces the package review does, so both read identically; only the endpoint
 * behind it differs.
 */
export const QuotationReviewCard = ({
  detail,
  isBusy,
  onSubmit,
}: {
  detail: QuotationBookingDetail;
  isBusy: boolean;
  onSubmit: (payload: QuotationReviewPayload) => Promise<boolean>;
}) => {
  const staffs = React.useMemo(() => toReviewStaff(detail), [detail]);
  const [staffRatings, setStaffRatings] = React.useState<
    Record<number, number>
  >({});
  const [rating, setRating] = React.useState(0);
  const [comment, setComment] = React.useState('');

  const handleSubmit = React.useCallback(async () => {
    const ratedStaff = staffs
      .filter(staff => staffRatings[staff.staffId])
      .map(staff => ({
        staffId: staff.staffId,
        rating: staffRatings[staff.staffId],
      }));

    // The emoji row and the per-staff stars are separate inputs; either one on
    // its own is a review.
    if (!rating && ratedStaff.length === 0) {
      showToast('error', 'Please select a rating', '');
      return;
    }

    // `rating` is required on every review, so it is derived from the staff
    // stars when only those were given.
    const bookingRating =
      rating ||
      Math.round(
        ratedStaff.reduce((total, staff) => total + staff.rating, 0) /
          ratedStaff.length,
      );

    const didSubmit = await onSubmit({
      rating: bookingRating,
      ...(comment.trim() ? { comment: comment.trim() } : {}),
      ...(ratedStaff.length ? { staffRatings: ratedStaff } : {}),
    });

    if (didSubmit) {
      setRating(0);
      setComment('');
      setStaffRatings({});
    }
  }, [comment, onSubmit, rating, staffRatings, staffs]);

  // The booking carries the submitted review, so the thank-you survives a
  // refetch rather than living in this component's state.
  if (detail.reviewSubmitted) {
    return <SubmittedReviewCard />;
  }

  if (!detail.actions?.canReview) {
    return null;
  }

  return (
    <View style={styles.ratingCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewHeaderCopy}>
          <AppText weight="regular" size={12} style={styles.reviewIntroText}>
            Your reviews inspire us to improve!
          </AppText>
        </View>
        <ReviewPencilIcon
          width={72}
          height={54}
          style={styles.reviewPencilIcon}
        />
      </View>
      <AppText weight="regular" size={12} style={styles.reviewSectionLabel}>
        Rate our service
      </AppText>
      <ReviewOptionsRow
        selectedRating={rating}
        onSelect={selected =>
          setRating(current => (current === selected ? 0 : selected))
        }
      />

      <View style={styles.reviewCommentBox}>
        <AppText weight="regular" size={10} style={styles.reviewCommentLabel}>
          Give your Comments
        </AppText>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholderTextColor={COLORS.borderGrey}
          multiline
          textAlignVertical="top"
          style={styles.reviewCommentInput}
        />
      </View>

      <View style={styles.staffReviewsList}>
        {staffs.map(staff => (
          <StaffReviewRow
            key={staff.staffId}
            name={staff.staffName}
            rating={staffRatings[staff.staffId] ?? 0}
            onRatingChange={value =>
              setStaffRatings(current => ({
                ...current,
                [staff.staffId]: value,
              }))
            }
          />
        ))}
      </View>

      <Pressable
        style={[
          styles.reviewSubmitButton,
          isBusy && styles.reviewSubmitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={isBusy}
      >
        <AppText weight="regular" size={12} style={styles.reviewSubmitText}>
          {isBusy ? 'Submitting...' : 'Submit'}
        </AppText>
      </Pressable>
    </View>
  );
};
