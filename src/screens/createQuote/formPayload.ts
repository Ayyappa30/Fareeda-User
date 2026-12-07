import type { Asset } from 'react-native-image-picker';

import type {
  QuotationAnswers,
  QuotationFieldOption,
  QuotationFormField,
} from './types';
import { isExistingFile } from './types';

/** Fields revealed by whichever option(s) of `field` are currently chosen. */
export const branchFieldsFor = (
  field: QuotationFormField,
  answers: QuotationAnswers,
): QuotationFormField[] => {
  if (!field.options?.length) {
    return [];
  }

  const chosen: QuotationFieldOption[] =
    field.fieldType === 'CHECKBOX'
      ? field.options.filter(option =>
          (Array.isArray(answers[field.id])
            ? (answers[field.id] as number[])
            : []
          ).includes(option.id),
        )
      : field.options.filter(option => option.id === answers[field.id]);

  return chosen.flatMap(option => option.branch?.fields ?? []);
};

/**
 * Every field currently on screen, branches included. Answers for collapsed
 * branches stay in state but must not be submitted.
 */
export const flattenVisibleFields = (
  fields: QuotationFormField[],
  answers: QuotationAnswers,
): QuotationFormField[] =>
  fields.flatMap(field => [
    field,
    ...flattenVisibleFields(branchFieldsFor(field, answers), answers),
  ]);

export type QuotationRequestValue =
  | { fieldId: number; value: string | number }
  | { fieldId: number; optionIds: number[] };

const isEmptyAnswer = (field: QuotationFormField, answer: unknown) => {
  if (field.fieldType === 'CHECKBOX' || field.fieldType === 'FILE_UPLOAD') {
    return !Array.isArray(answer) || answer.length === 0;
  }

  // Single-choice fields hold one option id.
  if (field.fieldType === 'DROPDOWN' || field.fieldType === 'RADIO') {
    return answer === undefined || answer === null;
  }

  return typeof answer !== 'string' || !answer.trim();
};

/** Visible required fields the user has not filled in. */
export const findMissingRequired = (
  fields: QuotationFormField[],
  answers: QuotationAnswers,
) =>
  flattenVisibleFields(fields, answers).filter(
    field => field.isRequired && isEmptyAnswer(field, answers[field.id]),
  );

/**
 * Builds the `request` JSON and the ordered file list for the multipart body.
 * `partIndex` refers to the position of the file within the `files` parts, so
 * it counts across every upload field.
 */
export const buildQuotationRequest = ({
  serviceId,
  formId,
  fields,
  answers,
  addressId,
}: {
  serviceId: number;
  formId: number;
  fields: QuotationFormField[];
  answers: QuotationAnswers;
  addressId?: number | undefined;
}) => {
  const values: QuotationRequestValue[] = [];
  const files: Array<{ fieldId: number; partIndex: number }> = [];
  const fileAssets: Asset[] = [];
  // Files already stored server-side are kept by id rather than re-uploaded.
  const keepFileIds: number[] = [];

  flattenVisibleFields(fields, answers).forEach(field => {
    const answer = answers[field.id];

    if (isEmptyAnswer(field, answer)) {
      return;
    }

    if (field.fieldType === 'FILE_UPLOAD') {
      (answer as unknown[]).forEach(file => {
        if (isExistingFile(file)) {
          keepFileIds.push(file.id);
          return;
        }

        files.push({ fieldId: field.id, partIndex: fileAssets.length });
        fileAssets.push(file as Asset);
      });
      return;
    }

    if (field.fieldType === 'CHECKBOX') {
      values.push({ fieldId: field.id, optionIds: answer as number[] });
      return;
    }

    if (field.fieldType === 'DROPDOWN' || field.fieldType === 'RADIO') {
      values.push({ fieldId: field.id, optionIds: [answer as number] });
      return;
    }

    const text = (answer as string).trim();

    if (field.fieldType === 'NUMBER') {
      const numeric = Number(text);

      values.push({
        fieldId: field.id,
        // Unquoted where the text is a plain number, so the usual case keeps
        // the type the API stores. A separator makes Number() NaN — which
        // JSON.stringify writes as null — so that text is sent verbatim
        // instead of being lost.
        value: Number.isFinite(numeric) ? numeric : text,
      });
      return;
    }

    values.push({ fieldId: field.id, value: text });
  });

  return {
    request: { serviceId, formId, values, files, addressId },
    // The edit endpoint takes values/keepFileIds/files only.
    editRequest: { values, keepFileIds, files, addressId },
    fileAssets,
  };
};
