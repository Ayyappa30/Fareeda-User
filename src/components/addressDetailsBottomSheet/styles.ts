import { StyleSheet, TextStyle } from 'react-native';
import {
  moderateScale,
  ms,
  scale,
  verticalScale,
} from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

export const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
  },
  sheetHandle: {
    width: scale(32),
    height: verticalScale(2),
    borderRadius: scale(2),
    backgroundColor: COLORS.darkGrey,
  },
  backdropPressArea: {
    flex: 1,
  },
  stickyContent: {
    paddingHorizontal: 16,
    paddingTop: verticalScale(12),
  },
  sheetScroll: {
    flex: 1,
  },
  sheetContent: {
    paddingHorizontal: 16,
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(96),
  },
  sheetContentKeyboard: {
    paddingBottom: verticalScale(190),
  },
  sheetTitle: {
    color: COLORS.black1,
    // marginTop: verticalScale(2),
    marginBottom: verticalScale(16),
    fontWeight: 600,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
  },
  locationText: {
    flex: 1,
    lineHeight: 20,
    color: COLORS.black1,
    fontWeight: '400',
  },
  divider: {
    height: 0.5,
    backgroundColor: COLORS.borderGrey2,
    marginTop: verticalScale(14),
    marginBottom: verticalScale(14),
  },
  fieldWrap: {
    gap: verticalScale(8),
    marginBottom: verticalScale(18),
  },
  fieldLabel: {
    fontWeight: 400,
  },
  input: {
    minHeight: 56,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    ...(FONTS.txtStyleFuturaRegular(12, COLORS.black1) as TextStyle),
    lineHeight: ms(12),
    letterSpacing: -0.5,
    overflow: 'hidden',
  },
  inputError: {
    borderColor: '#FF0000',
  },
  addressTypeWrap: {
    gap: verticalScale(8),
    marginBottom: verticalScale(20),
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  typePill: {
    minHeight: 28,
    paddingHorizontal: scale(10),
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  typePillSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  typePillDisabled: {
    opacity: 0.45,
    backgroundColor: COLORS.backgroundGrey,
  },
  footerWrap: {
    backgroundColor: COLORS.white,
  },
  sheetFooter: {
    paddingHorizontal: 16,
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(16),
    backgroundColor: COLORS.white,
    borderTopWidth: 0.5,
    borderTopColor: COLORS.borderGrey2,
  },
  sheetFooterKeyboard: {
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(8),
    shadowColor: COLORS.black,
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  saveButton: {
    height: verticalScale(50),
    borderRadius: moderateScale(12),
  },
});
