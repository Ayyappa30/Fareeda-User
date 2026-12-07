import { StyleSheet } from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingBottom: 14,
    borderColor: COLORS?.white,
    borderBottomWidth: 1,
  },
  backButton: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.titleColor,
    letterSpacing: -0.5,
  },
  headerSpacer: {
    width: scale(42),
  },
  listWrap: {
    flex: 1,
    marginTop: 14,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(12),
  },
  itemSeparator: {
    height: verticalScale(14),
  },
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    padding: moderateScale(14),
    
  },
  addressCardSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  rowRight: {
    flexDirection: 'row',
    zIndex: 2,
    elevation: 2,
  },
  location3dIconWrap: {
    width: scale(22),
    height: scale(22),
    alignItems: 'center',
    justifyContent: 'center',
  },
  phone: {
    letterSpacing: -0.5,
    fontWeight:500
  },
  roundIcon: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    color: COLORS.liteBlack,
    letterSpacing: -0.5,
  },
  addressText: {
    marginBottom: 10,
    lineHeight: 16,
    letterSpacing: -0.5,
    fontWeight: 400
  },
  footer: {
    // paddingHorizontal: 16,
    paddingBottom: 24,
    paddingTop: 12,
  },
  addButton: {
    borderRadius: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 20,
  },
  defaultAddressLoaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.58)',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(22),
    paddingBottom: verticalScale(40),
  },
  emptyTitle: {
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: verticalScale(6),
  },
  emptyMessage: {
    textAlign: 'center',
    lineHeight: verticalScale(18),
  },
  deleteModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  deleteModalBackdropFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
  },
  deleteModalPanel: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    paddingTop: verticalScale(10),
  },
  deleteSheetHandle: {
    alignSelf: 'center',
    width: scale(34),
    height: verticalScale(2),
    borderRadius: scale(2),
    backgroundColor: COLORS.borderGrey2,
  },
  deleteSheetContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(18),
    alignItems: 'center',
  },
  deleteModalTitle: {
    letterSpacing: -0.5,
    marginBottom: verticalScale(6),
    textAlign: 'center',
  },
  deleteModalMessage: {
    lineHeight: verticalScale(18),
    textAlign: 'center',
    marginBottom: verticalScale(20),
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: scale(16),
    width: '100%',
  },
  cancelDeleteButton: {
    flex: 1,
    height: verticalScale(36),
    borderRadius: scale(6),
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmDeleteButton: {
    flex: 1,
    height: verticalScale(36),
    borderRadius: scale(6),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
