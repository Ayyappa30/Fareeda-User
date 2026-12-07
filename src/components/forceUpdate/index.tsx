import React, {useMemo, useState} from 'react';
import {Linking, Modal, Platform, Text, View} from 'react-native';

import Button from '../button';
import {styles} from './styles';

interface ForceUpdateProps {
  visible: boolean;
  title?: string;
  message?: string;
  updateButtonLabel?: string;
  iosStoreUrl?: string;
  androidStoreUrl?: string;
  fallbackStoreUrl?: string;
  onBeforeUpdatePress?: () => void;
  onOpenStoreFailed?: (error: unknown) => void;
}

const ForceUpdate: React.FC<ForceUpdateProps> = ({
  visible,
  title = 'Update Required',
  message = 'A new version of the app is available. Please update to continue.',
  updateButtonLabel = 'Update Now',
  iosStoreUrl,
  androidStoreUrl,
  fallbackStoreUrl,
  onBeforeUpdatePress,
  onOpenStoreFailed,
}) => {
  const [loading, setLoading] = useState(false);

  const targetStoreUrl = useMemo(() => {
    if (Platform.OS === 'ios') return iosStoreUrl || fallbackStoreUrl;
    return androidStoreUrl || fallbackStoreUrl;
  }, [androidStoreUrl, fallbackStoreUrl, iosStoreUrl]);

  const openStore = async () => {
    try {
      setLoading(true);
      onBeforeUpdatePress?.();

      if (!targetStoreUrl) {
        throw new Error('Store URL is missing');
      }

      const supported = await Linking.canOpenURL(targetStoreUrl);

      if (!supported) {
        throw new Error(`Unable to open URL: ${targetStoreUrl}`);
      }

      await Linking.openURL(targetStoreUrl);
    } catch (error) {
      onOpenStoreFailed?.(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Same blocking-overlay pattern as InternetChecker: a native Modal is its
    // own OS window, so nothing in the app can draw over it. onRequestClose is
    // a no-op so the Android back button cannot dismiss the gate.
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={() => {}}>
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.contentContainer}>
            <View style={styles.accent} />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>

            <View style={styles.buttonContainer}>
              <Button
                label={updateButtonLabel}
                loader={loading}
                onPress={openStore}
                buttonStyle={styles.button}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ForceUpdate;
