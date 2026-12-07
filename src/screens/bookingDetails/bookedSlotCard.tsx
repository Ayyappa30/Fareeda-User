import React from 'react';
import { View } from 'react-native';

import AppText from '../../components/appText';
import SlotConnector from '../../assets/quote-slot-connector.svg';
import { COLORS } from '../../themes';
import { quotationConfirmStyles as sheetStyles } from './quotationSheetStyles';

const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** "2026-09-18" -> "18/09" */
const toShortDate = (isoDate: string) => {
  const [, month, day] = (isoDate ?? '').split('-');

  return month && day ? `${day}/${month}` : '';
};

const toDayName = (isoDate: string) => {
  const [year, month, day] = (isoDate ?? '').split('-').map(Number);

  return year && month && day
    ? DAY_NAMES[new Date(year, month - 1, day).getDay()] ?? ''
    : '';
};

/** "16:00:00" -> "4PM" */
const toHourLabel = (time: string) => {
  const hour = Number((time ?? '').split(':')[0]) % 24;

  return Number.isNaN(hour)
    ? ''
    : `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'AM' : 'PM'}`;
};

export type QuotationSlotWindow = {
  slotDate: string;
  startTime: string;
  endTime: string;
};

/**
 * The booked-slot card in both of the design's variants: outlined for the
 * slot being left behind, filled for the one being moved to. Shared by every
 * sheet that compares an invoice's old and new schedule — kept dependency-free
 * of `quotationSheets`/`summaryCards` so either can import it without a
 * circular import.
 */
export const BookedSlotCard = ({
  slots,
  filled,
}: {
  slots: QuotationSlotWindow[];
  filled?: boolean;
}) => (
  <View style={filled ? sheetStyles.slotCardFilled : sheetStyles.slotCard}>
    <AppText
      style={filled ? sheetStyles.slotCardLabelOn : sheetStyles.slotCardLabel}
    >
      Booked slot
    </AppText>
    {slots.map((slot, index) => (
      <React.Fragment key={`${slot.slotDate}-${slot.startTime}`}>
        {index > 0 ? (
          <SlotConnector
            width={8}
            height={14}
            // Follows the card it sits in: white on the filled one, dark on
            // the outlined one.
            color={filled ? COLORS.white : COLORS.black2}
            style={sheetStyles.slotCardConnector}
          />
        ) : null}
        <View style={sheetStyles.slotCardRow}>
          <View
            style={
              filled
                ? sheetStyles.slotCardDateBoxOn
                : sheetStyles.slotCardDateBox
            }
          >
            <AppText
              style={
                filled ? sheetStyles.slotCardDateOn : sheetStyles.slotCardDate
              }
            >
              {toShortDate(slot.slotDate)}
            </AppText>
            <AppText
              style={
                filled ? sheetStyles.slotCardDateOn : sheetStyles.slotCardDate
              }
            >
              {toDayName(slot.slotDate)}
            </AppText>
          </View>
          <AppText
            style={
              filled ? sheetStyles.slotCardTimeOn : sheetStyles.slotCardTime
            }
          >
            {`${toHourLabel(slot.startTime)} - ${toHourLabel(slot.endTime)}`}
          </AppText>
        </View>
      </React.Fragment>
    ))}
  </View>
);
