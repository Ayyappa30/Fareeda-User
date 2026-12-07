// core
import {StyleSheet} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';

// Styles and themes
import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  container: {marginVertical: moderateScale(10)},
  labelStyle: {
    marginBottom: moderateScale(10),
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.gray_1),
  },
  dropdown: {
    height: verticalScale(40),
    borderColor: COLORS.gray_2,
    borderWidth: scale(0.6),
    borderRadius: scale(4),
    paddingHorizontal: moderateScale(15),
  },
  itemContainer: {
    height: verticalScale(34),
    justifyContent: 'center',
    marginHorizontal: moderateScale(15),
    borderBottomColor: COLORS.gray_1,
    borderBottomWidth: 0.2,
  },
  itemContainerRow: {
    // height: verticalScale(34),
    paddingHorizontal: moderateScale(15),
    borderBottomColor: COLORS.gray_1,
    borderBottomWidth: 0.2,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical:moderateScale(10)
  },
  placeholderStyle: {
    ...FONTS.txtStyleFuturaRegular(14, COLORS.gray_1),
  },
  selectedTextStyle: {
    ...FONTS.txtStyleFuturaRegular(14, COLORS.gray_1),
  },
  iconStyle: {
    width: scale(20),
    height: verticalScale(20),
  },
  leftIcon: {marginRight: moderateScale(10)},
  rightIcon: {marginLeft: moderateScale(10)},

  required: {color: COLORS.primary},
  disable: {
    backgroundColor: COLORS.gray_12,
  },
});
