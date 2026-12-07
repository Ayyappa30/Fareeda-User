import type {
  QuotationLineItem,
  QuotationSummaryItem,
} from '../../components/quotationInvoiceCard';
import type {
  SlotDateOption,
  SlotServiceItem,
  SlotTimeOption,
} from '../../components/selectSlotSheet';
import { dubaiNow } from '../../components/selectSlotSheet/schedule';
import type { ChatInvoice, ChatSiteVisit } from './useQuoteChat';

const CURRENCY = 'AED';

/** "2026-09-24" -> "24-09-2026" */
export const toDisplayDate = (isoDate: string) => {
  const [year, month, day] = (isoDate ?? '').split('-');

  return year && month && day ? `${day}-${month}-${year}` : '';
};

/** "08:00:00" -> "08:00 AM" */
export const toDisplayTime = (time: string) => {
  const [rawHour, minute] = (time ?? '').split(':');
  const hour = Number(rawHour);

  if (Number.isNaN(hour)) {
    return '';
  }

  const suffix = hour < 12 ? 'AM' : 'PM';
  const display = hour % 12 === 0 ? 12 : hour % 12;

  return `${String(display).padStart(2, '0')}:${minute ?? '00'} ${suffix}`;
};

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Chat timestamps arrive without a zone ("2026-09-08T08:53:07.977442"), so the
 * engine reads them as local time — which is what the server sends.
 */
const toDate = (createdAt: string) => {
  const date = new Date(createdAt);

  return Number.isNaN(date.getTime()) ? null : date;
};

/** "2026-09-08T08:53:07" -> "8:53 am" */
export const chatTimeLabel = (createdAt: string) => {
  const date = toDate(createdAt);

  if (!date) {
    return '';
  }

  const hours = date.getHours();
  const display = hours % 12 === 0 ? 12 : hours % 12;

  return `${display}:${String(date.getMinutes()).padStart(2, '0')} ${
    hours < 12 ? 'am' : 'pm'
  }`;
};

/** "Today", "Yesterday", or "8 Sep 2026" for anything older. */
export const chatDayLabel = (createdAt: string) => {
  const date = toDate(createdAt);

  if (!date) {
    return '';
  }

  // Compared at midnight so the gap is whole days, not elapsed hours.
  const midnight = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysApart = Math.round(
    (today.getTime() - midnight.getTime()) / MS_PER_DAY,
  );

  if (daysApart === 0) {
    return 'Today';
  }

  if (daysApart === 1) {
    return 'Yesterday';
  }

  return `${date.getDate()} ${
    MONTH_LABELS[date.getMonth()]
  } ${date.getFullYear()}`;
};

/** True when both timestamps fall on the same calendar day. */
export const isSameChatDay = (a: string, b: string) => {
  const first = toDate(a);
  const second = toDate(b);

  if (!first || !second) {
    return false;
  }

  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
};

/**
 * "Customer selected 1 booking slot." -> "Selected 1 booking slot."
 * The thread belongs to the customer, so naming them in every event is noise.
 */
export const systemNoticeText = (body: string) => {
  const stripped = (body ?? '').replace(/^(the\s+)?customer\s+/i, '').trim();

  return stripped
    ? stripped.charAt(0).toUpperCase() + stripped.slice(1)
    : body ?? '';
};

/** "WAITING_FOR_PAYMENT" -> "Waiting for payment" */
export const humanize = (value: string) => {
  const words = (value ?? '').replace(/_/g, ' ').toLowerCase().trim();

  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const formatAmount = (amount: number) =>
  `${CURRENCY} ${Number(amount ?? 0).toFixed(2)}`;

/**
 * The action the server says is available decides the button's copy — and
 * whether there is a button at all. Once neither action applies (paid and
 * confirmed, or awaiting the other side), there is nothing left to do here.
 */
export const siteVisitCtaLabel = (visit: ChatSiteVisit) => {
  if (visit.availableAction === 'PAY_AND_CONFIRM') {
    return 'Pay & Confirm site visit';
  }

  if (visit.availableAction === 'CONFIRM_SLOT') {
    return 'Confirm site visit';
  }

  return undefined;
};

export const toSiteVisitCardProps = (visit: ChatSiteVisit) => ({
  status: humanize(visit.visitStatus),
  date: toDisplayDate(visit.visitDate),
  time: toDisplayTime(visit.visitTime),
  // The chat payload carries no staff list.
  staff: [],
  price: visit.paymentRequired ? formatAmount(visit.amount) : 'Free',
  ctaLabel: siteVisitCtaLabel(visit),
});

/** Each invoice item becomes one row of four priced columns. */
const toLineItem = (item: ChatInvoice['items'][number]): QuotationLineItem => ({
  id: String(item.id),
  name: item.itemName?.trim() ?? '',
  columns: [
    { label: item.variableName, price: formatAmount(item.variablePrice) },
    {
      label: `${item.staffCount} Staffs`,
      price: formatAmount(item.staffHourlyPrice),
    },
    {
      label: `${item.durationHours} Hours`,
      price: formatAmount(item.durationPrice),
    },
    { label: 'Material price', price: formatAmount(item.materialPrice) },
  ],
});

/** Price-summary row: the item's rate, with its material price beneath. */
const toSummaryItem = (
  item: ChatInvoice['items'][number],
): QuotationSummaryItem => ({
  id: String(item.id),
  name: item.itemName?.trim() ?? '',
  amount: formatAmount(item.itemRate),
  materialPrice: item.materialPrice
    ? formatAmount(item.materialPrice)
    : undefined,
});

/**
 * `PAY` means the slots are already settled, so the button pays directly;
 * anything else still needs a schedule chosen first.
 */
export const isDirectInvoicePayment = (invoice: ChatInvoice) =>
  invoice.availableAction === 'PAY';

export const invoiceCtaLabel = (invoice: ChatInvoice) =>
  isDirectInvoicePayment(invoice) ? 'Pay now' : 'Confirm Slot & Pay';

export const toInvoiceCardProps = (invoice: ChatInvoice, createdAt: string) => {
  const created = new Date(createdAt);
  const isValidDate = !Number.isNaN(created.getTime());

  return {
    quoteNumber: invoice.invoiceNumber,
    status: humanize(invoice.status),
    customerName: invoice.customerName,
    customerPhone: invoice.customerPhone,
    // toLocaleTimeString([]) took the device's default locale, which reads
    // 24-hour on plenty of devices — chatTimeLabel is what the rest of the
    // thread already uses and is always 12-hour with am/pm.
    invoiceTime: isValidDate ? chatTimeLabel(createdAt) : '',
    invoiceDate: isValidDate ? toDisplayDate(createdAt.split('T')[0]) : '',
    lineItems: invoice.items.map(toLineItem),
    summaryItems: invoice.items.map(toSummaryItem),
    subtotal: formatAmount(invoice.subtotalAmount),
    // A waived fee shows the original struck through beside "Free".
    serviceFee: invoice.serviceFee ? formatAmount(invoice.serviceFee) : 'Free',
    vatLabel: `VAT ${invoice.vatPercentage}%`,
    vatAmount: formatAmount(invoice.vatAmount),
    total: formatAmount(invoice.totalAmount),
    ctaLabel: invoiceCtaLabel(invoice),
  };
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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

const pad = (value: number) => String(value).padStart(2, '0');

/** The job's length is every line item's hours added together. */
export const invoiceTotalHours = (invoice: ChatInvoice) =>
  invoice.items.reduce((total, item) => total + (item.durationHours ?? 0), 0);

/** The slot sheet's service card is the invoice's own line items. */
export const toSlotServiceItems = (invoice: ChatInvoice): SlotServiceItem[] =>
  invoice.items.map(item => ({
    id: String(item.id),
    name: item.itemName?.trim() ?? '',
    propertyType: item.variableName,
    staff: `${item.staffCount} staffs`,
    duration: `${item.durationHours} - Hour`,
  }));

/**
 * Bookable dates start with today and run three months out. Built from Dubai's
 * calendar day rather than the device's, so a phone in another timezone offers
 * the same days. The invoice carries no availability, so the window is
 * generated locally until an endpoint supplies one; the sheet pages through it
 * a month at a time, and hours already past are filtered per day.
 */
export const buildSlotDateOptions = (
  count = 90,
  from = dubaiNow(),
): SlotDateOption[] =>
  Array.from({ length: count }, (_, index) => {
    // UTC arithmetic throughout: `from` is already shifted to Dubai, so its
    // UTC parts are Dubai's wall clock.
    const date = new Date(
      Date.UTC(
        from.getUTCFullYear(),
        from.getUTCMonth(),
        from.getUTCDate() + index,
      ),
    );
    const value = `${date.getUTCFullYear()}-${pad(
      date.getUTCMonth() + 1,
    )}-${pad(date.getUTCDate())}`;

    return {
      id: `date-${value}`,
      date: `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}`,
      day: DAY_NAMES[date.getUTCDay()],
      value,
    };
  });

/** 24 wraps to midnight, so the last window reads "11 PM - 12 AM". */
const toClockParts = (hour: number) => {
  const normalised = hour % 24;

  return {
    display: normalised % 12 === 0 ? 12 : normalised % 12,
    suffix: normalised < 12 ? 'AM' : 'PM',
    time: `${pad(normalised)}:00`,
  };
};

/**
 * One-hour windows; a run of adjacent chips forms a single slot.
 * 8 AM to 11 PM, matching DAY_START_TIME/DAY_END_TIME in the slot sheet.
 */
export const buildSlotTimeOptions = (
  startHour = 8,
  endHour = 23,
): SlotTimeOption[] =>
  Array.from({ length: endHour - startHour + 1 }, (_, index) => {
    const hour = startHour + index;
    const from = toClockParts(hour);
    const to = toClockParts(hour + 1);

    return {
      id: `time-${hour}`,
      label: `${from.display} ${from.suffix}`,
      startTime: from.time,
      endTime: to.time,
    };
  });

export const monthLabelFor = (dates: SlotDateOption[]) => {
  const first = dates[0]?.value;

  if (!first) {
    return '';
  }

  return MONTH_NAMES[Number(first.split('-')[1]) - 1] ?? '';
};
