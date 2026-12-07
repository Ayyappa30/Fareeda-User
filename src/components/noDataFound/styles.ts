// core
import {StyleSheet} from 'react-native';
import {moderateScale, scale} from 'react-native-size-matters';

// Styles and themes
import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  emptyListContainer: {
    alignItems: 'center',
    gap: scale(24),
    paddingVertical: moderateScale(30),
  },
  noFarmerText: FONTS.txtStyleFuturaSemiBold(18, COLORS.black_1),
  emptyEventContainer: {
    marginTop: '40%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(16),
    marginHorizontal: moderateScale(20),
  },
  noEventText: {
    ...FONTS.txtStyleFuturaSemiBold(20, COLORS.black),
    textAlign: 'center',
  },
  noEventText_1: {
    ...FONTS.txtStyleFuturaRegular(14, COLORS.gray_1),
    textAlign: 'center',
  },
});
