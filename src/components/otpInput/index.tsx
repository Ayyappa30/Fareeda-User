import React, { useEffect, useRef, useState } from 'react';
import {
  NativeSyntheticEvent,
  TextInput,
  TextInputKeyPressEventData,
  View,
} from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from './styles';

interface OtpInputProps {
  otpValue: (val: string) => void;
  error: boolean;
  resetTrigger?: number;
  customErrorText?: object;
  errMessage?: string;
  setErrMessage?: React.Dispatch<React.SetStateAction<string>>;
  clearOtp?: string;
}

const OtpInput = ({
  otpValue,
  error,
  resetTrigger,
  customErrorText,
  errMessage,
  setErrMessage,
  clearOtp,
}: OtpInputProps) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']); // To store each OTP digit
  const [focusedIndex, setFocusedIndex] = useState(0);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const otpValueRef = useRef(otpValue);
  const setErrMessageRef = useRef(setErrMessage);
  // Mirror of `otp` that updates synchronously. SMS autofill fires all six
  // boxes' onChangeText in one batch before React re-renders, so reading the
  // `otp` state closure would give every call the same stale (empty) array and
  // each would overwrite the last — leaving only the final digit.
  const otpRef = useRef(otp);

  useEffect(() => {
    otpValueRef.current = otpValue;
    setErrMessageRef.current = setErrMessage;
  }, [otpValue, setErrMessage]);

  const updateOtp = (nextOtp: string[]) => {
    otpRef.current = nextOtp;
    setOtp(nextOtp);
    otpValueRef.current(nextOtp.join(''));
    if (nextOtp.join('').length <= 0) {
      setErrMessageRef.current?.('');
    }
  };

  const handleChange = (text: string, index: number) => {
    const digits = text.replace(/\D/g, '').split('');

    if (digits.length > 1) {
      // A full-code paste / SMS autofill: fill every box from the start,
      // regardless of which box received the paste.
      const filledOtp = Array(otp.length).fill('');
      digits.slice(0, otp.length).forEach((digit, digitIndex) => {
        filledOtp[digitIndex] = digit;
      });
      updateOtp(filledOtp);
      inputRefs.current[Math.min(digits.length, otp.length) - 1]?.focus();
      return;
    }

    const nextOtp = [...otpRef.current];
    nextOtp[index] = digits[0] || '';
    updateOtp(nextOtp);

    if (digits[0] && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number,
  ) => {
    if (event.nativeEvent.key === 'Backspace' && !otpRef.current[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  useEffect(() => {
    if (resetTrigger) {
      otpRef.current = ['', '', '', '', '', ''];
      setOtp(['', '', '', '', '', '']);
      otpValueRef.current('');
      setErrMessageRef.current?.('');
      setFocusedIndex(0);
      requestAnimationFrame(() => {
        inputRefs.current[0]?.focus();
      });
    }
  }, [resetTrigger]);

  useEffect(() => {
    if (clearOtp === '') {
      otpRef.current = ['', '', '', '', '', ''];
      setOtp(['', '', '', '', '', '']);
    }
  }, [clearOtp]);

  return (
    <View>
      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index?.toString()}
            ref={ref => {
              inputRefs.current[index] = ref;
            }}
            style={[
              styles.inputBox,
              index < otp.length - 1 && styles.inputBoxGap,
              index === focusedIndex && styles.focusedInputBox,
              !error && styles.error,
            ]}
            keyboardType="number-pad"
            value={digit}
            onChangeText={text => handleChange(text, index)}
            onKeyPress={event => handleKeyPress(event, index)}
            onFocus={() => setFocusedIndex(index)}
            // Not 1: a maxLength of 1 truncates an autofilled/pasted OTP to a
            // single character before onChangeText fires, so the code can't be
            // distributed across the boxes. The controlled `value` still keeps
            // each box to one digit for display.
            maxLength={otp.length}
            autoFocus={index === 0}
            selectionColor="#232323"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
          />
        ))}
      </View>
      <View style={styles.errorContainer}>
        {!error && (
          <Text style={[styles.errorText, customErrorText]}>{errMessage}</Text>
        )}
      </View>
    </View>
  );
};

export default OtpInput;
