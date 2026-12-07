// export const validateEmailOrEmployeeId = (
//   input: string,
//   t: (key: string) => string,
// ) => {
//   if (!input) return t('email_employeeId_required');

//   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//   const emailInvalidCharsRegex = /[\s<>,;:'"]|@.*@/;
//   const employeeIdRegex = /^[A-Za-z0-9]{6,10}$/; // Example: Alphanumeric, 6 to 10 characters

//   const isValidEmail =
//     emailRegex.test(input) && !emailInvalidCharsRegex.test(input);
//   const isValidEmployeeId = employeeIdRegex.test(input);

//   if (isValidEmail || isValidEmployeeId) {
//     return '';
//   }
//   return t('invalid_email_employeeId');
// };

export const validateEmailOrPhoneNumber = (
  input: string,
  t: (key: string) => string,
) => {
  if (!input) return 'Email or Phone Number is required';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^01\d{8,9}$/; // Allows optional "+" at the start, followed by 11 digits

  if (emailRegex.test(input) || phoneRegex.test(input)) {
    return ''; // Valid input
  }

  return 'Invalid Email or Phone Number';
};

export const validateEmail = (input: string, t: (key: string) => string) => {
  if (!input) return t('email_required');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const emailInvalidCharsRegex = /[\s<>,;:'"]|@.*@/;

  if (emailRegex.test(input) && !emailInvalidCharsRegex.test(input)) {
    return '';
  }
  return t('This_email_looks_incorrect');
};

export const maskEmail = (input: string) => {
  if (!input.includes('@')) return 'Invalid email';

  const [local, domain] = input.split('@');
  if (local.length < 3) return 'Invalid or too short email';

  return `${local.slice(0, 3)}${'*'.repeat(local.length - 3)}${local.slice(
    -1,
  )}@${domain}`;
};

export const validateMalaysianMobileNumber = (
  input: string,
  t: (key: string) => string,
) => {
  if (!input) return 'Mobile number is required'; // Use translation key

  // Malaysian mobile numbers:
  // Must start with 01 (excluding 014), followed by 7 or 8 digits
  const malaysiaMobileRegex = /^01[0-46-9]\d{7,8}$/;

  if (malaysiaMobileRegex.test(input)) {
    return ''; // Valid
  }

  return 'Invalid mobile number'; // Use translation key
};

export const validatePassword = (
  password: string,
  t: (key: string) => string,
) => {
  if (!password) return t('password_required');
  const passwordRegex = /^[A-Za-z0-9!@#$%^&*()_+=]*$/;
  if (!passwordRegex.test(password) || password.includes('-')) {
    return t('password_validation');
  }
  if (password.length < 8) return t('password_min_length');
  if (password.length >= 30) return t('Maximum_characters_reached');
  return '';
};

export const validateConfirmPassword = (
  newPassword: string,
  confirmPassword: string,
  t: (key: string) => string,
): { passwordError: string; confirmPasswordError: string } => {
  const errors: string[] = [];

  // Step 1: Validate new password
  if (!newPassword) {
    errors.push(t('new_password_required'));
  } else if (!/[A-Z]/.test(newPassword) && !/\d/.test(newPassword)) {
    errors.push(
      t('Password must contain at least 1 uppercase case and 1 number.'),
    );
  } else if (!/[a-z]/.test(newPassword) && !/\d/.test(newPassword)) {
    errors.push(
      t('Password must contain at least 1 lowercase case and 1 number.'),
    );
  } else if (!/[A-Z]/.test(newPassword) && !/[a-z]/.test(newPassword)) {
    errors.push(
      t('Password must contain at least 1 uppercase and 1 lowercase.'),
    );
  } else {
    // Now do the individual checks
    if (newPassword.length < 8) errors.push(t('password_min_length'));
    if (!/[A-Z]/.test(newPassword))
      errors.push(t('password_uppercase_required'));
    if (!/[a-z]/.test(newPassword))
      errors.push(t('password_lowercase_required'));
    if (!/\d/.test(newPassword)) errors.push(t('password_number_required'));
  }

  const passwordError = errors.join('\n');

  // Step 2: Only check confirmPassword if new password is valid
  let confirmPasswordError = '';
  if (!passwordError) {
    if (!confirmPassword) {
      confirmPasswordError = t('confirm_password_required');
    } else if (newPassword !== confirmPassword) {
      confirmPasswordError = t('passwords_do_not_match');
    }
  }

  return { passwordError, confirmPasswordError };
};

export const validateEmptyField = (
  input: string,
  t: (key: string) => string,
) => {
  if (input === '') return t('field_cannot_be_empty');
  if (!input.trim()) return t('field_no_spaces'); // Trim removes spaces
  return ''; // No error if there's a valid input
};

// to validate multiselect
export const validateStringArrayField = (
  input: string[],
  t: (key: string) => string,
): string => {
  if (!Array.isArray(input)) return t('field_must_be_array');
  if (input.length === 0) return t('field_cannot_be_empty');
  if (input.every(item => !item.trim())) {
    return t('field_no_valid_items'); // All strings are empty or whitespace
  }
  return ''; // No error
};

export const validateMobileNumber = (
  input: string,
  t: (key: string) => string,
) => {
  if (!input) return t('contact_required');
  if (!input.trim()) return t('field_no_spaces');
  if (!/^\d+$/.test(input)) return t('only_numbers_allowed');

  // Must start with '01' and a valid second digit (0–9)
  if (!/^01\d/.test(input)) return t('mobile_must_start_with_01');

  if (input.length !== 10 && input.length !== 11)
    return t('mobile_011_must_be_11_digits');

  return '';
};

export const maskSensitiveInfo = (input: string): string => {
  if (!input) return 'Invalid input';

  // Check if it's an email
  if (input.includes('@')) {
    const [local, domain] = input.split('@');
    if (local.length < 3) return 'Invalid or too short email';
    return `${local.slice(0, 3)}${'*'.repeat(local.length - 3)}${local.slice(
      -1,
    )}@${domain}`;
  }

  // Assume it's a mobile number
  const digitsOnly = input.replace(/\D/g, ''); // Remove non-digit characters
  if (digitsOnly.length < 10) return 'Invalid mobile number';

  return `${digitsOnly.slice(0, 3)}****${digitsOnly.slice(-4)}`;
};

export const maskMobileNumber = (number: string) => {
  if (!number || number.length < 10) return number;
  return number.slice(0, 3) + '****' + number.slice(-4);
};

export const validateICNumber = (input: string, t: (key: string) => string) => {
  if (input === '') return t('field_cannot_be_empty');
  if (!input.trim()) return t('field_no_spaces');
  if (!/^\d+$/.test(input)) return t('only_numbers_allowed'); // non-numeric check
  if (input.length !== 12) return t('icno_must_be_12_digits'); // length check
  return '';
};

export const validateAge = (input: string, t: (key: string) => string) => {
  if (input === '') return t('field_cannot_be_empty');
  if (!input.trim()) return t('field_no_spaces');
  if (isNaN(Number(input))) return t('age_must_be_a_number');

  const age = Number(input);
  if (age < 18) return t('must_be_18_or_older');

  return ''; // No error
};
