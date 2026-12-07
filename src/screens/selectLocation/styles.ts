import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  header: {
    backgroundColor: COLORS.backgroundGrey,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(14),
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.titleColor,
    letterSpacing: -0.5,
  },
  headerSpacer: {
    width: scale(42),
  },
  content: {
    flex: 1,
  },
  mapSection: {
    flex: 1,
  },
  mapWrap: {
    flex: 1,
    height: verticalScale(300),
    position: 'relative',
  },
  headerSearchWrap: {
    marginTop: verticalScale(6),
    gap: verticalScale(8),
  },
  mapSearchInputWrap: {
    minHeight: verticalScale(44),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapSearchInput: {
    ...FONTS.txtStyleFuturaRegular(14, COLORS.black1),
    flex: 1,
    fontWeight: '400',
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  searchActionButton: {
    width: scale(28),
    height: scale(28),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(-6),
  },
  suggestionsWrap: {
    maxHeight: verticalScale(176),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderPrimary,
    overflow: 'hidden',
  },
  suggestionItem: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderGrey3,
  },
  suggestionTitle: {
    letterSpacing: -0.3,
  },
  suggestionSubtitle: {
    marginTop: verticalScale(2),
    letterSpacing: -0.3,
  },
  currentLocationButton: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: verticalScale(12),
    backgroundColor: COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(6),
    // shadowColor: COLORS.black,
    // shadowOffset: {
    //   width: 0,
    //   height: 2,
    // },
    // shadowOpacity: 0.12,
    // shadowRadius: 4,
    // elevation: 3,
    // zIndex: 1,
  },
  currentLocationButtonLoading: {
    paddingHorizontal: 10,
  },
  currentLocationButtonText: {
    color: COLORS.black1,
    letterSpacing: -0.5,
    fontWeight: '400',
  },
  detailsSection: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: verticalScale(14),
    paddingBottom: verticalScale(12),
    // marginBottom: verticalScale(20),
    justifyContent: 'flex-end',
    flexShrink: 0,
  },
  detailsSectionLoggedOut: {},
  loginPrompt: {
    // minHeight: verticalScale(52),
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: moderateScale(12),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    marginBottom: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(10),
    
  },
  loginPromptText: {
    flex: 1,
    lineHeight: 18,
    fontWeight: '400',
  },
  loginButton: {
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical:10
  },
  sectionTitle: {
    color: COLORS.black1,
    fontWeight: '600',
  },
  divider: {
    height: 0.5,
    backgroundColor: COLORS.borderGrey2,
    marginTop: verticalScale(10),
    marginBottom: verticalScale(12),
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginBottom: verticalScale(14),
  },
  addressLoaderWrap: {
    width: scale(24),
    height: scale(24),
    alignItems: 'center',
    justifyContent: 'center',
  },
  location3dIconWrap: {
    width: scale(24),
    height: scale(32),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  addressText: {
    flex: 1,
    flexShrink: 1,
    lineHeight: 18,
    fontWeight: '400',
  },
  addDetailsButton: {
    height: verticalScale(50),
    borderRadius: moderateScale(12),
  },
});
