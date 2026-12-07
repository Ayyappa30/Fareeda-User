import { Alert, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {
  check,
  openSettings,
  Permission,
  PERMISSIONS,
  request,
  requestNotifications,
  RESULTS,
} from 'react-native-permissions';

function handleBlockedPermissionAlert(message: string): void {
  Alert.alert('Permission blocked', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Open Settings', onPress: () => openSettings() },
  ]);
}

async function handlePermission(
  permission: Permission,
  message: string,
): Promise<boolean> {
  const status = await check(permission);

  if (status === RESULTS.GRANTED) {
    return true;
  }

  if (status === RESULTS.BLOCKED) {
    handleBlockedPermissionAlert(message);
    return false;
  }

  const requestStatus = await request(permission);

  if (requestStatus === RESULTS.GRANTED) {
    return true;
  }

  if (requestStatus === RESULTS.BLOCKED) {
    handleBlockedPermissionAlert(message);
  }

  return false;
}

export async function checkAppPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    const androidVersion = await DeviceInfo.getApiLevel();
    const permissionsToCheck: Permission[] =
      androidVersion >= 33
        ? [
            // PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
            // PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
          ]
        : [PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE];

    for (const permission of permissionsToCheck) {
      const success = await handlePermission(
        permission,
        'Some permissions are blocked. Please enable them from settings.',
      );
      if (!success) {
        return false;
      }
    }

    return true;
  }

  if (Platform.OS === 'ios') {
    return handlePermission(
      PERMISSIONS.IOS.PHOTO_LIBRARY,
      'Photo library permission is blocked. Please enable it from settings.',
    );
  }

  return true;
}

// export async function checkLocationPermission(): Promise<boolean> {
//   if (Platform.OS === 'android') {
//     return handlePermission(
//       PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
//       'Location permission is blocked. Please enable it from settings.',
//     );
//   }

//   if (Platform.OS === 'ios') {
//     return handlePermission(
//       PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
//       'Location permission is blocked. Please enable it from settings.',
//     );
//   }

//   return true;
// }
export const checkLocationPermission = async (
  options: { showBlockedAlert?: boolean } = {},
): Promise<boolean> => {
  const { showBlockedAlert = true } = options;
  const permission =
    Platform.OS === 'ios'
      ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
      : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

  const status = await check(permission);

  if (status === RESULTS.GRANTED) return true;

  if (status === RESULTS.BLOCKED) {
    if (showBlockedAlert) {
      Alert.alert('Location Permission', 'Please enable location in Settings.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => openSettings() },
      ]);
    }
    return false;
  }

  const result = await request(permission);

  if (result === RESULTS.GRANTED) return true;

  if (result === RESULTS.BLOCKED) {
    if (showBlockedAlert) {
      Alert.alert(
        'Location Permission',
        'Permission is blocked. Enable it from Settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => openSettings() },
        ],
      );
    }
  }

  return false;
};

export const hasLocationPermission = async (): Promise<boolean> => {
  const permission =
    Platform.OS === 'ios'
      ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
      : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

  const status = await check(permission);

  return status === RESULTS.GRANTED;
};

// Covers both the iOS alert/badge/sound prompt and the Android 13+
// POST_NOTIFICATIONS runtime permission (a no-op below API 33) in one call.
export const requestNotificationPermission = async (): Promise<boolean> => {
  const { status } = await requestNotifications(['alert', 'badge', 'sound']);

  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
};

export const isDeviceLocationEnabled = async (): Promise<boolean> => {
  try {
    return await DeviceInfo.isLocationEnabled();
  } catch (error) {
    console.log('isDeviceLocationEnabled error', error);
    return false;
  }
};
