import {Alert, Platform} from 'react-native';
import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
} from 'react-native-permissions';

const LOCATION_PERMISSION =
  Platform.OS === 'android'
    ? PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION
    : PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

const showLocationBlockedAlert = () => {
  Alert.alert(
    'Location permission required',
    'Please enable location permission from settings to show your current location on the map.',
    [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Open Settings', onPress: () => openSettings()},
    ],
  );
};

const showLocationDeniedAlert = () => {
  Alert.alert(
    'Location permission needed',
    'Allow location access so we can center the map on your current location and simulate technician tracking.',
    [{text: 'OK'}],
  );
};

export const promptForLocationPermission = async (): Promise<boolean> => {
  const currentStatus = await check(LOCATION_PERMISSION);

  if (currentStatus === RESULTS.GRANTED) {
    return true;
  }

  if (currentStatus === RESULTS.BLOCKED) {
    showLocationBlockedAlert();
    return false;
  }

  const requestedStatus = await request(LOCATION_PERMISSION);

  if (requestedStatus === RESULTS.GRANTED) {
    return true;
  }

  if (requestedStatus === RESULTS.BLOCKED) {
    showLocationBlockedAlert();
    return false;
  }

  showLocationDeniedAlert();
  return false;
};
