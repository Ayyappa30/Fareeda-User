import { StyleSheet, TextStyle } from 'react-native';
import { moderateScale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey1,
    overflow: 'hidden',
  },
  title: {
    ...(FONTS.txtStyleFuturaMedium(16, COLORS.black1) as TextStyle),
    fontWeight: 500,
    letterSpacing: -0.5,
    paddingHorizontal: 14,
    paddingTop: 20,
    paddingBottom: 20,
  },
  divider: {
    height: 0.5,
    backgroundColor: COLORS.borderGrey3,
  },
  list: {
    paddingHorizontal: 14,
  },
  faqItem: {
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.borderGrey3,
    paddingVertical: verticalScale(16),
  },
  lastFaqItem: {
    borderBottomWidth: 0,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: moderateScale(12),
  },
  questionText: {
    ...(FONTS.txtStyleFuturaMedium(14, COLORS.black1) as TextStyle),
    flex: 1,
    lineHeight: verticalScale(19),
    fontWeight: 500,
    letterSpacing: -0.5,
  },
  chevronWrap: {
    marginTop: verticalScale(2),
  },
  answerText: {
    ...(FONTS.txtStyleFuturaRegular(10, COLORS.grey1) as TextStyle),
    lineHeight: verticalScale(14),
    marginTop: verticalScale(10),
    paddingRight: moderateScale(22),
    // fontWeight: 400,
    letterSpacing: -0.2,
  },
  answerViewMoreText: {
    ...(FONTS.txtStyleFuturaRegular(10, COLORS.primary) as TextStyle),
    lineHeight: verticalScale(14),
    fontWeight: 400,
    letterSpacing: -0.2,
  },
});
