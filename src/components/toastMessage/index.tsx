import React from 'react';
import { Dimensions, Text, View } from 'react-native';
import Toast from 'react-native-toast-message';

import { styles } from './styles';

const TOAST_BOTTOM_OFFSET = Dimensions.get('window').height * 0.2;
const TOAST_TOP_OFFSET = Dimensions.get('window').height * 0.08;

const toastConfig = {
  success: ({ text1 }: any) => (
    <View style={styles.toastContainer}>
      <Text numberOfLines={1} style={styles.successText}>
        {text1}
      </Text>
    </View>
  ),
  error: ({ text1 }: any) => (
    <View style={[styles.toastContainer, styles.errorContainer]}>
      <Text numberOfLines={1} style={styles.errorText}>
        {text1}
      </Text>
    </View>
  ),
  warning: ({ text1 }: any) => (
    <View style={[styles.toastContainer, styles.warningContainer]}>
      <Text numberOfLines={1} style={styles.warningText}>
        {text1}
      </Text>
    </View>
  ),
};

type ToastOptions = {
  position?: 'top' | 'bottom';
};

export const showToast = (
  type: any,
  message: any,
  description: any,
  options?: ToastOptions,
) => {
  const position = options?.position ?? 'bottom';

  Toast.show({
    type,
    text1: message,
    text2: description,
    position,
    visibilityTime: 2000,
    autoHide: true,
    topOffset: TOAST_TOP_OFFSET,
    bottomOffset: TOAST_BOTTOM_OFFSET,
  });
};

export default function ToastMessage() {
  return <Toast config={toastConfig} />;
}
