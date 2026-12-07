import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  StyleSheet,
  Pressable,
  TouchableOpacity,
  View,
} from 'react-native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';

import {
  addressHome as AddressHomeIcon,
  addressOffice as AddressOfficeIcon,
  location3d as Location3dIcon,
  whitePlusIcon as WhitePlusIcon,
} from '../../assets/svg';
import AppText from '../appText';
import Button from '../button';
import { COLORS, FONTS } from '../../themes';
import ToastMessage from '../toastMessage';

const { width } = Dimensions.get('window');
const ADDRESS_SHEET_CARD_WIDTH = width - moderateScale(220);
const ADDRESS_SHEET_SEPARATOR_WIDTH = scale(12);

export type SavedAddressSheetItem = {
  id: string;
  iconType: 'home' | 'office' | 'location';
  title: string;
  address: string;
  phone?: string;
  selected?: boolean;
};

type SavedAddressesSheetProps = {
  visible: boolean;
  items: SavedAddressSheetItem[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
  primaryActionLabel?: string;
  onClose: () => void;
  onSelectItem: (item: SavedAddressSheetItem) => void;
  onAddAddress: () => void;
  onPrimaryAction?: () => void;
  primaryActionVisible?: boolean;
};

const renderAddressIcon = (iconType: SavedAddressSheetItem['iconType']) => {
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

const SavedAddressesSheet = ({
  visible,
  items,
  isLoading = false,
  title = 'Saved Addresses',
  subtitle = 'Swipe to choose your service location or add a new one.',
  primaryActionLabel = 'Open Saved Addresses',
  onClose,
  onSelectItem,
  onAddAddress,
  onPrimaryAction,
  primaryActionVisible = true,
}: SavedAddressesSheetProps) => {
  const hasSavedAddresses = items.some(item => item.id !== 'add-address');
  const renderItem = ({ item }: { item: SavedAddressSheetItem }) => {
    if (item.id === 'add-address') {
      return (
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.sheetAddAddressCard}
          onPress={onAddAddress}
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
        style={[
          styles.sheetAddressCard,
          item.selected && styles.sheetAddressCardSelected,
        ]}
        onPress={() => onSelectItem(item)}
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

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.addressSheetModalRoot}>
        <Pressable style={styles.addressSheetBackdrop} onPress={onClose} />
        <View style={styles.addressSheetPanel}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close saved addresses"
            style={styles.addressSheetDismissArea}
            onPress={onClose}
          >
            <View style={styles.addressSheetHandle} />
            <View style={styles.addressSheetHeader}>
              <AppText
                weight="semibold"
                size={18}
                color={COLORS.black1}
                style={styles.addressSheetTitle}
              >
                {title}
              </AppText>
              <AppText
                weight="regular"
                size={12}
                color={COLORS.grey}
                style={styles.addressSheetSubtitle}
              >
                {subtitle}
              </AppText>
            </View>
          </Pressable>

          <View style={styles.addressSheetContent}>
            {isLoading ? (
              <View style={styles.addressSheetLoader}>
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : hasSavedAddresses ? (
              <FlatList
                horizontal
                data={items}
                keyExtractor={(item, index) => `${item.id}-${index}`}
                renderItem={renderItem}
                ItemSeparatorComponent={() => (
                  <View style={styles.addressSheetSeparator} />
                )}
                style={styles.addressSheetList}
                contentContainerStyle={styles.addressSheetListContent}
                snapToInterval={
                  ADDRESS_SHEET_CARD_WIDTH + ADDRESS_SHEET_SEPARATOR_WIDTH
                }
                snapToAlignment="start"
                disableIntervalMomentum
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              />
            ) : (
              <View style={styles.addressSheetEmptyState}>
                <AppText
                  weight="medium"
                  size={16}
                  color={COLORS.black1}
                  style={styles.addressSheetEmptyTitle}
                >
                  No saved addresses yet
                </AppText>
                <AppText
                  weight="regular"
                  size={13}
                  color={COLORS.grey}
                  style={styles.addressSheetEmptyMessage}
                >
                  Add a location to set your service providing address.
                </AppText>
              </View>
            )}

            {primaryActionVisible && onPrimaryAction ? (
              <Button
                label={primaryActionLabel}
                buttonStyle={styles.savedAddressPageButton}
                onPress={onPrimaryAction}
              />
            ) : null}
          </View>
        </View>
        {/* Mount the toast only while the modal is open so it (re)registers as
            the active react-native-toast-message instance — otherwise a toast
            fired from inside this modal shows on another screen's instance,
            rendering behind the modal. */}
        {visible ? <ToastMessage /> : null}
      </View>
    </Modal>
  );
};

const styles = {
  addressSheetModalRoot: {
    flex: 1,
    justifyContent: 'flex-end' as const,
  },
  addressSheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#00000073',
  },
  addressSheetPanel: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: moderateScale(18),
    borderTopRightRadius: moderateScale(18),
    minHeight: verticalScale(330),
    paddingTop: verticalScale(8),
  },
  addressSheetDismissArea: {
    paddingHorizontal: scale(36),
  },
  addressSheetHandle: {
    width: scale(42),
    height: verticalScale(4),
    borderRadius: verticalScale(2),
    backgroundColor: COLORS.borderGrey2,
    alignSelf: 'center',
    marginBottom: verticalScale(10),
  },
  addressSheetContent: {
    backgroundColor: COLORS.white,
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(20),
  },
  addressSheetHeader: {
    marginBottom: verticalScale(4),
  },
  addressSheetTitle: {
    ...FONTS.txtStyleFuturaSemiBold(18, COLORS.black1),
    letterSpacing: -0.5,
  },
  addressSheetSubtitle: {
    marginTop: verticalScale(4),
    lineHeight: verticalScale(17),
    letterSpacing: -0.3,
  },
  addressSheetLoader: {
    height: verticalScale(158),
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressSheetEmptyState: {
    minHeight: verticalScale(158),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(18),
    marginTop: verticalScale(14),
    marginBottom: verticalScale(16),
  },
  addressSheetEmptyTitle: {
    textAlign: 'center' as const,
    marginBottom: verticalScale(6),
  },
  addressSheetEmptyMessage: {
    textAlign: 'center' as const,
    lineHeight: verticalScale(18),
  },
  addressSheetList: {
    flexGrow: 0,
    marginTop: verticalScale(14),
    marginBottom: verticalScale(16),
  },
  addressSheetListContent: {
    paddingRight: scale(28),
  },
  sheetAddressCard: {
    width: ADDRESS_SHEET_CARD_WIDTH,
    minHeight: verticalScale(158),
    borderRadius: moderateScale(14),
    borderWidth: 0.5,
    borderColor: COLORS.borderGrey3,
    backgroundColor: COLORS.white,
    padding: moderateScale(14),
  },
  sheetAddressCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F4FCFF',
  },
  sheetAddressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sheetLocationIconWrap: {
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetAddressTitle: {
    marginLeft: scale(8),
    color: COLORS.black1,
    fontWeight: '500' as const,
  },
  sheetAddressText: {
    marginTop: verticalScale(12),
    lineHeight: verticalScale(18),
    letterSpacing: -0.3,
  },
  sheetAddressPhone: {
    marginTop: 'auto' as const,
    paddingTop: verticalScale(10),
  },
  sheetAddAddressCard: {
    width: ADDRESS_SHEET_CARD_WIDTH,
    minHeight: verticalScale(158),
    borderRadius: moderateScale(14),
    borderWidth: 0.5,
    borderStyle: 'dashed' as const,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(18),
  },
  sheetAddAddressIcon: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(10),
  },
  sheetAddAddressText: {
    textAlign: 'center' as const,
    lineHeight: verticalScale(17),
  },
  addressSheetSeparator: {
    width: ADDRESS_SHEET_SEPARATOR_WIDTH,
  },
  savedAddressPageButton: {
    borderRadius: scale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 20,
    marginTop: 'auto' as const,
  },
} as const;

export default SavedAddressesSheet;
