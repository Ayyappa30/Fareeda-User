import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

const HAIRLINE = scale(0.5);

export const quotationStyles = StyleSheet.create({
  // Invoice card
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(20),
    padding: moderateScale(14),
    gap: moderateScale(14),
  },
  cardTitle: {
    ...FONTS.txtStyleFuturaMedium(20, COLORS.liteBlack),
    letterSpacing: -0.5,
  },

  // Booked-slot box
  slotBox: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: moderateScale(4),
  },
  slotHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  slotHeaderLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },
  rescheduleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
    borderWidth: HAIRLINE,
    borderColor: COLORS.white,
    borderRadius: moderateScale(6),
    padding: 5,
  },
  rescheduleChipText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.white),
    letterSpacing: -0.5,
  },
  slotList: {
    justifyContent: 'center',
    gap: moderateScale(2),
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  slotDateBox: {
    flexDirection: 'row',
    gap: moderateScale(4),
    paddingRight: moderateScale(8),
    borderRightWidth: HAIRLINE,
    borderRightColor: COLORS.subtitleText,
  },
  slotDateText: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },
  slotTimeText: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },
  slotConnector: {
    // marginLeft: moderateScale(2),
  },

  // Day tabs
  // The rule belongs to the scroller, not the row, so it spans the card
  // whatever the tabs measure.
  dayTabsScroll: {
    width: '100%',
    flexGrow: 0,
    borderBottomWidth: HAIRLINE,
    borderBottomColor: COLORS.borderGrey2,
  },
  dayTabsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: moderateScale(51),
  },
  dayTab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(4),
    paddingBottom: moderateScale(14),
    paddingHorizontal: moderateScale(4),
  },
  dayTabActive: {
    borderBottomWidth: scale(2),
    borderBottomColor: COLORS.primary,
  },
  dayTabText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.darkGrey),
    letterSpacing: -0.5,
  },
  dayTabTextActive: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black1),
    letterSpacing: -0.5,
  },

  // Item rows
  itemRow: {
    width: '100%',
    paddingVertical: moderateScale(14),
    gap: moderateScale(8),
  },
  itemRowDivider: {
    borderBottomWidth: HAIRLINE,
    borderBottomColor: COLORS.borderGrey3,
  },
  itemName: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },

  cancelButton: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.primary,
    borderRadius: moderateScale(8),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    alignItems: 'center',
  },
  cancelButtonLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.primary),
    letterSpacing: -0.5,
  },

  // Price summary
  summaryCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: moderateScale(20),
  },
  summarySectionHeader: {
    width: '100%',
    paddingBottom: 6,
    borderBottomWidth: HAIRLINE,
    borderBottomColor: COLORS.black,
    borderStyle: 'dashed',
  },
  summarySectionTitle: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.black),
    letterSpacing: -0.2,
  },
  summaryGroup: {
    width: '100%',
    gap: moderateScale(8),
  },
  summaryRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: moderateScale(8),
  },
  itemLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  itemAmount: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
  },
  materialLabel: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.textBlack),
    letterSpacing: -0.2,
  },
  materialAmount: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  totalLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.black1),
    letterSpacing: -0.5,
  },
  totalValue: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.titleColor),
    letterSpacing: -0.5,
  },
  feeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  feeStrike: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.textGrey),
    letterSpacing: -0.2,
    textDecorationLine: 'line-through',
  },
  feeValue: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
  },
  vatValue: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.darkGrey),
    letterSpacing: -0.2,
  },
  paidLabel: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  paidValue: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.black),
    letterSpacing: -0.5,
  },
  grandTotalLabel: {
    ...FONTS.txtStyleFuturaBold(16, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  grandTotalValue: {
    ...FONTS.txtStyleFuturaBold(16, COLORS.black),
    letterSpacing: -0.5,
  },

  // Refund details — nested card shown under the summary once a booking is
  // cancelled. Its own dashed header/border reuse `summaryCard`/
  // `summarySectionHeader`/`summarySectionTitle`; only its row typography is
  // distinct (smaller than the price summary's own rows).
  // Layered onto `summarySectionHeader` rather than changed in place — that
  // style's other users are a single centered title with no chevron.
  refundSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refundPaidLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
  },
  refundPaidValue: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
  },
  refundLineLabel: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.black2),
    letterSpacing: -0.2,
  },
  refundLineValue: {
    ...FONTS.txtStyleFuturaMedium(10, COLORS.black2),
    letterSpacing: -0.2,
  },
  refundTotalLabel: {
    ...FONTS.txtStyleFuturaSemiBold(12, COLORS.titleColor),
    letterSpacing: -0.5,
  },
  refundTotalValue: {
    ...FONTS.txtStyleFuturaSemiBold(12, COLORS.black),
    letterSpacing: -0.5,
  },
});
