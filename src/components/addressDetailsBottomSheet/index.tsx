import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  KeyboardTypeOptions,
  LayoutChangeEvent,
  Platform,
  Pressable,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFooter,
  BottomSheetFooterProps,
  BottomSheetScrollView,
  BottomSheetScrollViewMethods,
} from '@gorhom/bottom-sheet';

import {
  addressHome,
  addressOffice,
  location,
  location3d,
} from '../../assets/svg';
import AppText from '../appText';
import Button from '../button';
import { COLORS } from '../../themes';
import { styles } from './styles';
import IntimationText from '../intimationText';

export type AddressType = 'Home' | 'Office' | 'Others';

export type AddressDetailsValues = {
  fullAddress: string;
  apartment: string;
  street: string;
  building: string;
  city: string;
  country: string;
  landmark: string;
  contactNumber: string;
  addressType: AddressType;
};

export type AddressDetailsBottomSheetRef = {
  open: (values?: Partial<AddressDetailsValues>) => void;
  close: () => void;
};

type AddressDetailsBottomSheetProps = {
  addressTypeEditable?: boolean;
  disabledAddressTypes?: AddressType[];
  isSaving?: boolean;
  onSave?: (values: AddressDetailsValues) => boolean | Promise<boolean>;
};

type AddressDetailsTextField = Exclude<
  keyof AddressDetailsValues,
  'addressType'
>;

const emptyValues: AddressDetailsValues = {
  fullAddress: '',
  apartment: '',
  street: '',
  building: '',
  city: '',
  country: '',
  landmark: '',
  contactNumber: '',
  addressType: 'Home',
};

const addressTypes: AddressType[] = ['Home', 'Office', 'Others'];
const requiredFields: AddressDetailsTextField[] = [
  'fullAddress',
  'apartment',
  'street',
  'building',
  'contactNumber',
];
const requiredFieldMessages: Record<AddressDetailsTextField, string> = {
  fullAddress: 'Full address is required',
  apartment: 'Apartment/Villa/Unit No is required',
  street: 'Street name is required',
  building: 'Building/Villa/Company Name is required',
  city: 'City is required',
  country: 'Country is required',
  landmark: 'Landmark is required',
  contactNumber: 'Contact number is required',
};

const AddressDetailsBottomSheet = forwardRef<
  AddressDetailsBottomSheetRef,
  AddressDetailsBottomSheetProps
>(
  (
    {
      addressTypeEditable = true,
      disabledAddressTypes = [],
      isSaving = false,
      onSave,
    },
    ref,
  ) => {
    const bottomSheetRef = useRef<BottomSheet>(null);
    const scrollViewRef = useRef<BottomSheetScrollViewMethods>(null);
    const fieldLayoutsRef = useRef<
      Partial<Record<AddressDetailsTextField, number>>
    >({});
    const focusedFieldRef = useRef<AddressDetailsTextField | null>(null);
    const snapPoints = useMemo(() => ['80%'], []);
    const [form, setForm] = useState<AddressDetailsValues>(emptyValues);
    const [errors, setErrors] = useState<
      Partial<Record<AddressDetailsTextField, string>>
    >({});
    const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

    const AddressHomeIcon = addressHome;
    const AddressOfficeIcon = addressOffice;
    const LocationIcon = location;
    const Location3dIcon = location3d;
    const disabledAddressTypeSet = useMemo(
      () => new Set(disabledAddressTypes),
      [disabledAddressTypes],
    );

    const getAvailableAddressType = useCallback(
      (preferredType?: AddressType) => {
        if (!addressTypeEditable) {
          return preferredType ?? 'Home';
        }

        if (preferredType && !disabledAddressTypeSet.has(preferredType)) {
          return preferredType;
        }

        return (
          addressTypes.find(
            addressType => !disabledAddressTypeSet.has(addressType),
          ) ?? 'Others'
        );
      },
      [addressTypeEditable, disabledAddressTypeSet],
    );

    const scrollToField = useCallback((key: AddressDetailsTextField) => {
      const fieldY = fieldLayoutsRef.current[key];

      if (typeof fieldY !== 'number') {
        return;
      }

      const scrollY = Math.max(fieldY - 120, 0);

      requestAnimationFrame(() => {
        scrollViewRef.current?.scrollTo({
          y: scrollY,
          animated: true,
        });
      });
    }, []);

    useEffect(() => {
      const showEvent =
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvent =
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

      const showSubscription = Keyboard.addListener(showEvent, () => {
        setIsKeyboardVisible(true);
        if (focusedFieldRef.current) {
          scrollToField(focusedFieldRef.current);
        }
      });
      const hideSubscription = Keyboard.addListener(hideEvent, () => {
        setIsKeyboardVisible(false);
        focusedFieldRef.current = null;
      });

      return () => {
        showSubscription.remove();
        hideSubscription.remove();
      };
    }, [scrollToField]);

    const close = useCallback(() => {
      Keyboard.dismiss();
      bottomSheetRef.current?.close();
    }, []);

    const handleBackdropPress = useCallback(() => {
      if (isKeyboardVisible) {
        Keyboard.dismiss();
        return;
      }

      close();
    }, [close, isKeyboardVisible]);

    useImperativeHandle(
      ref,
      () => ({
        open: values => {
          setForm({
            ...emptyValues,
            ...values,
            addressType: getAvailableAddressType(values?.addressType),
          });
          setErrors({});
          bottomSheetRef.current?.snapToIndex(0);
        },
        close,
      }),
      [close, getAvailableAddressType],
    );

    const updateTextField = (key: AddressDetailsTextField, value: string) => {
      setForm(current => ({
        ...current,
        [key]: value,
      }));
      setErrors(current => ({
        ...current,
        [key]: '',
      }));
    };

    const updateAddressType = (addressType: AddressType) => {
      if (!addressTypeEditable) {
        return;
      }

      if (disabledAddressTypeSet.has(addressType)) {
        return;
      }

      setForm(current => ({
        ...current,
        addressType,
      }));
    };

    useEffect(() => {
      if (!addressTypeEditable) {
        return;
      }

      if (!disabledAddressTypeSet.has(form.addressType)) {
        return;
      }

      setForm(current => ({
        ...current,
        addressType: getAvailableAddressType(current.addressType),
      }));
    }, [
      addressTypeEditable,
      disabledAddressTypeSet,
      form.addressType,
      getAvailableAddressType,
    ]);

    const handleFieldLayout =
      (key: AddressDetailsTextField) => (event: LayoutChangeEvent) => {
        fieldLayoutsRef.current[key] = event.nativeEvent.layout.y;
      };

    const handleFieldFocus = (key: AddressDetailsTextField) => {
      focusedFieldRef.current = key;
    };

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior="none"
          enableTouchThrough={false}
          opacity={0.35}
        >
          <Pressable
            style={styles.backdropPressArea}
            onPress={handleBackdropPress}
          />
        </BottomSheetBackdrop>
      ),
      [handleBackdropPress],
    );

    const renderTypeIcon = (type: AddressType) => {
      if (type === 'Home') {
        return <AddressHomeIcon width={14} height={14} />;
      }
      if (type === 'Office') {
        return <AddressOfficeIcon width={14} height={14} />;
      }
      return <Location3dIcon width={14} height={14} />;
    };

    const renderInput = (
      label: string,
      placeholder: string,
      key: AddressDetailsTextField,
      keyboardType?: KeyboardTypeOptions,
      maxLength?: number,
    ) => (
      <View style={styles.fieldWrap} onLayout={handleFieldLayout(key)}>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.subTitleGrey}
          style={styles.fieldLabel}
        >
          {label}
        </AppText>
        <TextInput
          value={String(form[key] ?? '')}
          onChangeText={value => updateTextField(key, value)}
          onFocus={() => handleFieldFocus(key)}
          placeholder={placeholder}
          placeholderTextColor={COLORS.grey}
          style={[styles.input, errors[key] && styles.inputError]}
          keyboardType={keyboardType}
          autoCorrect={false}
          rejectResponderTermination={false}
          scrollEnabled={false}
          maxLength={maxLength}
        />
        <IntimationText message={errors[key]} type="error" />
      </View>
    );

    const validateForm = () => {
      const nextErrors: Partial<Record<AddressDetailsTextField, string>> = {};

      requiredFields.forEach(key => {
        const value = String(form[key] ?? '').trim();
        if (!value || value === '-') {
          nextErrors[key] = requiredFieldMessages[key];
        }
      });

      setErrors(nextErrors);
      return Object.keys(nextErrors).length === 0;
    };

    const handleSave = async () => {
      if (!validateForm()) {
        return;
      }

      const shouldClose = onSave ? await onSave(form) : true;
      if (shouldClose) {
        close();
      }
    };

    const renderFooter = (props: BottomSheetFooterProps) => (
      <BottomSheetFooter {...props} bottomInset={0} style={styles.footerWrap}>
        <View
          style={[
            styles.sheetFooter,
            isKeyboardVisible && styles.sheetFooterKeyboard,
          ]}
        >
          <Button
            label="Save Address"
            buttonStyle={styles.saveButton}
            disabled={isSaving}
            loader={isSaving}
            onPress={handleSave}
          />
        </View>
      </BottomSheetFooter>
    );

    return (
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enableContentPanningGesture={false}
        enableOverDrag={false}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.sheetHandle}
        android_keyboardInputMode="adjustResize"
        keyboardBlurBehavior="none"
        keyboardBehavior="interactive"
        footerComponent={renderFooter}
      >
        <View style={styles.stickyContent}>
          <AppText weight="semibold" size={14} style={styles.sheetTitle}>
            Confirm and add details
          </AppText>

          <View style={styles.locationRow}>
            <LocationIcon width={24} height={24} />
            <AppText weight="regular" size={14} style={styles.locationText}>
              {form.fullAddress || '-'}
            </AppText>
          </View>
          <IntimationText message={errors.fullAddress} type="error" />
        </View>
        <View style={styles.divider} />

        <BottomSheetScrollView
          ref={scrollViewRef}
          style={styles.sheetScroll}
          contentContainerStyle={[
            styles.sheetContent,
            isKeyboardVisible && styles.sheetContentKeyboard,
          ]}
          keyboardShouldPersistTaps="never"
          nestedScrollEnabled
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
        >
          {renderInput(
            'Apartment/Villa/Unit No',
            'Enter apartment/villa number',
            'apartment',
          )}
          {renderInput('Street name', 'Enter your street name', 'street')}
          {renderInput(
            'Building/Villa/Company Name',
            'Fill your building name (apartment/villa)',
            'building',
          )}
          {renderInput(
            'Landmark (optional)',
            'Fill nearby landmark',
            'landmark',
          )}
          {renderInput(
            'Contact number at location',
            'Your phone number',
            'contactNumber',
            'phone-pad',
            15,
          )}

          <View style={styles.addressTypeWrap}>
            <AppText weight="regular" size={12} color={COLORS.darkGrey}>
              Address Type
            </AppText>
            <View style={styles.typeRow}>
              {addressTypes.map(type => {
                const selected = form.addressType === type;
                const disabled =
                  !addressTypeEditable || disabledAddressTypeSet.has(type);
                return (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.75}
                    disabled={disabled}
                    style={[
                      styles.typePill,
                      selected && styles.typePillSelected,
                      disabled && !selected && styles.typePillDisabled,
                    ]}
                    onPress={() => updateAddressType(type)}
                  >
                    {renderTypeIcon(type)}
                    <AppText
                      weight="regular"
                      size={12}
                      color={
                        selected
                          ? COLORS.white
                          : disabled
                          ? COLORS.borderGrey2
                          : COLORS.grey
                      }
                    >
                      {type}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    );
  },
);

export default AddressDetailsBottomSheet;
