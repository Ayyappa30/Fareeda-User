import type { SelectedSlot } from './index';

/** The business day the work can be scheduled inside. */
export const DAY_START_TIME = '08:00';
export const DAY_END_TIME = '23:00';
/** The slots API rejects more than 30 entries. */
export const MAX_SCHEDULE_DAYS = 30;

/**
 * Dubai is UTC+4 all year and never observes DST, so a fixed offset is exact.
 * Reading the shifted date's UTC parts then gives Dubai wall-clock time
 * whatever timezone the device is set to.
 */
const DUBAI_OFFSET_MINUTES = 4 * 60;

/** A slot must start more than this far ahead to still be bookable. */
export const BOOKING_LEAD_MINUTES = 30;

export const dubaiNow = () =>
  new Date(Date.now() + DUBAI_OFFSET_MINUTES * 60 * 1000);

/** The Dubai calendar day as YYYY-MM-DD. */
export const dubaiDateKey = (date = dubaiNow()) =>
  `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;

/**
 * True while the slot is far enough ahead to book. Seconds count, so at
 * 16:29:59 the 17:00 slot still qualifies (30m 1s away) and at 16:30:00 it no
 * longer does — the next bookable start is 18:00.
 */
export const isSlotBookable = (slotDate: string, startTime: string) => {
  const now = dubaiNow();
  const today = dubaiDateKey(now);

  if (slotDate !== today) {
    // Lexicographic on YYYY-MM-DD is chronological.
    return slotDate > today;
  }

  const minutesNow =
    now.getUTCHours() * 60 + now.getUTCMinutes() + now.getUTCSeconds() / 60;

  return toMinutes(startTime) - minutesNow > BOOKING_LEAD_MINUTES;
};

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + (minutes ?? 0);
};

const pad = (value: number) => String(value).padStart(2, '0');

const toTimeString = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

const toDateString = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * Spreads the job's hours from the chosen start, filling each working day and
 * carrying the remainder to the next. The customer picks only the first day's
 * start time; every following day begins at DAY_START_TIME.
 *
 * 20 hours from 16:00 with an 08:00-23:00 day becomes
 * [16:00-23:00 (7h), next day 08:00-21:00 (13h)].
 */
export const buildSlotSchedule = ({
  startDate,
  startTime,
  totalHours,
  dayStartTime = DAY_START_TIME,
  dayEndTime = DAY_END_TIME,
  maxDays = MAX_SCHEDULE_DAYS,
}: {
  /** YYYY-MM-DD */
  startDate: string;
  /** HH:mm */
  startTime: string;
  totalHours: number;
  dayStartTime?: string;
  dayEndTime?: string;
  maxDays?: number;
}): SelectedSlot[] => {
  const slots: SelectedSlot[] = [];
  const dayStart = toMinutes(dayStartTime);
  const dayEnd = toMinutes(dayEndTime);

  let remaining = Math.round(totalHours * 60);

  if (remaining <= 0 || dayEnd <= dayStart) {
    return slots;
  }

  // Parsed from parts rather than Date(string) so the local day is preserved.
  const [year, month, day] = startDate.split('-').map(Number);
  const cursor = new Date(year, (month ?? 1) - 1, day ?? 1);
  let windowStart = toMinutes(startTime);

  while (remaining > 0 && slots.length < maxDays) {
    const available = dayEnd - windowStart;

    if (available > 0) {
      const used = Math.min(available, remaining);

      slots.push({
        slotDate: toDateString(cursor),
        startTime: toTimeString(windowStart),
        endTime: toTimeString(windowStart + used),
      });

      remaining -= used;
    }

    // Every day after the first starts at the beginning of the window.
    cursor.setDate(cursor.getDate() + 1);
    windowStart = dayStart;
  }

  return slots;
};

/** Hours a schedule covers, for showing against the invoice's own total. */
export const scheduleTotalHours = (slots: SelectedSlot[]) =>
  slots.reduce(
    (total, slot) =>
      total + (toMinutes(slot.endTime) - toMinutes(slot.startTime)) / 60,
    0,
  );
