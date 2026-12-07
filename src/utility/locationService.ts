import { Alert, Linking, Platform } from 'react-native';
import { openSettings } from 'react-native-permissions';
import { GOOGLE_API_KEY } from '@env';
import {
  checkLocationPermission,
  isDeviceLocationEnabled,
} from './permissions';
import Geolocation from '@react-native-community/geolocation';

const getCurrentPositionOptions = {
  enableHighAccuracy: true,
  timeout: 20000,
  maximumAge: 15000,
};

const watchPositionOptions = {
  interval: 10000,
  fastestInterval: 5000,
  timeout: 30000,
  maximumAge: 0,
  enableHighAccuracy: true,
  distanceFilter: 10,
  useSignificantChanges: false,
};

export const openDeviceLocationSettings = async () => {
  try {
    if (Platform.OS === 'android') {
      await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
      return;
    }
    await openSettings();
  } catch (error) {
    console.log('openDeviceLocationSettings error', error);
    await openSettings();
  }
};

export const fetchLocation = async (options = { preferFresh: false }) => {
  console.log('triggered');
  Geolocation.setRNConfiguration({
    skipPermissionRequests: true,
    locationProvider: 'auto',
  });

  const hasPermission = await checkLocationPermission();
  console.log('hasPermission', hasPermission);
  if (!hasPermission) return null;

  const locationEnabled = await isDeviceLocationEnabled();
  console.log('locationEnabled', locationEnabled);
  if (!locationEnabled) {
    Alert.alert('Location is turned off', 'Please enable location services.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: openDeviceLocationSettings },
    ]);
    return null;
  }

  return new Promise(resolve => {
    let resolved = false;
    let pendingRequests = 0;

    const finish = (value: any) => {
      if (resolved) {
        return;
      }
      resolved = true;
      resolve(value);
    };

    const runLocationRequest = (source: string, options: any) => {
      pendingRequests += 1;

      Geolocation.getCurrentPosition(
        pos => {
          pendingRequests -= 1;
          onSuccess(source, pos);
          if (pendingRequests === 0 && !resolved) {
            finish(null);
          }
        },
        err => {
          pendingRequests -= 1;
          console.log(`${source}_error`, err);
          if (pendingRequests === 0 && !resolved) {
            finish(null);
          }
        },
        options,
      );
    };

    const onSuccess = (source: string, pos: any) => {
      const { latitude, longitude, accuracy } = pos.coords;
      console.log(`${source}_success accuracy:`, accuracy);

      if (source === 'cached' || source === 'balanced' || accuracy <= 500) {
        finish({ latitude, longitude });
        return;
      }

      console.log('High accuracy too low quality, waiting balanced result...');
    };

    if (!options.preferFresh) {
      runLocationRequest('cached', {
        ...getCurrentPositionOptions,
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 300000,
      });
    }

    runLocationRequest('high', {
      ...getCurrentPositionOptions,
      maximumAge: options.preferFresh
        ? 0
        : getCurrentPositionOptions.maximumAge,
    });

    runLocationRequest('balanced', {
      ...getCurrentPositionOptions,
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: options.preferFresh ? 0 : 60000,
    });
  });
};

export const watchUserLocation = (success: any, error: any) => {
  Geolocation.setRNConfiguration({
    skipPermissionRequests: true,
    locationProvider: 'auto',
  });
  return Geolocation.watchPosition(success, error, watchPositionOptions);
};

export const stopWatchingLocation = (watchId: number) => {
  Geolocation.clearWatch(watchId);
};

const getAddressPart = (addressComponents: any[], types: string[]) =>
  addressComponents.find((component: any) =>
    types.every(type => component?.types?.includes(type)),
  )?.long_name ?? '';

const mapAddressComponents = (
  addressComponents: any[] = [],
  fallbackName = '',
) => {
  const streetNumber = getAddressPart(addressComponents, ['street_number']);
  const route = getAddressPart(addressComponents, ['route']);

  return {
    apartment: streetNumber,
    street: route,
    city:
      getAddressPart(addressComponents, ['locality']) ||
      getAddressPart(addressComponents, ['sublocality_level_1']) ||
      getAddressPart(addressComponents, ['administrative_area_level_2']),
    postalCode: getAddressPart(addressComponents, ['postal_code']),
    country: getAddressPart(addressComponents, ['country']),
    building:
      getAddressPart(addressComponents, ['premise']) ||
      getAddressPart(addressComponents, ['subpremise']) ||
      fallbackName ||
      '',
    landmark:
      getAddressPart(addressComponents, ['point_of_interest']) ||
      getAddressPart(addressComponents, ['establishment']) ||
      '',
  };
};

export const reverseGeocodeDetails = async (lat: number, lng: number) => {
  if (!GOOGLE_API_KEY?.trim()) {
    console.log('GOOGLE_API_KEY missing in .env');
    return null;
  }

  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_API_KEY}`,
    );

    const data = await res.json();
    console.log('reverseGeocodeDetails data:', data);

    // Check API response status
    if (data.status !== 'OK') {
      console.log('Geocode API error:', data.status);
      return null;
    }

    if (!data.results || data.results.length === 0) {
      return null;
    }

    const result = data.results[0];
    const addressComponents = Array.isArray(result?.address_components)
      ? result.address_components
      : [];

    return {
      address: result?.formatted_address ?? '',
      latitude: lat,
      longitude: lng,
      ...mapAddressComponents(addressComponents),
    };
  } catch (error) {
    console.log('reverseGeocode error:', error);
    return null;
  }
};

export const reverseGeocode = async (lat: number, lng: number) => {
  const result = await reverseGeocodeDetails(lat, lng);
  return result?.address ?? null;
};

export const searchPlaces = async (input: string) => {
  const query = input.trim();

  if (!query || query.length < 2) {
    return [];
  }

  if (!GOOGLE_API_KEY?.trim()) {
    console.log('GOOGLE_API_KEY missing in .env');
    return [];
  }

  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        query,
      )}&key=${GOOGLE_API_KEY}`,
    );
    const data = await res.json();

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      console.log('Places autocomplete API error:', data.status);
      return [];
    }

    return Array.isArray(data.predictions) ? data.predictions : [];
  } catch (error) {
    console.log('searchPlaces error:', error);
    return [];
  }
};

export const getPlaceLocation = async (placeId: string) => {
  if (!placeId?.trim()) {
    return null;
  }

  if (!GOOGLE_API_KEY?.trim()) {
    console.log('GOOGLE_API_KEY missing in .env');
    return null;
  }

  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
        placeId,
      )}&fields=formatted_address,geometry,address_components,name&key=${GOOGLE_API_KEY}`,
    );
    const data = await res.json();

    if (data.status !== 'OK') {
      console.log('Place details API error:', data.status);
      return null;
    }

    const placeLocation = data.result?.geometry?.location;
    const addressComponents = Array.isArray(data.result?.address_components)
      ? data.result.address_components
      : [];

    if (
      typeof placeLocation?.lat !== 'number' ||
      typeof placeLocation?.lng !== 'number'
    ) {
      return null;
    }

    return {
      address: data.result?.formatted_address ?? '',
      latitude: placeLocation.lat,
      longitude: placeLocation.lng,
      ...mapAddressComponents(addressComponents, data.result?.name),
    };
  } catch (error) {
    console.log('getPlaceLocation error:', error);
    return null;
  }
};
