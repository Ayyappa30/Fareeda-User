import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import { AppText, Button, SavedAddressesSheet } from '../../components';
import { SavedAddressSheetItem } from '../../components/savedAddressesSheet';
import { showToast } from '../../components/toastMessage';
import {
  NavigationProp,
  RootStackParamList,
  navigateWithoutDuplicates,
} from '../../routes';
import { COLORS } from '../../themes';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getCustomerAddressRequest } from '../../redux/slices/locationSlice';
import { addQuote } from '../../redux/slices/quoteSlice';
import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { buildQuotationRequest, findMissingRequired } from './formPayload';
import DynamicFormFields from './DynamicFormFields';
import FormDropdown from './FormDropdown';
import { useQuoteForm } from './useQuoteForm';
import type { ExploreService, QuotationAnswers } from './types';
import {
  appBackIcon as AppBackIcon,
  arrowDownGrey as ArrowDownIcon,
  edit as EditIcon,
  location as LocationIcon,
} from '../../assets/svg';
import HomeIcon from '../../assets/serviceDetails/home';
import { styles } from './styles';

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

const mapApiAddressToSheetItem = (
  item: any,
  index: number,
): SavedAddressSheetItem => {
  const addressType = String(item?.addressType ?? '').toLowerCase();
  const iconType: SavedAddressSheetItem['iconType'] =
    addressType === 'home'
      ? 'home'
      : addressType === 'office'
      ? 'office'
      : 'location';

  return {
    id: String(item?.id ?? `api-address-${index}`),
    iconType,
    title: item?.addressType ?? 'Others',
    address: item?.formattedAddress ?? '-',
    phone: item?.contactNumber ?? '',
    selected: Boolean(item?.isDefault),
  };
};

const CreateQuote = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<RootStackParamList, 'createQuote'>>();
  const addressRefreshKey = route.params?.refreshKey;
  const isEditMode = route.params?.mode === 'edit';
  const preselectService = route.params?.preselectService !== false;
  const initialServiceId = route.params?.serviceId;
  const editQuoteId = route.params?.quoteId;
  const dispatch = useAppDispatch();
  const { getCustomerAddressIsLoading } = useAppSelector(
    state => state.location,
  );
  const { quotes } = useAppSelector(state => state.quote);

  const {
    services,
    reloadServicesIfEmpty,
    selectedServiceId,
    setSelectedServiceId,
    form,
    isFormAvailable,
    prefill,
    isLoadingServices,
    isLoadingForm,
    isLoadingDetail,
  } = useQuoteForm({
    quoteId: editQuoteId,
    preselectFirstService: preselectService,
    initialServiceId,
  });
  const [answers, setAnswers] = useState<QuotationAnswers>({});
  // Populated only by a submit attempt — fields are not marked red while the
  // user is still working through the form for the first time.
  const [fieldErrors, setFieldErrors] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedServiceName =
    services.find(
      (service: ExploreService) => service.serviceId === selectedServiceId,
    )?.serviceName ?? '';

  // Saved answers land after the form; apply them once.
  useEffect(() => {
    if (prefill) {
      setAnswers(prefill);
    }
  }, [prefill]);

  const handleAnswerChange = useCallback((fieldId: number, value: unknown) => {
    setAnswers(current => ({ ...current, [fieldId]: value }));
    // Clear this field's error as soon as it is touched, rather than making the
    // user submit again to see the red go away.
    setFieldErrors(current => {
      if (!current[fieldId]) {
        return current;
      }

      const next = { ...current };
      delete next[fieldId];

      return next;
    });
  }, []);

  const [addresses, setAddresses] = useState<SavedAddressSheetItem[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [isFetchingAddresses, setIsFetchingAddresses] = useState(false);
  const [addressSheetVisible, setAddressSheetVisible] = useState(false);

  const fetchAddresses = useCallback(() => {
    setIsFetchingAddresses(true);

    dispatch(
      getCustomerAddressRequest({
        callBack: () => {},
        errCallBack: (error: any) => {
          showToast('error', error, '');
        },
      }),
    ).then((action: any) => {
      setIsFetchingAddresses(false);

      if (!getCustomerAddressRequest.fulfilled.match(action)) {
        return;
      }

      const mapped = getApiAddressList(action.payload).map(
        mapApiAddressToSheetItem,
      );
      setAddresses(mapped);
      const defaultAddress =
        mapped.find((item: SavedAddressSheetItem) => item.selected) ??
        mapped[0];
      setSelectedAddressId(defaultAddress ? defaultAddress.id : null);
    });
  }, [dispatch]);

  // Refetches on mount, and again whenever savedAddress hands back a new key.
  useFocusEffect(
    useCallback(() => {
      fetchAddresses();
    }, []),
  );

  const selectedAddress = addresses.find(item => item.id === selectedAddressId);

  const addressSheetItems = useMemo(() => {
    const items = addresses.map(item => ({
      ...item,
      selected: item.id === selectedAddressId,
    }));

    if (!items.length) {
      return items;
    }

    return [
      ...items,
      {
        id: 'add-address',
        iconType: 'location' as const,
        title: 'Add another address',
        address: 'Choose a location on map',
        phone: '',
      },
    ];
  }, [addresses, selectedAddressId]);

  const handleSelectAddress = (item: SavedAddressSheetItem) => {
    setSelectedAddressId(item.id);
    setAddressSheetVisible(false);
  };

  const handleAddAddress = () => {
    setAddressSheetVisible(false);
    navigation.navigate('selectLocation', { returnTo: 'createQuote' });
  };

  const onSubmit = async () => {
    if (!selectedAddress) {
      showToast('error', 'Please select a service providing address', '');
      return;
    }

    if (selectedServiceId === null || !form) {
      showToast('error', 'Please choose a service first', '');
      return;
    }

    const missing = findMissingRequired(form.fields, answers);

    if (missing.length) {
      setFieldErrors(
        Object.fromEntries(
          missing.map(field => [field.id, `${field.label} is required`]),
        ),
      );
      showToast(
        'error',
        missing.length === 1
          ? `Please fill in ${missing[0].label}`
          : `Please fill in ${missing.length} required fields`,
        '',
      );
      return;
    }

    setFieldErrors({});

    const { request, editRequest, fileAssets } = buildQuotationRequest({
      serviceId: selectedServiceId,
      formId: form.id,
      addressId: selectedAddress?.id ? Number(selectedAddress.id) : undefined,
      fields: form.fields,
      answers,
    });

    const payload = isEditMode ? editRequest : request;
    const body = new FormData();
    body.append('request', JSON.stringify(payload));
    fileAssets.forEach((asset, index) => {
      body.append('files', {
        uri: asset.uri,
        name: asset.fileName ?? `upload-${index}.jpg`,
        type: asset.type ?? 'image/jpeg',
      } as any);
    });

    console.log(
      isEditMode ? 'EDIT_QUOTE_REQUEST ===>' : 'CREATE_QUOTE_REQUEST ===>',
      JSON.stringify(payload, null, 2),
    );
    setIsSubmitting(true);

    try {
      const client = APIKit(undefined, true);
      const response: any =
        isEditMode && editQuoteId
          ? await client.put(
              API_END_POINTS.quotationRequestById(editQuoteId),
              body,
            )
          : await client.post(API_END_POINTS.submitQuotationRequest, body);
      console.log(
        'CREATE_QUOTE_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );

      dispatch(
        addQuote({
          id: String(response?.data?.data?.id ?? Date.now()),
          quoteNumber:
            response?.data?.data?.quotationNumber ??
            `#FAR - ${2031 + quotes.length}`,
          status: 'New',
          service: selectedServiceName,
          propertyType: form.serviceName ?? selectedServiceName,
        }),
      );

      showToast(
        'success',
        isEditMode ? 'Quote request updated' : 'Quote request submitted',
        '',
      );
      // This screen was pushed from the quotes list, so submitting should
      // pop back to that same screen — it refetches on focus, so the new
      // quote shows up on its own. Navigating forward instead (even with
      // de-duplication) left this screen underneath the list, so Back from
      // the list landed right back on the form.
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigateWithoutDuplicates(navigation, 'quotes');
      }
    } catch (error: any) {
      console.log(
        'CREATE_QUOTE_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      showToast(
        'error',
        error?.response?.data?.message ??
          error?.message ??
          (isEditMode
            ? 'Could not update the quote request'
            : 'Could not submit the quote request'),
        '',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Pressable
          hitSlop={10}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <AppBackIcon width={44} height={44} />
        </Pressable>
        <AppText weight="medium" size={18} style={styles.title}>
          {isEditMode ? 'Edit Quote' : 'Create new quote'}
        </AppText>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAwareScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid
        enableAutomaticScroll
        extraScrollHeight={80}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.addressCard}
          onPress={() => setAddressSheetVisible(true)}
        >
          <View style={styles.addressHeader}>
            <View style={styles.addressLabelRow}>
              <LocationIcon width={16} height={16} />
              <AppText
                weight="regular"
                size={12}
                color={COLORS.textDark}
                style={styles.addressLabel}
              >
                Service providing address
              </AppText>
            </View>
            <Pressable
              hitSlop={10}
              style={styles.addressEditIcon}
              onPress={() => setAddressSheetVisible(true)}
            >
              <EditIcon width={16} height={16} />
            </Pressable>
          </View>
          {selectedAddress ? (
            <View style={styles.addressBody}>
              <View style={styles.homeRow}>
                <HomeIcon width={17} height={17} />
                <AppText
                  weight="semibold"
                  size={14}
                  color={COLORS.liteBlack}
                  style={styles.homeTitle}
                >
                  {selectedAddress.title}
                </AppText>
              </View>
              <AppText
                weight="regular"
                size={12}
                color={COLORS.darkGrey}
                style={styles.addressText}
              >
                {selectedAddress.address}
              </AppText>
              {selectedAddress.phone ? (
                <AppText
                  weight="medium"
                  size={14}
                  color={COLORS.textDark}
                  style={styles.phoneText}
                >
                  {selectedAddress.phone}
                </AppText>
              ) : null}
            </View>
          ) : (
            <AppText
              weight="regular"
              size={12}
              color={COLORS.grey}
              style={styles.addressPlaceholderText}
            >
              {isFetchingAddresses
                ? 'Loading your addresses…'
                : 'Tap to select an address'}
            </AppText>
          )}
        </Pressable>

        <View style={styles.fieldWrap}>
          <AppText style={styles.fieldLabel}>Required service for*</AppText>
          <FormDropdown
            // The edit endpoint takes answers only — it cannot move a request
            // to another service, and a different service means a different
            // form, so the choice is fixed once the quote exists.
            disable={isEditMode}
            style={[
              styles.dropdownField,
              isEditMode && styles.dropdownFieldLocked,
            ]}
            placeholderStyle={styles.dropdownPlaceholder}
            selectedTextStyle={styles.dropdownSelectedText}
            data={services.map((service: ExploreService) => ({
              label: service.serviceName,
              value: service.serviceId,
            }))}
            labelField="label"
            valueField="value"
            containerStyle={styles.dropdownList}
            placeholder={
              isLoadingServices ? 'Loading services…' : 'Select a service'
            }
            value={selectedServiceId}
            // Picks the list up on open when the request on mount failed.
            onFocus={reloadServicesIfEmpty}
            onChange={item => {
              setSelectedServiceId(item.value);
              // The previous service's answers no longer apply.
              setAnswers({});
              setFieldErrors({});
            }}
            // No chevron when locked — it would suggest a list that never opens.
            renderRightIcon={() =>
              isEditMode ? null : <ArrowDownIcon width={20} height={20} />
            }
          />
        </View>

        {isLoadingServices || isLoadingForm || isLoadingDetail ? (
          <View style={styles.formLoading}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <AppText style={styles.formLoadingText}>Loading form…</AppText>
          </View>
        ) : form ? (
          <DynamicFormFields
            fields={form.fields}
            answers={answers}
            onChange={handleAnswerChange}
            errors={fieldErrors}
          />
        ) : !isFormAvailable ? (
          <View style={styles.fieldWrap}>
            <AppText style={styles.fieldLabel}>
              No form is configured for this service yet.
            </AppText>
          </View>
        ) : null}
      </KeyboardAwareScrollView>

      {/* Pinned so the actions stay at the bottom even when the form is short
          or has not loaded yet. */}
      <View style={styles.actionsRow}>
        <Button
          type="outlined"
          label="Cancel"
          buttonStyle={[styles.actionButton, styles.cancelButton]}
          labelStyle={styles.cancelButtonText}
          onPress={() => navigation.goBack()}
        />
        <Button
          type="filled"
          label="Submit"
          loader={isSubmitting}
          disabled={isSubmitting}
          buttonStyle={[styles.actionButton, styles.submitButton]}
          labelStyle={styles.submitButtonText}
          onPress={onSubmit}
        />
      </View>

      <SavedAddressesSheet
        visible={addressSheetVisible}
        items={addressSheetItems}
        isLoading={isFetchingAddresses || getCustomerAddressIsLoading}
        title="Select address"
        subtitle="Choose the address you want to use for this quote."
        primaryActionLabel={
          addresses.length ? 'Add another address' : 'Add address'
        }
        onClose={() => setAddressSheetVisible(false)}
        onAddAddress={handleAddAddress}
        onSelectItem={handleSelectAddress}
        onPrimaryAction={handleAddAddress}
      />
    </SafeAreaView>
  );
};

export default CreateQuote;
