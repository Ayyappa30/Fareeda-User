import { StyleSheet } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(30),
  },
  title: {
    color: COLORS.darkBlack,
    marginBottom: verticalScale(6),
  },
  subtitle: {
    color: COLORS.grey,
  },
});
