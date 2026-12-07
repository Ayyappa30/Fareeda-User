// core
import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

// Styles and themes
import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  filledButton: {
    // height: verticalScale(40),
    // height: moderateScale(40),
    minHeight: 56,
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: scale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  textStyle: { ...FONTS.txtStyleFuturaMedium(12, COLORS.white) },
  outlinedButton: {
    minHeight: 56,
    borderWidth: scale(0.5),
    borderColor: COLORS.primary,
    borderRadius: scale(14),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
});
