// core
import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

// Styles and themes
import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  container: { marginVertical: moderateScale(10) },
  labelStyle: {
    marginBottom: moderateScale(10),
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.darkGrey),
  },
  inputContainer: {
    height: verticalScale(40),
    width: '100%',
    borderWidth: scale(0.6),
    borderRadius: scale(4),
    borderColor: COLORS.gray_2,
    paddingHorizontal: moderateScale(15),
    flexDirection: 'row',
    alignItems: 'center',
  },
  focusedInputContainer: {
    borderColor: '#232323',
  },
  input: {
    flex: 1,
    textAlignVertical: 'center',
    letterSpacing: 0.18,
    ...FONTS.txtStyleFuturaRegular(12, COLORS.gray_1),
  },
  icon: {
    paddingHorizontal: moderateScale(8),
  },
  leftIcon: {
    marginRight: 10,
  },
  required: { color: COLORS.primary },
  editable: {
    color: COLORS.grey,
  },
});
