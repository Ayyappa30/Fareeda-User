import { StyleSheet } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: 'rgba(12, 12, 12, 0.42)',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: scale(24),
  },
  box: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: scale(18),
    paddingBottom: verticalScale(22),
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(24),
    width: '100%',
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: COLORS.white1,
    borderRadius: scale(32),
    height: scale(64),
    justifyContent: 'center',
    marginBottom: verticalScale(16),
    overflow: 'hidden',
    width: scale(64),
  },
  iconDot: {
    backgroundColor: COLORS.primary,
    borderRadius: scale(4),
    bottom: scale(15),
    height: scale(8),
    position: 'absolute',
    width: scale(8),
  },
  iconRing: {
    borderColor: COLORS.primary,
    borderLeftColor: 'transparent',
    borderRadius: scale(40),
    borderRightColor: 'transparent',
    borderTopColor: 'transparent',
    position: 'absolute',
    transform: [{ rotate: '180deg' }],
  },
  iconRingLarge: {
    borderWidth: scale(3),
    height: scale(42),
    top: scale(12),
    width: scale(42),
  },
  iconRingSmall: {
    borderWidth: scale(3),
    height: scale(25),
    top: scale(24),
    width: scale(25),
  },
  title: {
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  description: {
    lineHeight: 19,
    marginTop: verticalScale(8),
    textAlign: 'center',
  },
  statusPill: {
    alignItems: 'center',
    backgroundColor: COLORS.white1,
    borderRadius: 16,
    flexDirection: 'row',
    marginTop: verticalScale(18),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(7),
  },
  statusDot: {
    backgroundColor: COLORS.primary,
    borderRadius: scale(4),
    height: scale(8),
    marginRight: scale(7),
    width: scale(8),
  },
  statusText: {
    letterSpacing: -0.3,
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: scale(8),
    height: verticalScale(42),
    justifyContent: 'center',
    marginTop: verticalScale(20),
    width: '100%',
  },
  retryButtonDisabled: {
    opacity: 0.72,
  },
  retryButtonText: {
    letterSpacing: -0.4,
  },
});
