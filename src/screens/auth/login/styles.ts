import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../../themes';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(22),
    paddingTop: 20,
    paddingBottom: 24,
  },
  formScrollView: {
    flexGrow: 1,
  },
  formScrollContent: {
    flexGrow: 1,
    width: '100%',
    // paddingBottom: verticalScale(90),
  },
  logoWrap: {
    marginTop: 34,
    marginBottom: 40,
  },
  labelStyle: {
    marginBottom: moderateScale(8),
    ...FONTS.txtStyleFuturaRegular(12, COLORS.grey),
  },
  brand: {
    letterSpacing: 1,
    color: COLORS.black,
  },
  tagline: {
    marginTop: verticalScale(2),
    color: COLORS.black_3,
  },
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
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
  helperText: {
    letterSpacing: -0.5,
  },
  inputWrap: {
    marginTop: verticalScale(24),
  },
  otpWrap: {
    marginTop: verticalScale(24),
  },
  otpTitle: {
    color: COLORS.darkGrey,
    marginBottom: verticalScale(6),
  },
  otpPhoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  otpChangeText: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  inputBox: {
    height: 56,
    borderRadius: scale(14),
    borderColor: COLORS.borderGrey,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  actionWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    // marginTop: 'auto',
    marginTop: 56,
    gap: verticalScale(12),
  },
  primaryBtn: {
    height: 52,
    borderRadius: scale(14),
    backgroundColor: COLORS?.primary,
  },
  secondaryBtn: {
    height: 52,
    borderRadius: scale(14),
    borderColor: COLORS?.primary,
    overflow: 'hidden',
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: scale(8),
    borderRightWidth: 1,
    borderRightColor: COLORS.borderGrey,
  },
  countryFlag: {
    fontSize: moderateScale(16),
    marginRight: scale(4),
  },
  countryCodeText: {
    color: COLORS.liteBlack,
  },
  countryCaret: {
    marginLeft: scale(3),
    color: COLORS.grey,
  },
  // Anchors the dropdown; also lifts the whole field above the buttons below it
  // so the open list is not covered (elevation drives z-order on Android).
  phoneFieldWrap: {
    position: 'relative',
    zIndex: 10,
    elevation: 10,
  },
  countryDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    // InputField's inner container carries marginVertical:10 below the box, so
    // cancel that out first, then leave a small gap under the field.
    marginTop: -moderateScale(10) + verticalScale(4),
    width: scale(96),
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.borderGrey,
    overflow: 'hidden',
    zIndex: 20,
    elevation: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  countryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(11),
  },
  countryOptionDivider: {
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderGrey,
  },
  countryOptionFlag: {
    fontSize: moderateScale(16),
    marginRight: scale(8),
  },
  countryOptionText: {
    color: COLORS.liteBlack,
  },
});
