import {StyleSheet, TextStyle} from 'react-native';

type FontStyleMap = Record<string, TextStyle>;

const GLOBAL_STYLES = StyleSheet.create<FontStyleMap>({
  'font-regular': {
    fontFamily: 'GeneralSans-Regular',
  },
  'font-semibold': {
    fontFamily: 'GeneralSans-Semibold',
  },
  'font-medium': {
    fontFamily: 'GeneralSans-Medium',
  },
  'font-bold': {
    fontFamily: 'GeneralSans-Bold',
  },
  'font-light': {
    fontFamily: 'GeneralSans-Light',
  },
  'padding-Horizontal': {
    paddingHorizontal: 16,
  },
});

export default GLOBAL_STYLES;
