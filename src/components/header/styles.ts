// core
import {StyleSheet} from 'react-native';
import {moderateScale, scale} from 'react-native-size-matters';

// styles and themes
import {COLORS, FONTS} from '../../themes';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: moderateScale(16),
    justifyContent: 'space-between',
  },
  backIcon: {left: moderateScale(10)},
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
    marginRight: moderateScale(10),
  },
  title: {
    maxWidth: '55%',
    marginLeft: moderateScale(25),
    ...FONTS.txtStyleFuturaMedium(22, COLORS.white),
  },
  rightIcon: {right: moderateScale(10)},
  centerContainer: {flex: 1, alignItems: 'center'},
  letterProfile: {
    height: 34,
    width: 34,
    borderRadius: 50,
    marginHorizontal: moderateScale(8),
    backgroundColor: COLORS.red_2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
