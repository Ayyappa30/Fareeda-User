import { Dimensions, Share } from 'react-native';

interface DropDownData {
  selectedItem: {
    value: number;
    label: string;
  };
  data: {
    value: number;
    label: string;
  }[];
}

// Cut a string to a fixed number of characters and append an ellipsis. Use
// where the limit is a character count; for a limit based on available width,
// numberOfLines + ellipsizeMode on the Text is the better tool.
export const truncateText = (value: string, maxLength: number) => {
  const text = String(value ?? '');

  return text.length > maxLength
    ? `${text.slice(0, maxLength).trimEnd()}...`
    : text;
};

// To get initials
export const getInitials = (name: string) => {
  const words = name?.trim()?.split(' ');
  if (words?.length > 1) {
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }
  return name?.substring(0, 2)?.toUpperCase();
};

export const capitalizeFirstLetter = (text: string): string => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const { width: screenWidth, height: screenHeight } =
  Dimensions.get('window');

export const formatString = (
  str?: string | number,
  capitalizeAllWords = true,
): string => {
  if (str === undefined || str === null) return '';

  const formatted = String(str).replace(/_/g, ' ');

  if (capitalizeAllWords) {
    return formatted
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  } else {
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }
};

export const toSnakeCase = (str: string) => {
  return str.trim().toLowerCase().replace(/\s+/g, '_');
};

export function isObject<T>(value: unknown): value is T {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function getNestedError<T>(
  errors: any,
  path: (string | number)[],
): T | undefined {
  return path.reduce((acc, key) => {
    return acc && typeof acc === 'object' ? acc[key] : undefined;
  }, errors);
}

export const dropDownDataRearange = (
  data: DropDownData['data'],
  selectedItem: DropDownData['selectedItem'],
): DropDownData['data'] => {
  let newData: DropDownData['data'] = [];
  data.forEach(i => {
    if (selectedItem.value === i.value) {
      newData = [i, ...newData];
    } else {
      newData.push(i);
    }
  });
  return newData;
};

export const generateQuery = (query: any) => {
  let url = '';
  return (
    url +
    Object.keys(query).reduce((accumulator, key, index) => {
      if (
        query[key] === '' ||
        query[key] === null ||
        (query[key] !== null && query[key].toString().trim() === '')
      ) {
        return accumulator;
      } else {
        const encodedValue = encodeURIComponent(query[key]);
        return accumulator + `&${key}=${encodedValue}`;
      }
    }, '')
  );
};

export const replaceEmptyStringsWithNull = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(replaceEmptyStringsWithNull);
  } else if (obj !== null && typeof obj === 'object') {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        key,
        replaceEmptyStringsWithNull(value),
      ]),
    );
  } else if (obj === '') {
    return null;
  } else {
    return obj;
  }
};

export function removeUnderscores(inputString: string): string {
  return inputString.replace(/_/g, ' ');
}

export const onShare = async (id: string) => {
  try {
    const result = await Share.share({
      message: ``,
      title: '',
      url: ``, // for iOS only
    });

    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        console.log(`Shared event if (result.activityType) {
 ID: ${id}`);
      } else {
        console.log(`Shared event with ID: ${id}`);
      }
    } else if (result.action === Share.dismissedAction) {
      // dismissed
    }
  } catch (error) {
    console.log('Error sharing:', error);
  }
};
