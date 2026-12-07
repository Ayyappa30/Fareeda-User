import React from 'react';
import {
  Alert,
  Animated,
  Easing,
  Linking,
  Pressable,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';

import {
  AppText,
  Button,
  DeleteAccountOtpModal,
  SimpleLoader,
} from '../../components';
import { NavigationProp } from '../../routes';
import { styles } from './styles';
import {
  builder as Builder,
  calendar as Calendar,
  edit as Edit,
  file as File,
  arrowRight as ArrowRight,
  appBackIcon as AppBackIcon,
  notificationBell as NotificationBellIcon,
} from '../../assets/svg';
import { COLORS } from '../../themes';
import { useDispatch } from 'react-redux';
import { resetAuthStates } from '../../redux/slices/authSlice';
import { useAppSelector } from '../../redux/hooks';
import { getStorageValue, clearAllStorage } from '../../utility/asyncstorage';
import { STORAGE_KEYS } from '../../constants/storage';
import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import { unregisterDeviceForPush } from '../../utility/pushNotifications';

type MenuProps = {
  onClose?: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// External website pages opened from the menu.
const EXTERNAL_LINKS = {
  aboutUs: 'https://fareedacare.com/about-us/',
  privacyPolicy: 'https://fareedacare.com/policy/privacy/',
  termsConditions: 'https://fareedacare.com/policy/terms/',
};

// Opens in the device browser. Wrapped because Linking rejects when no handler
// is available, which would otherwise surface as an unhandled promise.
const openExternalUrl = async (url: string) => {
  try {
    await Linking.openURL(url);
  } catch (error) {
    console.log('Failed to open external URL', url, error);
  }
};

const Menu: React.FC<MenuProps> = ({ onClose }) => {
  const navigation = useNavigation<NavigationProp>();
  const { width: windowWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const drawerAnimation = React.useRef(new Animated.Value(0)).current;
  const [quotationUnreadCount, setQuotationUnreadCount] = React.useState(0);
  const dispatch = useDispatch();
  const [hasAccessToken, setHasAccessToken] = React.useState(false);
  // Delete-account OTP flow.
  const [deleteOtpVisible, setDeleteOtpVisible] = React.useState(false);
  const [deleteOtpReferenceId, setDeleteOtpReferenceId] = React.useState('');
  const [deleteOtpError, setDeleteOtpError] = React.useState('');
  const [deleteOtpPhoneLabel, setDeleteOtpPhoneLabel] = React.useState('');
  const [isDeleteSubmitting, setIsDeleteSubmitting] = React.useState(false);
  const [isCheckingEligibility, setIsCheckingEligibility] =
    React.useState(false);
  const { userDetails } = useAppSelector(state => state.auth);
  const userName = userDetails?.name || 'User';
  const userEmail = userDetails?.email || '';
  const avatarInitial = userName.trim().charAt(0).toUpperCase() || 'U';
  const appVersion = DeviceInfo.getVersion();

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      const checkAccessToken = async () => {
        const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);

        if (isActive) {
          setHasAccessToken(Boolean(accessToken?.trim()));
        }
      };

      checkAccessToken();

      return () => {
        isActive = false;
      };
    }, []),
  );

  // The drawer is mounted fresh each time it opens (BottomTab conditionally
  // renders <Menu>), so this fires exactly once per open.
  React.useEffect(() => {
    if (!hasAccessToken) {
      return;
    }

    APIKit()
      .get(API_END_POINTS.quotationsUnread)
      .then((response: any) =>
        setQuotationUnreadCount(
          response?.data?.data?.quotationUnreadMessageCount ?? 0,
        ),
      )
      .catch((error: any) =>
        console.log(
          'QUOTATIONS_UNREAD_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        ),
      );
  }, [hasAccessToken]);

  React.useEffect(() => {
    Animated.timing(drawerAnimation, {
      toValue: 1,
      duration: 250,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [drawerAnimation]);

  const handleLoginPress = () => {
    navigation.navigate('login');
  };

  const closeDrawer = (afterClose?: () => void) => {
    if (!onClose) {
      afterClose?.();
      return;
    }

    Animated.timing(drawerAnimation, {
      toValue: 0,
      duration: 250,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        onClose();
        afterClose?.();
      }
    });
  };

  const handleClose = () => {
    if (!onClose) {
      navigation.goBack();
      return;
    }

    closeDrawer();
  };

  const handleEditProfilePress = () => {
    closeDrawer(() => {
      navigation.navigate('editProfile');
    });
  };

  // My Bookings is the `booking` tab inside the `userBottomTab` navigator — the
  // same target the post-payment flow uses. Navigating (rather than resetting)
  // keeps the existing stack intact, and the drawer is closed first so the
  // overlay does not stay mounted over the Bookings tab.
  const handleMyBookingsPress = () => {
    closeDrawer(() => {
      navigation.navigate('userBottomTab', { screen: 'booking' });
    });
  };
  // Checks whether the current account may be deleted before offering the
  // confirmation. A blocked account gets a reason-specific toast instead.
  const handleDeleteAccountPress = async () => {
    setIsCheckingEligibility(true);
    try {
      const response: any = await APIKit().get(
        API_END_POINTS.accountDeletionEligibility,
      );
      const data = response?.data?.data;

      if (response?.status === 200 && data?.canDelete) {
        Alert.alert(
          'Delete Account',
          'Are you sure you want delete this account?',
          [
            { text: 'No', style: 'cancel' },
            {
              text: 'Yes',
              style: 'destructive',
              onPress: sendDeletionOtp,
            },
          ],
        );
        return;
      }

      if (data?.blockedReason === 'ACTIVE_BOOKINGS') {
        showToast(
          'error',
          'You have an active booking, so your account cannot be deleted.',
          '',
        );
      } else if (data?.blockedReason === 'STAFF_OR_ADMIN_ACCOUNT') {
        showToast(
          'error',
          'This account is either Staff/Admin, so can not delete this account.',
          '',
        );
      } else {
        showToast(
          'error',
          response?.data?.message ?? 'Unable to delete this account',
          '',
        );
      }
    } catch (error: any) {
      showToast('error', error?.message ?? 'Something went wrong', '');
    } finally {
      setIsCheckingEligibility(false);
    }
  };

  // Requests (or re-requests) the deletion OTP. countryCode comes from storage
  // (saved at login), the mobile number from the signed-in user's details. On
  // success the otpReferenceId is (re)stored and true is returned so callers
  // can react — opening the modal, or restarting the resend timer.
  const requestDeletionOtp = async (): Promise<boolean> => {
    try {
      const countryCode =
        (await getStorageValue(STORAGE_KEYS.COUNTRY_CODE)) ?? '';
      const mobileNumber = userDetails?.mobile ?? '';

      const response: any = await APIKit().post(
        API_END_POINTS.accountDeletionSendOtp,
        {
          countryCode,
          mobileNumber,
        },
      );

      if (response?.status === 200) {
        setDeleteOtpReferenceId(response?.data?.data?.otpReferenceId ?? '');
        setDeleteOtpPhoneLabel(`${countryCode} ${mobileNumber}`.trim());
        return true;
      }

      showToast('error', response?.data?.message ?? 'Failed to send OTP', '');
      return false;
    } catch (error: any) {
      showToast('error', error?.message ?? 'Failed to send OTP', '');
      return false;
    }
  };

  // Confirmed at the eligibility alert: request the OTP, then open the modal.
  const sendDeletionOtp = async () => {
    const sent = await requestDeletionOtp();
    if (sent) {
      setDeleteOtpError('');
      setDeleteOtpVisible(true);
    }
  };

  // Confirms the deletion with the entered OTP. On success everything local is
  // wiped (storage + auth state) and the user is reset to the login screen.
  const confirmDeletion = async (otp: string) => {
    setIsDeleteSubmitting(true);
    setDeleteOtpError('');

    try {
      const response: any = await APIKit().post(
        API_END_POINTS.accountDeletionConfirm,
        {
          otpReferenceId: deleteOtpReferenceId,
          otp,
        },
      );

      if (response?.status === 200) {
        setDeleteOtpVisible(false);
        showToast(
          'success',
          response?.data?.message ?? 'Account deleted successfully',
          '',
        );
        await unregisterDeviceForPush();
        await clearAllStorage();
        dispatch(resetAuthStates());
        navigation.reset({
          index: 0,
          routes: [{ name: 'login' }],
        });
        return;
      }

      const message = response?.data?.message ?? 'Failed to delete account';
      setDeleteOtpError(message);
      showToast('error', message, '');
    } catch (error: any) {
      const message = error?.message ?? 'Failed to delete account';
      setDeleteOtpError(message);
      showToast('error', message, '');
    } finally {
      setIsDeleteSubmitting(false);
    }
  };

  const handleQuotationPress = () => {
    closeDrawer(() => {
      navigation.navigate('quotes');
    });
  };
  const handleNotificationsPress = () => {
    closeDrawer(() => {
      navigation.navigate('notifications');
    });
  };
  const menuItems = [
    {
      id: 'aboutUs',
      title: 'About us',
      onPress: () => openExternalUrl(EXTERNAL_LINKS.aboutUs),
    },
    {
      id: 'privacyPolicy',
      title: 'Privacy & Policy',
      onPress: () => openExternalUrl(EXTERNAL_LINKS.privacyPolicy),
    },
    {
      id: 'termsConditions',
      title: 'Terms & Conditions',
      onPress: () => openExternalUrl(EXTERNAL_LINKS.termsConditions),
    },
    {
      id: 'deleteAccount',
      title: 'Delete Account',
      onPress: handleDeleteAccountPress,
    },
    {
      id: 'logout',
      title: 'Logout',
      onPress: async () => {
        // Must happen before resetAuthStates clears the access token: the
        // unregister call needs it for its Authorization header.
        await unregisterDeviceForPush();
        dispatch(resetAuthStates());
        navigation.reset({
          index: 0,
          routes: [{ name: 'login' }],
        });
      },
    },
  ].filter(
    item =>
      hasAccessToken || (item.id !== 'logout' && item.id !== 'deleteAccount'),
  );
  return (
    // A plain View, not SafeAreaView: the top inset used to pad the whole
    // screen, which pushed the backdrop below the status bar and left that
    // strip undimmed. The inset now applies to the panel only.
    <View style={styles.screen}>
      <AnimatedPressable
        style={[
          styles.drawerBackdrop,
          {
            opacity: drawerAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1],
            }),
          },
        ]}
        onPress={handleClose}
      />
      <Animated.View
        style={[
          styles.drawerPanel,
          {
            paddingTop: insets.top,
            transform: [
              {
                translateX: drawerAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [windowWidth, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.headerWrap}>
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={handleClose}
          >
            <AppBackIcon width={44} height={44} />
          </TouchableOpacity>
          <AppText weight="semibold" size={18} style={styles.titleBlack}>
            Menu
          </AppText>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.centerContainer}>
          <ScrollView
            style={styles.fullWidth}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.builderWrap}>
              <Builder height={184} style={styles.builder} />
            </View>
            <View style={styles.container}>
              {hasAccessToken ? (
                <Pressable
                  style={styles.profileCard}
                  onPress={handleEditProfilePress}
                >
                  <View style={styles.avatar}>
                    <AppText weight="semibold" size={22} color={COLORS.primary}>
                      {avatarInitial}
                    </AppText>
                  </View>

                  <View style={styles.profileDetails}>
                    <AppText
                      weight="semibold"
                      size={18}
                      color={COLORS.liteBlack}
                      numberOfLines={1}
                    >
                      {userName}
                    </AppText>
                    <AppText
                      size={12}
                      color={COLORS.subTitleGrey}
                      style={styles.emailText}
                      numberOfLines={1}
                    >
                      {userEmail}
                    </AppText>
                  </View>

                  <View style={styles.editButton}>
                    <Edit height={20} width={20} />
                  </View>
                </Pressable>
              ) : (
                <View style={styles.loginPromptCard}>
                  <AppText size={12} color={COLORS.white}>
                    You're not login, please login to see your complete profile
                    information.
                  </AppText>
                  <Button
                    label="Login"
                    buttonStyle={styles.loginButton}
                    labelStyle={styles.loginButtonLabel}
                    onPress={handleLoginPress}
                  />
                </View>
              )}
              <View style={styles.quickLinkRow}>
                <Pressable
                  style={styles.quickLinkCard}
                  onPress={handleQuotationPress}
                >
                  {quotationUnreadCount > 0 ? (
                    <View style={styles.badge}>
                      <AppText weight="semibold" size={10} color={COLORS.white}>
                        {quotationUnreadCount}
                      </AppText>
                    </View>
                  ) : null}

                  <File height={36} width={36} />
                  <AppText
                    size={12}
                    color={COLORS.textBlack}
                    style={styles.quickLinkTitle}
                  >
                    Quotation
                  </AppText>
                </Pressable>

                <Pressable
                  style={styles.quickLinkCard}
                  onPress={handleMyBookingsPress}
                >
                  <Calendar height={36} width={36} />
                  <AppText
                    size={12}
                    color={COLORS.textBlack}
                    style={styles.quickLinkTitle}
                  >
                    My Bookings
                  </AppText>
                </Pressable>

                <Pressable
                  style={styles.quickLinkCard}
                  onPress={handleNotificationsPress}
                >
                  <NotificationBellIcon height={32} width={32} />
                  <AppText
                    size={12}
                    color={COLORS.textBlack}
                    style={styles.quickLinkTitle}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    Notifications
                  </AppText>
                </Pressable>
              </View>
              <View style={styles.menuListCard}>
                {menuItems.map((item, index) => (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.menuListItem,
                      index === menuItems.length - 1 && styles.menuListItemLast,
                    ]}
                    onPress={item.onPress}
                  >
                    <AppText size={12} color={COLORS.textBlack}>
                      {item.title}
                    </AppText>
                    <ArrowRight height="20" width="20" />
                  </Pressable>
                ))}
              </View>
              <View style={styles.footerWrap}>
                <AppText size={10} style={styles.footerText}>
                  © Al Najma Al Fareeda
                </AppText>
                <AppText size={10} style={styles.footerText}>
                  Version:{appVersion}
                </AppText>
              </View>
            </View>
          </ScrollView>
        </View>
      </Animated.View>
      <DeleteAccountOtpModal
        visible={deleteOtpVisible}
        phoneLabel={deleteOtpPhoneLabel}
        isSubmitting={isDeleteSubmitting}
        errorMessage={deleteOtpError}
        onSubmit={confirmDeletion}
        onResend={requestDeletionOtp}
      />
      {isCheckingEligibility ? <SimpleLoader /> : null}
    </View>
  );
};

export default Menu;
