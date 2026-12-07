import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: moderateScale(16),
    gap: 14,
    overflow: 'hidden',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  backgroundPatternTile: {
    position: 'absolute',
    width: 100,
    height: 100,
  },
  title: {
    letterSpacing: -0.5,
  },

  // Invoice card
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(20),
    padding: moderateScale(14),
    gap: 14,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  invoiceMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  invoiceLabel: {
    letterSpacing: -0.5,
  },
  invoiceDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  invoiceDateText: {
    letterSpacing: -0.2,
  },
  invoiceDivider: {
    width: 1,
    height: 10,
    backgroundColor: COLORS.borderGrey3,
  },

  // Booked slot box
  bookedSlotBox: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: 8,
  },
  bookedSlotTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quoteNumberText: {
    letterSpacing: -0.5,
  },
  statusChip: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
  },
  statusChipText: {
    letterSpacing: -0.2,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  customerText: {
    letterSpacing: -0.5,
  },
  bookedSlotDivider: {
    width: '100%',
    borderTopWidth: scale(0.5),
    borderTopColor: '#A0D8D9',
    borderStyle: 'dashed',
    paddingTop: 8,
  },
  bookedSlotBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookedSlotLabel: {
    letterSpacing: -0.5,
  },
  bookedSlotValue: {
    letterSpacing: -0.5,
  },

  // Line items
  lineItemsWrap: {
    width: '100%',
    gap: 18,
  },
  // Own wrapper per line item so the title/content gap is independent of the
  // spacing between line items (which lineItemsWrap owns).
  lineItem: {
    gap: 8,
    paddingTop: moderateScale(20),
  },
  lineItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: moderateScale(20),
    borderBottomWidth: scale(0.5),
    borderBottomColor: COLORS.subtitleText,
  },
  lineItemRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  lineItemName: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.titleColor),
    letterSpacing: -0.5,
  },
  lineItemColumns: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // flex: 1 shares the row evenly, so the four columns span the full width
  // with exactly the 42 gap between them.
  lineItemColumn: {
    alignItems: 'flex-start',
    gap: 2,
  },
  lineItemColumnLabel: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.textBlack),
    letterSpacing: -0.2,
  },
  lineItemColumnPrice: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },

  // Price summary
  priceSummaryBox: {
    width: '100%',
    backgroundColor: COLORS.backgroundGrey,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: moderateScale(20),
  },
  priceSummaryHeader: {
    width: '100%',
    borderBottomWidth: scale(0.5),
    borderBottomColor: COLORS.black,
    borderStyle: 'dashed',
    paddingBottom: 6,
  },
  priceSummaryLabel: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.black),
    letterSpacing: -0.2,
  },
  summaryItem: {
    width: '100%',
    gap: 8,
  },
  summaryRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryItemName: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
    flexShrink: 1,
  },
  summaryItemAmount: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
  },
  summaryMaterialLabel: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.textBlack),
    letterSpacing: -0.2,
  },
  summaryMaterialValue: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  summaryLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.black1),
    letterSpacing: -0.5,
  },
  summaryStrongValue: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.titleColor),
    letterSpacing: -0.5,
  },
  serviceFeeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  serviceFeeStruck: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.textGrey),
    letterSpacing: -0.2,
    textDecorationLine: 'line-through',
  },
  serviceFeeValue: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black2),
    letterSpacing: -0.5,
  },
  vatValue: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.darkGrey),
    letterSpacing: -0.2,
  },
  totalLabel: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  totalValue: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.black),
    letterSpacing: -0.5,
  },
  // Button's filled variant is 56 tall by default, so minHeight must be
  // overridden too — height alone would not win.
  ctaButton: {
    minHeight: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(8),
  },
  ctaLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.white),
    letterSpacing: -0.5,
  },

  // Footer
  footer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: scale(0.5),
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: moderateScale(10),
    padding: moderateScale(14),
    gap: moderateScale(8),
  },
  footerTextWrap: {
    flex: 1,
    gap: 4,
  },
  footerTitle: {
    letterSpacing: -0.5,
  },
  footerSubtitle: {
    letterSpacing: -0.2,
    lineHeight: 14,
  },
  footerNumber: {
    letterSpacing: -0.2,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(6),
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(6),
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(6),
  },
  callButtonText: {
    letterSpacing: -0.5,
  },
});
