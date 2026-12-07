import { Dimensions, StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS } from '../../themes';

const SHEET_HORIZONTAL_PADDING = moderateScale(16);
const MEDIA_IMAGE_SIZE =
  Dimensions.get('window').width - SHEET_HORIZONTAL_PADDING * 2;

export const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000073',
  },
  panel: {
    maxHeight: '88%',
    width: '100%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    overflow: 'hidden',
  },
  handle: {
    width: scale(30),
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderGrey2,
    alignSelf: 'center',
    marginTop: 10,
  },
  content: {
    paddingHorizontal: SHEET_HORIZONTAL_PADDING,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 20,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 16,
    borderBottomWidth: scale(0.5),
    borderBottomColor: COLORS.borderGrey2,
    borderStyle: 'dashed',
    paddingTop: 24,
    marginHorizontal: SHEET_HORIZONTAL_PADDING,
  },
  title: {
    letterSpacing: -0.5,
  },
  // Sized to the 16pt title's line box, and on moderateScale so it tracks the
  // text across screen sizes — scale() grows faster and would drift apart.
  editIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
  },

  // Address card
  detailLoading: {
    paddingVertical: moderateScale(32),
    alignItems: 'center',
  },
  addressCard: {
    width: '100%',
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.white,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    overflow: 'hidden',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
    padding: moderateScale(14),
    borderBottomWidth: scale(0.5),
    borderBottomColor: COLORS.borderGrey3,
  },
  addressLabel: {
    letterSpacing: -0.5,
  },
  addressBody: {
    padding: moderateScale(14),
    gap: 8,
  },
  homeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  homeTitle: {
    letterSpacing: -0.5,
  },
  addressText: {
    letterSpacing: -0.5,
    lineHeight: 17,
  },
  phoneText: {
    letterSpacing: -0.5,
  },

  // Read-only fields
  fieldWrap: {
    gap: 8,
  },
  fieldLabel: {
    letterSpacing: -0.5,
  },
  // minHeight, not height: a value that wraps past one line grows the box
  // instead of spilling out of a fixed 56.
  fieldValueBox: {
    minHeight: 56,
    justifyContent: 'center',
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
  },
  fieldValueText: {
    letterSpacing: -0.5,
    lineHeight: 18,
  },
  // Capped so a long note scrolls in place rather than pushing the rest of the
  // sheet out of reach. Padding belongs to the content, not the ScrollView.
  notesBox: {
    minHeight: 96,
    maxHeight: moderateScale(160),
    borderWidth: scale(0.5),
    borderColor: COLORS.grey,
    borderRadius: moderateScale(8),
  },
  // Chosen radio/checkbox options, matching the controls on the form itself.
  choiceGroup: {
    gap: 10,
    paddingTop: 4,
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioOuter: {
    height: scale(14),
    width: scale(14),
    borderRadius: scale(20),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    height: scale(4),
    width: scale(4),
    borderRadius: scale(10),
    backgroundColor: COLORS.white,
  },
  checkboxOn: {
    height: moderateScale(18),
    width: moderateScale(18),
    borderRadius: moderateScale(4),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxTick: {
    color: COLORS.white,
    fontSize: moderateScale(11),
    lineHeight: moderateScale(14),
  },
  choiceLabel: {
    flex: 1,
    letterSpacing: -0.5,
  },
  notesContent: {
    paddingHorizontal: moderateScale(14),
    paddingTop: 6,
    paddingBottom: 8,
  },
  notesText: {
    letterSpacing: -0.5,
    lineHeight: 18,
  },

  // Uploaded media
  mediaSection: {
    gap: 8,
  },
  mediaHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mediaHeaderLabel: {
    letterSpacing: -0.5,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  paginationArrow: {
    padding: 4,
  },
  paginationArrowDisabled: {
    opacity: 0.35,
  },
  paginationText: {
    letterSpacing: -0.5,
  },
  mediaImage: {
    width: MEDIA_IMAGE_SIZE,
    height: MEDIA_IMAGE_SIZE,
    alignSelf: 'center',
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.backgroundGrey,
  },
});
