

  // core
import {StyleSheet} from 'react-native';

// styles and themes
import {COLORS} from '../../themes';

export const styles = StyleSheet.create({
    barContainer: {flex: 1},
  barOutter: {
    width: '100%',
    height: 8,
    backgroundColor: COLORS.gray_3,
    borderRadius: 10,
  },
  barInner: {
    height: 8,
    borderRadius: 10,
  },
});
