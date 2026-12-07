import { StyleSheet } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  wordsSection: {
    marginTop: 0,
    borderRadius: 20 ,
    backgroundColor: COLORS.white,
    paddingTop: 20,
    paddingBottom: 0,
    overflow: 'hidden',
  },
  wordsHeader: {
    height: verticalScale(48),
    paddingHorizontal: scale(16),
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  wordsTitle: {
    lineHeight: verticalScale(20),
    letterSpacing: -0.5,
    fontWeight: 500,
  },
  wordsImageWrap: {
    width: scale(104),
    height: verticalScale(48),
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  wordsPeopleImage: {
    position: 'absolute',
    width: scale(72),
    height: verticalScale(68),
    resizeMode: 'contain',
    top: -verticalScale(20),
    right: scale(-10),
  },
  wordsStarTop: {
    position: 'absolute',
    top: -verticalScale(18),
    right: scale(18),
    transform: [{ rotate: '-30deg' }],
  },
  wordsStarLeft: {
    position: 'absolute',
    top: -verticalScale(4),
    left: scale(45),
    transform: [{ rotate: '-120deg' }],
  },
  wordsStarBottom: {
    position: 'absolute',
    bottom: verticalScale(10),
    left: scale(35),
    transform: [{ rotate: '150deg' }],
  },
  wordsDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.borderGrey2,
  },
  testimonialList: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(16),
  },
  testimonialSeparator: {
    width: scale(12),
  },
  testimonialCard: {
    width: scale(230),
    minHeight: verticalScale(182),
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: COLORS.subtitleText,
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(14),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(14),
  },
  testimonialStars: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: scale(2),
  },
  testimonialDescription: {
    marginTop: verticalScale(12),
    lineHeight: verticalScale(17),
    letterSpacing: -0.5,
  },
  testimonialDivider: {
    height: 0.5,
    backgroundColor: COLORS.subtitleText,
    marginTop: verticalScale(12),
  },
  testimonialUserRow: {
    marginTop: verticalScale(12),
    flexDirection: 'row',
  },
  avatarImage: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(15),
    marginRight: scale(10),
  },
  // Applied on top of avatarImage when there is no photo, so the initials sit
  // in a circle of exactly the same size as the image would occupy.
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 1,
  },
  staffName: {
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  staffLocation: {
    fontWeight: 400,
    letterSpacing: -0.5,
  },
});
