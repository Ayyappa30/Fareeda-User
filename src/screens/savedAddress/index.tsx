import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  Modal,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  CommonActions,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AddressDetailsBottomSheet, AppText, Button } from '../../components';
import {
  AddressDetailsBottomSheetRef,
  AddressDetailsValues,
} from '../../components/addressDetailsBottomSheet';
import { NavigationProp, RootStackParamList } from '../../routes';
import { COLORS } from '../../themes';
import { styles } from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  addressHome,
  addressOffice,
  appBackIcon,
  location3d,
  roundDelete,
  roundEdit,
  whitePlusIcon,
} from '../../assets/svg';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import {
  deleteCustomerAddressRequest,
  getCustomerAddressRequest,
  updateCustomerAddressRequest,
} from '../../redux/slices/locationSlice';
import ToastMessage, { showToast } from '../../components/toastMessage';
import { STORAGE_KEYS } from '../../constants/storage';
import { setStorageValue } from '../../utility/asyncstorage';
import { buildDetailedFormattedAddress } from '../../utility/addressFormatting';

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

const getCartAddressDetails = (item: AddressItem) => ({
  addressType: item.title,
  address: item.address.trim(),
  phoneNumber: item.phone.trim(),
});

const SavedAddress: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'savedAddress'>>();
  const dispatch = useAppDispatch();
  const {
    deleteCustomerAddressIsLoading,
    getCustomerAddressIsLoading,
    updateCustomerAddressIsLoading,
  } = useAppSelector(state => state.location);
  const addressDetailsSheetRef = useRef<AddressDetailsBottomSheetRef>(null);
  const editingAddressRef = useRef<AddressItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AddressItem | null>(null);
  const [defaultAddressLoadingId, setDefaultAddressLoadingId] = useState<
    string | null
  >(null);
  const [visibleAddresses, setVisibleAddresses] = useState<AddressItem[]>([]);
  const AppBackIcon = appBackIcon;
  const AddressHomeIcon = addressHome;
  const AddressOfficeIcon = addressOffice;
  const Location3dIcon = location3d;
  const RoundEditIcon = roundEdit;
  const RoundDeleteIcon = roundDelete;
  const WhitePlusIcon = whitePlusIcon;

  const handleBackPress = useCallback(() => {
    if (route.params?.returnTo === 'cart') {
      navigation.navigate('cart');
      return;
    }

    if (route.params?.returnTo === 'createQuote') {
      navigation.navigate('createQuote');
      return;
    }

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'userBottomTab',
            params: {
              screen: 'home',
            },
          },
        ],
      }),
    );
  }, [navigation, route.params?.returnTo]);

  const renderAddressIcon = (iconType: string) => {
    if (iconType === 'home') {
      return <AddressHomeIcon width={22} height={22} />;
    }
    if (iconType === 'office') {
      return <AddressOfficeIcon width={22} height={22} />;
    }
    return (
      <View style={styles.location3dIconWrap}>
        <Location3dIcon width={22} height={22} />
      </View>
    );
  };

  const openEditSheet = (item: AddressItem) => {
    setDeleteTarget(null);
    editingAddressRef.current = item;
    addressDetailsSheetRef.current?.open({
      fullAddress: item.address,
      apartment: item.apartment,
      street: item.street,
      building: item.building,
      city: item.city,
      country: item.country,
      landmark: item.landmark,
      contactNumber: item.phone,
      addressType:
        item.title === 'Office'
          ? 'Office'
          : item.title === 'Others'
          ? 'Others'
          : 'Home',
    });
  };

  const saveEditedAddress = async (values: AddressDetailsValues) => {
    console.log('Save edited address values:', values);
    const editingAddress = editingAddressRef.current;

    if (!editingAddress?.id) {
      showToast('error', 'Address id missing. Please try again', '');
      return false;
    }

    const payload = {
      ...getAddressUpdatePayload(
        editingAddress,
        Boolean(editingAddress.selected),
      ),
      addressType: values.addressType,
      apartmentOrVillaNo: values.apartment.trim(),
      streetName: values.street.trim(),
      buildingOrVillaName: values.building.trim(),
      landmark: values.landmark.trim(),
      formattedAddress: buildDetailedFormattedAddress(values, {
        fullAddress: editingAddress.address,
        apartment: editingAddress.apartment,
        street: editingAddress.street,
        building: editingAddress.building,
        city: editingAddress.city,
        country: editingAddress.country,
        landmark: editingAddress.landmark,
      }),
      city: values.city.trim(),
      country: values.country.trim(),
      contactNumber: values.contactNumber.trim(),
    };

    console.log('Update customer address API payload:', {
      id: editingAddress.id,
      data: payload,
    });

    const action = await dispatch(
      updateCustomerAddressRequest({
        id: editingAddress.id,
        data: payload,
        callBack: (response: any) => {
          console.log('Update customer address API success:', response);
          showToast('success', 'Address updated successfully', '');
        },
        errCallBack: (error: any) => {
          console.log('Update customer address API failed:', error);
          showToast('error', error, '');
        },
      }),
    );

    const isSuccess = updateCustomerAddressRequest.fulfilled.match(action);

    if (isSuccess) {
      fetchCustomerAddresses();
      editingAddressRef.current = null;
    }

    return isSuccess;
  };

  const openDeleteConfirmation = (item: AddressItem) => {
    addressDetailsSheetRef.current?.close();
    console.log('SAVED_ADDRESS_DELETE_SHEET_OPEN ===>', {
      id: item.id,
      title: item.title,
    });
    setDeleteTarget(item);
  };

  const selectDefaultAddress = async (item: AddressItem) => {
    if (updateCustomerAddressIsLoading || deleteCustomerAddressIsLoading) {
      return;
    }

    setDefaultAddressLoadingId(item.id);
    const payload = getAddressUpdatePayload(item, true);

    console.log('Set default customer address API payload:', {
      id: item.id,
      data: payload,
    });

    try {
      const action = await dispatch(
        updateCustomerAddressRequest({
          id: item.id,
          data: payload,
          callBack: (response: any) => {
            console.log('Set default customer address API success:', response);
            showToast('success', 'Default address updated', '');
          },
          errCallBack: (error: any) => {
            console.log('Set default customer address API failed:', error);
            showToast('error', error, '');
          },
        }),
      );

      if (updateCustomerAddressRequest.fulfilled.match(action)) {
        await persistSelectedAddress(item);
        setVisibleAddresses(current =>
          current.map(address => ({
            ...address,
            selected: address.id === item.id,
          })),
        );
        if (route.params?.returnTo === 'cart') {
          navigation.navigate('cart', {
            addressDetails: getCartAddressDetails(item),
          });
          return;
        }

        if (route.params?.returnTo === 'createQuote') {
          // The quote form reads the address list on mount, so bump the key to
          // make it refetch and pick up the address just made default.
          navigation.navigate('createQuote', { refreshKey: Date.now() });
          return;
        }

        navigation.navigate('userBottomTab');
      }
    } finally {
      setDefaultAddressLoadingId(null);
    }
  };

  const closeDeleteConfirmation = useCallback(() => {
    if (deleteCustomerAddressIsLoading) {
      return;
    }

    setDeleteTarget(null);
  }, [deleteCustomerAddressIsLoading]);

  const confirmDeleteAddress = async () => {
    if (!deleteTarget?.id) {
      showToast('error', 'Address id missing. Please try again', '');
      return;
    }

    console.log('Delete customer address API payload:', {
      id: deleteTarget.id,
    });

    const action = await dispatch(
      deleteCustomerAddressRequest({
        id: deleteTarget.id,
        callBack: (response: any) => {
          console.log('Delete customer address API success:', response);
          showToast('success', 'Address deleted successfully', '');
        },
        errCallBack: (error: any) => {
          console.log('Delete customer address API failed:', error);
          showToast('error', error, '');
        },
      }),
    );

    if (deleteCustomerAddressRequest.fulfilled.match(action)) {
      closeDeleteConfirmation();
      fetchCustomerAddresses();
    }
  };

  const fetchCustomerAddresses = useCallback(() => {
    dispatch(
      getCustomerAddressRequest({
        callBack: (response: any) => {
          console.log('Get customer addresses  ', response);

          const apiAddresses = getApiAddressList(response);
          console.log('Customer addresses list for FlatList:', apiAddresses);

          const mappedAddresses = apiAddresses.map(mapApiAddressToAddressItem);
          console.log(
            'Mapped customer addresses for FlatList:',
            mappedAddresses,
          );

          setVisibleAddresses(mappedAddresses);
        },
        errCallBack: (error: any) => {
          console.log('Get customer addresses API failed:', error);
        },
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    fetchCustomerAddresses();
  }, [fetchCustomerAddresses, route.params?.refreshKey]);

  const renderAddressItem: ListRenderItem<AddressItem> = ({ item }) => {
    return (
      <View
        style={[
          styles.addressCard,
          item.selected && styles.addressCardSelected,
        ]}
      >
        <View style={styles.cardHeader}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.rowLeft}
            disabled={updateCustomerAddressIsLoading}
            onPress={() => selectDefaultAddress(item)}
          >
            {renderAddressIcon(item.iconType)}
            <AppText weight="medium" size={16} style={styles.cardTitle}>
              {item.title}
            </AppText>
          </TouchableOpacity>
          <View style={styles.rowRight}>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={updateCustomerAddressIsLoading}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              style={styles.roundIcon}
              onPress={() => {
                console.log('SAVED_ADDRESS_EDIT_ICON_CLICKED ===>', {
                  id: item.id,
                  title: item.title,
                });
                openEditSheet(item);
              }}
            >
              <RoundEditIcon width={26} height={26} />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={updateCustomerAddressIsLoading}
              hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
              style={styles.roundIcon}
              onPress={() => {
                console.log('SAVED_ADDRESS_DELETE_ICON_CLICKED ===>', {
                  id: item.id,
                  title: item.title,
                });
                openDeleteConfirmation(item);
              }}
            >
              <RoundDeleteIcon width={26} height={26} />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={updateCustomerAddressIsLoading}
          onPress={() => selectDefaultAddress(item)}
        >
          <AppText
            weight="regular"
            size={12}
            color={COLORS.grey}
            style={styles.addressText}
          >
            {item.address}
          </AppText>
          <AppText
            weight="medium"
            size={14}
            color={COLORS.black1}
            style={styles.phone}
          >
            {item.phone}
          </AppText>
        </TouchableOpacity>
      </View>
    );
  };

  const renderAddressSeparator = () => <View style={styles.itemSeparator} />;

  const renderEmptyAddresses = () => (
    <View style={styles.emptyState}>
      {getCustomerAddressIsLoading ? (
        <ActivityIndicator size="small" color={COLORS.primary} />
      ) : (
        <>
          <AppText
            weight="medium"
            size={16}
            color={COLORS.black1}
            style={styles.emptyTitle}
          >
            No saved addresses yet
          </AppText>
          <AppText
            weight="regular"
            size={13}
            color={COLORS.grey}
            style={styles.emptyMessage}
          >
            Add a location to keep your favourite service addresses handy.
          </AppText>
        </>
      )}
    </View>
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.8}
            onPress={handleBackPress}
          >
            <AppBackIcon width={44} height={44} />
          </TouchableOpacity>
          <AppText weight="medium" size={18} style={styles.title}>
            Saved Address
          </AppText>
          <View style={styles.headerSpacer} />
        </View>

        <FlatList
          data={visibleAddresses}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderAddressItem}
          style={styles.listWrap}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={renderAddressSeparator}
          ListEmptyComponent={renderEmptyAddresses}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.footer}>
          <Button
            label="Add Location"
            buttonStyle={styles.addButton}
            leftIcon={<WhitePlusIcon width={20} height={20} />}
            onPress={() => navigation.navigate('selectLocation')}
          />
        </View>
        {defaultAddressLoadingId ? (
          <View style={styles.defaultAddressLoaderOverlay}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : null}
      </SafeAreaView>

      <AddressDetailsBottomSheet
        ref={addressDetailsSheetRef}
        addressTypeEditable={false}
        isSaving={updateCustomerAddressIsLoading}
        onSave={saveEditedAddress}
      />

      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="slide"
        onRequestClose={closeDeleteConfirmation}
      >
        <View style={styles.deleteModalOverlay}>
          <Pressable
            disabled={deleteCustomerAddressIsLoading}
            style={styles.deleteModalBackdropFill}
            onPress={closeDeleteConfirmation}
          />
          <View style={styles.deleteModalPanel} pointerEvents="box-none">
            <View style={styles.deleteSheetHandle} />
            <View style={styles.deleteSheetContent}>
              <AppText
                weight="semibold"
                size={18}
                color={COLORS.black1}
                style={styles.deleteModalTitle}
              >
                Delete Address?
              </AppText>
              <AppText
                weight="regular"
                size={13}
                color={COLORS.grey}
                style={styles.deleteModalMessage}
              >
                Are you sure you want to delete this saved address?
              </AppText>

              <View style={styles.deleteModalActions}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  disabled={deleteCustomerAddressIsLoading}
                  style={styles.cancelDeleteButton}
                  onPress={closeDeleteConfirmation}
                >
                  <AppText weight="medium" size={12} color={COLORS.grey}>
                    Cancel
                  </AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.75}
                  disabled={deleteCustomerAddressIsLoading}
                  style={styles.confirmDeleteButton}
                  onPress={confirmDeleteAddress}
                >
                  {deleteCustomerAddressIsLoading ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <AppText weight="medium" size={12} color={COLORS.white}>
                      Delete
                    </AppText>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        {/* Mount the toast inside the Modal (its own native layer) while open so
            it registers as the active toast-message instance and renders above
            the modal instead of behind it on the root instance. */}
        {deleteTarget ? <ToastMessage /> : null}
      </Modal>
    </GestureHandlerRootView>
  );
};

export default SavedAddress;
