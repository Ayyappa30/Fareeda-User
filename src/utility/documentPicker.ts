import {
  type DocumentPickerOptionsImport,
  type DocumentPickerResponse,
  errorCodes,
  isErrorWithCode,
  pick,
  type PredefinedFileTypes,
  types,
} from '@react-native-documents/picker';

type DocumentPickerConfig = {
  type?: Array<PredefinedFileTypes | string>;
  mode?: DocumentPickerOptionsImport['mode'];
  allowMultiSelection?: boolean;
  allowVirtualFiles?: boolean;
};

type DocumentPickerResult = DocumentPickerResponse | DocumentPickerResponse[] | null;

export const documentPicker = async (
  allowedTypes: string[] = [],
  config: DocumentPickerConfig = {},
): Promise<DocumentPickerResult> => {
  try {
    const typeFromConfig =
      Array.isArray(config.type) && config.type.length > 0
        ? config.type
        : [];
    const typeFromArg =
      Array.isArray(allowedTypes) && allowedTypes.length > 0
        ? allowedTypes.filter(Boolean)
        : [];
    const safeTypes = [...typeFromConfig, ...typeFromArg];

    const pickedFiles = await pick({
      type: safeTypes.length > 0 ? safeTypes : [types.allFiles],
      mode: config.mode ?? 'import',
      allowMultiSelection: config.allowMultiSelection ?? false,
      allowVirtualFiles: config.allowVirtualFiles ?? false,
    });

    if (config.allowMultiSelection) {
      return pickedFiles ?? [];
    }

    return pickedFiles?.[0] ?? null;
  } catch (err) {
    if (
      isErrorWithCode(err) &&
      err.code === errorCodes.OPERATION_CANCELED
    ) {
      console.log('User canceled document selection.');
      return null;
    }

    console.error('Error picking document:', err);
    throw err;
  }
};
