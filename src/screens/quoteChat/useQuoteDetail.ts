import { useCallback, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import type {
  QuoteDetailItem,
  QuoteMediaItem,
} from '../../components/requestedQuotationSheet';
import { branchFieldsFor } from '../createQuote/formPayload';
import type {
  QuotationAnswers,
  QuotationFormField,
  QuotationRequestAnswer,
  QuotationRequestDetail,
} from '../createQuote/types';
import { sortByDisplayOrder, toAnswers } from '../createQuote/useQuoteForm';

/**
 * Choice answers carry their own labels, so a dropdown, radio or checkbox
 * reads as text; everything else uses `value`.
 */
const answerToText = (answer: QuotationRequestAnswer) => {
  if (answer.optionLabels?.length) {
    return answer.optionLabels.join(', ');
  }

  return answer.value === null || answer.value === undefined
    ? '-'
    : String(answer.value);
};

const toFieldItem = (answer: QuotationRequestAnswer): QuoteDetailItem => ({
  type: 'field',
  field: {
    id: String(answer.fieldId),
    label: answer.fieldLabel ?? '',
    value: answerToText(answer),
    isMultiline: answer.fieldType === 'LONG_TEXT',
    // Dropdowns stay a text box — only the two controls the customer
    // ticked are worth redrawing as controls.
    choice:
      (answer.fieldType === 'RADIO' || answer.fieldType === 'CHECKBOX') &&
      answer.optionLabels?.length
        ? {
            type:
              answer.fieldType === 'RADIO'
                ? ('radio' as const)
                : ('checkbox' as const),
            selected: answer.optionLabels,
          }
        : undefined,
    isRequired: answer?.isRequired ?? false,
  },
});

/**
 * Depth-first field order matching the edit form's own rendering: each
 * top-level field in displayOrder, immediately followed by the fields of
 * whichever branch its answer chose. Reuses the exact branch resolution the
 * edit screen already relies on (branchFieldsFor), rather than re-deriving
 * it here.
 */
const flattenOrderedFields = (
  fields: QuotationFormField[],
  answers: QuotationAnswers,
): QuotationFormField[] =>
  sortByDisplayOrder(fields).flatMap(field => [
    field,
    ...flattenOrderedFields(branchFieldsFor(field, answers), answers),
  ]);

export const useQuoteDetail = () => {
  const [items, setItems] = useState<QuoteDetailItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchDetail = useCallback(async (quoteId: string) => {
    setIsLoading(true);

    try {
      const response: any = await APIKit().get(
        API_END_POINTS.quotationRequestById(quoteId),
      );
      console.log(
        'QUOTE_DETAIL_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );

      const detail: QuotationRequestDetail | undefined = response?.data?.data;
      const answers = detail?.answers ?? [];
      const answerByFieldId = new Map<number, QuotationRequestAnswer>(
        answers.map(answer => [answer.fieldId, answer]),
      );

      const filesByFieldId = new Map<number, QuoteMediaItem[]>();

      (detail?.files ?? []).forEach(file => {
        const existing = filesByFieldId.get(file.fieldId) ?? [];
        existing.push({ id: String(file.id), source: { uri: file.url } });
        filesByFieldId.set(file.fieldId, existing);
      });

      // `answers` is just the saved values — it carries no ordering
      // guarantee of its own, which is why this order used to drift from the
      // edit form. The edit screen orders by the form template's
      // displayOrder instead, so the same template is fetched here and used
      // the same way: purely for order, with `answers`/`files` still
      // supplying the values.
      let orderedFields: QuotationFormField[] | null = null;

      if (detail?.serviceId !== undefined) {
        try {
          const formResponse: any = await APIKit().get(
            API_END_POINTS.quotationFormByService(detail.serviceId),
          );
          const formPayload = formResponse?.data?.data;

          if (formPayload?.available !== false && formPayload?.form?.fields) {
            orderedFields = flattenOrderedFields(
              formPayload.form.fields,
              toAnswers(detail),
            );
          }
        } catch (formError: any) {
          // The template is only needed for ordering — its absence shouldn't
          // stop the saved answers themselves from being shown.
          console.log(
            'QUOTE_DETAIL_FORM_ERROR ===>',
            JSON.stringify(formError?.response?.data ?? formError?.message),
          );
        }
      }

      const nextItems: QuoteDetailItem[] = [];
      const seenMediaFieldIds = new Set<number>();

      // One row/section per field, interleaved in a single pass — a
      // FILE_UPLOAD field between two text fields keeps that same position,
      // instead of every upload being pushed after every text field.
      const pushMediaItem = (fieldId: number, label?: string) => {
        if (seenMediaFieldIds.has(fieldId)) {
          return;
        }

        const media = filesByFieldId.get(fieldId);

        // A FILE_UPLOAD field with nothing uploaded yet has no section to show.
        if (!media?.length) {
          return;
        }

        seenMediaFieldIds.add(fieldId);
        nextItems.push({
          type: 'media',
          group: {
            fieldId: String(fieldId),
            label: label ?? '',
            items: media,
            isRequired: answerByFieldId.get(fieldId)?.isRequired ?? false,
          },
        });
      };

      if (orderedFields) {
        orderedFields.forEach(field => {
          if (field.fieldType === 'FILE_UPLOAD') {
            pushMediaItem(field.id, field.label);
            return;
          }

          const answer = answerByFieldId.get(field.id);
          console.log('QUOTE_DETAIL_FIELD ===>', field.id, answer);

          // A form field this submission never answered (e.g. a branch not
          // taken) has no row to show.
          if (answer) {
            nextItems.push(toFieldItem(answer));
          }
        });
      } else {
        // Fallback when the form template couldn't be fetched: still show
        // everything the request actually holds, in `answers`' own order.
        answers.forEach(answer => {
          if (answer.fieldType === 'FILE_UPLOAD') {
            pushMediaItem(answer.fieldId, answer.fieldLabel);
            return;
          }

          nextItems.push(toFieldItem(answer));
        });
      }

      // A file whose fieldId matches no FILE_UPLOAD field shouldn't happen,
      // but is still shown — appended after everything else rather than
      // silently dropped.
      filesByFieldId.forEach((_files, fieldId) => {
        pushMediaItem(fieldId, answerByFieldId.get(fieldId)?.fieldLabel);
      });

      setItems(nextItems);
    } catch (error: any) {
      console.log(
        'QUOTE_DETAIL_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      setItems([]);
      showToast('error', error?.message ?? 'Could not load quote details', '');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { items, isLoading, fetchDetail };
};
