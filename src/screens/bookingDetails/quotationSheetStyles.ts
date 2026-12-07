import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

const HAIRLINE = scale(0.5);

/**
 * Only the date/time picker. Everything else in the quotation sheets uses the
 * booking-details styles, so both flows show the same modal.
 */
export const quotationSheetStyles = StyleSheet.create({
  /**
   * The shared sheet is a fixed 86% tall, which the package confirm screen
   * fills. These sheets are shorter, so they size to their content and leave no
   * gap under the footer. Applied over `confirmSlotSheet`, never in place of it.
   */
  autoHeightSheet: {
    height: 'auto',
    maxHeight: '86%',
  },
  section: {
    gap: moderateScale(8),
    marginBottom: moderateScale(16),
  },
  sectionTitle: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: moderateScale(8),
    paddingRight: moderateScale(16),
  },
  datePill: {
    width: moderateScale(52),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(12),
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey,
    alignItems: 'center',
    gap: moderateScale(2),
  },
  datePillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  datePillText: {
    ...FONTS.txtStyleFuturaRegular(11, COLORS.liteBlack),
    letterSpacing: -0.2,
  },
  datePillTextSelected: {
    color: COLORS.white,
  },
  timeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
  },
  timeChip: {
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(10),
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey,
  },
  timeChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  timeChipText: {
    ...FONTS.txtStyleFuturaRegular(11, COLORS.liteBlack),
    letterSpacing: -0.2,
  },
  timeChipTextSelected: {
    color: COLORS.white,
  },
  centered: {
    paddingVertical: moderateScale(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const CONFIRM_HAIRLINE = scale(0.5);

/** The quotation confirm-slot sheet, from its own Figma node. */
export const quotationConfirmStyles = StyleSheet.create({
  confirmContent: {
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(4),
    paddingBottom: moderateScale(12),
    gap: moderateScale(14),
  },
  confirmTitle: {
    ...FONTS.txtStyleFuturaSemiBold(18, COLORS.black1),
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  confirmSubtitle: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.subTitle),
    textAlign: 'center',
    letterSpacing: -0.5,
  },

  // Service card
  serviceCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: CONFIRM_HAIRLINE,
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(20),
    padding: moderateScale(14),
    gap: moderateScale(8),
  },
  serviceCategory: {
    ...FONTS.txtStyleFuturaMedium(10, COLORS.primary),
    letterSpacing: -0.2,
  },
  serviceTitle: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  servicePriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  servicePrice: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  serviceOldPrice: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.grey1),
    textDecorationLine: 'line-through',
    letterSpacing: -0.2,
  },

  slotCaption: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.grey1),
    alignSelf: 'flex-start',
    letterSpacing: -0.5,
  },
  slotBody: {
    width: '100%',
    flexDirection: 'row',
    gap: moderateScale(8),
  },
  slotCards: {
    flex: 1,
    gap: moderateScale(8),
  },

  // The slot being left behind: outlined.
  slotCard: {
    width: '100%',
    borderWidth: CONFIRM_HAIRLINE,
    borderColor: COLORS.borderGrey,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: moderateScale(4),
  },
  // The slot being moved to: filled.
  slotCardFilled: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: moderateScale(4),
  },
  slotCardLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  slotCardLabelOn: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },
  slotCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slotCardConnector: {
    marginLeft: 4,
  },
  slotCardDateBox: {
    flexDirection: 'row',
    gap: 4,
    paddingRight: 8,
    borderRightWidth: CONFIRM_HAIRLINE,
    borderRightColor: COLORS.textBlack,
  },
  slotCardDateBoxOn: {
    flexDirection: 'row',
    gap: 4,
    paddingRight: 8,
    borderRightWidth: CONFIRM_HAIRLINE,
    borderRightColor: COLORS.subtitleText,
  },
  slotCardDate: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  slotCardDateOn: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },
  slotCardTime: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  slotCardTimeOn: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },

  // Footer buttons — square-cornered in this design, not pills.
  outlineButton: {
    flex: 1,
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(8),
    borderWidth: CONFIRM_HAIRLINE,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineButtonLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.primary),
    letterSpacing: -0.5,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.white),
    letterSpacing: -0.5,
  },
});
