import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  section: {
    paddingHorizontal: moderateScale(18),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(24),
  },
  card: {
    height: verticalScale(180),
    overflow: 'hidden',
    borderRadius: moderateScale(22),
  },
  background: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  overlay: {
    flex: 1,
    padding: moderateScale(16),
    justifyContent: 'center',
    paddingBottom: 16,
  },
  title: {
    ...FONTS.txtStyleFuturaBold(24, COLORS.borderGrey1),
    // lineHeight: verticalScale(24),
    letterSpacing: -0.5,
  },
  subtitle: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.borderSeparate),
    letterSpacing: -0.5,
    marginTop: 8,
  },
  button: {
    marginTop: 53,
    width: scale(82),
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  buttonText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.black1),
    letterSpacing: -0.5,
  },
});
