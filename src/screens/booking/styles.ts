import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: COLORS.backgroundGrey,
    paddingTop: 14,
  },
  screenContent: {
    paddingBottom: verticalScale(120),
  },
  header: {
    width: '100%',
    // minHeight: verticalScale(56),
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: verticalScale(10),
    backgroundColor: COLORS.backgroundGrey,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.white,
    paddingBottom: 14,
  },
  title: {
    letterSpacing: -0.5,
    textAlign: 'center',
    fontWeight: '500',
  },
  quoteCardWrap: {
    marginBottom: verticalScale(12),
  },
  typeTabsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: verticalScale(14),
  },
  typeTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: moderateScale(16),
  },
  typeTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  typeTabText: {
    ...FONTS.txtStyleFuturaRegular(14, '#686868'),
    letterSpacing: -0.5,
  },
  typeTabTextActive: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.black1),
    letterSpacing: -0.5,
  },
  toggleWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    padding: moderateScale(4),
    marginTop: verticalScale(16),
    shadowColor: COLORS.darkBlack,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: moderateScale(10),
    elevation: 1,
  },
  ongoingBookingsSection: {
    marginTop: verticalScale(14),
  },
  toggleButton: {
    flex: 1,
    // minHeight: verticalScale(52),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    // padding:4,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
  toggleButtonPressed: {
    opacity: 0.92,
  },
  toggleText: {
    ...FONTS.txtStyleFuturaRegular(12, '#A2A2A2'),
    letterSpacing: -0.4,
  },
  toggleTextActive: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.white),
    color: COLORS.white,
  },
  listContent: {
    paddingTop: verticalScale(14),
  },
  card: {
    // width: cardWidth,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 28,
    padding: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    // shadowColor: COLORS.darkBlack,
    // shadowOffset: { width: 0, height: 6 },
    // shadowOpacity: 0.05,
    // shadowRadius: moderateScale(18),
    // elevation: 2,
  },
  staffTrackingWrap: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    overflow: 'hidden',
  },
  staffTrackingBody: {
    flexDirection: 'row',
    gap: moderateScale(10),
    // paddingHorizontal: moderateScale(8),
    // paddingVertical: moderateScale(8),
    // padding:14,
    alignItems: 'stretch',
    paddingVertical: 14,
    borderBottomColor: COLORS.borderGrey1,
    borderBottomWidth: 0.5,
  },
  staffTrackingLeftColumn: {
    width: moderateScale(160),
  },
  staffTrackingHeader: {
    paddingBottom: moderateScale(8),
  },
  staffTrackingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(5),
  },
  staffTrackingTitle: {
    letterSpacing: -0.5,
    flexShrink: 1,
    color: COLORS.black1,
  },
  assignedStaffPanel: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey1,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
  },
  assignedStaffHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  assignedStaffHeaderText: {
    color: COLORS.textGrey,
    letterSpacing: -0.5,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  callButtonText: {
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  assignedStaffDivider: {
    height: 0.5,
    backgroundColor: COLORS.borderGrey3,
  },
  noStaffText: {
    color: COLORS.grey,
    letterSpacing: -0.5,
  },
  assignedStaffList: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    // Names flow left-to-right and wrap to the next line, filling the container
    // width instead of stacking one per line.
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: moderateScale(12),
    rowGap: moderateScale(8),
  },
  assignedStaffColumn: {
    gap: moderateScale(6),
  },
  assignedStaffCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6),
    minWidth: 0,
  },
  assignedStaffText: {
    // Natural width so each name sizes to its content and the row can wrap
    // between names (rather than shrinking a name onto its own line).
    color: COLORS.grey,
    letterSpacing: -0.5,
  },
  mapPreview: {
    flex: 1.4,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#F2F2F2',
    position: 'relative',
    // Just a usable floor for the map — the row height now grows with the
    // assigned-staff panel content (both stretch to the taller side).
    minHeight: 161,
  },
  mapView: {
    ...StyleSheet.absoluteFillObject,
  },
  mapExpandButton: {
    position: 'absolute',
    top: moderateScale(10),
    right: moderateScale(10),
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(15),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vanIcon: {
    marginLeft: moderateScale(3),
  },
  cardTopStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.borderGrey1,
    borderRadius: 8,
    padding: 8,
  },
  slotLabel: {
    letterSpacing: -0.5,
    fontWeight: '400',
    fontSize: 11,
  },
  slotTiming: {
    letterSpacing: -0.5,
    fontWeight: '600',
    fontSize: 12,
  },
  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(16),
  },
  orderNumber: {
    // Takes the leftover width so a long order number truncates rather than
    // shunting the price off the card.
    flex: 1,
    letterSpacing: -0.5,
    fontWeight: '400',
    fontSize: 11,
  },
  price: {
    flexShrink: 0,
    marginLeft: moderateScale(8),
    letterSpacing: -0.5,
    fontWeight: '600',
    fontSize: 11,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
    marginTop: 10,
  },
  tag: {
    borderWidth: 0.5,
    borderColor: COLORS.primary,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  tagText: {
    letterSpacing: -0.5,
    fontWeight: '400',
    fontSize: 11,
  },
  servicesList: {},
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: verticalScale(8),
  },
  bullet: {
    width: moderateScale(4),
    height: moderateScale(4),
    borderRadius: moderateScale(3),
    backgroundColor: '#303030',
    marginTop: verticalScale(6),
    marginRight: moderateScale(8),
    top: 3,
  },
  serviceText: {
    flex: 1,
    letterSpacing: -0.5,
    lineHeight: verticalScale(17),
    color: COLORS.liteBlack,
  },
  cardDivider: {
    paddingBottom: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderGrey3,
  },
  summaryRow: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    gap: scale(10),
    paddingTop: verticalScale(14),
  },
  summaryText: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.grey1,
    letterSpacing: -0.5,
    fontWeight: '400',
    fontSize: 11,
  },
  emptyState: {
    paddingTop: verticalScale(40),
    alignItems: 'center',
  },
  loadingState: {
    paddingTop: verticalScale(48),
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...FONTS.txtStyleFuturaRegular(13, '#6F6F6F'),
    marginTop: verticalScale(10),
    color: '#6F6F6F',
    textAlign: 'center',
  },
  footerLoading: {
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: '#1E1E1E',
  },
  emptyText: {
    ...FONTS.txtStyleFuturaRegular(13, '#6F6F6F'),
    marginTop: verticalScale(8),
    color: '#6F6F6F',
    textAlign: 'center',
  },
});
