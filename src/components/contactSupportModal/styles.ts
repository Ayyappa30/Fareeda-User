import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Same scrim weight the cart's slot modal uses.
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: scale(24),
  },
  backdropPressable: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    // Percentage width rather than a fixed one, so it scales across devices.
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
  closeButton: {
    position: 'absolute',
    top: verticalScale(12),
    right: scale(14),
    zIndex: 1,
  },
  closeIcon: {
    color: COLORS.grey,
  },
  title: {
    color: COLORS.titleColor,
  },
  subtitle: {
    color: COLORS.grey,
    marginTop: verticalScale(6),
    lineHeight: verticalScale(17),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderGrey,
    marginVertical: verticalScale(16),
  },
  fieldLabel: {
    color: COLORS.grey,
    marginBottom: verticalScale(2),
  },
  // The most prominent value in the card after the title.
  tollFree: {
    color: COLORS.primary,
    letterSpacing: -0.5,
    marginBottom: verticalScale(14),
  },
  website: {
    color: COLORS.black1,
    textDecorationLine: 'underline',
  },
  actionRow: {
    flexDirection: 'row',
    gap: scale(12),
    marginTop: verticalScale(20),
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(8),
    height: verticalScale(46),
    borderRadius: moderateScale(12),
  },
  // WhatsApp brand green — deliberately off-theme so the channel is recognisable.
  whatsAppButton: {
    backgroundColor: '#25D366',
  },
  callButton: {
    backgroundColor: COLORS.primary,
  },
  actionLabel: {
    color: COLORS.white,
  },
});
