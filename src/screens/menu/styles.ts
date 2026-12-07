import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: 'row',
    // Keeps the panel on the right now that the backdrop is out of flow.
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  drawerBackdrop: {
    // Full-screen scrim BEHIND the panel, not just the strip beside it, so the
    // whole screen (status bar included) dims while the drawer is open.
    ...StyleSheet.absoluteFillObject,
    // Dimmed enough to clearly separate the menu from the page behind it.
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  drawerPanel: {
    width: '86%',
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundGrey,
    borderTopLeftRadius: moderateScale(20),
    borderBottomLeftRadius: moderateScale(20),
    shadowColor: COLORS.black,
    // The panel slides in from the right, so the shadow has to fall to its
    // left — the previous positive offset cast it off-screen and was invisible.
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 16,
  },
  quickLinkCardDisabled: {
    opacity: 0.45,
  },
  container: {
    flex: 1,
    paddingTop: verticalScale(0),
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
  },
  contentContainer: {
    flexGrow: 1,
    width: '100%',
    paddingTop: verticalScale(0),
    paddingBottom: verticalScale(20),
  },
  fullWidth: {
    flex: 1,
    width: '100%',
  },
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(7),
    paddingVertical: verticalScale(8),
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
  titleBlack: {
    color: COLORS.black,
    textAlign: 'center',
  },
  profileCard: {
    //minHeight: verticalScale(104),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(14),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(14),
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.white,
  },
  loginPromptCard: {
    width: '100%',
    padding: moderateScale(12),
    marginTop: verticalScale(-2),
    marginBottom: verticalScale(14),
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.primary,
  },
  loginButton: {
    minHeight: 52,
    marginTop: verticalScale(12),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.white,
  },
  loginButtonLabel: {
    color: COLORS.liteBlack,
  },
  avatar: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: '#D0EBEC',
  },
  profileDetails: {
    flex: 1,
    marginLeft: moderateScale(14),
    marginRight: moderateScale(14),
  },
  emailText: {
    marginTop: verticalScale(6),
  },
  editButton: {
    width: moderateScale(26),
    height: moderateScale(26),
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLinkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  quickLinkCard: {
    width: '31%',
    minHeight: verticalScale(96),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(8),
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
  },
  quickLinkTitle: {
    marginTop: verticalScale(9),
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E51F2F',
  },
  menuListCard: {
    overflow: 'hidden',
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
  },
  menuListItem: {
    minHeight: verticalScale(48),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: moderateScale(14),
    paddingRight: moderateScale(18),
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderSeparate,
  },
  menuListItemLast: {
    borderBottomWidth: 0,
  },
  builder: {
    paddingHorizontal: moderateScale(23),
  },
  builderWrap: {
    alignItems: 'center',
    paddingTop: verticalScale(2),
    marginBottom: verticalScale(0),
  },
  footerWrap: {
    paddingTop: 32,
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.textBlack,
    textAlign: 'center',
    paddingBottom: verticalScale(2),
  },
});
