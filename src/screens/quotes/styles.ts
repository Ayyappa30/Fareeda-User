import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  screen: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    backgroundColor: COLORS.backgroundGrey,
  },
  header: {
    paddingVertical: verticalScale(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.white,
  },
  backButton: {
    width: scale(44),
    height: scale(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.black,
    letterSpacing: -0.5,
  },
  headerSpacer: {
    width: scale(44),
  },
  addButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(24),
    gap: 10,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quoteNumber: {
    letterSpacing: -0.5,
  },
  statusChip: {
    backgroundColor: COLORS.backgroundGrey,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
  },
  statusChipText: {
    letterSpacing: -0.2,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
  },
  cardMetaItem: {
    borderRightWidth: scale(0.5),
    borderRightColor: COLORS.borderGrey2,
    paddingRight: moderateScale(8),
  },
  cardMetaText: {
    letterSpacing: -0.5,
  },
  loadingState: {
    alignItems: 'center',
    paddingTop: verticalScale(68),
  },
  loadingMoreFooter: {
    paddingVertical: verticalScale(16),
  },
  emptyContent: {
    alignItems: 'center',
    paddingTop: verticalScale(68),
  },
  emptyTextBlock: {
    alignItems: 'center',
    marginTop: verticalScale(36),
  },
  emptyText: {
    width: moderateScale(260),
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  createButton: {
    marginTop: verticalScale(14),
    paddingHorizontal: moderateScale(10),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    marginRight: moderateScale(6),
    letterSpacing: -0.5,
  },
});
