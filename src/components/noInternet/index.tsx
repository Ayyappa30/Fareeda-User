import NetInfo from '@react-native-community/netinfo';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, TouchableOpacity, View } from 'react-native';
import AppText from '../appText';
import { COLORS } from '../../themes';
import { styles } from './styles';
import ToastMessage from '../toastMessage';

const getConnectionStatus = (state: {
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
}) => Boolean(state.isConnected && state.isInternetReachable !== false);

const InternetChecker: React.FC = () => {
  // const [isRetry, setIsRetry] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(getConnectionStatus(state));
    });

    return () => unsubscribe();
  }, []);

  // const handleRetry = async () => {
  //   setIsRetry(true);
  //   try {
  //     const state = await NetInfo.fetch();
  //     setIsConnected(getConnectionStatus(state));
  //   } finally {
  //     setIsRetry(false);
  //   }
  // };

  return (
    <Modal animationType="fade" transparent visible={!isConnected}>
      <View style={styles.container}>
        <View style={styles.box}>
          <View style={styles.iconWrap}>
            <View style={styles.iconDot} />
            <View style={[styles.iconRing, styles.iconRingLarge]} />
            <View style={[styles.iconRing, styles.iconRingSmall]} />
          </View>

          <AppText
            weight="semibold"
            size={20}
            color={COLORS.titleColor}
            style={styles.title}
          >
            No internet connection
          </AppText>
          <AppText
            weight="regular"
            size={13}
            color={COLORS.textGrey}
            style={styles.description}
          >
            Please check your mobile data or Wi-Fi connection to continue using
            the app.
          </AppText>

          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <AppText
              weight="medium"
              size={12}
              color={COLORS.primary}
              style={styles.statusText}
            >
              Waiting for network
            </AppText>
          </View>

          {/* <TouchableOpacity
            activeOpacity={0.85}
            disabled={isRetry}
            onPress={handleRetry}
            style={[styles.retryButton, isRetry && styles.retryButtonDisabled]}
          >
            {isRetry ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <AppText
                weight="medium"
                size={14}
                color={COLORS.white}
                style={styles.retryButtonText}
              >
                Try again
              </AppText>
            )}
          </TouchableOpacity> */}
        </View>
        {/* Mount the toast only while the modal is open so it (re)registers as
            the active react-native-toast-message instance — otherwise a toast
            fired from inside this modal shows on another screen's instance,
            rendering behind the modal. */}
        {!isConnected ? <ToastMessage /> : null}
      </View>
    </Modal>
  );
};

export default InternetChecker;
