// core
import {StyleSheet} from 'react-native';

// themes
import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  appBackgroundContainer: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'flex-end',
  },
  headerContainer: {flex: 0.12, justifyContent: 'center'},
  bodyContainer: {
    backgroundColor: COLORS.white,
    flex: 0.85,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
});
