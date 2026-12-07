import { StyleSheet } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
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
    borderColor: COLORS.white,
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
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(14),
    borderBottomWidth: 1,
    borderColor: COLORS.white,
  },
  clearButton: {
    alignSelf: 'flex-end',
    paddingVertical: verticalScale(10),
  },
  loadingIndicator: {
    marginTop: verticalScale(40),
  },
  listContent: {
    paddingVertical: verticalScale(12),
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(10),
  },
  notificationContent: {
    flex: 1,
  },
  notificationBody: {
    marginTop: verticalScale(4),
    marginBottom: verticalScale(6),
    lineHeight: verticalScale(18),
  },
  deleteAction: {
    backgroundColor: COLORS.red,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    borderRadius: scale(12),
    marginBottom: verticalScale(10),
    marginLeft: scale(8),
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
});
