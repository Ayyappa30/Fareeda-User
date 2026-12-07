// core
import { StyleSheet } from 'react-native';

// themes
import { COLORS, FONTS } from '../../themes';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

export const styles = StyleSheet.create({
  stepContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: moderateScale(35),
  },
  stepWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(20),
    borderWidth: scale(1),
    borderColor: COLORS.gray_14,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  inActiveLabel: {
    textAlign: 'center',
    // maxWidth: '55%',
    ...FONTS.txtStyleFuturaRegular(12, COLORS.gray_13),
  },
  activeLabel: {
    textAlign: 'center',
    // maxWidth: '55%',
    ...FONTS.txtStyleFuturaRegular(12, COLORS.primary),
    // minWidth: scale(20),
    // backgroundColor: "green"
  },
  line: {
    height: verticalScale(2),
    width: scale(50),
    backgroundColor: COLORS.gray_14,
  },
  completedCircle: {
    borderColor: COLORS.primary,
    borderWidth: scale(2),
    backgroundColor: COLORS.primary,
  },
  currentCircle: {
    borderColor: COLORS.primary,
    borderWidth: scale(2),
    backgroundColor: COLORS.primary,
  },
});
