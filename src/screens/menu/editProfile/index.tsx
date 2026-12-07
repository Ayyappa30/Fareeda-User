import React, { useEffect } from 'react';
import { StatusBar, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Controller, useForm } from 'react-hook-form';

import { AppText, Button, InputField } from '../../../components';
import { NavigationProp } from '../../../routes';
import { COLORS } from '../../../themes';
import { styles } from './styles';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  sms as SmsIcon,
  user as UserIcon,
  lock as LockIcon,
  appBackIcon as AppBackIcon,
} from '../../../assets/svg';
import { useAppDispatch, useAppSelector } from '../../../redux/hooks';
import { updateProfileRequest } from '../../../redux/slices/authSlice';
import { showToast } from '../../../components/toastMessage';

type EditProfileFormValues = {
  name: string;
  email: string;
  phone: string;
};

const EditProfile: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const { authIsLoading, userDetails } = useAppSelector(state => state.auth);
  const { control, handleSubmit, reset } = useForm<EditProfileFormValues>({
    defaultValues: {
      name: userDetails?.name || '',
      email: userDetails?.email || '',
      phone: userDetails?.mobile || '',
    },
  });
  const avatarInitial = (userDetails?.name || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();

  useEffect(() => {
    reset({
      name: userDetails?.name || '',
      email: userDetails?.email || '',
      phone: userDetails?.mobile || '',
    });
  }, [reset, userDetails]);

  const handleSave = (formData: EditProfileFormValues) => {
    dispatch(
      updateProfileRequest({
        data: {
          name: formData.name.trim(),
          email: formData.email.trim(),
        },
        errCallBack: (error: any) => {
          showToast('error', error, '');
        },
      }),
    ).then((action: any) => {
      if (!updateProfileRequest.fulfilled.match(action)) {
        return;
      }

      showToast('success', 'Profile updated successfully', '');
      navigation.goBack();
    });
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.backgroundGrey}
      />
      <View style={styles.headerWrap}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
        >
          <AppBackIcon width={44} height={44} />
        </TouchableOpacity>
        <AppText weight="semibold" size={18} >
          Edit Profile
        </AppText>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.container}>
        <KeyboardAwareScrollView
          style={styles.formScrollView}
          contentContainerStyle={styles.formScrollContent}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid
          enableAutomaticScroll
          extraScrollHeight={80}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <AppText weight="semibold" size={30} color={COLORS.primary}>
                {avatarInitial || 'U'}
              </AppText>
            </View>
          </View>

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
                placeholder="Enter your name"
                placeholderTextColor={COLORS.grey}
                inputBoxStyle={styles.inputBox}
                inputStyle={styles.inputText}
                labelStyle={styles.labelStyle}
                mainContainerStyle={styles.inputWrap}
                rightIcon={<UserIcon height={20} width={20} />}
                error={error?.message || false}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <InputField
                label="Phone number"
                value={value}
                onChange={onChange}
                placeholder="Enter your phone number"
                placeholderTextColor={COLORS.grey}
                keyboardType="phone-pad"
                inputBoxStyle={styles.inputBox}
                labelStyle={styles.labelStyle}
                mainContainerStyle={styles.inputWrap}
                editable={false}
                rightIcon={<LockIcon height={20} width={20} />}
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
                placeholder="Enter your email"
                placeholderTextColor={COLORS.grey}
                keyboardType="email-address"
                inputBoxStyle={styles.inputBox}
                inputStyle={styles.inputText}
                labelStyle={styles.labelStyle}
                mainContainerStyle={styles.inputWrap}
                rightIcon={<SmsIcon height={20} width={20} />}
                error={error?.message || false}
              />
            )}
          />
        

        <View style={styles.btnContainer}>
          <Button
            label="Update"
            buttonStyle={styles.saveButton}
            loader={authIsLoading}
            disabled={authIsLoading}
            onPress={handleSubmit(handleSave)}
          />
        </View>

        </KeyboardAwareScrollView>
      </View>
    </SafeAreaView>
  );
};

export default EditProfile;
