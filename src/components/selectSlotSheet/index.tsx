import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import AppText from '../appText';
import Button from '../button';
import ToastMessage from '../toastMessage';
import ServiceAttributePill from '../serviceAttributePill';
// The matched 14x14 pair the cart's month pager uses. `arrowLeft`/`arrowRight`
// in the barrel have 24x24 and 7x12 viewBoxes, so at one size they render at
// wildly different scales.
import ArrowLeftIcon from '../../assets/svg/arrow-left-black.svg';
import ArrowRightIcon from '../../assets/svg/arrow-right-black.svg';
import {
  calendar as CalendarIcon,
  closeSquare as CloseIcon,
  timer as TimerIcon,
} from '../../assets/svg';
import { buildSlotSchedule, DAY_END_TIME, isSlotBookable } from './schedule';
import { styles } from './styles';

export type SlotServiceItem = {
  id: string;
  name: string;
  propertyType: string;
  staff: string;
  duration: string;
};

export type SlotDateOption = {
  id: string;
  /** Shown on the first line of the pill, e.g. "16/09". */
  date: string;
  /** Shown on the second line, e.g. "Sun". */
  day: string;
  /** The calendar date the API needs, as YYYY-MM-DD. */
  value: string;
};

export type SlotTimeOption = {
  id: string;
  label: string;
  /** HH:mm — the window this option opens. */
  startTime: string;
  /** HH:mm — where it closes, so a run of options forms one window. */
  endTime: string;
};

/** One working window on one date, matching the booking-slots API. */
export type SelectedSlot = {
  slotDate: string;
  startTime: string;
  endTime: string;
};

export interface SelectSlotSheetProps {
  visible: boolean;
  onClose: () => void;
  categoryTag: string;
  services: SlotServiceItem[];
  /** The whole bookable window; the sheet pages through it by month. */
  dates: SlotDateOption[];
  times: SlotTimeOption[];
  /** The job's total hours, spread across days from the chosen start. */
  totalHours: number;
  /** Slots already held, shown above the picker when moving a booking. */
  bookedSlots?: SelectedSlot[];
  /** Overrides the footer button; a move is not always a payment. */
  confirmLabel?: string;
  onConfirm?: (slots: SelectedSlot[]) => void;
}

/** The date grid is laid out as columns of two, matching the design. */
const SUMMARY_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** "2026-09-08" -> "08/09" */
const toSummaryDate = (isoDate: string) => {
  const [, month, day] = isoDate.split('-');

  return `${day}/${month}`;
};

const toSummaryDay = (isoDate: string) => {
  const [year, month, day] = isoDate.split('-').map(Number);

  return SUMMARY_DAYS[new Date(year, month - 1, day).getDay()] ?? '';
};

/** "16:00" -> "4PM", matching the compact form the design uses. */
const toSummaryTime = (time: string) => {
  const hour = Number((time ?? '').split(':')[0]) % 24;

  if (Number.isNaN(hour)) {
    return '';
  }

  return `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'AM' : 'PM'}`;
};

const MONTH_LABELS = [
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

type MonthGroup = {
  key: string;
  label: string;
  dates: SlotDateOption[];
};

/**
 * The bookable window spans three months, so the grid shows one month at a
 * time and the chevrons step between them. Order follows `dates`, which is
 * already chronological.
 */
const toMonthGroups = (dates: SlotDateOption[]) => {
  const groups: MonthGroup[] = [];

  dates.forEach(date => {
    const [year, month] = date.value.split('-');
    const key = `${year}-${month}`;
    const last = groups[groups.length - 1];

    if (last?.key === key) {
      last.dates.push(date);
      return;
    }

    groups.push({
      key,
      label: MONTH_LABELS[Number(month) - 1] ?? '',
      dates: [date],
    });
  });

  return groups;
};

/** The date grid is laid out as columns of two, matching the design. */
const toDateColumns = (dates: SlotDateOption[]) => {
  const columns: SlotDateOption[][] = [];

  dates.forEach((date, index) => {
    const columnIndex = Math.floor(index / 2);
    columns[columnIndex] = [...(columns[columnIndex] ?? []), date];
  });

  return columns;
};

const SelectSlotSheet: React.FC<SelectSlotSheetProps> = ({
  visible,
  onClose,
  categoryTag,
  services,
  dates,
  times,
  totalHours,
  bookedSlots = [],
  confirmLabel = 'Confirm slot & pay now',
  onConfirm,
}) => {
  const [selectedDateId, setSelectedDateId] = useState<string | null>(null);
  const [selectedTimeId, setSelectedTimeId] = useState<string | null>(null);
  const [monthIndex, setMonthIndex] = useState(0);
  const [viewedDateValue, setViewedDateValue] = useState<string | null>(null);
  const dateScrollRef = useRef<ScrollView>(null);

  console.log('log:', bookedSlots);

  // The sheet stays mounted between openings, so a closed sheet must drop its
  // selection — otherwise it reopens showing the previous choice.
  useEffect(() => {
    if (!visible) {
      setSelectedDateId(null);
      setSelectedTimeId(null);
      setViewedDateValue(null);
      setMonthIndex(0);
    }
  }, [visible]);

  const monthGroups = useMemo(() => toMonthGroups(dates), [dates]);
  // Clamped rather than trusted: a shorter `dates` list would leave the index
  // past the end.
  const activeMonth = monthGroups[Math.min(monthIndex, monthGroups.length - 1)];
  const isFirstMonth = monthIndex <= 0;
  const isLastMonth = monthIndex >= monthGroups.length - 1;

  const dateColumns = useMemo(
    () => toDateColumns(activeMonth?.dates ?? []),
    [activeMonth],
  );

  // The grid keeps its scroll offset across a month change, which would land
  // the user mid-month. Paging always starts at the month's first date.
  useEffect(() => {
    dateScrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [monthIndex]);

  const selectedDate = dates.find(date => date.id === selectedDateId);
  const selectedTime = times.find(time => time.id === selectedTimeId);

  // Every day the job will occupy, derived from the single chosen start.
  const schedule = useMemo(() => {
    if (!selectedDate || !selectedTime) {
      return [];
    }

    return buildSlotSchedule({
      startDate: selectedDate.value,
      startTime: selectedTime.startTime,
      totalHours,
    });
  }, [selectedDate, selectedTime, totalHours]);

  // Continuation days highlight alongside the chosen start, so the pills show
  // the whole run the job needs rather than only the day that was tapped.
  const scheduledDates = useMemo(
    () => new Set(schedule.map(slot => slot.slotDate)),
    [schedule],
  );

  // Once a start is chosen the whole run is fixed: the days it occupies are
  // derived, not picked, so the selection freezes until it is cleared.
  const isScheduleLocked = schedule.length > 0;

  // Which day's hours the section below is showing. Defaults to the chosen day
  // and follows whichever scheduled day the user taps.
  const viewedSlot =
    schedule.find(slot => slot.slotDate === viewedDateValue) ?? schedule[0];

  // One day's window at a time, so tapping a continuation day shows the hours
  // worked on that day rather than the union across the run.
  const scheduledTimeIds = useMemo(
    () =>
      new Set(
        times
          .filter(
            time =>
              // The closing hour is included, so 4 hours from 8 AM highlights
              // 8 through 12 — the span's endpoints, not the hours inside it.
              // Zero-padded HH:mm compares correctly as text.
              viewedSlot &&
              time.startTime >= viewedSlot.startTime &&
              time.startTime <= viewedSlot.endTime,
          )
          .map(time => time.id),
      ),
    [viewedSlot, times],
  );

  /**
   * The only hour that cannot be a start: one at the working day's close has
   * no time to work in, so the run would skip the chosen day and begin the
   * next morning. It stays on screen, greyed, so the row still reads 8 AM to
   * 11 PM.
   */
  const unusableTimeIds = useMemo(
    () =>
      new Set(
        times
          // Zero-padded HH:mm compares correctly as text.
          .filter(time => time.startTime >= DAY_END_TIME)
          .map(time => time.id),
      ),
    [times],
  );

  // The day the chips below belong to. Once the run is locked that is whichever
  // scheduled day is being viewed, not the day the start was picked on — a
  // continuation day must not inherit today's elapsed hours.
  const displayedDateValue = viewedSlot?.slotDate ?? selectedDate?.value;

  // Hours already gone on that day. Kept on screen but greyed out, so the grid
  // stays the same shape and it is obvious why they cannot be picked. Only
  // today ever has any; every later day offers the full window.
  const pastTimeIds = useMemo(
    () =>
      new Set(
        displayedDateValue
          ? times
              .filter(
                time => !isSlotBookable(displayedDateValue, time.startTime),
              )
              .map(time => time.id)
          : [],
      ),
    [displayedDateValue, times],
  );

  // A chip is lit by the locked run's window, or by the start being picked.
  const isTimeSelected = (timeId: string) =>
    isScheduleLocked ? scheduledTimeIds.has(timeId) : timeId === selectedTimeId;

  // A time only makes sense once a day has been picked.
  const canPickTime = Boolean(selectedDate);
  const canConfirm = Boolean(selectedDate && selectedTime);

  const clearDateSelection = () => {
    setSelectedDateId(null);
    setSelectedTimeId(null);
    setViewedDateValue(null);
  };

  // Drops only the hour, keeping the date pill picked — the run this start
  // built unlocks with it, so the grid re-opens for a different start time
  // on the same day rather than making the customer clear the date too.
  const clearTimeSelection = () => {
    setSelectedTimeId(null);
  };

  const handleSelectDate = (dateId: string) => {
    const tapped = dates.find(date => date.id === dateId);

    // Frozen: tapping a day of the run only changes which day's hours are
    // shown. Anything else needs the chosen day cleared first.
    if (isScheduleLocked) {
      if (tapped && scheduledDates.has(tapped.value)) {
        setViewedDateValue(tapped.value);
      }

      return;
    }

    const isSame = dateId === selectedDateId;

    setSelectedDateId(isSame ? null : dateId);
    setViewedDateValue(isSame ? null : tapped?.value ?? null);

    // The chosen hour belonged to the previous day, so it is cleared with it.
    if (!isSame || selectedTimeId) {
      setSelectedTimeId(null);
    }
  };

  const handleConfirm = () => {
    if (!schedule.length) {
      return;
    }

    onConfirm?.(schedule);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.panel}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <AppText style={styles.headerTitle}>Selection slot for</AppText>
              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close slot selection"
                onPress={onClose}
                style={styles.closeChip}
              >
                <CloseIcon width={15} height={15} />
              </Pressable>
            </View>

            <View style={styles.serviceCard}>
              <AppText style={styles.categoryTag}>{categoryTag}</AppText>
              {services.map((service, index) => (
                <View
                  key={service.id}
                  style={[
                    styles.serviceRow,
                    index !== services.length - 1 && styles.serviceRowDivider,
                  ]}
                >
                  <AppText style={styles.serviceName}>{service.name}</AppText>
                  <ServiceAttributePill
                    propertyType={service.propertyType}
                    staff={service.staff}
                    duration={service.duration}
                  />
                </View>
              ))}
            </View>

            {/* The slots already booked, shown when the sheet is moving an
                existing booking rather than making one. */}
            {bookedSlots.length ? (
              <View style={styles.bookedBox}>
                <AppText style={styles.bookedLabel}>Booked slot</AppText>
                {bookedSlots.map((booked, index) => (
                  <React.Fragment
                    key={`${booked.slotDate}-${booked.startTime}`}
                  >
                    <View style={styles.bookedRow}>
                      <View style={styles.bookedDateBox}>
                        <AppText style={styles.bookedText}>
                          {toSummaryDate(booked.slotDate)}
                        </AppText>
                        <AppText style={styles.bookedText}>
                          {toSummaryDay(booked.slotDate)}
                        </AppText>
                      </View>
                      <AppText style={styles.bookedText}>
                        {`${toSummaryTime(booked.startTime)} - ${toSummaryTime(
                          booked.endTime,
                        )}`}
                      </AppText>
                    </View>
                    {index !== bookedSlots.length - 1 ? (
                      <View style={styles.bookedConnector}>
                        <View style={styles.bookedConnectorLine} />
                      </View>
                    ) : null}
                  </React.Fragment>
                ))}
              </View>
            ) : null}

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionLabelGroup}>
                  <CalendarIcon width={14} height={14} />
                  <AppText style={styles.sectionLabel}>
                    Choose your date
                  </AppText>
                </View>
                <View style={styles.monthChip}>
                  {/* Bounded by the bookable window — there is nothing to page
                      to before the first month or after the last. */}
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Previous month"
                    accessibilityState={{ disabled: isFirstMonth }}
                    disabled={isFirstMonth}
                    onPress={() => setMonthIndex(current => current - 1)}
                    style={isFirstMonth && styles.monthArrowDisabled}
                  >
                    <ArrowLeftIcon width={14} height={14} />
                  </Pressable>
                  <AppText style={styles.monthLabel}>
                    {activeMonth?.label ?? ''}
                  </AppText>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Next month"
                    accessibilityState={{ disabled: isLastMonth }}
                    disabled={isLastMonth}
                    onPress={() => setMonthIndex(current => current + 1)}
                    style={isLastMonth && styles.monthArrowDisabled}
                  >
                    <ArrowRightIcon width={14} height={14} />
                  </Pressable>
                </View>
              </View>
              <ScrollView
                ref={dateScrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dateColumns}
              >
                {dateColumns.map((column, columnIndex) => (
                  <View
                    key={`date-column-${columnIndex}`}
                    style={styles.dateColumn}
                  >
                    {column.map(date => {
                      // The day the user actually tapped — it owns the start
                      // time, so it is the only one that can be cleared.
                      const isChosen = date.id === selectedDateId;
                      // Highlights the tapped day even before a time is picked,
                      // then every day the resulting schedule spans.
                      const isSelected =
                        isChosen || scheduledDates.has(date.value);
                      // While the run is frozen, only its own days respond —
                      // the rest are dimmed so the tap that does nothing is
                      // not mistaken for a broken pill.
                      const isUnavailable = isScheduleLocked && !isSelected;

                      return (
                        <Pressable
                          key={date.id}
                          accessibilityRole="button"
                          accessibilityState={{
                            selected: isSelected,
                            disabled: isUnavailable,
                          }}
                          accessibilityLabel={`${date.date} ${date.day}`}
                          disabled={isUnavailable}
                          onPress={() => handleSelectDate(date.id)}
                          style={[
                            styles.datePill,
                            isSelected && styles.datePillSelected,
                            isUnavailable && styles.datePillUnavailable,
                          ]}
                        >
                          <AppText
                            style={[
                              styles.datePillText,
                              isSelected && styles.datePillTextSelected,
                            ]}
                          >
                            {date.date}
                          </AppText>
                          <AppText
                            style={[
                              styles.datePillText,
                              isSelected && styles.datePillTextSelected,
                            ]}
                          >
                            {date.day}
                          </AppText>
                          {/* Clearing the day drops the hour with it, which is
                              what empties the time chips below. */}
                          {isChosen ? (
                            <Pressable
                              // No hitSlop: this sits on top of the pill, and a
                              // slop would swallow the taps that switch the
                              // view to this day's hours.
                              accessibilityRole="button"
                              accessibilityLabel={`Clear ${date.date}`}
                              onPress={clearDateSelection}
                              style={styles.datePillClear}
                            >
                              <CloseIcon width={10} height={10} />
                            </Pressable>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </ScrollView>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionLabelGroup}>
                  <TimerIcon width={14} height={14} />
                  <AppText style={styles.sectionLabel}>
                    {/* Names the day these hours belong to, since a locked run
                        spans several. */}
                    {viewedSlot
                      ? `Time on ${toSummaryDate(viewedSlot.slotDate)}`
                      : 'Select your time'}
                  </AppText>
                </View>
              </View>
              <View style={styles.timeWrap}>
                {times.map((time, index) => {
                  const isStart = time.id === selectedTimeId;
                  // Once the run is locked the highlight belongs to the day
                  // being viewed. The chosen start would otherwise stay lit on
                  // every day, including ones whose window never reaches it.
                  const isSelected = isTimeSelected(time.id);
                  // Two lit chips side by side are bridged, so a run reads as
                  // one block rather than separate hours.
                  const isJoined =
                    index > 0 &&
                    isSelected &&
                    isTimeSelected(times[index - 1].id);
                  // Not choosable as a start: already gone on the day being
                  // displayed, or unable to hold the whole window.
                  const isUnselectable =
                    pastTimeIds.has(time.id) || unusableTimeIds.has(time.id);
                  // Dimmed only when it is not part of the chosen run. An hour
                  // inside the run is not a valid start either, but it is
                  // selected, so it stays solid.
                  const isDimmed =
                    !isSelected && (!canPickTime || isUnselectable);

                  return (
                    <React.Fragment key={time.id}>
                      {/* Occupies the gap between chips: a primary bar when the
                          run continues, otherwise empty space. */}
                      {index > 0 ? (
                        <View style={styles.timeSeparator}>
                          {isJoined ? (
                            <View style={styles.timeConnector} />
                          ) : null}
                        </View>
                      ) : null}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{
                          selected: isSelected,
                          disabled:
                            !canPickTime || isScheduleLocked || isUnselectable,
                        }}
                        accessibilityLabel={time.label}
                        // Frozen once the start is chosen — the run is derived
                        // from it, so changing the hour means clearing the day.
                        disabled={
                          !canPickTime || isScheduleLocked || isUnselectable
                        }
                        onPress={() =>
                          setSelectedTimeId(isStart ? null : time.id)
                        }
                        style={[
                          styles.timeChip,
                          isSelected && styles.timeChipSelected,
                          isDimmed && styles.timeChipDisabled,
                        ]}
                      >
                        <AppText
                          style={[
                            styles.timeChipText,
                            isSelected && styles.timeChipTextSelected,
                          ]}
                        >
                          {time.label}
                        </AppText>
                        {/* The chip itself is frozen once picked — the run it
                            built has to be cleared to change the hour, same
                            as the date pill's own clear button. */}
                        {isStart ? (
                          <Pressable
                            // No hitSlop, for the same reason the date pill's
                            // clear button skips it: this sits on top of a
                            // much smaller chip, and a slop would swallow taps
                            // meant for neighbouring chips.
                            accessibilityRole="button"
                            accessibilityLabel={`Clear ${time.label}`}
                            onPress={clearTimeSelection}
                            style={styles.timeChipClear}
                          >
                            <CloseIcon width={8} height={8} />
                          </Pressable>
                        ) : null}
                      </Pressable>
                    </React.Fragment>
                  );
                })}
              </View>
            </View>

            <View style={styles.footer}>
              <View style={styles.summaryGroup}>
                <AppText style={styles.summaryTitle}>New Selected slot</AppText>
                {schedule.length ? (
                  <View style={styles.summaryRows}>
                    {/* One rail beside the whole list rather than a segment per
                        row, so it reads as a single line down the left edge. */}
                    <View style={styles.summaryRail}>
                      <View style={styles.summaryRailDot} />
                      <View style={styles.summaryRailLine} />
                      <View style={styles.summaryRailDot} />
                    </View>
                    <View style={styles.summaryRowsList}>
                      {schedule.map(slot => (
                        <View key={slot.slotDate} style={styles.summaryRow}>
                          <View style={styles.summaryDateBox}>
                            <AppText style={styles.summaryText}>
                              {toSummaryDate(slot.slotDate)}
                            </AppText>
                            <AppText style={styles.summaryText}>
                              {toSummaryDay(slot.slotDate)}
                            </AppText>
                          </View>
                          <AppText style={styles.summaryText}>
                            {`${toSummaryTime(
                              slot.startTime,
                            )} - ${toSummaryTime(slot.endTime)}`}
                          </AppText>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : (
                  <AppText style={styles.emptySummary}>
                    {selectedDate ? 'Pick a time' : 'Pick a date and time'}
                  </AppText>
                )}
              </View>
              <Button
                label={confirmLabel}
                onPress={handleConfirm}
                disabled={!canConfirm}
                buttonStyle={styles.confirmButton}
                labelStyle={styles.confirmLabel}
              />
            </View>
          </ScrollView>
        </View>
        {/* A native Modal is its own OS window, so an app-level toast renders
            behind it. Mounting one here is what makes messages raised from
            inside this sheet visible. box-none keeps taps reaching the panel. */}
        {visible ? (
          <View pointerEvents="box-none" style={styles.toastOverlay}>
            <ToastMessage />
          </View>
        ) : null}
      </View>
    </Modal>
  );
};

export default SelectSlotSheet;
