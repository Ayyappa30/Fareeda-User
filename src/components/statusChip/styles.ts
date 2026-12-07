import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from 'react-native-size-matters';

export const styles = StyleSheet.create({
  statusChip: {
    alignSelf: 'flex-start',
    borderRadius: moderateScale(6),
    paddingHorizontal: moderateScale(8),
    paddingVertical: verticalScale(3),
    // Holds its size against a long service name instead of being squeezed or
    // pushed out of the card.
    flexShrink: 0,
    marginLeft: moderateScale(8),
  },
  statusChipText: {
    letterSpacing: -0.2,
  },
});
