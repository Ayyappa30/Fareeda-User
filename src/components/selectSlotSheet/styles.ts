import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

const HAIRLINE = scale(0.5);

export const styles = StyleSheet.create({
  // Sits above the sheet so a message raised while it is open is seen.
  toastOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000073',
  },
  panel: {
    maxHeight: '92%',
    width: '100%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    overflow: 'hidden',
  },
  scrollContent: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(20),
    gap: moderateScale(20),
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerTitle: {
    ...FONTS.txtStyleFuturaMedium(20, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  closeChip: {
    borderWidth: HAIRLINE,
    borderColor: COLORS.grey,
    borderRadius: 999,
    padding: moderateScale(6),
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Service summary card
  serviceCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(20),
    padding: moderateScale(14),
    gap: moderateScale(14),
  },
  categoryTag: {
    ...FONTS.txtStyleFuturaMedium(10, COLORS.primary),
    letterSpacing: -0.2,
  },
  serviceRow: {
    width: '100%',
    paddingVertical: moderateScale(14),
    gap: 8,
  },
  serviceRowDivider: {
    borderBottomWidth: HAIRLINE,
    borderBottomColor: COLORS.borderGrey3,
  },
  serviceName: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },

  // Booked-slot box — the same teal card the quotation booking cards use.
  bookedBox: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: moderateScale(4),
  },
  bookedLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.borderGrey1),
    letterSpacing: -0.5,
  },
  bookedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookedDateBox: {
    width: moderateScale(67),
    flexDirection: 'row',
    gap: 4,
    paddingRight: 8,
    borderRightWidth: HAIRLINE,
    borderRightColor: COLORS.white,
  },
  bookedText: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.white),
    letterSpacing: -0.5,
  },
  // A short dashed rule between consecutive booked rows, matching Figma's
  // "Booked slot" list — aligned under the date column.
  bookedConnector: {
    width: moderateScale(8),
    height: moderateScale(14),
    justifyContent: 'center',
    paddingLeft: moderateScale(3),
  },
  bookedConnectorLine: {
    height: '100%',
    borderLeftWidth: HAIRLINE,
    borderLeftColor: COLORS.white,
    borderStyle: 'dashed',
  },

  // Shared section header (dashed rule under the label)
  section: {
    width: '100%',
    gap: moderateScale(14),
  },
  sectionHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: moderateScale(14),
    borderBottomWidth: HAIRLINE,
    borderBottomColor: COLORS.dottedBorder,
    borderStyle: 'dashed',
  },
  sectionLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sectionLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.textGrey),
    letterSpacing: -0.5,
  },
  monthChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 5,
    borderRadius: moderateScale(6),
  },
  monthLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.subTitle),
    letterSpacing: -0.5,
  },
  // Dimmed at the ends of the bookable window rather than hidden, so the chip
  // does not change width as the months are paged.
  monthArrowDisabled: {
    opacity: 0.3,
  },

  // Date picker
  dateColumns: {
    flexDirection: 'row',
    gap: 8,
  },
  dateColumn: {
    gap: 8,
  },
  datePill: {
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(14),
    borderRadius: 999,
    borderWidth: HAIRLINE,
    borderColor: COLORS.grey,
  },
  datePillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  datePillUnavailable: {
    opacity: 0.35,
  },
  // Sits on the chosen pill's top-right corner. White ground so the grey glyph
  // stays legible over the filled pill.
  datePillClear: {
    position: 'absolute',
    top: -moderateScale(2),
    right: -moderateScale(2),
    // Its own bounds are the whole touch target, so it is sized to stay usable
    // without covering the pill underneath.
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  datePillText: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.grey),
    letterSpacing: -0.5,
  },
  datePillTextSelected: {
    color: COLORS.white,
  },

  // Time picker
  // No column gap: the separators below occupy that space instead, so a run of
  // lit chips can be bridged rather than spaced.
  timeWrap: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: 0,
    rowGap: 8,
  },
  timeSeparator: {
    width: 8,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  timeConnector: {
    height: moderateScale(6),
    backgroundColor: COLORS.primary,
  },
  timeChip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: moderateScale(6),
    borderWidth: HAIRLINE,
    borderColor: COLORS.grey,
  },
  // Sits on the picked chip's top-right corner, scaled down from the date
  // pill's own clear button to match this smaller chip.
  timeChipClear: {
    position: 'absolute',
    top: -moderateScale(4),
    right: -moderateScale(4),
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeChipDisabled: {
    opacity: 0.4,
  },
  timeChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  timeChipText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.grey),
    letterSpacing: -0.5,
  },
  timeChipTextSelected: {
    color: COLORS.white,
  },

  // Footer summary + confirm
  footer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: HAIRLINE,
    borderTopColor: COLORS.dottedBorder,
  },
  summaryGroup: {
    gap: 4,
    flexShrink: 1,
  },
  summaryTitle: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.grey1),
    letterSpacing: -0.2,
  },
  // Rail on the left, the day rows stacked to its right.
  summaryRows: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryRail: {
    width: 8,
    alignItems: 'center',
    // Pulls the end dots level with the first and last rows' text.
    paddingVertical: 8,
  },
  summaryRailDot: {
    width: scale(3),
    height: scale(3),
    borderRadius: scale(0.5),
    backgroundColor: COLORS.black2,
  },
  // Stretches across every row, so the line is continuous rather than a
  // segment per slot.
  summaryRailLine: {
    flex: 1,
    width: scale(0.5),
    backgroundColor: COLORS.black2,
    borderStyle: 'dashed',
  },
  // The rows sit flush; their own vertical padding provides the rhythm.
  summaryRowsList: {
    flexShrink: 1,
    justifyContent: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Fixed so the divider lines up down the column whatever the day name is.
  summaryDateBox: {
    width: moderateScale(67),
    flexDirection: 'row',
    gap: 4,
    paddingRight: 8,
    paddingVertical: 4,
    borderRightWidth: HAIRLINE,
    borderRightColor: COLORS.black1,
  },
  summaryText: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black1),
    letterSpacing: -0.5,
  },
  summaryHours: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.grey1),
    letterSpacing: -0.2,
  },
  confirmButton: {
    minHeight: moderateScale(44),
    height: moderateScale(44),
    width: undefined,
    alignSelf: 'flex-end',
    paddingHorizontal: moderateScale(16),
    borderRadius: moderateScale(10),
  },
  confirmLabel: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.white),
    letterSpacing: -0.5,
  },
  emptySummary: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.grey),
    letterSpacing: -0.5,
  },
});
