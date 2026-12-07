import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: verticalScale(32),
  },
  headerWrap: {
    paddingHorizontal: moderateScale(24),
    paddingVertical: verticalScale(16),
  },
  titleBlack: {
    color: COLORS.black,
    textAlign: 'center',
  },
});
