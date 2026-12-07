import { StyleSheet, TextStyle } from 'react-native';
import { moderateScale, verticalScale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: verticalScale(68),
    paddingHorizontal: 14,
    paddingTop: 14,
    position: 'relative',
  },
  title: {
    lineHeight: verticalScale(20),
    letterSpacing: -0.5,
    fontWeight: 500,
  },
  headerImage: {
    width: 84,
    height: 84,
    position: 'absolute',
    right: 14,
    bottom: 0,
    resizeMode: 'contain',
  },
  divider: {
    height: 0.5,
    backgroundColor: COLORS.borderGrey3,
    bottom: 5,
  },
  stepsWrap: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 5,
    minHeight: verticalScale(70),
    // paddingVertical:14
  },
  stepMarkerColumn: {
    width: moderateScale(36),
    alignItems: 'center',
    position: 'relative',
    alignSelf: 'stretch',
  },
  stepCircle: {
    width: 18,
    height: 18,
    borderRadius: moderateScale(13),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    elevation: 1,
    top: 5,
  },
  stepNumber: {
    ...(FONTS.txtStyleFuturaMedium(10, COLORS.white) as TextStyle),
    fontWeight: 500,
  },
  connectorLine: {
    position: 'absolute',
    top: verticalScale(23),
    bottom: 0,
    left: '50%',
    width: 1.5,
    marginLeft: -0.75,
    alignItems: 'center',
    backgroundColor: COLORS.borderGrey,
  },
  lastConnectorLine: {
    display: 'none',
  },
  midDot: {
    position: 'absolute',
    top: verticalScale(8),
    width: 5,
    height: 5,
    borderRadius: moderateScale(3),
    backgroundColor: COLORS.borderGrey,
  },
  stepCopy: {
    flex: 1,
    paddingTop: 3.5,
    gap: 4,
  },
  stepTitle: {
    ...(FONTS.txtStyleFuturaMedium(14, COLORS.black1) as TextStyle),
    fontWeight: 500,
    letterSpacing: -0.5,
  },
  stepDescription: {
    ...(FONTS.txtStyleFuturaRegular(10, COLORS.subTitleGrey) as TextStyle),
    lineHeight: verticalScale(15),
    fontWeight: 400,
    letterSpacing: -0.5,
  },
  stepDescriptionExpanded: {
    paddingBottom: verticalScale(16),
  },
  stepViewMoreText: {
    ...(FONTS.txtStyleFuturaRegular(10, COLORS.primary) as TextStyle),
    lineHeight: verticalScale(15),
    fontWeight: 400,
    letterSpacing: -0.5,
  },
});
