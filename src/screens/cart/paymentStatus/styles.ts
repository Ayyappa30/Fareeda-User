import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../../themes';

export const PAYMENT_STATUS_IMAGE_SIZE = moderateScale(204);

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingTop: verticalScale(100),
    paddingHorizontal: moderateScale(34),
  },
  statusImage: {
    width: PAYMENT_STATUS_IMAGE_SIZE,
    height: PAYMENT_STATUS_IMAGE_SIZE,
  },
  statusImageWrap: {
    width: PAYMENT_STATUS_IMAGE_SIZE,
    height: PAYMENT_STATUS_IMAGE_SIZE,
  },
  title: {
    marginTop: verticalScale(32),
    color: COLORS.liteBlack,
    lineHeight: verticalScale(31),
    textAlign: 'center',
  },
  subtitle: {
    marginTop: verticalScale(14),
    color: COLORS.primary,
    lineHeight: verticalScale(16),
    textAlign: 'center',
  },
  outlineButton: {
    minWidth: moderateScale(132),
    minHeight: verticalScale(44),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(28),
    paddingHorizontal: moderateScale(18),
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },
  outlineButtonPressed: {
    opacity: 0.72,
  },
  outlineButtonText: {
    color: COLORS.primary,
    lineHeight: verticalScale(16),
    textAlign: 'center',
  },
});
