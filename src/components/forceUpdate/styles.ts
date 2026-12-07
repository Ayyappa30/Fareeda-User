import {StyleSheet} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';

import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(12, 12, 12, 0.42)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: scale(24),
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(24),
    // Matches the radius the no-internet card and the app's cards use.
    borderRadius: scale(18),
    width: '100%',
  },
  contentContainer: {
    alignItems: 'center',
  },
  // Short primary rule above the title, the same brand accent the app uses to
  // head a blocking card.
  accent: {
    backgroundColor: COLORS.primary,
    borderRadius: scale(2),
    height: verticalScale(4),
    marginBottom: verticalScale(16),
    width: scale(40),
  },
  title: {
    ...FONTS.txtStyleFuturaSemiBold(20, COLORS.borderPrimary),
    textAlign: 'center',
  },
  message: {
    ...FONTS.txtStyleFuturaRegular(14, COLORS.textGrey),
    textAlign: 'center',
    marginTop: verticalScale(10),
    lineHeight: moderateScale(20),
  },
  buttonContainer: {
    width: '100%',
    marginTop: verticalScale(22),
  },
  button: {
    minHeight: verticalScale(48),
    // The app's buttons are radius 14; the shared filled style is still 4.
    borderRadius: moderateScale(14),
  },
});
