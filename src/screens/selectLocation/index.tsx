import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import {
  AddressDetailsBottomSheet,
  AppText,
  Button,
  ReusableMapView,
} from '../../components';
import {
  AddressDetailsBottomSheetRef,
  AddressType,
  AddressDetailsValues,
} from '../../components/addressDetailsBottomSheet';
import {
  appBackIcon,
  closeSquare,
  homeSearch,
  location3d,
  mapPin,
} from '../../assets/svg';
import { NavigationProp, RootStackParamList } from '../../routes';
import {
  fetchLocation,
  getPlaceLocation,
  reverseGeocodeDetails,
  searchPlaces,
} from '../../utility/locationService';
import { COLORS } from '../../themes';
import { styles } from './styles';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  addCustomerAddressRequest,
  getCustomerAddressRequest,
} from '../../redux/slices/locationSlice';
import { showToast } from '../../components/toastMessage';
import { getStorageValue, setStorageValue } from '../../utility/asyncstorage';
import { STORAGE_KEYS } from '../../constants/storage';
import {
  AddressFormattingDetails,
  buildDetailedFormattedAddress,
} from '../../utility/addressFormatting';

interface LocationPoint {
  latitude: number;
  longitude: number;
}

type PlacePrediction = {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
};

const buildFormattedAddress = (
  values: AddressDetailsValues,
  mapDetails: AddressFormattingDetails,
) => buildDetailedFormattedAddress(values, mapDetails);

const getApiAddressList = (response: any) => {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.addresses)) {
    return response.data.addresses;
  }

  if (Array.isArray(response?.addresses)) {
    return response.addresses;
  }

  return [];
};

const normalizeAddressType = (addressType: unknown): AddressType => {
  const normalizedType = String(addressType ?? '').toLowerCase();

  if (normalizedType === 'home') {
    return 'Home';
  }

  if (normalizedType === 'office') {
    return 'Office';
  }

  return 'Others';
};

const getRestrictedAddressTypes = (addresses: any[]): AddressType[] => {
  const existingTypes = new Set<AddressType>();

  addresses.forEach(address => {
    const addressType = normalizeAddressType(address?.addressType);

    if (addressType === 'Home' || addressType === 'Office') {
      existingTypes.add(addressType);
    }
  });

  return Array.from(existingTypes);
};

const getCreatedAddressData = (response: any) =>
  response?.data?.data ?? response?.data ?? response ?? {};

const getCreatedAddressId = (response: any) => {
  const address = getCreatedAddressData(response);

  return address?.addressId ?? address?.id ?? address?._id;
};

const SelectLocation: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'selectLocation'>>();
  const dispatch = useAppDispatch();
  const { addCustomerAddressIsLoading } = useAppSelector(
    state => state.location,
  );
  const addressDetailsSheetRef = useRef<AddressDetailsBottomSheetRef>(null);
  const searchInputRef = useRef<TextInput>(null);
  const locationRequestIdRef = useRef(0);
  const skipNextSearchRef = useRef(false);
  const disabledAddressTypesRef = useRef<AddressType[]>([]);
  const AppBackIcon = appBackIcon;
  const CloseSquareIcon = closeSquare;
  const Location3dIcon = location3d;
  const MapPinIcon = mapPin;
  const HomeSearchIcon = homeSearch;
  const [location, setLocation] = useState<LocationPoint | null>(null);
  const [locationAddress, setLocationAddress] = useState<string>('-');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [placeSuggestions, setPlaceSuggestions] = useState<PlacePrediction[]>(
    [],
  );
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [isFetchingCurrentLocation, setIsFetchingCurrentLocation] =
    useState(false);
  const [addressDetailsPrefill, setAddressDetailsPrefill] =
    useState<AddressFormattingDetails>({});
  const [disabledAddressTypes, setDisabledAddressTypes] = useState<
    AddressType[]
  >([]);
  const isFetchingAddress = locationAddress === 'Fetching address...';

  const updateDisabledAddressTypes = useCallback(
    (addressTypes: AddressType[]) => {
      disabledAddressTypesRef.current = addressTypes;
      setDisabledAddressTypes(addressTypes);
    },
    [],
  );

  const updateSelectedLocation = useCallback(async (point: LocationPoint) => {
    const requestId = locationRequestIdRef.current + 1;
    locationRequestIdRef.current = requestId;

    setLocation(point);
    setLocationAddress('Fetching address...');

    const addressDetails = await reverseGeocodeDetails(
      point.latitude,
      point.longitude,
    );
    console.log('Select location reverse geocode result:', {
      coordinate: point,
      address: addressDetails?.address,
      addressDetails,
    });

    if (requestId !== locationRequestIdRef.current) {
      return;
    }

    if (addressDetails?.address?.trim()) {
      setLocationAddress(addressDetails.address.trim());
      setAddressDetailsPrefill({
        fullAddress: addressDetails.address.trim(),
        apartment: addressDetails.apartment ?? '',
        street: addressDetails.street ?? '',
        building: '',
        city: addressDetails.city ?? '',
        postalCode: addressDetails.postalCode ?? '',
        country: addressDetails.country ?? '',
        landmark: '',
      });
      return;
    }

    setLocationAddress('-');
    setAddressDetailsPrefill({});
  }, []);

  const loadCurrentLocation = useCallback(
    async (preferFresh = false, showCurrentLocationLoading = preferFresh) => {
      setLocation(null);
      setLocationAddress('Fetching address...');

      if (showCurrentLocationLoading) {
        setIsFetchingCurrentLocation(true);
      }

      try {
        const currentLocation = (await fetchLocation({
          preferFresh,
        })) as LocationPoint | null;
        console.log('coordinate', currentLocation);

        if (!currentLocation) {
          setLocationAddress('-');
          return;
        }

        updateSelectedLocation(currentLocation);
      } finally {
        if (showCurrentLocationLoading) {
          setIsFetchingCurrentLocation(false);
        }
      }
    },
    [updateSelectedLocation],
  );

  const handlePlaceSelect = useCallback(
    async (place: PlacePrediction) => {
      skipNextSearchRef.current = true;
      setSearchText(place.description);
      setPlaceSuggestions([]);
      searchInputRef.current?.blur();
      Keyboard.dismiss();

      const selectedPlace = await getPlaceLocation(place.place_id);
      console.log('Select location place details result:', {
        place,
        selectedPlace,
      });

      if (!selectedPlace) {
        showToast('error', 'Unable to find this location', '');
        return;
      }

      await updateSelectedLocation({
        latitude: selectedPlace.latitude,
        longitude: selectedPlace.longitude,
      });

      if (selectedPlace.address?.trim()) {
        console.log(
          'Select location selected place address:',
          selectedPlace.address,
        );
        setLocationAddress(selectedPlace.address.trim());
      }

      const nextPrefill = {
        fullAddress: selectedPlace.address?.trim() || place.description,
        apartment: selectedPlace.apartment ?? '',
        street: selectedPlace.street ?? '',
        building: '',
        city: selectedPlace.city ?? '',
        postalCode: selectedPlace.postalCode ?? '',
        country: selectedPlace.country ?? '',
        landmark: '',
      };
      console.log('Select location add details prefill:', nextPrefill);
      setAddressDetailsPrefill(nextPrefill);
    },
    [updateSelectedLocation],
  );

  const handleMapLocationPress = useCallback(
    (point: LocationPoint) => {
      console.log('Map location selected:', point);
      updateSelectedLocation(point);
    },
    [updateSelectedLocation],
  );

  const clearSearchInput = () => {
    setSearchText('');
    setPlaceSuggestions([]);
    setIsSearchingPlaces(false);
  };

  const fetchRestrictedAddressTypes = useCallback(async () => {
    let restrictedAddressTypes: AddressType[] = [];

    const action = await dispatch(
      getCustomerAddressRequest({
        callBack: (response: any) => {
          const apiAddresses = getApiAddressList(response);
          restrictedAddressTypes = getRestrictedAddressTypes(apiAddresses);
          updateDisabledAddressTypes(restrictedAddressTypes);
        },
        errCallBack: (error: any) => {
          console.log('Select location get customer addresses failed:', error);
          updateDisabledAddressTypes([]);
        },
      }),
    );

    if (getCustomerAddressRequest.fulfilled.match(action)) {
      const apiAddresses = getApiAddressList(action.payload);
      restrictedAddressTypes = getRestrictedAddressTypes(apiAddresses);
      updateDisabledAddressTypes(restrictedAddressTypes);
    }

    return restrictedAddressTypes;
  }, [dispatch, updateDisabledAddressTypes]);

  const openAddDetailsSheet = async () => {
    if (!isLoggedIn) {
      showToast('error', 'Log in to save your address', '');
      return;
    }

    if (
      !location ||
      !locationAddress.trim() ||
      locationAddress === '-' ||
      locationAddress === 'Fetching address...'
    ) {
      showToast('error', 'Please select a location', '');
      return;
    }

    await fetchRestrictedAddressTypes();

    addressDetailsSheetRef.current?.open({
      ...addressDetailsPrefill,
      fullAddress: addressDetailsPrefill.fullAddress?.trim() || locationAddress,
    });
    clearSearchInput();
  };

  const handleLoginPress = () => {
    navigation.navigate('login', {
      returnTo: {
        screen: 'selectLocation',
        params: route.params,
      },
    });
  };

  const saveCustomerAddress = async (values: AddressDetailsValues) => {
    if (!location) {
      showToast('error', 'Please select a location', '');
      return false;
    }

    if (
      (values.addressType === 'Home' || values.addressType === 'Office') &&
      disabledAddressTypesRef.current.includes(values.addressType)
    ) {
      showToast(
        'error',
        `${values.addressType} address already exists. Please choose Others.`,
        '',
      );
      return false;
    }

    const formattedAddress = buildFormattedAddress(
      values,
      addressDetailsPrefill,
    );

    const payload = {
      addressType: values.addressType,
      apartmentOrVillaNo: values.apartment.trim(),
      streetName: values.street.trim(),
      buildingOrVillaName: values.building.trim(),
      landmark: values.landmark.trim(),
      formattedAddress,
      city: values.city.trim(),
      country: values.country.trim(),
      contactNumber: values.contactNumber.trim(),
      latitude: location.latitude,
      longitude: location.longitude,
      isDefault: true,
    };

    console.log('Add customer address API payload:', payload);

    const action = await dispatch(
      addCustomerAddressRequest({
        data: payload,
        callBack: (response: any) => {
          console.log('Add customer address API success:', response);
          showToast('success', 'Address saved successfully', '');
        },
        errCallBack: (error: any) => {
          console.log('Add customer address API failed:', error);
          showToast('error', error, '');
        },
      }),
    );

    const isSuccess = addCustomerAddressRequest.fulfilled.match(action);

    if (isSuccess) {
      await setStorageValue(
        STORAGE_KEYS.LOCATION_ADDRESS,
        payload.formattedAddress,
      );
      await setStorageValue(
        STORAGE_KEYS.LOCATION_ADDRESS_TYPE,
        payload.addressType,
      );
      await setStorageValue(
        STORAGE_KEYS.LOCATION_COORDINATES,
        JSON.stringify({
          latitude: payload.latitude,
          longitude: payload.longitude,
        }),
      );
      if (route.params?.returnTo === 'cart') {
        const createdAddressId = getCreatedAddressId(action.payload);

        navigation.navigate('cart', {
          addressDetails: {
            addressId: createdAddressId,
            addressType: payload.addressType,
            address: payload.formattedAddress,
            phoneNumber: payload.contactNumber,
          },
        });
        return true;
      }

      if (route.params?.returnTo === 'createQuote') {
        // The quote form reads its address list on mount, so bump the key to
        // make it refetch and pick up the address just created.
        // navigation.navigate('createQuote', { refreshKey: Date.now() });
        navigation.popTo('createQuote');
        return true;
      }

      navigation.navigate('savedAddress', { refreshKey: Date.now() });
    }

    return isSuccess;
  };

  useEffect(() => {
    const query = searchText.trim();

    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      setIsSearchingPlaces(false);
      return;
    }

    if (query.length < 2) {
      setPlaceSuggestions([]);
      setIsSearchingPlaces(false);
      return;
    }

    let isActive = true;

    setIsSearchingPlaces(true);
    const timeoutId = setTimeout(async () => {
      const results = (await searchPlaces(query)) as PlacePrediction[];

      if (isActive) {
        setPlaceSuggestions(results);
        setIsSearchingPlaces(false);
      }
    }, 350);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [searchText]);

  useFocusEffect(
    useCallback(() => {
      loadCurrentLocation(true, false);
    }, [loadCurrentLocation]),
  );

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const checkLoginState = async () => {
        const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);

        if (isActive) {
          const hasAccessToken = Boolean(accessToken?.trim());
          setIsLoggedIn(hasAccessToken);

          if (hasAccessToken) {
            fetchRestrictedAddressTypes();
          } else {
            updateDisabledAddressTypes([]);
          }
        }
      };

      checkLoginState();

      return () => {
        isActive = false;
      };
    }, [fetchRestrictedAddressTypes, updateDisabledAddressTypes]),
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <TouchableOpacity
                style={styles.backButton}
                activeOpacity={0.8}
                onPress={() => navigation.goBack()}
              >
                <AppBackIcon width={44} height={44} />
              </TouchableOpacity>
              <AppText weight="medium" size={18} style={styles.title}>
                Select Your Location
              </AppText>
              <View style={styles.headerSpacer} />
            </View>
            <View style={styles.headerSearchWrap}>
              <View style={styles.mapSearchInputWrap}>
                <TextInput
                  ref={searchInputRef}
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Search location"
                  placeholderTextColor={COLORS.grey}
                  style={styles.mapSearchInput}
                />
                {isSearchingPlaces ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : searchText.trim() ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.searchActionButton}
                    onPress={clearSearchInput}
                  >
                    <CloseSquareIcon width={12} height={12} />
                  </TouchableOpacity>
                ) : (
                  <HomeSearchIcon width={18} height={18} />
                )}
              </View>
              {placeSuggestions.length ? (
                <View style={styles.suggestionsWrap}>
                  <FlatList
                    data={placeSuggestions}
                    keyExtractor={item => item.place_id}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.suggestionItem}
                        onPress={() => handlePlaceSelect(item)}
                      >
                        <AppText
                          weight="medium"
                          size={12}
                          color={COLORS.black1}
                          style={styles.suggestionTitle}
                          numberOfLines={1}
                        >
                          {item.structured_formatting?.main_text ||
                            item.description}
                        </AppText>
                        {item.structured_formatting?.secondary_text ? (
                          <AppText
                            weight="regular"
                            size={11}
                            color={COLORS.grey}
                            style={styles.suggestionSubtitle}
                            numberOfLines={1}
                          >
                            {item.structured_formatting.secondary_text}
                          </AppText>
                        ) : null}
                      </TouchableOpacity>
                    )}
                  />
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.content}>
            <View style={styles.mapSection}>
              <View style={styles.mapWrap}>
                {/* markerContent switches the map into centre-pointer mode:
                    the user drags the map underneath the pin and the centre
                    becomes the selected location. Tapping the map still works. */}
                <ReusableMapView
                  coordinate={location}
                  onMapLocationPress={handleMapLocationPress}
                  onMarkerPress={() => loadCurrentLocation(true)}
                  markerContent={<Location3dIcon width={26} height={35} />}
                />
                <TouchableOpacity
                  style={[
                    styles.currentLocationButton,
                    isFetchingCurrentLocation &&
                      styles.currentLocationButtonLoading,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => loadCurrentLocation(true)}
                  disabled={isFetchingCurrentLocation}
                  hitSlop={8}
                >
                  {isFetchingCurrentLocation ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <MapPinIcon width={14} height={14} />
                  )}
                  <AppText
                    weight="regular"
                    size={12}
                    style={styles.currentLocationButtonText}
                  >
                    {isFetchingCurrentLocation
                      ? 'Fetching current location...'
                      : 'Use my current location'}
                  </AppText>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={[
                styles.detailsSection,
                !isLoggedIn && styles.detailsSectionLoggedOut,
              ]}
            >
              {!isLoggedIn ? (
                <View style={styles.loginPrompt}>
                  <AppText
                    size={12}
                    color={COLORS.black1}
                    style={styles.loginPromptText}
                  >
                    Login to use your saved address/save new address
                  </AppText>
                  <TouchableOpacity
                    style={styles.loginButton}
                    activeOpacity={0.8}
                    onPress={handleLoginPress}
                  >
                    <AppText weight="medium" size={12} color={COLORS.white}>
                      Login
                    </AppText>
                  </TouchableOpacity>
                </View>
              ) : null}
              <AppText weight="semibold" size={14} style={styles.sectionTitle}>
                Confirm and add details
              </AppText>
              <View style={styles.divider} />
              <View style={styles.addressRow}>
                {isFetchingAddress ? (
                  <View style={styles.addressLoaderWrap}>
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  </View>
                ) : (
                  <View style={styles.location3dIconWrap}>
                    <Location3dIcon width={17} height={23} />
                  </View>
                )}
                <AppText
                  size={12}
                  color={isFetchingAddress ? COLORS.black1 : COLORS.textGrey}
                  style={styles.addressText}
                >
                  {isFetchingAddress
                    ? 'Fetching your address...'
                    : locationAddress}
                </AppText>
              </View>
              <Button
                label="Add Details"
                buttonStyle={styles.addDetailsButton}
                onPress={openAddDetailsSheet}
                disabled={isFetchingAddress}
              />
            </View>
          </View>

          <AddressDetailsBottomSheet
            ref={addressDetailsSheetRef}
            disabledAddressTypes={disabledAddressTypes}
            isSaving={addCustomerAddressIsLoading}
            onSave={saveCustomerAddress}
          />
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default SelectLocation;
