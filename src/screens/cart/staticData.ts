export type CartTimeSlot = {
  label: string;
  hour: number;
  endHour?: number;
  startTime?: string;
  endTime?: string;
  isUnavailable?: boolean;
};

export const CART_CANCELLATION_POLICY_TITLE =
  'Cancellation, Refund & Rescheduling Policy';
export const CART_CANCELLATION_POLICY_SUBTITLE =
  'Clear, Simple, and Hassle-Free Policies';
export const CART_CANCELLATION_ONE_TIME_SERVICE_TITLE =
  'One-Time Service Bookings';
export const CART_CANCELLATION_MONTHLY_SERVICE_TITLE =
  'Monthly Subscription Services';
export const CART_CANCELLATION_MONTHLY_PURCHASE_TITLE =
  'Cancellation Policy for monthly purchase:';
export const CART_CANCELLATION_POLICY_LABEL = 'Cancellation Policy :';
export const CART_RESCHEDULING_POLICY_LABEL = 'Rescheduling Policy:';
export const CART_CANCELLATION_MINIMIZE_LABEL = 'Minimize';

export const CART_CANCELLATION_POLICY_BULLETS = [
  'Cancellation within the first 30 minutes after booking → Free.',
  'The very first cancellation of a package of the very first booking is completely free (AED 0).',
  'Cancellation more than 6 hours before the scheduled service → Free.',
  'Cancellation within 6 hours before the scheduled service time → 20% cancellation charge, with a minimum of AED 5 and a maximum of AED 15.',
  'Cancellation within 1 hour before the scheduled service time → 40% cancellation charge, with a minimum of AED 10 and a maximum of AED 30.',
];

export const CART_RESCHEDULING_POLICY_BULLETS = [
  'Rescheduling within the first 30 minutes after booking is free of charge.',
  'Rescheduling more than 2 hours before the scheduled service time is free of charge.',
  'Rescheduling requests made within 2 hours of the scheduled service time cannot be completed through the application. Please contact our support team for assistance.',
];

export const CART_MONTHLY_CANCELLATION_POLICY_BULLETS = [
  'Cancellation within the first 30 minutes after booking → Free.',
  "The customer's first-ever booking gets one package cancelled free.",
  'Cancellation more than 12 hours before the next scheduled visit → Free.',
  "Cancellation 2 to 12 hours before the next scheduled visit → 50% of one visit's price, capped at AED 40, plus 5% VAT.",
  'Cancellation within 2 hours of the next scheduled visit → no cancellation charge; that visit is charged in full instead and is not refunded.',
];

export const CART_MONTHLY_RESCHEDULING_POLICY_BULLETS = [
  'Rescheduling is currently available for one-time service bookings only.',
  'For assistance with subscription schedules, please contact our support team.',
  'Rescheduling requests made within 2 hours of the scheduled service time cannot be completed through the application. Please contact our support team for assistance.',
];

const UNAVAILABLE_SLOT_HOURS = [23];

const formatHourLabel = (hour: number) => {
  const normalizedHour = hour % 24;
  const period = normalizedHour >= 12 ? 'PM' : 'AM';
  const displayHour = normalizedHour % 12 || 12;

  return `${displayHour} ${period}`;
};

export const CART_TIME_SLOTS: CartTimeSlot[] = Array.from(
  { length: 16 },
  (_, index) => {
    const hour = 8 + index;

    return {
      hour,
      label: formatHourLabel(hour),
      isUnavailable: UNAVAILABLE_SLOT_HOURS.includes(hour),
    };
  },
);

export const formatCartTimeLabel = formatHourLabel;
