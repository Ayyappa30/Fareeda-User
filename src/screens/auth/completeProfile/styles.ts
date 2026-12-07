import {StyleSheet} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';

import {COLORS, FONTS} from '../../../themes';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(22),
    paddingTop: 20,
    paddingBottom: 24,
  },
  contentContainer: {
    flexGrow: 1,
  },
  logoWrap: {
    marginTop: 34,
    marginBottom: 40,
  },
  titleBlack: {
    color: COLORS.darkBlack,
    lineHeight: moderateScale(48),
    fontWeight: '600',
    letterSpacing: -1,
  },
  titleTeal: {
    color: '#2F8E92',
    marginLeft: scale(8),
    letterSpacing: -1,
  },
  subTitle: {
    color: COLORS.black,
    marginBottom: verticalScale(10),
    letterSpacing: -1,
  },
   headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  title: {
    color: COLORS.darkBlack,
    lineHeight: moderateScale(42),
  },
  helperText: {
    marginTop: verticalScale(10),
  },
  inputWrap: {
    marginTop: verticalScale(14),
  },
  labelStyle: {
    marginBottom: moderateScale(8),
    ...FONTS.txtStyleFuturaRegular(12, COLORS.darkGrey),
  },
  inputBox: {
    height: 56,
    borderRadius: scale(14),
    borderColor: COLORS.borderGrey,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionWrap: {
    // marginTop: 'auto',
    marginTop: 56,
    flex: 1,
    justifyContent: 'flex-end',
  },
  primaryBtn: {
    height: 52,
    borderRadius: scale(14),
    backgroundColor: COLORS.primary,
  },
});
