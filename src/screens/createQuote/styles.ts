import { StyleSheet } from 'react-native';
import { moderateScale, scale } from 'react-native-size-matters';

import { COLORS, FONTS } from '../../themes';

// Shared by the dropdowns and the preferred-date field so a selected value
// looks identical in both.
const fieldPlaceholderText = {
  ...FONTS.txtStyleFuturaRegular(12, COLORS.grey),
  letterSpacing: -0.5,
};

const fieldValueText = {
  ...FONTS.txtStyleFuturaMedium(12, COLORS.liteBlack),
  // Must exceed the 12pt font size: a line box the same height as the glyphs
  // clips descenders, so "Deep Cleaning" lost the tail of its g.
  lineHeight: moderateScale(16),
  letterSpacing: -0.5,
};

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.backgroundGrey,
  },
  header: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.white,
    backgroundColor: COLORS.backgroundGrey,
  },
  backButton: {
    width: scale(44),
    height: scale(44),
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.black,
    letterSpacing: -0.5,
  },
  headerSpacer: {
    width: scale(44),
  },
  // flex + flexGrow keep the white sheet filling the screen when the form is
  // short, so the pinned actions sit against content rather than grey.
  scrollView: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: moderateScale(16),
    paddingVertical: 24,
  },

  // Address card
  addressCard: {
    width: '100%',
    borderRadius: moderateScale(20),
    backgroundColor: COLORS.white,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey3,
    marginBottom: 20,
    overflow: 'hidden',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: moderateScale(14),
    borderBottomWidth: scale(0.5),
    borderBottomColor: COLORS.borderGrey3,
  },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4),
  },
  addressLabel: {
    letterSpacing: -0.5,
  },
  addressEditIcon: {
    width: scale(24),
    height: scale(24),
    alignItems: 'center',
    justifyContent: 'center',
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
  addressPlaceholderText: {
    padding: moderateScale(14),
    letterSpacing: -0.4,
  },

  // Form fields
  fieldWrap: {
    marginBottom: 20,
  },
  // Carries the font/colour too, so InputField's bolder default label style
  // does not win for the Notes field.
  fieldLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.subTitleGrey),
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  noMargin: {
    marginVertical: 0,
  },
  // Applied over whichever control the field renders, so one style covers the
  // dropdown, text, date and upload boxes alike.
  fieldError: {
    borderWidth: scale(1),
    borderColor: COLORS.statusRed,
  },
  fieldLabelError: {
    color: COLORS.statusRed,
  },
  fieldErrorText: {
    ...FONTS.txtStyleFuturaRegular(11, COLORS.statusRed),
    flex: 1,
    marginTop: 6,
    letterSpacing: -0.5,
  },
  // Row holds the error on the left and the character count on the right.
  fieldFooter: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  fieldCounter: {
    ...FONTS.txtStyleFuturaRegular(11, COLORS.suggestText),
    marginTop: 6,
    marginLeft: 'auto',
    letterSpacing: -0.5,
  },
  dropdownField: {
    height: 56,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(16),
  },
  // Reads as fixed rather than broken: the value stays legible, the field just
  // no longer looks like an input.
  dropdownFieldLocked: {
    backgroundColor: COLORS.backgroundGrey,
    borderColor: COLORS.borderGrey1,
  },
  dropdownPlaceholder: fieldPlaceholderText,
  dropdownSelectedText: fieldValueText,
  // The library defaults list rows to system 16, which does not match the
  // closed field. Regular weight, since the row is not a chosen value yet.
  dropdownItemText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  dropdownList: {
    borderRadius: moderateScale(14),
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey,
    overflow: 'hidden',
  },

  // Dynamic (API-driven) fields
  dynamicInputBox: {
    height: 56,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(16),
  },
  checkboxGroup: {
    gap: 10,
  },
  choiceRow: {
    marginVertical: 0,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(4),
    borderWidth: scale(1),
    borderColor: COLORS.borderGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxTick: {
    ...FONTS.txtStyleFuturaMedium(11, COLORS.white),
  },
  checkboxLabel: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.liteBlack),
    letterSpacing: -0.5,
  },
  formLoading: {
    paddingVertical: moderateScale(24),
    alignItems: 'center',
    gap: 8,
  },
  formLoadingText: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.grey),
    letterSpacing: -0.5,
  },
  dropdownIconStyle: {
    width: scale(20),
    height: scale(20),
  },
  timingField: {
    height: 56,
    borderWidth: scale(0.5),
    borderColor: COLORS.borderGrey,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
  },
  timingPlaceholderText: fieldPlaceholderText,
  timingValueText: fieldValueText,
  notesBox: {
    height: 163,
    borderWidth: scale(1),
    borderColor: COLORS.borderGrey3,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(14),
    paddingTop: 6,
    paddingBottom: 8,
    alignItems: 'flex-start',
  },
  notesInput: {
    flex: 1,
    width: '100%',
    textAlignVertical: 'top',
    letterSpacing: -0.5,
  },

  // Media upload
  mediaUploadBox: {
    borderWidth: scale(1),
    borderColor: COLORS.borderGrey3,
    borderStyle: 'dashed',
    borderRadius: moderateScale(20),
    padding: moderateScale(14),
    gap: 20,
  },
  mediaUploadHeader: {
    alignItems: 'center',
    gap: 6,
  },
  mediaUploadHeaderDisabled: {
    opacity: 0.5,
  },
  mediaUploadTextWrap: {
    alignItems: 'center',
    gap: 4,
    width: moderateScale(272),
  },
  mediaUploadTitle: {
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  mediaUploadSubtitle: {
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  mediaImageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  mediaImageItem: {
    width: '47%',
    aspectRatio: 1,
    borderWidth: scale(0.75),
    borderColor: COLORS.borderGrey3,
    borderStyle: 'dashed',
    borderRadius: moderateScale(10),
    overflow: 'hidden',
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  mediaImageRemove: {
    position: 'absolute',
    top: moderateScale(6),
    right: moderateScale(6),
    width: scale(20),
    height: scale(20),
    borderRadius: scale(10),
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Action buttons
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
    backgroundColor: COLORS.white,
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(12),
    paddingBottom: moderateScale(16),
    borderTopWidth: scale(0.5),
    borderTopColor: COLORS.borderGrey3,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: scale(0.5),
    borderColor: COLORS.textLight,
    backgroundColor: COLORS.white,
  },
  cancelButtonText: {
    color: COLORS.textLight,
    letterSpacing: -0.5,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
  },
  submitButtonText: {
    letterSpacing: -0.5,
  },
});
