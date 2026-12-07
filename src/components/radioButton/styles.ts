import {StyleSheet} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';

// Styles and themes
import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: moderateScale(10),
  },
  selectedCircle1: {
    height: scale(14),
    width: scale(14),
    borderRadius: scale(20),
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCircle2: {
    height: scale(4),
    width: scale(4),
    borderRadius: scale(10),
    backgroundColor: COLORS.white,
  },
  nonSelectedCircle: {
    height: scale(14),
    width: scale(14),
    borderRadius: scale(20),
    borderWidth: scale(2),
    // COLORS.gray_3 does not exist in the palette, so this resolved to
    // undefined and rendered as RN's default black.
    borderColor: COLORS.borderGrey,
    backgroundColor: COLORS.white,
  },
  txt: {
    marginLeft: moderateScale(10),
    ...FONTS.txtStyleFuturaRegular(14, COLORS.black_1),
  },
});
