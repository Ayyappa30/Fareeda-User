import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../../themes';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(7),
    paddingVertical: verticalScale(7),
    borderBottomWidth: 1,
    borderColor: COLORS.white,
  },
  backButton: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: scale(42),
  },
  headerTitle: {
    color: COLORS.black,
    textAlign: 'center',
  },
  headerSpace: {
    width: moderateScale(38),
  },
  container: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(24),
    backgroundColor: COLORS.white,
  },
  avatarWrap: {
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  avatar: {
    width: moderateScale(86),
    height: moderateScale(86),
    borderRadius: moderateScale(43),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: '#D0EBEC',
  },
  inputWrap: {
    marginBottom: 20,
  },
  labelStyle: {
    marginBottom: moderateScale(8),
    ...FONTS.txtStyleFuturaRegular(12, COLORS.darkGrey),
  },
  inputBox: {
    height: 56,
    borderRadius: moderateScale(14),
    borderColor: COLORS.borderGrey1,
    backgroundColor: COLORS.white,
  },
  saveButton: {
    //marginTop: verticalScale(12),
    height: 52,
    borderRadius: moderateScale(14),
  },
  formScrollView: {
    flexGrow: 1,
  },
  formScrollContent: {
    flexGrow: 1,
    width: '100%',
    // paddingBottom: verticalScale(90),
  },
  inputText: {
    marginBottom: moderateScale(0),
    ...FONTS.txtStyleFuturaMedium(12, COLORS.liteBlack),
  },
  btnContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    marginTop: 56,
    marginBottom: 24,
  },
});
