// core
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  AppState,
  AppStateStatus,
  FlatList,
  Image,
  ImageBackground,
  LayoutChangeEvent,
  ListRenderItem,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { openSettings } from 'react-native-permissions';
import { verticalScale } from 'react-native-size-matters';
import { BlurView } from '@react-native-community/blur';

import { STORAGE_KEYS } from '../../constants/storage';
import { getStorageValue, setStorageValue } from '../../utility/asyncstorage';
import { useQuoteNavigation } from '../../utility/hooks/useQuoteNavigation';
import {
  fetchLocation,
  openDeviceLocationSettings,
  reverseGeocode,
} from '../../utility/locationService';
import {
  checkLocationPermission,
  hasLocationPermission,
  isDeviceLocationEnabled,
} from '../../utility/permissions';
import {
  ADDRESS_SHEET_CARD_WIDTH,
  ADDRESS_SHEET_SEPARATOR_WIDTH,
  MOST_BOOKED_CARD_WIDTH,
  MOST_BOOKED_SEPARATOR_WIDTH,
  styles,
} from './styles';
import { NavigationProp } from '../../routes';
import AppText from '../../components/appText';
import Button from '../../components/button';
import CustomerTestimonials from '../../components/customerTestimonials';
import NotFindingQuoteCard from '../../components/notFindingQuoteCard';
import SavedAddressesSheet from '../../components/savedAddressesSheet';
import { COLORS } from '../../themes';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getProfileRequest } from '../../redux/slices/authSlice';
import {
  FeaturedService,
  getExploreServicesRequest,
  getFeaturedServicesRequest,
  getMostBookedRequest,
  getRecentBookingsRequest,
} from '../../redux/slices/homeSlice';
import {
  getCustomerAddressRequest,
  updateCustomerAddressRequest,
} from '../../redux/slices/locationSlice';
import { showToast } from '../../components/toastMessage';
import {
  add as AddIcon,
  addressHome,
  addressOffice,
  arrowDown as ArrowDownIcon,
  location3d,
  homeSearch as HomeSearchIcon,
  locationWhite as LocationWhiteIcon,
  shoppingCart as ShoppingCartIcon,
  star as StarIcon,
  whitePlusIcon,
} from '../../assets/svg';

const ServiceSeparator = () => <View style={styles.serviceSeparator} />;
const PackageSeparator = () => <View style={styles.packageSeparator} />;
const MostBookedSeparator = () => <View style={styles.mostBookedSeparator} />;
const MOST_BOOKED_PAGE_WIDTH =
  MOST_BOOKED_CARD_WIDTH + MOST_BOOKED_SEPARATOR_WIDTH;
const MOST_BOOKED_AUTO_SCROLL_INTERVAL = 4000;
const MOST_BOOKED_RESUME_DELAY = 6000;
// Cards are fixed width, so the list can jump straight to a page without
// measuring — this is what makes the auto-scroll land exactly on a card.
const getMostBookedItemLayout = (_data: unknown, index: number) => ({
  length: MOST_BOOKED_PAGE_WIDTH,
  offset: MOST_BOOKED_PAGE_WIDTH * index,
  index,
});
const PACKAGE_PAGE_SIZE = 10;
// Header geometry. The sticky header holds the logo, address, cart and search
// bar, and its height is measured on layout — this is only the first-paint seed
// so the hero reserves roughly the right space before the first measure lands.
const HEADER_CONTENT_HEIGHT_ESTIMATE = verticalScale(151);
// Scroll distance over which the header's backdrop fades in.
const HEADER_COLLAPSE_DISTANCE = verticalScale(72);
const HERO_PARALLAX_DISTANCE = verticalScale(240);
const FETCHING_LOCATION_LABEL = 'Fetching location...';
const CURRENT_LOCATION_LABEL = 'Current location';

interface LocationPoint {
  latitude: number;
  longitude: number;
}

type AddressItem = {
  id: string;
  iconType: string;
  title: string;
  address: string;
  phone: string;
  apartment: string;
  street: string;
  building: string;
  city?: string;
  country?: string;
  landmark: string;
  selected?: boolean;
  latitude?: number;
  longitude?: number;
};

type AddressSheetListItem =
  | (AddressItem & { itemType: 'address' })
  | { id: string; itemType: 'add' };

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

const mapApiAddressToAddressItem = (item: any, index: number): AddressItem => {
  const addressType = item?.addressType ?? 'Others';
  const normalizedTitle =
    String(addressType).toLowerCase() === 'office'
      ? 'Office'
      : String(addressType).toLowerCase() === 'home'
      ? 'Home'
      : 'Others';

  return {
    id: String(item?.id ?? `api-address-${index}`),
    iconType:
      normalizedTitle === 'Home'
        ? 'home'
        : normalizedTitle === 'Office'
        ? 'office'
        : 'location',
    title: normalizedTitle,
    address: item?.formattedAddress ?? '-',
    phone: item?.contactNumber ?? '',
    apartment: item?.apartmentOrVillaNo ?? '',
    street: item?.streetName ?? '',
    building: item?.buildingOrVillaName ?? '',
    city: item?.city ?? '',
    country: item?.country ?? '',
    landmark: item?.landmark ?? '',
    selected: Boolean(item?.isDefault),
    latitude: item?.latitude ?? 0,
    longitude: item?.longitude ?? 0,
  };
};

const getAddressUpdatePayload = (item: AddressItem, isDefault: boolean) => ({
  addressType: item.title,
  apartmentOrVillaNo: item.apartment.trim(),
  streetName: item.street.trim(),
  buildingOrVillaName: item.building.trim(),
  landmark: item.landmark.trim(),
  formattedAddress: item.address.trim(),
  city: item.city?.trim() ?? '',
  country: item.country?.trim() ?? '',
  contactNumber: item.phone.trim(),
  latitude: item.latitude ?? 0,
  longitude: item.longitude ?? 0,
  isDefault,
});

const persistSelectedAddress = async (item: AddressItem) => {
  await setStorageValue(STORAGE_KEYS.LOCATION_ADDRESS, item.address.trim());
  await setStorageValue(STORAGE_KEYS.LOCATION_ADDRESS_TYPE, item.title);

  if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
    await setStorageValue(
      STORAGE_KEYS.LOCATION_COORDINATES,
      JSON.stringify({
        latitude: item.latitude,
        longitude: item.longitude,
      }),
    );
  }
};

const Home: React.FC<any> = () => {
  const navigation = useNavigation<NavigationProp>();
  const handleQuotePress = useQuoteNavigation();
  const dispatch = useAppDispatch();
  const { userDetails } = useAppSelector(state => state.auth);
  const {
    exploreServices,
    featuredServices,
    featuredServicesTotalElements,
    recentBookings,
    mostBookedServices,
    getFeaturedServicesIsLoading,
  } = useAppSelector(state => state.home);
  const insets = useSafeAreaInsets();
  // Scroll position drives the header and hero purely on the native thread —
  // no per-frame React state, which is what kept the header flickering.
  const scrollY = useRef(new Animated.Value(0)).current;
  // Measured rather than hardcoded: the header carries the address and the
  // search bar, so its height depends on the safe-area inset, the address
  // length and the device's text scale.
  const [headerFullHeight, setHeaderFullHeight] = useState(
    () => insets.top + HEADER_CONTENT_HEIGHT_ESTIMATE,
  );
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const isFetchingFeaturedServicesRef = useRef(false);
  const hasRequestedLocationPermissionRef = useRef(false);
  const [, setLocation] = useState<LocationPoint | null>(null);
  const [locationAddress, setLocationAddress] = useState<string>('');
  const [locationAddressType, setLocationAddressType] =
    useState<string>('Home');
  const [isLoadingLocation, setLoadingLocation] = useState<boolean>(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hasLocationAccess, setHasLocationAccess] = useState(false);
  const [isLocationPermissionDenied, setLocationPermissionDenied] =
    useState(false);
  const [isDeviceLocationOff, setDeviceLocationOff] = useState(false);
  const [hasSavedAddresses, setHasSavedAddresses] = useState(false);
  const [hasCheckedSavedAddresses, setHasCheckedSavedAddresses] =
    useState(false);
  const [addressSheetVisible, setAddressSheetVisible] = useState(false);
  const [locationSettingsVisible, setLocationSettingsVisible] = useState(false);
  const [visibleAddresses, setVisibleAddresses] = useState<AddressItem[]>([]);
  const [featuredPage, setFeaturedPage] = useState(0);
  const { getCustomerAddressIsLoading, updateCustomerAddressIsLoading } =
    useAppSelector(state => state.location);
  const AddressHomeIcon = addressHome;
  const AddressOfficeIcon = addressOffice;
  const Location3dIcon = location3d;
  const WhitePlusIcon = whitePlusIcon;

  const applyCurrentLocation = useCallback(
    async (currentLocation: LocationPoint) => {
      setLocation(currentLocation);
      setLocationAddress(FETCHING_LOCATION_LABEL);

      const address = await reverseGeocode(
        currentLocation.latitude,
        currentLocation.longitude,
      );
      const currentAddress = address?.trim();
      const locationLabel = currentAddress || CURRENT_LOCATION_LABEL;

      setLocationAddress(locationLabel);
      setLocationAddressType('');

      if (currentAddress) {
        await setStorageValue(STORAGE_KEYS.LOCATION_ADDRESS, currentAddress);
      }
      await setStorageValue(
        STORAGE_KEYS.LOCATION_COORDINATES,
        JSON.stringify(currentLocation),
      );

      return locationLabel;
    },
    [],
  );

  const clearDetectedLocation = useCallback(() => {
    setLocation(null);
    setLocationAddress('');
    setLocationAddressType('Home');
  }, []);

  const fetchCustomerAddresses = useCallback(async () => {
    let mappedAddresses: AddressItem[] = [];
    setHasCheckedSavedAddresses(false);
    console.log('Home screen fetching customer addresses...');

    const action = await dispatch(
      getCustomerAddressRequest({
        callBack: (response: any) => {
          console.log('Home screen fetched customer addresses:', response);
          const apiAddresses = getApiAddressList(response);
          mappedAddresses = apiAddresses.map(mapApiAddressToAddressItem);
          setVisibleAddresses(mappedAddresses);
        },
        errCallBack: (_error: any) => {
          console.log('Home screen customer addresses fetch failed:', _error);
          setVisibleAddresses([]);
        },
      }),
    );

    if (getCustomerAddressRequest.fulfilled.match(action)) {
      const apiAddresses = getApiAddressList(action.payload);
      if (apiAddresses.length) {
        mappedAddresses = apiAddresses.map(mapApiAddressToAddressItem);
        setVisibleAddresses(mappedAddresses);
      }
    }

    setHasSavedAddresses(mappedAddresses.length > 0);
    setHasCheckedSavedAddresses(true);
    return mappedAddresses;
  }, [dispatch]);

  const applyDefaultSavedAddress = useCallback(
    async (addresses: AddressItem[]) => {
      const selectedAddress =
        addresses.find(item => item.selected) ?? addresses[0];

      if (!selectedAddress) {
        return false;
      }

      setLocationAddress(selectedAddress.address.trim());
      setLocationAddressType(selectedAddress.title);
      setLocation(
        typeof selectedAddress.latitude === 'number' &&
          typeof selectedAddress.longitude === 'number'
          ? {
              latitude: selectedAddress.latitude,
              longitude: selectedAddress.longitude,
            }
          : null,
      );
      await persistSelectedAddress(selectedAddress);
      return true;
    },
    [],
  );

  const loadLocation = useCallback(async () => {
    setLoadingLocation(true);
    const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);
    const loggedIn = Boolean(accessToken?.trim());
    setIsLoggedIn(loggedIn);

    const permissionGranted = hasRequestedLocationPermissionRef.current
      ? await hasLocationPermission()
      : await checkLocationPermission({ showBlockedAlert: false });
    hasRequestedLocationPermissionRef.current = true;

    if (!permissionGranted) {
      setHasLocationAccess(false);
      setLocationPermissionDenied(true);
      setDeviceLocationOff(false);
      setLocation(null);
      setLocationAddress('');
      setLocationAddressType('Home');
      setHasSavedAddresses(false);
      setHasCheckedSavedAddresses(false);
      setLoadingLocation(false);
      return false;
    }

    setLocationPermissionDenied(false);

    const deviceLocationEnabled = await isDeviceLocationEnabled();

    if (!deviceLocationEnabled) {
      setHasLocationAccess(false);
      setDeviceLocationOff(true);
      setLocation(null);
      setLocationAddress('');
      setLocationAddressType('Home');
      setHasSavedAddresses(false);
      setHasCheckedSavedAddresses(false);
      setLoadingLocation(false);
      return false;
    }

    setDeviceLocationOff(false);
    setHasLocationAccess(true);

    if (loggedIn) {
      const addresses = await fetchCustomerAddresses();
      if (addresses.length) {
        const appliedSavedAddress = await applyDefaultSavedAddress(addresses);
        setLoadingLocation(false);
        return appliedSavedAddress;
      }
    }

    const currentLocation = (await fetchLocation()) as LocationPoint | null;

    if (currentLocation) {
      setHasSavedAddresses(false);
      await applyCurrentLocation(currentLocation);
      setLoadingLocation(false);
      return true;
    }

    clearDetectedLocation();
    setLoadingLocation(false);
    return false;
  }, [
    applyCurrentLocation,
    applyDefaultSavedAddress,
    clearDetectedLocation,
    fetchCustomerAddresses,
  ]);

  useFocusEffect(
    useCallback(() => {
      loadLocation();
      setFeaturedPage(0);
      isFetchingFeaturedServicesRef.current = true;
      if (!userDetails) {
        dispatch(getProfileRequest());
      }
      dispatch(
        getExploreServicesRequest({
          callBack: () => undefined,
          errCallBack: () => undefined,
        }),
      );
      dispatch(
        getFeaturedServicesRequest({
          page: 0,
          size: 10,
          callBack: () => {
            isFetchingFeaturedServicesRef.current = false;
          },
          errCallBack: () => {
            isFetchingFeaturedServicesRef.current = false;
          },
        }),
      );
      dispatch(
        getRecentBookingsRequest({
          page: 0,
          size: 10,
        }),
      );
      dispatch(
        getMostBookedRequest({
          page: 0,
          size: 10,
        }),
      );
    }, [dispatch, loadLocation, userDetails]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      const isReturningToForeground =
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active';

      if (isReturningToForeground) {
        loadLocation();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [loadLocation]);

  const getLocationLabel = () => {
    if (locationAddress && locationAddress !== FETCHING_LOCATION_LABEL) {
      return locationAddress;
    }
    return '-';
  };

  const locationLabel = getLocationLabel();
  const isLocationPlaceholder = locationLabel === '-';
  const shouldShowFetchingLocation = isLoadingLocation;
  const shouldShowNoLocation =
    !shouldShowFetchingLocation &&
    (!hasLocationAccess || isLocationPlaceholder);
  const shouldShowAddressType =
    !shouldShowFetchingLocation &&
    hasLocationAccess &&
    isLoggedIn &&
    hasSavedAddresses &&
    !isLocationPlaceholder;
  const shouldShowLocationChevron =
    !shouldShowFetchingLocation && isLoggedIn && hasSavedAddresses;
  const headerLocationLabel = shouldShowFetchingLocation
    ? FETCHING_LOCATION_LABEL
    : shouldShowNoLocation
    ? 'No location detected'
    : locationLabel;
  const getCartAddressDetails = () => {
    const selectedAddress =
      visibleAddresses.find(item => item.selected) ??
      visibleAddresses.find(
        item =>
          item.title === locationAddressType &&
          item.address.trim() === locationLabel,
      );

    return {
      addressType:
        (selectedAddress?.title ?? locationAddressType) || 'Location',
      address:
        selectedAddress?.address.trim() ??
        (isLocationPlaceholder ? '' : locationLabel),
      phoneNumber: selectedAddress?.phone.trim() ?? '',
    };
  };

  const handleCartPress = () => {
    navigation.navigate('cart', {
      addressDetails: getCartAddressDetails(),
    });
  };

  const addressSheetItems = useMemo<AddressSheetListItem[]>(
    () => [
      ...visibleAddresses.map(address => ({
        ...address,
        itemType: 'address' as const,
      })),
      { id: 'add-address', itemType: 'add' },
    ],
    [visibleAddresses],
  );
  const paginatedServices = exploreServices;
  const paginatedFeaturedServices = featuredServices;
  const paginatedRecentBookings = recentBookings.slice(0, PACKAGE_PAGE_SIZE);
  const paginatedMostBookedServices = mostBookedServices.slice(
    0,
    PACKAGE_PAGE_SIZE,
  );

  const handleHeaderScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
      }),
    [scrollY],
  );

  // Settles on the first layout pass and only fires again if the size really
  // changes (rotation, text scale), so this never costs a render while scrolling.
  const handleHeaderContentLayout = useCallback((event: LayoutChangeEvent) => {
    const nextHeight = event.nativeEvent.layout.height;
    setHeaderFullHeight(current =>
      Math.abs(current - nextHeight) < 1 ? current : nextHeight,
    );
  }, []);

  // The header keeps every element pinned — logo, address, cart and search —
  // so its height never changes. Scrolling only fades the backdrop in, which
  // is what separates the header from the content passing beneath it.
  const headerBackgroundOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_COLLAPSE_DISTANCE],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  // Hero content drifts slower than the scroll and fades as the header takes
  // over — the parallax lives inside the hero's overflow:hidden box, so the
  // surrounding layout is untouched.
  const heroContentTranslateY = scrollY.interpolate({
    inputRange: [0, HERO_PARALLAX_DISTANCE],
    outputRange: [0, HERO_PARALLAX_DISTANCE * 0.35],
    extrapolate: 'clamp',
  });
  const heroContentOpacity = scrollY.interpolate({
    inputRange: [0, HERO_PARALLAX_DISTANCE * 0.85],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const mostBookedListRef = useRef<FlatList<FeaturedService>>(null);
  const [mostBookedIndex, setMostBookedIndex] = useState(0);
  // Timestamp of the last manual swipe. Auto-scroll stays out of the way for
  // MOST_BOOKED_RESUME_DELAY after the user touches the carousel, so the two
  // never fight over the same list.
  const mostBookedTouchedAtRef = useRef(0);
  const mostBookedCount = paginatedMostBookedServices.length;

  const handleMostBookedScrollBegin = useCallback(() => {
    mostBookedTouchedAtRef.current = Date.now();
  }, []);

  // Index is derived once per settle rather than on every scroll frame, so the
  // dots update without re-rendering the cards mid-gesture.
  const handleMostBookedMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      mostBookedTouchedAtRef.current = Date.now();
      const nextIndex = Math.round(
        event.nativeEvent.contentOffset.x / MOST_BOOKED_PAGE_WIDTH,
      );
      setMostBookedIndex(
        Math.max(0, Math.min(nextIndex, Math.max(mostBookedCount - 1, 0))),
      );
    },
    [mostBookedCount],
  );

  useEffect(() => {
    if (mostBookedCount < 2) {
      return;
    }

    const interval = setInterval(() => {
      if (
        Date.now() - mostBookedTouchedAtRef.current <
        MOST_BOOKED_RESUME_DELAY
      ) {
        return;
      }

      setMostBookedIndex(currentIndex => {
        const nextIndex = (currentIndex + 1) % mostBookedCount;
        mostBookedListRef.current?.scrollToOffset({
          offset: nextIndex * MOST_BOOKED_PAGE_WIDTH,
          animated: true,
        });
        return nextIndex;
      });
    }, MOST_BOOKED_AUTO_SCROLL_INTERVAL);

    return () => clearInterval(interval);
  }, [mostBookedCount]);

  // Keep the visible page valid when the list shrinks (e.g. a refresh returns
  // fewer packages) instead of leaving the carousel scrolled past the end.
  useEffect(() => {
    if (mostBookedIndex > 0 && mostBookedIndex > mostBookedCount - 1) {
      setMostBookedIndex(0);
      mostBookedListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [mostBookedCount, mostBookedIndex]);

  const loadMoreFeaturedServices = useCallback(async () => {
    const hasLoadedAllFeatured =
      featuredServicesTotalElements > 0 &&
      paginatedFeaturedServices.length >= featuredServicesTotalElements;

    if (
      getFeaturedServicesIsLoading ||
      isFetchingFeaturedServicesRef.current ||
      hasLoadedAllFeatured
    ) {
      return;
    }

    const nextPage = featuredPage + 1;
    isFetchingFeaturedServicesRef.current = true;
    const action = await dispatch(
      getFeaturedServicesRequest({
        page: nextPage,
        size: PACKAGE_PAGE_SIZE,
        callBack: () => undefined,
        errCallBack: () => undefined,
      }),
    );
    isFetchingFeaturedServicesRef.current = false;

    if (getFeaturedServicesRequest.fulfilled.match(action)) {
      setFeaturedPage(nextPage);
    }
  }, [
    dispatch,
    featuredPage,
    featuredServicesTotalElements,
    getFeaturedServicesIsLoading,
    paginatedFeaturedServices.length,
  ]);

  const openSelectLocationWithCurrent = useCallback(() => {
    navigation.navigate('selectLocation');
  }, [navigation]);

  const closeLocationSettingsModal = useCallback(() => {
    setLocationSettingsVisible(false);
  }, []);

  const handleEnableLocationSettings = useCallback(async () => {
    setLocationSettingsVisible(false);
    await openDeviceLocationSettings();
  }, []);

  const handleLocationHeaderPress = useCallback(async () => {
    if (
      isLocationPermissionDenied &&
      hasRequestedLocationPermissionRef.current
    ) {
      Alert.alert(
        'Location Permission',
        'Please enable location in Settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => openSettings() },
        ],
      );
      return;
    }

    if (isDeviceLocationOff && hasRequestedLocationPermissionRef.current) {
      setLocationSettingsVisible(true);
      return;
    }

    const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);
    const loggedInNow = Boolean(accessToken?.trim());

    if (loggedInNow && (hasSavedAddresses || !hasCheckedSavedAddresses)) {
      setIsLoggedIn(true);

      setAddressSheetVisible(true);

      if (!hasCheckedSavedAddresses && !getCustomerAddressIsLoading) {
        fetchCustomerAddresses()
          .then(addresses => {
            if (!addresses.length) {
              setAddressSheetVisible(false);
              openSelectLocationWithCurrent();
            }
          })
          .catch(() => {});
      }
      return;
    }

    if (isLoggedIn && hasSavedAddresses) {
      setAddressSheetVisible(true);
      return;
    }

    openSelectLocationWithCurrent();
  }, [
    hasCheckedSavedAddresses,
    hasSavedAddresses,
    getCustomerAddressIsLoading,
    isDeviceLocationOff,
    isLoggedIn,
    isLocationPermissionDenied,
    fetchCustomerAddresses,
    openSelectLocationWithCurrent,
  ]);

  const closeAddressSheet = useCallback(() => {
    setAddressSheetVisible(false);
  }, []);

  const addressSheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) =>
          gestureState.dy > 8 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dy > 40 || gestureState.vy > 0.8) {
            closeAddressSheet();
          }
        },
      }),
    [closeAddressSheet],
  );

  const renderAddressIcon = (iconType: string) => {
    if (iconType === 'home') {
      return <AddressHomeIcon width={22} height={22} />;
    }
    if (iconType === 'office') {
      return <AddressOfficeIcon width={22} height={22} />;
    }
    return (
      <View style={styles.sheetLocationIconWrap}>
        <Location3dIcon width={22} height={22} />
      </View>
    );
  };

  const selectDefaultAddress = async (item: AddressItem) => {
    if (updateCustomerAddressIsLoading) {
      return;
    }

    const payload = getAddressUpdatePayload(item, true);

    const action = await dispatch(
      updateCustomerAddressRequest({
        id: item.id,
        data: payload,
        callBack: (_response: any) => {
          showToast('success', 'Default address updated', '');
        },
        errCallBack: (error: any) => {
          showToast('error', error, '');
        },
      }),
    );

    if (updateCustomerAddressRequest.fulfilled.match(action)) {
      await persistSelectedAddress(item);
      setLocationAddress(item.address.trim());
      setLocationAddressType(item.title);
      setLocation(
        typeof item.latitude === 'number' && typeof item.longitude === 'number'
          ? { latitude: item.latitude, longitude: item.longitude }
          : null,
      );
      setVisibleAddresses(current =>
        current.map(address => ({
          ...address,
          selected: address.id === item.id,
        })),
      );
      closeAddressSheet();
    }
  };

  const openSelectLocation = useCallback(() => {
    closeAddressSheet();
    openSelectLocationWithCurrent();
  }, [closeAddressSheet, openSelectLocationWithCurrent]);

  const openSavedAddressPage = useCallback(() => {
    closeAddressSheet();
    navigation.navigate('savedAddress');
  }, [closeAddressSheet, navigation]);

  const renderAddressSheetSeparator = () => (
    <View style={styles.addressSheetSeparator} />
  );

  const renderSheetAddressItem: ListRenderItem<AddressSheetListItem> = ({
    item,
  }) => {
    if (item.itemType === 'add') {
      return (
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.sheetAddAddressCard}
          onPress={openSelectLocation}
        >
          <View style={styles.sheetAddAddressIcon}>
            <WhitePlusIcon width={18} height={18} />
          </View>
          <AppText
            weight="medium"
            size={14}
            color={COLORS.primary}
            style={styles.sheetAddAddressText}
          >
            Add another address
          </AppText>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        disabled={updateCustomerAddressIsLoading}
        style={[
          styles.sheetAddressCard,
          item.selected && styles.sheetAddressCardSelected,
        ]}
        onPress={() => selectDefaultAddress(item)}
      >
        <View style={styles.sheetAddressHeader}>
          {renderAddressIcon(item.iconType)}
          <AppText weight="medium" size={14} style={styles.sheetAddressTitle}>
            {item.title}
          </AppText>
        </View>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.grey}
          style={styles.sheetAddressText}
          numberOfLines={3}
        >
          {item.address}
        </AppText>
        {item.phone ? (
          <AppText
            weight="medium"
            size={12}
            color={COLORS.black1}
            style={styles.sheetAddressPhone}
            numberOfLines={1}
          >
            {item.phone}
          </AppText>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderService = ({ item }: { item: FeaturedService }) => {
    const serviceId = item?.serviceId;
    const hasServiceId = serviceId !== null && serviceId !== undefined;

    return (
      <View style={styles.serviceCard}>
        <Pressable
          onPress={() => {
            if (!hasServiceId) {
              return;
            }

            navigation?.navigate('serviceDetails', {
              serviceId,
            });
          }}
          style={[
            styles.serviceItem,
            !hasServiceId && styles.disabledServiceItem,
          ]}
          disabled={!hasServiceId}
        >
          <View style={styles.serviceTile}>
            {/* Icon floats above the white tile (Figma: top -18.5px, centered). */}
            <View style={styles.serviceIconWrap}>
              <Image
                source={
                  item.serviceImage
                    ? { uri: item.serviceImage }
                    : require('../../assets/fallbackImg.png')
                }
                style={styles.serviceIcon}
                resizeMode="contain"
              />
            </View>
          </View>
        </Pressable>
        <AppText
          size={12}
          color={COLORS.black1}
          style={styles.serviceTitle}
          numberOfLines={1}
        >
          {item.serviceName}
        </AppText>
      </View>
    );
  };

  const renderSectionHeader = (
    title: string,
    containerStyle?: StyleProp<ViewStyle>,
  ) => (
    <View style={[styles.homeSectionHeader, containerStyle]}>
      <AppText
        weight="semibold"
        size={14}
        color={COLORS.black1}
        style={styles.headerText}
      >
        {title}
      </AppText>
    </View>
  );

  const renderPackageCard = ({ item }: { item: FeaturedService }) => {
    const hasMostBooked = Boolean(item.mostBooked);
    const hasMonthlySubscription = Boolean(
      item.monthlySubscription ||
        item.subscription ||
        item.monthSubscription ||
        item.hasSubscription,
    );
    const packageId = item.packageId ?? item.serviceId;
    const packageName = item.packageName ?? item.serviceName ?? 'Package';
    const packageImage = item.image;
    const startingPrice = Number(item.startingPrice ?? 0);
    const actualPrice =
      item.actualPrice !== undefined && item.actualPrice !== null
        ? Number(item.actualPrice)
        : undefined;

    return (
      <Pressable
        style={styles.packageCard}
        onPress={() => {
          navigation.navigate('packageDetails', {
            id: String(packageId),
          });
        }}
      >
        <View style={styles.packageImageWrap}>
          <View style={styles.packageImageClip}>
            {packageImage ? (
              <Image
                source={{ uri: packageImage }}
                style={styles.packageImage}
              />
            ) : (
              <View style={styles.packageImageFallback}>
                <Image
                  source={require('../../assets/fallbackImg.png')}
                  style={styles.packageFallbackImage}
                  resizeMode="contain"
                />
              </View>
            )}
            {hasMonthlySubscription ? (
              <View style={styles.centerContainer}>
                <ImageBackground
                  source={require('../../assets/subscribeBanner.png')}
                  style={styles.imgStyle}
                  imageStyle={styles.imgRadius}
                  resizeMode="cover"
                >
                  <AppText
                    weight="bold"
                    numberOfLines={1}
                    size={10}
                    color={COLORS.white}
                    style={styles.monthlyText}
                  >
                    Monthly subscription
                  </AppText>
                </ImageBackground>
              </View>
            ) : null}
          </View>
          {hasMostBooked ? (
            <View style={styles.bookedContainer}>
              <Image
                source={require('../../assets/rectangle.png')}
                style={styles.bookedBadge}
              />
              <View style={styles.mostBookedBadge}>
                <AppText weight="medium" size={10} style={styles.bookedText}>
                  Most booked
                </AppText>
              </View>
            </View>
          ) : null}
        </View>
        <View style={styles.packageContent}>
          <AppText
            weight="medium"
            size={14}
            color={COLORS.liteBlack}
            style={styles.packageTitle}
            numberOfLines={1}
          >
            {packageName}
          </AppText>
          <View style={styles.ratingRow}>
            <StarIcon width={14} height={14} />
            <AppText
              weight="medium"
              size={12}
              color={COLORS.textBlack}
              style={styles.ratingText}
            >
              {Number(item.rating || 0).toFixed(1)}
            </AppText>
            <AppText
              weight="regular"
              size={10}
              color={COLORS.subTitleGrey}
              style={styles.reviewCount}
            >
              ({item.reviewCount || 0} reviews)
            </AppText>
          </View>
          <AppText
            weight="regular"
            size={10}
            color={COLORS.subTitleGrey}
            style={styles.startsFrom}
          >
            Starts from
          </AppText>
          <View style={styles.packageFooter}>
            <View style={styles.priceTextRow}>
              <AppText
                weight="semibold"
                size={14}
                color={COLORS.black1}
                style={styles.price}
              >
                AED {startingPrice}
              </AppText>
              {actualPrice !== undefined && actualPrice !== null ? (
                <AppText
                  weight="regular"
                  size={10}
                  color={COLORS.suggestText}
                  style={styles.oldPrice}
                >
                  AED {actualPrice}
                </AppText>
              ) : null}
            </View>
            {/* <Pressable
              style={styles.addButton}
              onPress={() => {
                navigation.navigate('packageDetails', {
                  id: String(packageId),
                });
              }}
            >
              <AddIcon width={14} height={14} />
            </Pressable> */}
          </View>
        </View>
      </Pressable>
    );
  };

  const renderFeaturedService = ({ item }: { item: FeaturedService }) => {
    const hasMostBooked = Boolean(item.mostBooked);
    const hasMonthlySubscription = Boolean(
      item.monthlySubscription ||
        item.subscription ||
        item.monthSubscription ||
        item.hasSubscription,
    );
    const packageId = item.packageId ?? item.serviceId;
    const packageName = item.packageName ?? item.serviceName ?? 'Package';
    const packageImage = item.image;
    const startingPrice = Number(item.startingPrice ?? 0);
    const actualPrice =
      item.actualPrice !== undefined && item.actualPrice !== null
        ? item.actualPrice
        : undefined;
    return (
      <Pressable
        style={styles.packageCard}
        onPress={() => {
          console.log('Navigate to packageDetails from card', {
            packageId,
            packageName,
          });
          navigation.navigate('packageDetails', {
            id: String(packageId),
          });
        }}
      >
        <View style={styles.packageImageWrap}>
          <View style={styles.packageImageClip}>
            {packageImage ? (
              <Image
                source={{ uri: packageImage }}
                style={styles.packageImage}
              />
            ) : (
              <View style={styles.packageImageFallback}>
                <Image
                  source={require('../../assets/fallbackImg.png')}
                  style={styles.packageFallbackImage}
                  resizeMode="contain"
                />
              </View>
            )}
            {hasMonthlySubscription ? (
              <View style={styles.centerContainer}>
                <ImageBackground
                  source={require('../../assets/subscribeBanner.png')}
                  style={styles.imgStyle}
                  imageStyle={styles.imgRadius}
                  resizeMode="cover"
                >
                  <AppText
                    weight="bold"
                    numberOfLines={1}
                    size={10}
                    color={COLORS.white}
                    style={styles.monthlyText}
                  >
                    Monthly subscription
                  </AppText>
                </ImageBackground>
              </View>
            ) : null}
          </View>
          {hasMostBooked ? (
            <View style={styles.bookedContainer}>
              <Image
                source={require('../../assets/rectangle.png')}
                style={styles.bookedBadge}
              />
              <View style={styles.mostBookedBadge}>
                <AppText weight="medium" size={10} style={styles.bookedText}>
                  Most booked
                </AppText>
              </View>
            </View>
          ) : null}
        </View>
        <View style={styles.packageContent}>
          <AppText
            weight="medium"
            size={14}
            color={COLORS.liteBlack}
            style={styles.packageTitle}
            numberOfLines={1}
          >
            {packageName}
          </AppText>
          <View style={styles.ratingRow}>
            <StarIcon width={14} height={14} />
            <AppText
              weight="medium"
              size={12}
              color={COLORS.textBlack}
              style={styles.ratingText}
            >
              {Number(item.averageRating || 0).toFixed(1)}
            </AppText>
            <AppText
              weight="regular"
              size={10}
              color={COLORS.subTitleGrey}
              style={styles.reviewCount}
            >
              ({item.reviewCount || 0} reviews)
            </AppText>
          </View>
          <AppText
            weight="regular"
            size={10}
            color={COLORS.subTitleGrey}
            style={styles.startsFrom}
          >
            Starts from
          </AppText>
          <View style={styles.packageFooter}>
            <View style={styles.priceTextRow}>
              <AppText
                weight="semibold"
                size={14}
                color={COLORS.black1}
                style={styles.price}
              >
                AED {startingPrice}
              </AppText>
              {actualPrice !== undefined && actualPrice !== null ? (
                <AppText
                  weight="regular"
                  size={10}
                  color={COLORS.darkGrey}
                  style={styles.oldPrice}
                >
                  AED {actualPrice}
                </AppText>
              ) : null}
            </View>
            {/* <Pressable
              style={styles.addButton}
              onPress={() => {
                console.log('Navigate to packageDetails from add button', {
                  packageId,
                  packageName,
                });
                navigation.navigate('packageDetails', {
                  id: String(packageId),
                });
              }}
            >
              <AddIcon width={14} height={14} />
            </Pressable> */}
          </View>
        </View>
      </Pressable>
    );
  };

  const renderMostBooked = ({ item }: { item: FeaturedService }) => {
    const packageId = item.packageId ?? item.serviceId;
    const packageName = item.packageName ?? item.serviceName ?? 'Package';
    const packageImage = item.image;
    const actualPrice =
      item.actualPrice !== undefined && item.actualPrice !== null
        ? Number(item.actualPrice)
        : undefined;

    return (
      <ImageBackground
        source={
          packageImage
            ? { uri: packageImage }
            : require('../../assets/most-booked.png')
        }
        style={styles.mostBookedCard}
        imageStyle={styles.mostBookedImage}
      >
        <View style={styles.mostBookedOverlay}>
          {/* Frosted-glass panel over the photo (Figma "Blured Card").
              iOS only. The Android implementation has no real blur: it calls
              setupWith(android.R.id.content) and repeatedly redraws the WHOLE
              activity content tree into a bitmap to fake one. That paints a
              blank/darkened copy of the screen whenever this card re-renders,
              which is the white flash (and screen-wide dim) on focus. */}
          {Platform.OS === 'ios' ? (
            <BlurView
              style={styles.mostBookedBlur}
              blurType="dark"
              blurAmount={10}
              overlayColor="transparent"
              reducedTransparencyFallbackColor="#2A2A2A"
            />
          ) : (
            <View style={styles.mostBookedBlurFallback} />
          )}
          <View style={styles.mostBookedOverlayTint} />
          <View style={styles.mostBookedOverlayContent}>
            <AppText
              weight="semibold"
              size={18}
              color={COLORS.white}
              style={styles.mostBookedTitle}
              numberOfLines={2}
            >
              {packageName}
            </AppText>
            <AppText
              size={12}
              color={COLORS.borderGrey1}
              weight="regular"
              style={styles.mostBookedDescription}
              numberOfLines={2}
            >
              {item.description ?? item.serviceName}
            </AppText>
            <View style={styles.ratingRow}>
              <StarIcon width={14} height={14} />
              <AppText
                weight="medium"
                size={12}
                color={COLORS.backgroundGrey}
                style={styles.ratingText}
              >
                {Number(item.rating || 0).toFixed(1)}
              </AppText>
              <AppText
                size={10}
                weight="regular"
                color={COLORS.borderGrey1}
                style={styles.reviewCount}
              >
                ({item.reviewCount || 0} reviews)
              </AppText>
            </View>
            <AppText
              size={10}
              weight="regular"
              color={COLORS.borderGrey1}
              style={styles.startsFrom}
            >
              Starts from
            </AppText>
            <View style={styles.mostBookedPriceRow}>
              <AppText
                weight="semibold"
                size={16}
                style={styles.priceText}
                color={COLORS.white}
              >
                AED {item.startingPrice || 0}
              </AppText>
              {actualPrice !== undefined && actualPrice !== null ? (
                <AppText
                  weight="regular"
                  size={10}
                  color={COLORS.borderGrey1}
                  style={styles.mostBookedOldPrice}
                >
                  AED {actualPrice}
                </AppText>
              ) : null}
            </View>
            <Pressable
              style={styles.viewButton}
              onPress={() => {
                navigation.navigate('packageDetails', {
                  id: String(packageId),
                });
              }}
            >
              <AppText
                size={12}
                weight="regular"
                color={COLORS.black1}
                style={styles.viewText}
              >
                View
              </AppText>
            </Pressable>
          </View>
        </View>
      </ImageBackground>
    );
  };

  return (
    <GestureHandlerRootView style={styles.screen}>
      <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle="light-content"
        />
        <Animated.ScrollView
          style={styles.container}
          contentContainerStyle={styles.bodyContentContainer}
          onScroll={handleHeaderScroll}
          scrollEventThrottle={16}
        >
          <ImageBackground
            source={require('../../assets/home-bg.png')}
            resizeMode="cover"
            style={[styles.heroSection, { paddingTop: headerFullHeight }]}
            imageStyle={styles.heroBackgroundImage}
          >
            <Animated.View
              style={[
                styles.heroInner,
                {
                  opacity: heroContentOpacity,
                  transform: [{ translateY: heroContentTranslateY }],
                },
              ]}
            >
              {/* <Pressable
              style={styles.serviceDetailsButton}
              onPress={() => navigation.navigate('serviceDetails')}
            >
              <Text style={styles.serviceDetailsButtonText}>
                View Cleaning Service
              </Text>
            </Pressable> */}

              <View style={styles.heroContentRow}>
                <View style={styles.heroCopy}>
                  <Text style={styles.heroTitle}>
                    {'Relax,\nWe’ll Handle\nthe Rest.'}
                  </Text>
                  <Text style={styles.heroSubtitle}>
                    Trusted home professionals for every need — cleaning,
                    repairs, salon...
                  </Text>
                </View>
                <View style={styles.homeImage}>
                  <Image
                    source={require('../../assets/home-cleaning-man.png')}
                    style={styles.heroWorkerImage}
                    resizeMode="contain"
                  />
                </View>
              </View>
            </Animated.View>
          </ImageBackground>

          <View style={styles.homeContent}>
            {paginatedServices && paginatedServices.length > 0 && (
              <View style={styles.featuredSection}>
                <AppText
                  weight="semibold"
                  size={14}
                  color={COLORS.black1}
                  style={styles.exploreSectionTitle}
                >
                  Explore our services
                </AppText>
                <FlatList
                  horizontal
                  data={paginatedServices}
                  keyExtractor={item => `${item.serviceId}`}
                  renderItem={renderService}
                  contentContainerStyle={styles.serviceRow}
                  ItemSeparatorComponent={ServiceSeparator}
                  keyboardShouldPersistTaps="handled"
                  initialNumToRender={6}
                  maxToRenderPerBatch={6}
                  windowSize={3}
                  removeClippedSubviews
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            )}
            {paginatedFeaturedServices &&
              paginatedFeaturedServices.length > 0 && (
                <View style={styles.featuredSection}>
                  {renderSectionHeader('Featured services')}
                  <FlatList
                    horizontal
                    data={paginatedFeaturedServices}
                    keyExtractor={(item, index) =>
                      `${
                        item.packageId ?? item.serviceId ?? item.serviceName
                      }-${index}`
                    }
                    renderItem={renderFeaturedService}
                    contentContainerStyle={styles.packageList}
                    ItemSeparatorComponent={PackageSeparator}
                    ListFooterComponent={
                      getFeaturedServicesIsLoading &&
                      paginatedFeaturedServices.length > 0 ? (
                        <ActivityIndicator
                          size={'small'}
                          color={COLORS.primary}
                        />
                      ) : null
                    }
                    onEndReached={loadMoreFeaturedServices}
                    onEndReachedThreshold={0.4}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                    windowSize={3}
                    removeClippedSubviews
                    showsHorizontalScrollIndicator={false}
                  />
                </View>
              )}

            <View style={styles.quoteSection}>
              <NotFindingQuoteCard onPress={handleQuotePress} />
            </View>
            {paginatedRecentBookings && paginatedRecentBookings.length > 0 && (
              <View style={styles.featuredSection}>
                {renderSectionHeader('Recent bookings')}
                <FlatList
                  horizontal
                  data={paginatedRecentBookings}
                  keyExtractor={(item, index) =>
                    `recent-${item.packageId ?? item.serviceId}-${index}`
                  }
                  renderItem={renderPackageCard}
                  contentContainerStyle={styles.packageList}
                  ItemSeparatorComponent={PackageSeparator}
                  initialNumToRender={10}
                  maxToRenderPerBatch={10}
                  windowSize={3}
                  removeClippedSubviews
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            )}
            {paginatedMostBookedServices &&
              paginatedMostBookedServices.length > 0 && (
                <View style={styles.mostBookedSection}>
                  {renderSectionHeader(
                    'Most booked services',
                    styles.mostBookedSectionHeader,
                  )}
                  <FlatList
                    ref={mostBookedListRef}
                    horizontal
                    data={paginatedMostBookedServices}
                    keyExtractor={(item, index) =>
                      `most-booked-${item.packageId ?? item.serviceId}-${index}`
                    }
                    renderItem={renderMostBooked}
                    ItemSeparatorComponent={MostBookedSeparator}
                    decelerationRate="fast"
                    snapToAlignment="start"
                    snapToInterval={MOST_BOOKED_PAGE_WIDTH}
                    getItemLayout={getMostBookedItemLayout}
                    onScrollBeginDrag={handleMostBookedScrollBegin}
                    onMomentumScrollEnd={handleMostBookedMomentumEnd}
                    initialNumToRender={3}
                    maxToRenderPerBatch={3}
                    windowSize={2}
                    removeClippedSubviews
                    showsHorizontalScrollIndicator={false}
                  />
                  {mostBookedCount > 1 ? (
                    <View style={styles.mostBookedPagination}>
                      {paginatedMostBookedServices.map((item, index) => (
                        <View
                          key={`most-booked-dot-${
                            item.packageId ?? item.serviceId
                          }-${index}`}
                          style={[
                            styles.mostBookedDot,
                            index === mostBookedIndex &&
                              styles.mostBookedDotActive,
                          ]}
                        />
                      ))}
                    </View>
                  ) : null}
                </View>
              )}

            <View style={styles.impactSection}>
              {renderSectionHeader('The impact', styles.impactSectionHeader)}
              <View style={styles.impactCard}>
                <View style={styles.impactImageColumn}>
                  <Image
                    source={require('../../assets/beforeImpact.png')}
                    style={styles.impactImage}
                  />
                  <View style={[styles.impactBadge, styles.beforeBadge]}>
                    <AppText
                      weight="regular"
                      size={12}
                      color={COLORS.black1}
                      style={styles.impactText}
                    >
                      Before
                    </AppText>
                  </View>
                </View>
                <View style={styles.impactDivider} />
                <View style={styles.impactImageColumn}>
                  <Image
                    source={require('../../assets/afterImpact.png')}
                    style={styles.impactImage}
                  />
                  <View style={[styles.impactBadge, styles.afterBadge]}>
                    <AppText
                      weight="regular"
                      size={12}
                      color={COLORS.black1}
                      style={styles.impactText}
                    >
                      After
                    </AppText>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.testimonialSection}>
              <CustomerTestimonials />
            </View>

            <View style={styles.footerBrandSection}>
              <Image
                source={require('../../assets/fareeda-bottom-logo.png')}
                style={styles.footerLogo}
                resizeMode="contain"
              />
              <AppText
                weight="semibold"
                size={31}
                color={COLORS.subtitleText}
                style={styles.footerHeadline}
              >
                Trusted professionals.{'\n'}Hassle-free services.{'\n'}In One
                App
              </AppText>
            </View>
          </View>
        </Animated.ScrollView>

        {/* Logo, address, cart and search, lifted out of the scroll so they all
            stay pinned. The height is fixed (measured once and matched by the
            hero's top padding) and scrolling only fades the backdrop in, so the
            body never jumps and nothing reflows mid-scroll. */}
        <View
          style={[styles.stickyHeader, { height: headerFullHeight }]}
          pointerEvents="box-none"
        >
          <Animated.View
            style={[
              styles.stickyHeaderBackground,
              { opacity: headerBackgroundOpacity },
            ]}
            pointerEvents="none"
          />
          <View
            style={[
              styles.stickyHeaderContent,
              { paddingTop: insets.top + verticalScale(10) },
            ]}
            onLayout={handleHeaderContentLayout}
            pointerEvents="box-none"
          >
            <View style={styles.heroTopRow}>
              <View style={styles.logoContainer}>
                <Image
                  source={require('../../assets/fareeda-home-logo.png')}
                  style={styles.heroLogo}
                  resizeMode="contain"
                />
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.locationRow}
                  onPress={handleLocationHeaderPress}
                >
                  <View style={styles.locationContent}>
                    <LocationWhiteIcon
                      width={12}
                      height={12}
                      style={styles.locationIcon}
                    />
                    {shouldShowAddressType ? (
                      <Text style={styles.locationLabel}>
                        {locationAddressType}:{' '}
                      </Text>
                    ) : null}
                    <View style={styles.locationAddressGroup}>
                      <Text
                        style={[
                          styles.locationText,
                          !shouldShowNoLocation &&
                            styles.locationTextWithAddress,
                          shouldShowNoLocation &&
                            styles.locationTextPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {headerLocationLabel}
                      </Text>
                      {shouldShowNoLocation ? (
                        <View style={styles.locationSetPill}>
                          <AppText
                            weight="medium"
                            size={9}
                            color={COLORS.primary}
                            style={styles.locationSetPillText}
                          >
                            Set
                          </AppText>
                        </View>
                      ) : null}
                      {shouldShowLocationChevron ? (
                        <ArrowDownIcon
                          width={12}
                          height={12}
                          style={styles.locationChevron}
                        />
                      ) : null}
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.cartButton}
                onPress={handleCartPress}
              >
                <ShoppingCartIcon width={18} height={18} />
              </TouchableOpacity>
            </View>

            <Pressable
              style={styles.searchBox}
              onPress={() => navigation.navigate('search')}
            >
              <Text style={styles.searchText}>
                Search by service, package name
              </Text>
              <HomeSearchIcon width={24} height={24} />
            </Pressable>
          </View>
        </View>

        <SavedAddressesSheet
          visible={addressSheetVisible}
          items={addressSheetItems as any}
          isLoading={getCustomerAddressIsLoading}
          onClose={closeAddressSheet}
          onSelectItem={item => selectDefaultAddress(item as any)}
          onAddAddress={openSelectLocation}
          onPrimaryAction={openSavedAddressPage}
        />

        <Modal
          visible={locationSettingsVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={closeLocationSettingsModal}
        >
          <Pressable
            style={styles.locationSettingsBackdrop}
            onPress={closeLocationSettingsModal}
          >
            <Pressable
              style={styles.locationSettingsCard}
              onPress={event => event.stopPropagation()}
            >
              <View style={styles.locationSettingsIconWrap}>
                <Location3dIcon width={24} height={32} />
              </View>
              <AppText
                weight="semibold"
                size={18}
                color={COLORS.black1}
                style={styles.locationSettingsTitle}
              >
                Location is turned off
              </AppText>
              <AppText
                weight="regular"
                size={13}
                color={COLORS.grey}
                style={styles.locationSettingsMessage}
              >
                Turn on location services so Fareeda can detect your service
                address.
              </AppText>
              <Button
                label="Enable Location"
                buttonStyle={styles.locationSettingsPrimaryButton}
                onPress={handleEnableLocationSettings}
              />
              <TouchableOpacity
                activeOpacity={0.75}
                style={styles.locationSettingsSecondaryButton}
                onPress={closeLocationSettingsModal}
              >
                <AppText weight="medium" size={12} color={COLORS.grey}>
                  Not now
                </AppText>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default Home;
