// Core
import {StyleSheet} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';

// Styles and themes
import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  logoContainer: {justifyContent: 'flex-start'},
  logo: {alignItems: 'center', marginVertical: moderateScale(12)},
  contentContainer: {paddingBottom: moderateScale(20)},
  dropDownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: moderateScale(20),
    paddingHorizontal: moderateScale(15.5),
    backgroundColor: 'transparent',
    borderRadius: scale(12),
  },
  labelStyle: FONTS.txtStyleFuturaRegular(14, COLORS.gray_1),
  activeLabelStyle: FONTS.txtStyleFuturaRegular(14, COLORS.white),
  activeItem: {
    backgroundColor: COLORS.primary,
    borderRadius: scale(12),
  },
  logosStyle: {width: scale(175), height: verticalScale(34)},
  iconStyle: {width: scale(20), height: verticalScale(20)},
  userDetailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: moderateScale(15),
  },
  welcomeTxt: FONTS.txtStyleFuturaRegular(12, COLORS.gray_17),
  userNameTxt: FONTS.txtStyleFuturaRegular(14, '#081021'),
  profileImg: {
    height: 40,
    width: 40,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    marginRight: moderateScale(10),
  },
  seperator: {
    height: 1,
    backgroundColor: COLORS.gray_15,
    marginVertical: moderateScale(15),
  },
  letterProfile: {
    height: 40,
    width: 40,
    borderRadius: 50,
    backgroundColor: COLORS.red_15,
    marginRight: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
