import { Dimensions, StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

const { width } = Dimensions.get('window');
const FLOATING_BAR_WIDTH = Math.min(width - scale(86), scale(292));

export const styles = StyleSheet.create({
  navigatorWrap: {
    flex: 1,
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    zIndex: 20,
    elevation: 20,
  },
  // The confirm dialog lives here (not inside Menu) so closing the drawer —
  // which unmounts Menu — does not take the dialog down with it. It draws its
  // own scrim because by the time it shows, the drawer's scrim is gone.
  logoutModalOverlay: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor: 'rgba(0, 0, 0, 0.45)',
    // flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(32),
    // zIndex: 60,
    // elevation: 60,
  },
  logoutModalCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(24),
    paddingHorizontal: scale(20),
    alignItems: 'center',
  },
  logoutModalTitle: {
    color: COLORS.titleColor,
    marginBottom: verticalScale(8),
  },
  logoutModalMessage: {
    color: COLORS.grey,
    textAlign: 'center',
    marginBottom: verticalScale(20),
  },
  logoutModalActions: {
    flexDirection: 'row',
    gap: scale(12),
    width: '100%',
  },
  logoutCancelButton: {
    flex: 1,
    height: verticalScale(46),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutCancelText: {
    color: COLORS.primary,
  },
  logoutConfirmButton: {
    flex: 1,
    height: verticalScale(46),
    borderRadius: moderateScale(10),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutConfirmText: {
    color: COLORS.white,
  },
  floatingBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: verticalScale(36),
    alignItems: 'center',
  },
  floatingBar: {
    width: FLOATING_BAR_WIDTH,
    flexDirection: 'row',
    gap: scale(2),
    backgroundColor: COLORS.white,
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: COLORS.borderGrey1,
    padding: scale(4),

    // Lifts the bar off whatever is scrolling underneath it. The shadow was
    // previously white, so it was invisible against the light background.
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,

    // Android draws its shadow from elevation; shadowRadius/Opacity are ignored.
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    height: 56,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS?.white,
  },
  tabItemActive: {
    flex: 1.9,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    gap: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabColor: {
    color: COLORS.primary,
  },
  inactiveTabColor: {
    color: COLORS.white,
  },
  inactiveTabBorder: {
    color: COLORS.borderGrey2,
  },
  tabLabelWrap: {
    overflow: 'hidden',
  },
  tabLabelActive: {
    color: COLORS.white,
    // lineHeight: verticalScale(22),
    letterSpacing: -0.5,
  },
});
