import {StyleSheet} from 'react-native';
import {moderateScale} from 'react-native-size-matters';

import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  coordinatesBlock: {
    marginTop: moderateScale(8),
  },
  controlsSpacer: {
    height: moderateScale(10),
  },
  controlsWrapper: {
    marginTop: moderateScale(12),
  },
  statsCard: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: moderateScale(14),
    marginTop: moderateScale(12),
    padding: moderateScale(14),
  },
  statsLabel: {
    ...FONTS.txtStyleFuturaRegular(13, '#64748B'),
  },
  statsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: moderateScale(8),
  },
  statsValue: {
    ...FONTS.txtStyleFuturaSemiBold(14, COLORS.primary),
  },
});
