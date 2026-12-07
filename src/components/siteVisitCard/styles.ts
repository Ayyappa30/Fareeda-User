import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    paddingHorizontal: moderateScale(16),
  },
  header: {
    backgroundColor: '#EDECEC',
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    borderTopLeftRadius: moderateScale(20),
    borderTopRightRadius: moderateScale(20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: moderateScale(10),
    paddingHorizontal: moderateScale(14),
    paddingVertical: 16,
  },
  title: {
    letterSpacing: -0.5,
  },
  statusChip: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(4),
    paddingHorizontal: moderateScale(4),
    paddingVertical: moderateScale(2),
  },
  statusChipText: {
    letterSpacing: -0.2,
  },
  body: {
    backgroundColor: COLORS.white,
    borderLeftWidth: scale(0.5),
    borderRightWidth: scale(0.5),
    borderBottomWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    borderBottomLeftRadius: moderateScale(20),
    borderBottomRightRadius: moderateScale(20),
    paddingHorizontal: moderateScale(14),
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: scale(0.5),
    borderBottomColor: COLORS.borderGrey3,
  },
  rowNoBorder: {
    borderBottomWidth: 0,
  },
  rowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  rowLabel: {
    letterSpacing: -0.5,
  },
  rowValue: {
    letterSpacing: -0.5,
  },
  staffList: {
    alignItems: 'flex-end',
    gap: 10,
  },
  staffItem: {
    alignItems: 'flex-end',
    gap: 4,
  },
  staffName: {
    letterSpacing: -0.5,
  },
  staffRole: {
    letterSpacing: -0.2,
  },
  priceLabel: {
    letterSpacing: -0.5,
  },
  priceValue: {
    letterSpacing: -0.5,
  },
  ctaButton: {
    minHeight: 0,
    height: moderateScale(36),
    borderRadius: moderateScale(8),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(12),
    marginTop: 4,
  },
  ctaButtonText: {
    letterSpacing: -0.5,
  },
});
