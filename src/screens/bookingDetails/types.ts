export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type TimelineState = 'done' | 'active' | 'pending' | 'cancelled';

export type TimelineStep = {
  label: string;
  state: TimelineState;
  badge?: string;
};

export type MaterialItem = {
  product: string;
  imageKey: string;
  /** Empty when the API sends no quantity — the row is then hidden. */
  quantity: string;
  /** Unit for `quantity`, e.g. "L". Optional even when a quantity exists. */
  unit: string;
};

export type ReviewStaffRating = {
  staffId?: string | number;
  name?: string;
  rating?: number;
  comment?: string;
};

export type AssignedStaffItem = {
  name: string;
  staffId?: string | number;
  image?: string;
  rating?: number;
  jobsCount?: number;
  phone?: string;
  contactEnabled?: boolean;
};

export type BookingSlotItem = {
  id: string;
  slotDate?: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  current?: boolean;
  /**
   * Per-visit reschedule flag from the API. Undefined when the response
   * predates it, in which case the status heuristic decides instead.
   */
  canReschedule?: boolean;
  assignedStaffs?: AssignedStaffItem[];
  /** Charged for this visit although nobody served it (status stays
   * CANCELLED) — within-2-hours cancellation or an unassigned visit whose
   * time passed. */
  billedAsConsumed?: boolean;
  /** The subscription's 49-day reschedule window closed before this visit
   * was served — lost, not refunded, and never reschedulable. */
  expired?: boolean;
};

export type PriceSummaryLine = {
  label: string;
  value: string;
  oldValue?: string;
  valueStyle?: 'default' | 'muted' | 'strong';
  /** Small caption rendered under the row, e.g. the monthly-subscription note. */
  note?: string;
};

export type PriceSummaryDetails = {
  title: string;
  lines: PriceSummaryLine[];
  totalLabel: string;
  totalValue: string;
};

/** Refund progress reported per package on a cancelled booking. */
export type CancellationRefundDetails = {
  refundStatus?: string;
  refund?: { status?: string };
};

export type RefundServiceLine = {
  name: string;
  price: string;
  cancellationCharge: string;
  serviceFee: string;
  refundLabel: string;
  refundAmount: string;
};

export type RefundDetails = {
  services: RefundServiceLine[];
  totalLabel: string;
  totalValue: string;
};

export type ReschedulePricingSlotWindow = {
  slotDate: string;
  startTime: string;
  endTime: string;
};

export type ReschedulePricingLine = {
  name: string;
  oldSlot: string;
  newSlot: string;
  /** The invoice's complete previous/new schedule — when given, the card
   * renders every date instead of the single `oldSlot`/`newSlot` line. A
   * package reschedule is always one visit, so it never sets these. */
  oldSlots?: ReschedulePricingSlotWindow[];
  newSlots?: ReschedulePricingSlotWindow[];
  rescheduleCharge: string;
  serviceFee: string;
  totalLabel: string;
  totalValue: string;
};

export type RescheduleSlotPricing = {
  services: ReschedulePricingLine[];
  totalLabel: string;
  totalValue: string;
};

export type BookingPackageCard = {
  id: string;
  packageId?: string | number;
  slotId?: string | number;
  title: string;
  tag: string;
  status: 'inProgress' | 'completed';
  timeline: TimelineStep[];
  assignedStaffs?: AssignedStaffItem[];
  slotLabel: string;
  slotTiming: string;
  stats: string[];
  materials: MaterialItem[];
  rating?: string;
  slots?: BookingSlotItem[];
  isMonthlySubscription?: boolean;
  canCancel?: boolean;
  canReschedule?: boolean;
  currentSlot?: any;
  durationHours?: number;
  liveTrackingEnabled?: boolean;
  initialEtaLabel?: string;
  initialStaffCoordinate?: Coordinate | null;
  initialCustomerCoordinate?: Coordinate | null;
  currentTimelineStatus?: string;
  shouldHideCallButton?: boolean;
  staffCount?: number;
  materialType?: boolean;
  canReview?: boolean;
  review?: any;
  reviewSubmitted?: boolean;
  reviewRating?: number;
  reviewComment?: string;
  reviewStaffRatings?: ReviewStaffRating[];
  categoryName?: string;
  actualPrice?: number;
  ourPrice?: number;
  variableName?: string;
  /** Drives the refund steps on the cancelled timeline. */
  cancellationDetails?: CancellationRefundDetails;
};
