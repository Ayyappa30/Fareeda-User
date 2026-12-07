/** A row of `quotations/services` — the services a quote can be raised for. */
export type ExploreService = {
  serviceId: number;
  serviceName: string;
  description?: string;
  bannerImage?: string | null;
  /** False when the service has no quotation form to fill in. */
  hasQuotationForm?: boolean;
};

export type QuotationFieldType =
  | 'SHORT_TEXT'
  | 'LONG_TEXT'
  | 'EMAIL'
  | 'NUMBER'
  | 'PHONE_NUMBER'
  | 'DATE'
  | 'CHECKBOX'
  | 'RADIO'
  | 'DROPDOWN'
  | 'FILE_UPLOAD';

export type QuotationFieldOption = {
  id: number;
  label: string;
  branchEnabled: boolean;
  displayOrder: number;
  /** Extra fields revealed when this option is chosen. */
  branch?: {
    id: number;
    depth: number;
    parentFieldId: number;
    parentOptionId: number;
    fields: QuotationFormField[];
  };
};

export type QuotationFormField = {
  id: number;
  label: string;
  placeholder?: string;
  fieldType: QuotationFieldType;
  isRequired: boolean;
  displayOrder: number;
  maxFiles?: number;
  options?: QuotationFieldOption[];
};

export type QuotationForm = {
  id: number;
  serviceId: number;
  serviceName: string;
  description?: string;
  status?: string;
  fields: QuotationFormField[];
};

/** A file already stored against the quote, loaded when editing. */
export type ExistingQuoteFile = {
  /** Server id — its presence is what marks a file as pre-existing. */
  id: number;
  uri: string;
  fileName?: string;
};

export const isExistingFile = (file: unknown): file is ExistingQuoteFile =>
  typeof (file as ExistingQuoteFile)?.id === 'number';

/** Answers keyed by field id. Checkbox holds option ids, file upload holds assets. */
export type QuotationAnswers = Record<number, unknown>;

export type QuotationRequestAnswer = {
  fieldId: number;
  fieldLabel?: string;
  fieldType: QuotationFieldType;
  isRequired?: boolean;
  /** Option ids the form prefills from. */
  optionIds?: number[];
  /** The same options as text, for read-only display. */
  optionLabels?: string[];
  /** The branch option ids this answer sits under; empty at the top level. */
  branchPath?: number[];
  value?: string | number | null;
};

export type QuotationRequestFile = {
  id: number;
  fieldId: number;
  fileName?: string;
  url: string;
};

export type QuotationRequestDetail = {
  quoteId: string;
  serviceId: number;
  serviceName: string;
  formId: number;
  status: string;
  canEdit: boolean;
  answers: QuotationRequestAnswer[];
  files: QuotationRequestFile[];
};
