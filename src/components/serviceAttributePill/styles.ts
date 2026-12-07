import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

const HAIRLINE = scale(0.5);

export const styles = StyleSheet.create({
  pill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundGrey,
    borderWidth: HAIRLINE,
    borderColor: COLORS.subtitleText,
    borderRadius: 999,
    overflow: 'hidden',
  },
  cell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(20),
  },
  cellDivider: {
    borderRightWidth: HAIRLINE,
    borderRightColor: COLORS.subtitleText,
  },
  text: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.liteBlack),
    letterSpacing: -0.5,
    flexShrink: 1,
  },
});
