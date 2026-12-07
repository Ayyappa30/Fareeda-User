export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

/** Top-level split above the status tabs: package bookings vs quotations. */
export type BookingType = 'package' | 'quotation';

export const BOOKING_TYPE_TABS: Array<{ key: BookingType; label: string }> = [
  { key: 'package', label: 'Package Bookings' },
  { key: 'quotation', label: 'Quotations' },
];

export const BOOKING_TABS: Array<{ key: BookingStatus; label: string }> = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export type BookingCard = {
  id: string;
  status: BookingStatus;
  isStaffOnTheWay?: boolean;
  slotLabel: string;
  slotTiming: string;
  orderNumber: string;
  price: string;
  packageCount: string;
  serviceCount: string;
  services: string[];
  summary: Record<BookingStatus, string>;
  assignedStaffs?: string[];
  contactNumber?: string;
};

export const BOOKINGS_DATA: BookingCard[] = [
  {
    id: 'ord-802',
    status: 'upcoming',
    isStaffOnTheWay: true,
    slotLabel: 'Upcoming booked slot',
    slotTiming: '13-Wed | 4-5PM',
    orderNumber: 'Order #ORD-802',
    price: 'AED 1640',
    packageCount: '3 - Packages',
    serviceCount: '2 - Services',
    services: [
      'Kitchen Cleaning',
      'Sofa & Upholstery Cleaning',
      'Bathroom Cockroaches control',
    ],
    assignedStaffs: ['Victor', 'Jackson', 'joseh', 'Mike'],
    contactNumber: '+971 50 000 0000',
    summary: {
      upcoming: '1 - Upcoming',
      completed: '1 - Completed',
      cancelled: '1 - Cancelled',
    },
  },
  {
    id: 'ord-805',
    status: 'upcoming',
    slotLabel: 'Upcoming booked slot',
    slotTiming: '15-Fri | 11AM-12PM',
    orderNumber: 'Order #ORD-805',
    price: 'AED 1220',
    packageCount: '2 - Packages',
    serviceCount: '3 - Services',
    services: [
      'Bathroom Deep Cleaning',
      'Floor Polishing',
      'AC Filter Cleaning',
    ],
    summary: {
      upcoming: '2 - Upcoming',
      completed: '1 - Completed',
      cancelled: '0 - Cancelled',
    },
  },
  {
    id: 'ord-808',
    status: 'upcoming',
    slotLabel: 'Upcoming booked slot',
    slotTiming: '18-Mon | 2-3PM',
    orderNumber: 'Order #ORD-808',
    price: 'AED 860',
    packageCount: '1 - Packages',
    serviceCount: '2 - Services',
    services: ['Bedroom Cleaning', 'Curtain Dust Removal'],
    summary: {
      upcoming: '3 - Upcoming',
      completed: '1 - Completed',
      cancelled: '0 - Cancelled',
    },
  },
  {
    id: 'ord-803',
    status: 'completed',
    slotLabel: 'Completed on',
    slotTiming: '10-Sat | 1-2PM',
    orderNumber: 'Order #ORD-803',
    price: 'AED 920',
    packageCount: '2 - Packages',
    serviceCount: '4 - Services',
    services: ['Deep Kitchen Cleaning', 'Mattress Sanitizing', 'Floor Mopping'],
    summary: {
      upcoming: '0 - Upcoming',
      completed: '2 - Completed',
      cancelled: '0 - Cancelled',
    },
  },
  {
    id: 'ord-806',
    status: 'completed',
    slotLabel: 'Completed on',
    slotTiming: '12-Mon | 3-4PM',
    orderNumber: 'Order #ORD-806',
    price: 'AED 1500',
    packageCount: '3 - Packages',
    serviceCount: '2 - Services',
    services: ['Villa Cleaning', 'Window Cleaning'],
    summary: {
      upcoming: '0 - Upcoming',
      completed: '3 - Completed',
      cancelled: '0 - Cancelled',
    },
  },
  {
    id: 'ord-809',
    status: 'completed',
    slotLabel: 'Completed on',
    slotTiming: '17-Sun | 8-9AM',
    orderNumber: 'Order #ORD-809',
    price: 'AED 640',
    packageCount: '1 - Packages',
    serviceCount: '1 - Services',
    services: ['Upholstery Shampooing'],
    summary: {
      upcoming: '0 - Upcoming',
      completed: '4 - Completed',
      cancelled: '0 - Cancelled',
    },
  },
  {
    id: 'ord-804',
    status: 'cancelled',
    slotLabel: 'Cancelled slot',
    slotTiming: '08-Thu | 9-10AM',
    orderNumber: 'Order #ORD-804',
    price: 'AED 480',
    packageCount: '1 - Packages',
    serviceCount: '1 - Services',
    services: ['AC Filter Cleaning'],
    summary: {
      upcoming: '0 - Upcoming',
      completed: '0 - Completed',
      cancelled: '1 - Cancelled',
    },
  },
  {
    id: 'ord-807',
    status: 'cancelled',
    slotLabel: 'Cancelled slot',
    slotTiming: '14-Tue | 6-7PM',
    orderNumber: 'Order #ORD-807',
    price: 'AED 710',
    packageCount: '2 - Packages',
    serviceCount: '2 - Services',
    services: ['Pest Control', 'Kitchen Degreasing'],
    summary: {
      upcoming: '0 - Upcoming',
      completed: '0 - Completed',
      cancelled: '2 - Cancelled',
    },
  },
];
