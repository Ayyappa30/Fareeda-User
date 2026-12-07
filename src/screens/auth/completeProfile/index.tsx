import React from 'react';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Controller, useForm } from 'react-hook-form';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';

import { AppText, Button, InputField } from '../../../components';
import {
  headerLogo as LOGO,
  sms as SmsIcon,
  user as UserIcon,
} from '../../../assets/svg';
import { COLORS } from '../../../themes';
import { styles } from './styles';
import { NavigationProp, RootStackParamList } from '../../../routes';
import { showToast } from '../../../components/toastMessage';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { createProfileRequest } from '../../../redux/slices/authSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  consumePendingNotificationRoute,
  registerDeviceForPush,
} from '../../../utility/pushNotifications';
import navigationServices from '../../../routes/navigationServices';

type CompleteProfileFormValues = {
  name: string;
  email: string;
};

type CompleteProfileRouteProp = RouteProp<
  RootStackParamList,
  'completeProfile'
>;

const CompleteProfile: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<CompleteProfileRouteProp>();
  const dispatch = useAppDispatch();
  const returnTo = route.params?.returnTo;
  const { authIsLoading, registrationToken } = useAppSelector(
    state => state.auth,
  );
  const { control, handleSubmit } = useForm<CompleteProfileFormValues>({
    defaultValues: {
      name: '',
      email: '',
    },
  });

  const handleCompleteProfile = (formData: CompleteProfileFormValues) => {
    if (!registrationToken) {
      showToast(
        'error',
        'Registration token missing. Please verify OTP again',
        '',
      );
      return;
    }

    dispatch(
      createProfileRequest({
        data: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          registrationToken,
        },
        errCallBack: (error: any) => {
          showToast('error', error, '');
        },
      }),
    ).then((action: any) => {
      if (!createProfileRequest.fulfilled.match(action)) {
        return;
      }

      showToast('success', 'Account created successfully', '');

      // Fire-and-forget: a failed registration shouldn't block sign-in.
      // Pass the token directly — persistAuthState() in authSlice writes it
      // to storage without being awaited (reducers can't be async), so
      // reading it back from storage here can race the write and lose it.
      registerDeviceForPush(action.payload?.accessToken);

      const pendingNotificationRoute = consumePendingNotificationRoute();
      if (pendingNotificationRoute) {
        navigationServices.navigateFromAuthTo(
          pendingNotificationRoute.screen,
          pendingNotificationRoute.params,
        );
        return;
      }

      if (returnTo?.screen === 'packageDetails') {
        navigation.reset({
          index: 1,
          routes: [
            { name: 'userBottomTab', params: { screen: 'home' } },
            { name: 'packageDetails', params: returnTo.params },
          ],
        });
        return;
      }

      if (returnTo?.screen === 'selectLocation') {
        navigation.reset({
          index: 1,
          routes: [
            { name: 'userBottomTab', params: { screen: 'home' } },
            { name: 'selectLocation', params: returnTo.params },
          ],
        });
        return;
      }

      if (returnTo?.screen === 'cart') {
        navigation.reset({
          index: 1,
          routes: [
            { name: 'userBottomTab', params: { screen: 'home' } },
            { name: 'cart', params: returnTo.params },
          ],
        });
        return;
      }

      if (returnTo?.screen === 'quotes') {
        navigation.reset({
          index: 1,
          routes: [
            { name: 'userBottomTab', params: { screen: 'home' } },
            { name: 'quotes', params: returnTo.params },
          ],
        });
        return;
      }

      if (returnTo?.screen === 'createQuote') {
        navigation.reset({
          index: 1,
          routes: [
            { name: 'userBottomTab', params: { screen: 'home' } },
            { name: 'createQuote', params: returnTo.params },
          ],
        });
        return;
      }

      navigation.reset({
        index: 0,
        routes: [{ name: 'userBottomTab' }],
      });
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      
        <View style={styles.logoWrap}>
          <LOGO height={28} width={132} />
        </View>

        <KeyboardAwareScrollView
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.headerWrap}>
          <AppText weight="semibold" size={32} style={styles.titleBlack}>
            Join Us
          </AppText>
          <AppText weight="semibold" size={32} style={styles.titleTeal}>
            Today!
          </AppText>
        </View>
        <AppText weight="semibold" size={32} style={styles.subTitle}>
          Create Account
        </AppText>
        <AppText size={14} color={COLORS.grey} style={styles.helperText}>
          Add your contact details to receive updates and Offers
        </AppText>

        <Controller
          control={control}
          name="name"
          rules={{
            required: 'Name is required',
            validate: value => !!value.trim() || 'Name is required',
          }}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <InputField
              label="Name"
              value={value}
              onChange={onChange}
              placeholder="Amir"
              placeholderTextColor={COLORS.grey}
              inputBoxStyle={styles.inputBox}
              mainContainerStyle={styles.inputWrap}
              labelStyle={styles.labelStyle}
              rightIcon={<UserIcon height={20} width={20} />}
              error={error?.message || false}
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          rules={{
            required: 'Email is required',
            validate: value => {
              if (!value.trim()) {
                return 'Email is required';
              }

              return /^\S+@\S+\.\S+$/.test(value) || 'Invalid email';
            },
          }}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <InputField
              label="Email"
              value={value}
              onChange={onChange}
              placeholder="amir@gmail.com"
              placeholderTextColor={COLORS.grey}
              keyboardType="email-address"
              inputBoxStyle={styles.inputBox}
              rightIcon={<SmsIcon height={20} width={20} />}
              labelStyle={styles.labelStyle}
              error={error?.message || false}
            />
          )}
        />
      

      <View style={styles.actionWrap}>
        <Button
          label="Complete Profile"
          buttonStyle={styles.primaryBtn}
          loader={authIsLoading}
          disabled={authIsLoading}
          onPress={handleSubmit(handleCompleteProfile)}
        />
      </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default CompleteProfile;
