// core
import { StyleSheet } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

export const styles = StyleSheet.create({
  containerStyle: {
    width: scale(56),
    height: verticalScale(29),
    borderRadius: scale(20),
  },
  circleStyle: {
    width: scale(12),
    height: scale(12),
    borderRadius: scale(30),
  },
  requiredAsterisk: {
    color: 'red',
  },
});
