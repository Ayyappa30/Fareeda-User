import React from 'react';
import { Animated, Easing, Pressable, StatusBar, View } from 'react-native';
import {
  CommonActions,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '../../../components';
import { NavigationProp, RootStackParamList } from '../../../routes';
import { paymentFailed, paymentSuccess } from '../../../assets/svg';
import { COLORS } from '../../../themes';
import { PAYMENT_STATUS_IMAGE_SIZE, styles } from './styles';

type PaymentStatusRouteProp = RouteProp<RootStackParamList, 'paymentStatus'>;

const PaymentStatus = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<PaymentStatusRouteProp>();
  const shakeAnimation = React.useRef(new Animated.Value(0)).current;
  const isSuccess = route.params?.status === 'success';
  const StatusImage = isSuccess ? paymentSuccess : paymentFailed;

  React.useEffect(() => {
    Animated.sequence([
      Animated.timing(shakeAnimation, {
        toValue: 1,
        duration: 120,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -1,
        duration: 160,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0.8,
        duration: 200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -0.8,
        duration: 240,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0.5,
        duration: 280,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: -0.5,
        duration: 320,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnimation, {
        toValue: 0,
        duration: 680,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [shakeAnimation]);

  React.useEffect(() => {
    if (!isSuccess) {
      return undefined;
    }

    const timer = setTimeout(() => {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [
            {
              name: 'userBottomTab',
              params: { screen: 'booking' },
            },
          ],
        }),
      );
    }, 3000);

    return () => clearTimeout(timer);
  }, [isSuccess, navigation]);

  const shakeTranslateX = shakeAnimation.interpolate({
    inputRange: [-1, 1],
    outputRange: [-14, 14],
  });

  const handleGoHome = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'userBottomTab',
            params: { screen: 'home' },
          },
        ],
      }),
    );
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.backgroundGrey}
      />
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.statusImageWrap,
            { transform: [{ translateX: shakeTranslateX }] },
          ]}
        >
          <StatusImage
            width={PAYMENT_STATUS_IMAGE_SIZE}
            height={PAYMENT_STATUS_IMAGE_SIZE}
          />
        </Animated.View>
        <AppText weight="bold" size={24} style={styles.title}>
          {isSuccess
            ? 'Your Payment\nWas Successful'
            : 'Your Payment\nWas Unsuccessful'}
        </AppText>
        <AppText weight="regular" size={12} style={styles.subtitle}>
          {isSuccess ? 'Thank you for the booking' : 'Something went wrong'}
        </AppText>
        {!isSuccess ? (
          <Pressable
            style={({ pressed }) => [
              styles.outlineButton,
              pressed && styles.outlineButtonPressed,
            ]}
            onPress={handleGoHome}
          >
            <AppText weight="medium" size={12} style={styles.outlineButtonText}>
              Go to home
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
};

export default PaymentStatus;
