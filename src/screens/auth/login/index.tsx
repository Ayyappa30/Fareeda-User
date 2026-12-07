import React, { useEffect, useState } from 'react';
import { BackHandler, TouchableOpacity, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import { AppText, Button, InputField, OtpInput } from '../../../components';
import { styles } from './styles';
import { COLORS } from '../../../themes';
import { headerLogo as LOGO, mobile as MobileIcon } from '../../../assets/svg';
import { NavigationProp, RootStackParamList } from '../../../routes';
import { showToast } from '../../../components/toastMessage';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import {
  sendOtpRequest,
  verifyOtpRequest,
} from '../../../redux/slices/authSlice';
import { SafeAreaView } from 'react-native-safe-area-context';
import { setStorageValue } from '../../../utility/asyncstorage';
import { STORAGE_KEYS } from '../../../constants/storage';
import {
  consumePendingNotificationRoute,
  registerDeviceForPush,
} from '../../../utility/pushNotifications';
import navigationServices from '../../../routes/navigationServices';

type LoginFormValues = {
  phone: string;
};

// Selectable country codes for the phone field. `placeholder` is the sample
// number shown for that country. `nationalLength` is how many digits the local
// number has, used to tell a pasted country code apart from the number itself.
// The first entry is the default selection.
const COUNTRIES = [
  { code: '+971', flag: '🇦🇪', placeholder: '566891234', nationalLength: 8 },
  { code: '+91', flag: '🇮🇳', placeholder: '9876543210', nationalLength: 10 },
];

type Country = (typeof COUNTRIES)[number];

// Autofill and contact pickers hand back the full international number
// ("+971 56 689 1234"), but this field holds the national part only — the code
// is carried separately by the dropdown. Strip formatting and the dial code.
const sanitizePhoneNumber = (rawValue: string, country: Country) => {
  const digits = String(rawValue ?? '').replace(/\D/g, '');
  const dialDigits = country.code.replace(/\D/g, '');

  // Only strip the prefix when what remains is still a complete national
  // number. Without the length test an Indian number that legitimately starts
  // "91" would have its first two digits eaten.
  if (digits.length > country.nationalLength && digits.startsWith(dialDigits)) {
    return digits.slice(dialDigits.length);
  }

  return digits;
};

// A pasted international number may belong to a country other than the one
// currently selected (the default is +971, but the user may paste a +91
// number). Match on the FULL expected length — dial code plus national digits —
// so a national number that merely starts with those digits is not mistaken for
// an international one.
const detectCountryFromNumber = (digits: string) =>
  COUNTRIES.find(country => {
    const dialDigits = country.code.replace(/\D/g, '');

    return (
      digits.length === dialDigits.length + country.nationalLength &&
      digits.startsWith(dialDigits)
    );
  });

type LoginRouteProp = RouteProp<RootStackParamList, 'login'>;

const Login: React.FC = () => {
  // Tracks the first of the two back presses needed to exit from this screen.
  const exitPressedOnceRef = React.useRef(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [otpErrorMessage, setOtpErrorMessage] = useState('');
  const [otpResetTrigger, setOtpResetTrigger] = useState(0);
  const [resendTimer, setResendTimer] = useState(0);
  const [countryCode, setCountryCode] = useState(COUNTRIES[0].code);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const selectedCountry =
    COUNTRIES.find(country => country.code === countryCode) ?? COUNTRIES[0];

  // Strips pasted/autofilled dial codes, switching the dropdown when the number
  // belongs to a country other than the one selected.
  const handlePhoneChange = (
    rawValue: string,
    onChange: (value: string) => void,
  ) => {
    const digits = String(rawValue ?? '').replace(/\D/g, '');
    const matchedCountry = detectCountryFromNumber(digits);

    if (matchedCountry) {
      if (matchedCountry.code !== countryCode) {
        setCountryCode(matchedCountry.code);
      }

      onChange(digits.slice(matchedCountry.code.replace(/\D/g, '').length));
      return;
    }

    onChange(sanitizePhoneNumber(digits, selectedCountry));
  };
  // The selected country is already shown on the field itself, so the dropdown
  // only offers the alternatives.
  const countryOptions = COUNTRIES.filter(
    country => country.code !== selectedCountry.code,
  );
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<LoginRouteProp>();
  const dispatch = useAppDispatch();
  const returnTo = route.params?.returnTo;
  const { otpReferenceId, sendOtpIsLoading, verifyOtpIsLoading } =
    useAppSelector(state => state.auth);
  const { control, getValues, handleSubmit } = useForm<LoginFormValues>({
    defaultValues: {
      phone: '',
    },
  });

  const sendOtp = (phone: string) => {
    const sendOtpPayload = {
      mobileNumber: phone.trim(),
      countryCode,
    };

    // Persist the selected country code so it can be reused on later launches.
    setStorageValue(STORAGE_KEYS.COUNTRY_CODE, countryCode);

    dispatch(
      sendOtpRequest({
        data: sendOtpPayload,
        callBack: (response: any) => {
          const otpData = response?.data;
          setResendTimer(otpData?.expiresInSeconds ?? 0);
          setShowOtp(true);
          setOtp('');
          setOtpError(false);
        },
        errCallBack: (error: any) => {
          showToast('error', error, '');
        },
      }),
    );
  };

  const handleSendOtp = (formData: LoginFormValues) => {
    sendOtp(formData.phone);
  };

  const handleConfirmOtp = () => {
    if (otp.trim().length !== 6) {
      setOtpError(true);
      setOtpErrorMessage('Please enter the 6 digit OTP');
      showToast('error', 'Please enter 6 Digit OTP', '');
      return;
    }

    if (!otpReferenceId) {
      setOtpError(true);
      setOtpErrorMessage('This OTP has expired. Please resend and try again');
      showToast('error', 'Please resend OTP and try again', '');
      return;
    }

    dispatch(
      verifyOtpRequest({
        data: {
          mobileNumber: getValues('phone').trim(),
          otp: otp.trim(),
          otpReferenceId,
        },
        errCallBack: (error: any) => {
          setOtpError(true);
          setOtpErrorMessage(
            typeof error === 'string' ? error : 'Invalid OTP. Please try again',
          );
          showToast('error', error, '');
        },
      }),
    ).then((action: any) => {
      if (!verifyOtpRequest.fulfilled.match(action)) {
        return;
      }

      if (action.payload?.isNewUser) {
        navigation.navigate('completeProfile', { returnTo });
        return;
      }

      // Fire-and-forget: a failed registration shouldn't block sign-in.
      // Pass the token directly — persistAuthState() in authSlice writes it
      // to storage without being awaited (reducers can't be async), so
      // reading it back from storage here can race the write and lose it.
      console.log(
        'REGISTER_DEVICE_FOR_PUSH ===> registering device for push notifications',
        action,
      );
      registerDeviceForPush(action.payload?.accessToken);

      // A notification tapped while signed out ("sign in first, then
      // continue to the same screen") takes priority over the normal
      // post-login destination.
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

  const handleOtpChange = (value: string) => {
    setOtp(value);
    if (otpError) {
      setOtpError(false);
      setOtpErrorMessage('');
    }
  };

  // Same transition the hardware back button performs, exposed on screen so it
  // is reachable on iOS and by gesture-navigation users.
  const handleChangeNumber = () => {
    setShowOtp(false);
    setOtp('');
    setOtpError(false);
    setOtpErrorMessage('');
    setResendTimer(0);
  };

  const handleSkipLogin = () => {
    navigation.navigate('userBottomTab');
  };

  const handleResendOtp = () => {
    if (resendTimer > 0 || sendOtpIsLoading || verifyOtpIsLoading) {
      return;
    }

    setOtp('');
    setOtpError(false);
    setOtpErrorMessage('');
    setOtpResetTrigger(prevTrigger => prevTrigger + 1);
    sendOtp(getValues('phone'));
  };

  const formatTimer = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds,
    ).padStart(2, '0')}`;
  };

  // useFocusEffect, NOT useEffect. "Skip Login" pushes userBottomTab on top of
  // this screen, and a native stack keeps screens below it mounted — so a
  // mount-scoped subscription stayed live and swallowed the back press on every
  // inner page, showing "Press back again to exit" instead of navigating back.
  // Binding to focus means it only applies while login is the visible screen.
  useFocusEffect(
    React.useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          if (showOtp) {
            setShowOtp(false);
            return true;
          }

          // Login is the only route in the stack after logout, so returning
          // false here lets Android finish the Activity and the app vanishes
          // instantly — which reads as a crash. Require a second press instead.
          if (exitPressedOnceRef.current) {
            return false;
          }

          exitPressedOnceRef.current = true;
          showToast('warning', 'Press back again to exit', '');
          setTimeout(() => {
            exitPressedOnceRef.current = false;
          }, 2000);

          return true;
        },
      );

      return () => subscription.remove();
    }, [showOtp]),
  );

  useEffect(() => {
    if (!showOtp || resendTimer <= 0) {
      return;
    }

    const interval = setInterval(() => {
      setResendTimer(prevTimer => Math.max(prevTimer - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [resendTimer, showOtp]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoWrap}>
        <LOGO height={28} width={132} />
      </View>
      <KeyboardAwareScrollView
        style={styles.formScrollView}
        contentContainerStyle={styles.formScrollContent}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        enableAutomaticScroll
        extraScrollHeight={40}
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
          Get started by creating your account-it only takes a moment.
        </AppText>

        {showOtp ? (
          <View style={styles.otpWrap}>
            <AppText weight="regular" size={12} style={styles.otpTitle}>
              Enter OTP
            </AppText>
            {/* Shows which number is being verified and offers a way back to
                change it — previously only the hardware back button did this. */}
            <View style={styles.otpPhoneRow}>
              <AppText size={12} color={COLORS.grey}>
                Sent to {selectedCountry.code} {getValues('phone').trim()}
              </AppText>
              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={8}
                onPress={handleChangeNumber}
              >
                <AppText weight="medium" size={12} style={styles.otpChangeText}>
                  Change
                </AppText>
              </TouchableOpacity>
            </View>
            <OtpInput
              otpValue={handleOtpChange}
              error={!otpError}
              errMessage={otpErrorMessage}
              setErrMessage={setOtpErrorMessage}
              resetTrigger={otpResetTrigger}
            />
          </View>
        ) : (
          <Controller
            control={control}
            name="phone"
            rules={{
              required: 'Mobile number is required',
              validate: value => !!value.trim() || 'Mobile number is required',
              minLength: {
                value: 8,
                message: 'Mobile number minimum length is 8 digits',
              },
            }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <View style={styles.phoneFieldWrap}>
                <InputField
                  label="Phone number"
                  value={value}
                  onChange={(text: string) => handlePhoneChange(text, onChange)}
                  placeholder={selectedCountry.placeholder}
                  placeholderTextColor={COLORS.grey}
                  keyboardType="phone-pad"
                  inputBoxStyle={styles.inputBox}
                  mainContainerStyle={styles.inputWrap}
                  labelStyle={styles?.labelStyle}
                  leftIcon={
                    <View style={styles.countrySelector}>
                      <AppText style={styles.countryFlag}>
                        {selectedCountry.flag}
                      </AppText>
                      <AppText
                        weight="medium"
                        size={14}
                        style={styles.countryCodeText}
                      >
                        {selectedCountry.code}
                      </AppText>
                      <AppText style={styles.countryCaret}>
                        {showCountryPicker ? '▴' : '▾'}
                      </AppText>
                    </View>
                  }
                  leftIconOnPress={() => setShowCountryPicker(prev => !prev)}
                  rightIcon={<MobileIcon height={20} width={20} />}
                  error={error?.message || false}
                  maxLength={15}
                />
                {/* Anchored under the field rather than a centred modal. Sits in
                  the tree (not a native Modal) so it can position itself
                  relative to the input. */}
                {showCountryPicker ? (
                  <View style={styles.countryDropdown}>
                    {countryOptions.map((country, index) => (
                      <TouchableOpacity
                        key={country.code}
                        activeOpacity={0.75}
                        style={[
                          styles.countryOption,
                          index < countryOptions.length - 1 &&
                            styles.countryOptionDivider,
                        ]}
                        onPress={() => {
                          setCountryCode(country.code);
                          setShowCountryPicker(false);
                        }}
                      >
                        <AppText style={styles.countryOptionFlag}>
                          {country.flag}
                        </AppText>
                        <AppText
                          weight="medium"
                          size={14}
                          style={styles.countryOptionText}
                        >
                          {country.code}
                        </AppText>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </View>
            )}
          />
        )}

        <View style={styles.actionWrap}>
          <Button
            label={showOtp ? 'Confirm OTP' : 'Send OTP'}
            buttonStyle={styles.primaryBtn}
            loader={showOtp ? verifyOtpIsLoading : sendOtpIsLoading}
            disabled={showOtp ? verifyOtpIsLoading : sendOtpIsLoading}
            onPress={showOtp ? handleConfirmOtp : handleSubmit(handleSendOtp)}
          />
          <Button
            label={
              showOtp
                ? resendTimer > 0
                  ? formatTimer(resendTimer)
                  : 'Resend OTP'
                : 'Skip Login'
            }
            type="outlined"
            buttonStyle={styles.secondaryBtn}
            loader={showOtp ? sendOtpIsLoading : false}
            disabled={
              showOtp &&
              (resendTimer > 0 || sendOtpIsLoading || verifyOtpIsLoading)
            }
            onPress={showOtp ? handleResendOtp : handleSkipLogin}
          />
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default Login;
