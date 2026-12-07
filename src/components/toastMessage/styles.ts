import { StyleSheet } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  toastContainer: {
    minWidth: scale(167),
    maxWidth: '88%',
    minHeight: verticalScale(34),
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 0.5,
    backgroundColor: '#DFF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#398D8F',
  },
  successText: {
    ...FONTS.txtStyleFuturaMedium(12, COLORS.primary),
    lineHeight: 15,
    letterSpacing: -0.5,
    textAlign: 'center',
    fontWeight: '500',
    flexShrink: 1,
  },
  errorContainer: {
    backgroundColor: '#FDECEC',
    borderWidth:0.5,
    borderColor:"#CB1E20"
  },
  errorText: {
    ...FONTS.txtStyleFuturaMedium(12, '#C62828'),
    lineHeight: 15,
    letterSpacing: -0.5,
    textAlign: 'center',
    fontWeight: '500',
    flexShrink: 1,
  },
  warningContainer: {
    backgroundColor: '#6B10111A',
  },
  warningText: {
    ...FONTS.txtStyleFuturaMedium(12, '#B7791F'),
    lineHeight: 12,
    letterSpacing: -0.5,
    textAlign: 'center',
    fontWeight: '500',
    flexShrink: 1,
  },
});
