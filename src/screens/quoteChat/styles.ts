import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  chatLoading: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  header: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.white,
    backgroundColor: COLORS.backgroundGrey,
  },
  backButton: {
    width: scale(44),
    height: scale(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: moderateScale(4),
    gap: 6,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  quoteNumber: {
    letterSpacing: -0.5,
  },
  statusChip: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
  },
  statusChipText: {
    letterSpacing: -0.2,
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  headerMetaItem: {
    // borderRightWidth: scale(0.5),
    // borderRightColor: COLORS.borderGrey2,
    // paddingRight: moderateScale(8),
  },
  headerMetaText: {
    letterSpacing: -0.5,
  },
  noteButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Chat body
  chatBody: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  chatBackgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  messageList: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  chatContent: {
    flexGrow: 1,
    // paddingHorizontal: moderateScale(16),
    paddingVertical: 16,
    gap: 16,
  },
  siteVisitSection: {
    gap: 16,
    marginBottom: 8,
  },
  quotationSection: {
    marginHorizontal: -moderateScale(16),
    marginTop: 16,
  },

  // Composer
  // Floats over the thread in the bottom-right corner; `bottom` is set inline
  // from the keyboard and the composer's measured height.
  jumpToLatestButton: {
    position: 'absolute',
    right: moderateScale(16),
    height: moderateScale(40),
    width: moderateScale(40),
    borderRadius: moderateScale(20),
    // Filled: the chevron asset is a light stroke and needs a dark ground.
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.black,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  // overflow stays visible on the button so this can sit outside its edge.
  jumpToLatestBadge: {
    position: 'absolute',
    top: -moderateScale(2),
    right: -moderateScale(2),
    minWidth: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(3),
    backgroundColor: COLORS.statusRed,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: scale(1),
    borderColor: COLORS.white,
  },
  jumpToLatestBadgeText: {
    letterSpacing: -0.3,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    paddingTop: 14,
    paddingBottom: 14,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderGrey1,
  },
  composerInputWrap: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(16),
    paddingHorizontal: moderateScale(14),
  },
  composerInput: {
    letterSpacing: -0.5,
    paddingVertical: 14,
  },
  sendButton: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Shown in place of the composer once the booking is cancelled.
  disabledComposer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(16),
    paddingTop: 14,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderGrey1,
  },
  disabledComposerText: {
    textAlign: 'center',
    letterSpacing: -0.3,
    color: COLORS.subTitle,
  },
});
