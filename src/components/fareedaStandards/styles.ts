import { StyleSheet, TextStyle } from 'react-native';
import { verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    padding: 14,
  },
  title: {
    ...(FONTS.txtStyleFuturaMedium(16, COLORS.black2) as TextStyle),
    fontWeight: 500,
    letterSpacing: -0.5,
  },
  list: {
    marginTop: 14,
    gap: 14,
  },
  itemCard: {
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 8,
  },
  iconWrap: {
    width: 44,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImage: {
    width: 44,
    height: 44,
    resizeMode: 'contain',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    ...(FONTS.txtStyleFuturaMedium(14, COLORS.black1) as TextStyle),
    fontWeight: 500,
    letterSpacing: -0.5,
  },
  itemDescription: {
    ...(FONTS.txtStyleFuturaRegular(12, COLORS.subTitleGrey) as TextStyle),
    lineHeight: verticalScale(15),
    marginTop: verticalScale(6),
    fontWeight: 400,
    letterSpacing: -0.5,
  },
});
