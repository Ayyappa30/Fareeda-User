import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

const HAIRLINE = scale(0.5);

export const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(20),
    padding: moderateScale(14),
    gap: moderateScale(18),
  },

  // Booked-slot panel
  slotBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.strikeThroughGrey,
    borderWidth: HAIRLINE,
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(12),
    padding: moderateScale(8),
  },
  slotIconGroup: {
    width: moderateScale(110),
    alignItems: 'flex-start',
  },
  slotIcon: {
    width: moderateScale(74),
    height: moderateScale(68),
  },
  slotIconLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.textBlack),
    letterSpacing: -0.5,
  },
  slotList: {
    alignItems: 'flex-start',
    flexShrink: 1,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slotDateBox: {
    flexDirection: 'row',
    gap: 4,
    paddingRight: 8,
    borderRightWidth: HAIRLINE,
    borderRightColor: COLORS.suggestText,
  },
  slotDateText: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.black1),
    letterSpacing: -0.5,
  },
  slotTimeText: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.black1),
    letterSpacing: -0.5,
  },
  slotConnector: {
    width: 8,
    height: moderateScale(14),
  },
  slotBadge: {
    alignSelf: 'center',
    marginTop: 2,
    backgroundColor: COLORS.backgroundGrey,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
  },
  slotBadgeText: {
    ...FONTS.txtStyleFuturaRegular(10, COLORS.liteBlack),
    letterSpacing: -0.2,
  },

  // Body
  body: {
    width: '100%',
    gap: 8,
  },
  titleRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryTitle: {
    ...FONTS.txtStyleFuturaSemiBold(16, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  bodyDetails: {
    width: '100%',
    gap: moderateScale(14),
  },
  orderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderNumber: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.darkGrey),
    letterSpacing: -0.5,
  },
  price: {
    ...FONTS.txtStyleFuturaSemiBold(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  itemRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(14),
  },
  itemBullet: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.liteBlack),
    marginLeft: moderateScale(7),
  },
  itemText: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.liteBlack),
    letterSpacing: -0.5,
    flexShrink: 1,
  },
});
