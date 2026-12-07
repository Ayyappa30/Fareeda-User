import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Same scrim weight the contact-support modal uses.
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: scale(24),
  },
  card: {
    width: '100%',
    maxWidth: scale(360),
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(20),
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  title: {
    color: COLORS.black2,
  },
  subtitle: {
    marginTop: verticalScale(4),
    marginBottom: verticalScale(16),
  },
  verifyButton: {
    marginTop: verticalScale(8),
  },
  resendButton: {
    marginTop: verticalScale(12),
  },
});
