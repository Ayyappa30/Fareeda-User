import React from 'react';

import { showToast } from '../../components/toastMessage';
import { dubaiNow } from '../../components/selectSlotSheet/schedule';
import type { SelectedSlot } from '../../components/selectSlotSheet';
import type { CartService } from '../cart/components';
import type { PriceSummaryDetails } from './types';
import type {
  QuotationBookingInvoice,
  QuotationBookingSlot,
} from './useQuotationBookingDetail';
import type {
  QuotationRescheduleConfirmationPreview,
  QuotationReschedulePreview,
  QuotationRescheduleResult,
  QuotationRescheduleWindow,
} from './useQuotationBookingActions';

/** How far ahead a slot can be moved; the API sends no availability window. */
const DATE_OPTION_COUNT = 90;
/** The working day a moved slot has to fit inside. */
const DAY_START_HOUR = 8;
const DAY_END_HOUR = 23;

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const pad = (value: number) => String(value).padStart(2, '0');

const formatAmount = (amount: number, currency = 'AED') =>
  `${currency} ${Number(amount ?? 0).toFixed(2)}`;

/** "16:00:00" -> "4PM" */
const toHourLabel = (time: string) => {
  const hour = Number((time ?? '').split(':')[0]) % 24;

  if (Number.isNaN(hour)) {
    return '';
  }

  return `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'AM' : 'PM'}`;
};

const toMinutes = (time: string) => {
  const [hours, minutes] = (time ?? '').split(':').map(Number);

  return (hours ?? 0) * 60 + (minutes ?? 0);
};

/** The API documents the request as "09:00", so seconds are trimmed. */
const toApiTime = (time: string) => (time ?? '').slice(0, 5);

/** "2026-09-18" + times -> "18/09 | 4PM - 5PM" for the comparison banners. */
const toSlotText = (slotDate: string, startTime: string, endTime: string) => {
  const [, month, day] = (slotDate ?? '').split('-');

  return `${day}/${month} | ${toHourLabel(startTime)} - ${toHourLabel(
    endTime,
  )}`;
};

/**
 * Dates the slot can move to, in the shape SlotSelection reads. Built from
 * Dubai's day so a phone in another timezone offers the same window.
 */
const buildAvailableDates = () => {
  const from = dubaiNow();

  return Array.from({ length: DATE_OPTION_COUNT }, (_, index) => {
    const date = new Date(
      Date.UTC(
        from.getUTCFullYear(),
        from.getUTCMonth(),
        from.getUTCDate() + index,
      ),
    );

    return {
      date: `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
        date.getUTCDate(),
      )}`,
    };
  });
};

/** The preview in the shape the shared PriceSummaryCard renders. */
const toRescheduleCharges = (
  preview: Partial<QuotationReschedulePreview> | null,
): PriceSummaryDetails => {
  const currency = preview?.currency ?? 'AED';
  const isChargeable =
    Boolean(preview?.chargeApplicable) &&
    Number(preview?.totalPayable ?? 0) > 0;

  return {
    title: 'Reschedule Charges',
    lines: isChargeable
      ? [
          {
            label: 'Reschedule charge',
            // `chargeAmount` is the order-side name for the same figure; the
            // confirmation preview sends that one.
            value: formatAmount(
              preview?.rescheduleCharge ?? preview?.chargeAmount ?? 0,
              currency,
            ),
          },
          {
            label: 'Service fee',
            value: formatAmount(preview?.serviceFee ?? 0, currency),
          },
        ]
      : [
          {
            label: 'Reschedule charge',
            value: 'Free',
            // Shared across both product lines, so it explains why the next
            // move may not be free.
            // note: `Reschedule ${
            //   (preview?.currentRescheduleCount ?? 0) + 1
            // } on this account`,
          },
        ],
    totalLabel: 'Total amount',
    totalValue: isChargeable
      ? formatAmount(preview?.totalPayable ?? 0, currency)
      : 'Free',
  };
};

type Step = 'idle' | 'intent' | 'picking' | 'confirming';

/**
 * Drives a quotation slot through the same three steps the package flow uses —
 * confirm intent, pick a new slot, confirm and pay — so both product lines
 * share one set of sheets.
 */
export const useQuotationReschedule = ({
  serviceName,
  invoices,
  fetchReschedulePreview,
  fetchConfirmationPreview,
  requestRescheduleSlot,
  onRescheduled,
}: {
  serviceName: string;
  /** Slots are nested under the invoice that sold them. */
  invoices: QuotationBookingInvoice[];
  fetchReschedulePreview: (
    invoiceId: number,
  ) => Promise<QuotationReschedulePreview | null>;
  fetchConfirmationPreview: (
    invoiceId: number,
    slots: QuotationRescheduleWindow[],
  ) => Promise<QuotationRescheduleConfirmationPreview | null>;
  requestRescheduleSlot: (
    invoiceId: number,
    slots: QuotationRescheduleWindow[],
  ) => Promise<QuotationRescheduleResult | null>;
  onRescheduled: () => void;
}) => {
  const [step, setStep] = React.useState<Step>('idle');
  const [slot, setSlot] = React.useState<QuotationBookingSlot | null>(null);
  // The invoice the tapped slot belongs to — pricing and the schedule replace
  // are both keyed by invoice, not by the individual slot.
  const [invoiceId, setInvoiceId] = React.useState<number | null>(null);
  // The invoice's whole current schedule, shown above the picker as "Booked
  // slot" — not just the one window being moved.
  const [invoiceSlots, setInvoiceSlots] = React.useState<
    QuotationBookingSlot[]
  >([]);
  const [preview, setPreview] =
    React.useState<QuotationReschedulePreview | null>(null);
  // The server's view of the exact schedule the user picked: its own item
  // summary and the charges for it, which can differ from the opening
  // preview's.
  const [confirmation, setConfirmation] =
    React.useState<QuotationRescheduleConfirmationPreview | null>(null);
  // The complete new schedule picked in step 2 — a long job spans more than
  // one day, so this is every window, not just the first.
  const [pendingSlots, setPendingSlots] = React.useState<SelectedSlot[]>([]);
  const [policyExpanded, setPolicyExpanded] = React.useState(false);
  const [confirmPolicyExpanded, setConfirmPolicyExpanded] =
    React.useState(false);
  const [isConfirming, setIsConfirming] = React.useState(false);

  const availableDates = React.useMemo(() => buildAvailableDates(), []);

  // The item's total booked duration, not just the tapped slot's own window —
  // a multi-day item spreads its hours across several slots, and the whole
  // invoice's schedule is what a reschedule replaces.
  const durationHours = React.useMemo(() => {
    const totalSlotHours = invoiceSlots.reduce(
      (total, entry) =>
        total +
        Math.max(
          Math.round((toMinutes(entry.endTime) - toMinutes(entry.startTime)) / 60),
          0,
        ),
      0,
    );

    if (totalSlotHours > 0) {
      return totalSlotHours;
    }

    return slot
      ? Math.max(
          Math.round(
            (toMinutes(slot.endTime) - toMinutes(slot.startTime)) / 60,
          ),
          1,
        )
      : 0;
  }, [slot, invoiceSlots]);

  /**
   * The whole working day, 8 AM to 11 PM. The sheet greys out the starts that
   * cannot hold this slot's length rather than hiding them, so the row reads
   * the same here as it does in the chat flow.
   */
  const startTimes = React.useMemo(
    () =>
      Array.from(
        { length: DAY_END_HOUR - DAY_START_HOUR + 1 },
        (_, index) => DAY_START_HOUR + index,
      ).map(hour => ({
        id: `time-${hour}`,
        label: `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? 'AM' : 'PM'}`,
        startTime: `${pad(hour)}:00`,
        endTime: `${pad(hour + 1)}:00`,
      })),
    [],
  );

  /** The dates the sheet pages through, in its own option shape. */
  const dateOptions = React.useMemo(
    () =>
      availableDates.map(entry => {
        const [year, month, day] = entry.date.split('-').map(Number);

        return {
          id: `date-${entry.date}`,
          date: `${pad(day)}/${pad(month)}`,
          day: DAY_NAMES[new Date(year, month - 1, day).getDay()] ?? '',
          value: entry.date,
        };
      }),
    [availableDates],
  );

  /**
   * The sheets render a CartService card, and its figures live on the invoice
   * that sold this slot — the booking's own payload has no per-slot summary.
   * The slot's length stays the duration, since a move must keep it.
   */
  const service = React.useMemo<CartService | null>(() => {
    if (!slot) {
      return null;
    }

    const hours = Math.max(
      Math.round((toMinutes(slot.endTime) - toMinutes(slot.startTime)) / 60),
      1,
    );

    // Once the window has been checked, the server names the item this slot
    // belongs to — the booking payload cannot tell which of an invoice's items
    // a slot sold.
    const confirmed = confirmation?.item;

    if (confirmed) {
      const confirmedProperty = confirmed.variableName ?? '';

      return {
        id: String(slot.slotId),
        title: confirmed.itemName ?? serviceName,
        category: confirmation?.serviceName ?? serviceName,
        price: confirmed.servicePrice
          ? formatAmount(confirmed.servicePrice, confirmed.currency)
          : '',
        oldPrice: '',
        property: confirmedProperty,
        hasPropertyType: Boolean(confirmedProperty),
        staff: confirmed.staffCount ? `${confirmed.staffCount} staffs` : '',
        staffCount: confirmed.staffCount ?? 0,
        duration: `${confirmed.durationHours ?? hours} - Hour`,
      };
    }

    const invoice = invoices.find(entry =>
      entry.slots?.some(entrySlot => entrySlot.slotId === slot.slotId),
    );
    const items = invoice?.items ?? [];
    const staffCount = items.reduce(
      (total, item) => total + (item.staffCount ?? 0),
      0,
    );
    const property = items[0]?.variableName ?? '';

    return {
      id: String(slot.slotId),
      // The invoice's line items name the work; the service names the category.
      title:
        items
          .map(item => item.itemName?.trim())
          .filter(Boolean)
          .join(', ') || serviceName,
      category: serviceName,
      price: invoice ? formatAmount(invoice.totalAmount, invoice.currency) : '',
      oldPrice: '',
      property,
      // The property pill is hidden unless this is set.
      hasPropertyType: Boolean(property),
      staff: staffCount ? `${staffCount} staffs` : '',
      staffCount,
      // The item's total booked duration, not just this one slot's window —
      // a multi-day item spreads its hours across several slots.
      duration: `${items[0]?.durationHours ?? hours} - Hour`,
    };
  }, [slot, invoices, serviceName, confirmation]);

  const reset = React.useCallback(() => {
    setStep('idle');
    setSlot(null);
    setInvoiceId(null);
    setInvoiceSlots([]);
    setPreview(null);
    setConfirmation(null);
    setPendingSlots([]);
    setPolicyExpanded(false);
    setConfirmPolicyExpanded(false);
  }, []);

  /**
   * Step 1 — the charge is known before the date picker opens. Returns whether
   * the flow may proceed, so the caller can present the sheet straight from the
   * press handler rather than through an effect.
   */
  const start = React.useCallback(
    async (target: QuotationBookingSlot) => {
      // The charge is priced per invoice, so the tapped slot is traced back to
      // the invoice that sold it.
      const invoice = invoices.find(entry =>
        entry.slots?.some(entrySlot => entrySlot.slotId === target.slotId),
      );
      const resolvedInvoiceId = invoice?.invoiceId ?? invoice?.id;

      if (resolvedInvoiceId === undefined || resolvedInvoiceId === null) {
        console.log(
          'QUOTATION_RESCHEDULE_PREVIEW_SKIPPED ===> no invoice id on',
          invoice?.invoiceNumber,
        );
        showToast('error', 'This slot cannot be rescheduled right now', '');
        return false;
      }

      const result = await fetchReschedulePreview(resolvedInvoiceId);

      // The call failed; fetchReschedulePreview has already said why.
      if (!result) {
        return false;
      }

      // Only an explicit refusal stops the flow. Treating a missing `allowed`
      // as "no" would silently swallow the tap, and the confirmation step
      // re-checks with the server before anything is committed anyway.
      // `cta` says the same thing in the order-side vocabulary: anything other
      // than RESCHEDULE means support has to do it.
      if (result.allowed === false || result.cta === 'CONTACT_US') {
        showToast(
          'error',
          result.reason ?? 'This slot can no longer be rescheduled',
          '',
        );
        return false;
      }

      setSlot(target);
      setInvoiceId(Number(resolvedInvoiceId));
      setInvoiceSlots(invoice?.slots ?? []);
      setPreview(result);
      setStep('intent');

      return true;
    },
    [invoices, fetchReschedulePreview],
  );

  const confirmIntent = React.useCallback(() => setStep('picking'), []);

  /**
   * The sheet also dismisses when it advances to the picker, so only a dismiss
   * while still on the intent step means the user backed out.
   */
  const dismissIntent = React.useCallback(
    () => setStep(current => (current === 'intent' ? 'idle' : current)),
    [],
  );

  /**
   * Step 2 — checks the whole picked schedule before anything is committed.
   * `picked` is already the job's complete run (the sheet spreads it across
   * as many days as its total hours need), so every window goes to the
   * server, not just the first.
   */
  const confirmSlotSelection = React.useCallback(
    async (picked: SelectedSlot[]) => {
      if (!slot || !picked.length || invoiceId === null) {
        return;
      }

      const slots: QuotationRescheduleWindow[] = picked.map(entry => ({
        slotDate: entry.slotDate,
        startTime: toApiTime(entry.startTime),
        endTime: toApiTime(entry.endTime),
      }));

      const checked = await fetchConfirmationPreview(invoiceId, slots);

      if (!checked) {
        return;
      }

      setConfirmation(checked);
      setPendingSlots(picked);
      setStep('confirming');
    },
    [slot, invoiceId, fetchConfirmationPreview],
  );

  /** The picked schedule, in the shape both the commit and its payment
   * intent send — identical body to the confirmation preview. */
  const pendingWindows = React.useMemo<QuotationRescheduleWindow[]>(
    () =>
      pendingSlots.map(entry => ({
        slotDate: entry.slotDate,
        startTime: toApiTime(entry.startTime),
        endTime: toApiTime(entry.endTime),
      })),
    [pendingSlots],
  );

  /** Step 3, free move — applied immediately. */
  const submit = React.useCallback(async () => {
    if (!pendingWindows.length || invoiceId === null) {
      return;
    }

    setIsConfirming(true);

    try {
      const result = await requestRescheduleSlot(invoiceId, pendingWindows);

      if (!result) {
        return;
      }

      // The free path is the only one that reaches here, but policy can change
      // between the preview and the move — the slot has NOT moved when the
      // server asks for a payment.
      if (result.paymentRequired) {
        showToast(
          'error',
          'This move now needs a payment. Please pick the slot again.',
          '',
        );
        reset();
        onRescheduled();
        return;
      }

      const formatted = result.newSlots
        ?.map(entry => entry.formattedSlot)
        .filter(Boolean)
        .join(', ');

      showToast(
        'success',
        formatted ? `Slot rescheduled to ${formatted}` : 'Slot rescheduled',
        '',
      );
      reset();
      onRescheduled();
    } finally {
      setIsConfirming(false);
    }
  }, [invoiceId, pendingWindows, requestRescheduleSlot, onRescheduled, reset]);

  /**
   * Step 3, chargeable move — the PATCH mints the intent, and the shared
   * StripePayment button presents the sheet with the secret it returns.
   */
  const getPaymentClientSecret = React.useCallback(async () => {
    if (!pendingWindows.length || invoiceId === null) {
      throw new Error('Pick a slot first');
    }

    const result = await requestRescheduleSlot(invoiceId, pendingWindows);

    if (!result?.clientSecret) {
      throw new Error('Payment could not be started');
    }

    return result.clientSecret;
  }, [invoiceId, pendingWindows, requestRescheduleSlot]);

  const handlePaymentSuccess = React.useCallback(() => {
    // The slot moves when the webhook settles, so the booking is re-read
    // rather than trusting the response's dates.
    showToast(
      'success',
      'Payment submitted. The slot moves once it is confirmed.',
      '',
    );
    reset();
    onRescheduled();
  }, [onRescheduled, reset]);

  const handlePaymentError = React.useCallback((error: any) => {
    showToast(
      'error',
      error?.message ?? 'The payment could not be completed',
      '',
    );
  }, []);

  // The invoice's current schedule, oldest first, shown as "Booked slot"
  // while a new window is being picked.
  const bookedSlots = React.useMemo<SelectedSlot[]>(
    () =>
      [...invoiceSlots]
        .sort((a, b) =>
          a.slotDate !== b.slotDate
            ? a.slotDate.localeCompare(b.slotDate)
            : toMinutes(a.startTime) - toMinutes(b.startTime),
        )
        .map(entry => ({
          slotDate: entry.slotDate,
          startTime: entry.startTime,
          endTime: entry.endTime,
        })),
    [invoiceSlots],
  );

  // The confirmation preview prices the exact window; until it has run, the
  // opening preview is the best the app has.
  const activeCharges = confirmation?.charges ?? preview;
  const charges = React.useMemo(
    () => toRescheduleCharges(activeCharges),
    [activeCharges],
  );
  const requiresPayment =
    Boolean(activeCharges?.chargeApplicable) &&
    Number(activeCharges?.totalPayable ?? 0) > 0;

  return {
    // Which sheet is open.
    isIntentVisible: step === 'intent',
    isPickerVisible: step === 'picking',
    isConfirmVisible: step === 'confirming',

    service,
    // What the slot sheet needs to render the picker.
    dateOptions,
    startTimes,
    durationHours,
    bookedSlots,
    charges,
    requiresPayment,
    payAmount: activeCharges?.totalPayable ?? 0,
    isConfirming,
    policyExpanded,
    setPolicyExpanded,
    confirmPolicyExpanded,
    setConfirmPolicyExpanded,

    // The confirm sheet renders both schedules as slot cards. The
    // confirmation preview's own `previousSlots` is the invoice's full
    // current schedule; `bookedSlots` is the same list, read before that
    // call has run.
    oldSlots: confirmation?.previousSlots?.length
      ? confirmation.previousSlots
      : bookedSlots,
    newSlots: pendingSlots,

    currentSlotText: slot
      ? toSlotText(slot.slotDate, slot.startTime, slot.endTime)
      : '',
    newSlotText: pendingSlots[0]
      ? toSlotText(
          pendingSlots[0].slotDate,
          pendingSlots[0].startTime,
          pendingSlots[0].endTime,
        )
      : '',

    start,
    confirmIntent,
    dismissIntent,
    confirmSlotSelection,
    submit,
    getPaymentClientSecret,
    handlePaymentSuccess,
    handlePaymentError,
    backToPicker: React.useCallback(() => setStep('picking'), []),
    cancel: reset,
  };
};
