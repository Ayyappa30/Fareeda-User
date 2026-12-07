import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { Asset, launchImageLibrary } from 'react-native-image-picker';

import { AppText, InputField } from '../../components';
import RadioButton from '../../components/radioButton';
import CustomDateTimePicker from '../../components/customDatePicker';
import { showToast } from '../../components/toastMessage';
import { COLORS } from '../../themes';
import {
  arrowDownGrey as ArrowDownIcon,
  closeSquare as CloseIcon,
  mediaUploadIcon as MediaUploadIcon,
} from '../../assets/svg';
import type { QuotationAnswers, QuotationFormField } from './types';
import { isExistingFile } from './types';
import { branchFieldsFor } from './formPayload';
import FormDropdown from './FormDropdown';
import { styles } from './styles';

type DynamicFormFieldsProps = {
  fields: QuotationFormField[];
  answers: QuotationAnswers;
  onChange: (fieldId: number, value: unknown) => void;
  /** Validation messages keyed by field id; set when submit finds a gap. */
  errors?: Record<number, string>;
};

const MAX_FILES_FALLBACK = 5;
/** Typed fields are capped; the multiline box gets the longer allowance. */
const MAX_TEXT_LENGTH = 100;
const MAX_LONG_TEXT_LENGTH = 500;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

const asString = (value: unknown) => (typeof value === 'string' ? value : '');

/** Shown to the user as DD-MM-YYYY regardless of device locale. */
const toDisplayDate = (iso: string) => {
  const [year, month, day] = iso.split('-');

  return year && month && day ? `${day}-${month}-${year}` : '';
};

// Stored as YYYY-MM-DD so the value is already a plain string: isEmptyAnswer
// and buildQuotationRequest treat it like any other text answer, no special
// casing needed in the payload. Built from local parts rather than
// toISOString(), which shifts to UTC and can land on the previous day.
const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;

/** Only typed fields are capped — choice, date and upload fields are not. */
const maxLengthFor = (field: QuotationFormField) => {
  if (field.fieldType === 'LONG_TEXT') {
    return MAX_LONG_TEXT_LENGTH;
  }

  return field.fieldType === 'SHORT_TEXT' ||
    field.fieldType === 'EMAIL' ||
    field.fieldType === 'PHONE_NUMBER' ||
    field.fieldType === 'NUMBER'
    ? MAX_TEXT_LENGTH
    : undefined;
};

const asOptionIds = (value: unknown) =>
  Array.isArray(value) ? (value as number[]) : [];

type QuoteFile = Asset & { id?: number };

const asAssets = (value: unknown) =>
  Array.isArray(value) ? (value as QuoteFile[]) : [];

const DynamicFormFields: React.FC<DynamicFormFieldsProps> = ({
  fields,
  answers,
  onChange,
  errors = {},
}) => {
  const pickFiles = async (field: QuotationFormField) => {
    const maxFiles = field.maxFiles ?? MAX_FILES_FALLBACK;
    const current = asAssets(answers[field.id]);

    if (current.length >= maxFiles) {
      showToast('error', `You can upload up to ${maxFiles} files`, '');
      return;
    }

    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: maxFiles - current.length,
    });

    if (!result.assets?.length) {
      return;
    }

    const withinSize = result.assets.filter(
      asset => (asset.fileSize ?? 0) <= MAX_IMAGE_SIZE_BYTES,
    );

    if (withinSize.length < result.assets.length) {
      showToast(
        'error',
        `Each image must be ${MAX_IMAGE_SIZE_MB} MB or less`,
        '',
      );
    }

    if (withinSize.length) {
      onChange(field.id, [...current, ...withinSize]);
    }
  };

  const renderControl = (field: QuotationFormField) => {
    const hasError = Boolean(errors[field.id]);

    switch (field.fieldType) {
      case 'DROPDOWN':
        return (
          <FormDropdown
            style={[styles.dropdownField, hasError && styles.fieldError]}
            placeholderStyle={styles.dropdownPlaceholder}
            selectedTextStyle={styles.dropdownSelectedText}
            containerStyle={styles.dropdownList}
            data={(field.options ?? []).map(option => ({
              label: option.label,
              value: option.id,
            }))}
            labelField="label"
            valueField="value"
            placeholder={field.placeholder ?? 'Select'}
            value={answers[field.id] ?? null}
            onChange={item => onChange(field.id, item.value)}
            renderRightIcon={() => <ArrowDownIcon width={20} height={20} />}
          />
        );

      case 'RADIO': {
        const selected = answers[field.id];

        return (
          <RadioButton
            data={(field.options ?? []).map(option => ({
              id: String(option.id),
              label: option.label,
            }))}
            // The component matches loosely, so ids travel as strings and the
            // numeric option id is stored back on change.
            value={
              selected === undefined || selected === null
                ? ''
                : String(selected)
            }
            onChangeValue={(item: any) => onChange(field.id, Number(item.id))}
            labelStyle={styles.checkboxLabel}
            // The component's own rows carry a vertical margin that stacks on
            // top of the group's gap; clearing it leaves the gap in charge, so
            // radio options sit exactly as far apart as checkbox options.
            containerStyle={styles.choiceRow}
            style={styles.checkboxGroup}
          />
        );
      }

      case 'CHECKBOX': {
        const selected = asOptionIds(answers[field.id]);

        return (
          <View style={styles.checkboxGroup}>
            {(field.options ?? []).map(option => {
              const isChecked = selected.includes(option.id);

              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isChecked }}
                  style={styles.checkboxRow}
                  onPress={() =>
                    onChange(
                      field.id,
                      isChecked
                        ? selected.filter(id => id !== option.id)
                        : [...selected, option.id],
                    )
                  }
                >
                  <View
                    style={[styles.checkbox, isChecked && styles.checkboxOn]}
                  >
                    {isChecked ? (
                      <AppText style={styles.checkboxTick}>{'✓'}</AppText>
                    ) : null}
                  </View>
                  <AppText style={styles.checkboxLabel}>{option.label}</AppText>
                </Pressable>
              );
            })}
          </View>
        );
      }

      case 'FILE_UPLOAD': {
        const files = asAssets(answers[field.id]);
        const maxFiles = field.maxFiles ?? MAX_FILES_FALLBACK;
        const isFull = files.length >= maxFiles;

        return (
          <View style={[styles.mediaUploadBox, hasError && styles.fieldError]}>
            <Pressable
              style={[
                styles.mediaUploadHeader,
                isFull && styles.mediaUploadHeaderDisabled,
              ]}
              onPress={() => pickFiles(field)}
              disabled={isFull}
            >
              <MediaUploadIcon width={56} height={56} />
              <View style={styles.mediaUploadTextWrap}>
                <AppText
                  weight="medium"
                  size={12}
                  color={COLORS.black}
                  style={styles.mediaUploadTitle}
                >
                  Click to upload Images
                </AppText>
                <AppText
                  weight="regular"
                  size={10}
                  color={COLORS.suggestText}
                  style={styles.mediaUploadSubtitle}
                >
                  {`Each image maximum size ${MAX_IMAGE_SIZE_MB} MB, upload maximum ${maxFiles} images`}
                </AppText>
              </View>
            </Pressable>

            {files.length > 0 ? (
              <View style={styles.mediaImageGrid}>
                {files.map((asset, index) => (
                  <View
                    key={
                      isExistingFile(asset)
                        ? `saved-${asset.id}`
                        : asset.uri ?? `${asset.fileName}-${index}`
                    }
                    style={styles.mediaImageItem}
                  >
                    <Image
                      source={{ uri: asset.uri }}
                      style={styles.mediaImage}
                    />
                    <Pressable
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Remove image"
                      style={styles.mediaImageRemove}
                      onPress={() =>
                        onChange(
                          field.id,
                          files.filter((_, current) => current !== index),
                        )
                      }
                    >
                      <CloseIcon width={10} height={10} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );
      }

      case 'DATE': {
        const iso = asString(answers[field.id]);

        return (
          <CustomDateTimePicker
            mode="date"
            onConfirm={date => onChange(field.id, toIsoDate(date))}
          >
            <View style={[styles.timingField, hasError && styles.fieldError]}>
              <AppText
                style={
                  iso ? styles.timingValueText : styles.timingPlaceholderText
                }
              >
                {iso
                  ? toDisplayDate(iso)
                  : field.placeholder ?? 'Select a date'}
              </AppText>
            </View>
          </CustomDateTimePicker>
        );
      }

      case 'LONG_TEXT':
      case 'SHORT_TEXT':
      case 'EMAIL':
      case 'PHONE_NUMBER':
      case 'NUMBER':
      default:
        return (
          <InputField
            value={asString(answers[field.id])}
            onChange={text => onChange(field.id, text)}
            maxLength={maxLengthFor(field)}
            placeholder={field.placeholder ?? ''}
            placeholderTextColor={COLORS.borderGrey}
            multiline={field.fieldType === 'LONG_TEXT'}
            keyboardType={
              field.fieldType === 'NUMBER'
                ? 'numeric'
                : field.fieldType === 'PHONE_NUMBER'
                ? 'phone-pad'
                : field.fieldType === 'EMAIL'
                ? 'email-address'
                : 'default'
            }
            containerStyle={styles.noMargin}
            inputBoxStyle={[
              field.fieldType === 'LONG_TEXT'
                ? styles.notesBox
                : styles.dynamicInputBox,
              hasError && styles.fieldError,
            ]}
            inputStyle={
              field.fieldType === 'LONG_TEXT' ? styles.notesInput : undefined
            }
          />
        );
    }
  };

  return (
    <>
      {fields.map(field => (
        <React.Fragment key={field.id}>
          <View style={styles.fieldWrap}>
            <AppText
              style={[
                styles.fieldLabel,
                // Radio and checkbox groups have no border to tint, so the
                // label carries the highlight for every field type.
                errors[field.id] && styles.fieldLabelError,
              ]}
            >
              {field.label}
              {field.isRequired ? '*' : ''}
            </AppText>
            {renderControl(field)}
            <View style={styles.fieldFooter}>
              {errors[field.id] ? (
                <AppText style={styles.fieldErrorText}>
                  {errors[field.id]}
                </AppText>
              ) : null}
              {/* Sits to the right of any error, so both can show at once. */}
              {maxLengthFor(field) ? (
                <AppText style={styles.fieldCounter}>
                  {`${asString(answers[field.id]).length}/${maxLengthFor(
                    field,
                  )}`}
                </AppText>
              ) : null}
            </View>
          </View>
          {/* Branch fields sit directly under the option that revealed them. */}
          <DynamicFormFields
            fields={branchFieldsFor(field, answers)}
            answers={answers}
            onChange={onChange}
            errors={errors}
          />
        </React.Fragment>
      ))}
    </>
  );
};

export default React.memo(DynamicFormFields);
