import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    gap: 10,
  },
  cardUnread: {
    backgroundColor: COLORS.white1,
    borderWidth: 1,
    borderColor: COLORS.borderPrimary,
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
  unreadBadge: {
    backgroundColor: COLORS.borderPrimary,
    borderRadius: moderateScale(10),
    minWidth: moderateScale(18),
    height: moderateScale(18),
    paddingHorizontal: moderateScale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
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
});
