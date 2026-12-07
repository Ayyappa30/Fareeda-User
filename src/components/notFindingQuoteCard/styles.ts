import { Dimensions, StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

const { width } = Dimensions.get('window');
const QUOTE_CARD_HEIGHT = verticalScale(180);
export const QUOTE_CARD_WIDTH = width - moderateScale(32);
export const QUOTE_CARD_HEIGHT_VALUE = QUOTE_CARD_HEIGHT;

export const styles = StyleSheet.create({
  quoteCard: {
    height: QUOTE_CARD_HEIGHT,
    marginTop: 0,
    borderRadius: 20,
    overflow: 'hidden',
  },
  quoteImage: {
    borderRadius: 20,
    resizeMode: 'cover',
    width: QUOTE_CARD_WIDTH + scale(28),
    transform: [{ translateX: scale(30) }],
  },
  quoteGradient: {
    ...StyleSheet.absoluteFillObject,
    width: QUOTE_CARD_WIDTH,
    height: QUOTE_CARD_HEIGHT,
  },
  quoteTint: {
    flex: 1,
    padding: 16,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  quoteTitle: {
    lineHeight: verticalScale(28),
    letterSpacing: -0.5,
  },
  quoteDescription: {
    marginTop: verticalScale(10),
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  quoteButton: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(22),
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  quoteText: {
    fontWeight: 400,
    letterSpacing: -0.5,
  },
});
