import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  receiverRow: {
    alignItems: 'flex-start',
    paddingHorizontal: moderateScale(16),
  },
  senderRow: {
    alignItems: 'flex-end',
    paddingHorizontal: moderateScale(16),
  },
  receiverBubble: {
    maxWidth: '76%',
    backgroundColor: COLORS.backgroundGrey,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
  },
  senderBubble: {
    maxWidth: '76%',
    backgroundColor: COLORS.white,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey1,
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
  },
  bubbleText: {
    letterSpacing: -0.5,
    lineHeight: 18,
  },
  bubbleTime: {
    alignSelf: 'flex-end',
    marginTop: moderateScale(4),
    letterSpacing: -0.3,
  },
  dayDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
  },
  dayDividerLine: {
    flex: 1,
    height: scale(0.5),
    backgroundColor: COLORS.borderGrey1,
  },
  dayDividerLabel: {
    letterSpacing: -0.3,
  },
  // flexShrink so a long event message wraps inside the chip instead of
  // squeezing the rails out of the row.
  systemChip: {
    flexShrink: 1,
    borderWidth: scale(0.5),
    borderColor: COLORS.primary,
    borderRadius: moderateScale(20),
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(6),
    backgroundColor: COLORS.white,
  },
  systemChipText: {
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  systemChipTime: {
    textAlign: 'center',
    marginTop: moderateScale(2),
    letterSpacing: -0.2,
  },
});
