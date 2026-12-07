import { Modal, Pressable, ScrollView, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import CancelBookingIcon from '../../assets/svg/cancel-booking';
import RescheduleConfirmIcon from '../../assets/svg/cancel-booking';
import SuccessTickIcon from '../../assets/svg/Success-tik.svg';
import { AppText } from '../../components';
import StripePayment from '../../components/stripePayment/StripePayment';
import ToastMessage from '../../components/toastMessage';
import { COLORS } from '../../themes';
import { CartService, ServiceCard } from '../cart/components';
import { styles } from './styles';
import {
  CancellationInfoCard,
  PriceSummaryCard,
  ReschedulePolicyCard,
} from './summaryCards';
import { BookingPackageCard, PriceSummaryDetails } from './types';
import { BookedSlotCard, QuotationSlotWindow } from './bookedSlotCard';

const CANCEL_PACKAGE_TITLE = 'Cancel Monthly Subscription?';
const CANCEL_SERVICE_MESSAGE = 'Are you sure you want to cancel this service?';
const CANCEL_PACKAGE_MESSAGE =
  'Are you sure you want to cancel this package? This will cancel all remaining scheduled services in your monthly subscription.';

export const CancelBookingSheetContent = ({
  isCancelling,
  onClose,
  onConfirm,
  policyExpanded,
  onPolicyExpandedChange,
  refundSummary,
  isMonthly = false,
  isPackageCancellation = false,
}: {
  isCancelling: boolean;
  onClose: () => void;
  onConfirm: () => void;
  policyExpanded: boolean;
  onPolicyExpandedChange: (expanded: boolean) => void;
  refundSummary: PriceSummaryDetails;
  isMonthly?: boolean;
  isPackageCancellation?: boolean;
}) => {
  console.log('refundSummary', refundSummary);
  const content = (
    <SafeAreaView style={styles.cancelSheetContent}>
      <AppText weight="semibold" size={18} style={styles.cancelSheetTitle}>
        Cancel Service?
      </AppText>
      <AppText weight="regular" size={12} style={styles.cancelSheetSubtitle}>
        {isPackageCancellation
          ? CANCEL_PACKAGE_MESSAGE
          : CANCEL_SERVICE_MESSAGE}
      </AppText>
      <CancelBookingIcon
        width={118}
        height={127}
        style={styles.cancelBookingImage}
      />
      <PriceSummaryCard summary={refundSummary} />
      <CancellationInfoCard
        expanded={policyExpanded}
        onExpandedChange={onPolicyExpandedChange}
        isMonthly={isMonthly}
      />
      <View style={styles.cancelSheetActions}>
        <Pressable
          style={styles.keepBookingButton}
          disabled={isCancelling}
          onPress={onClose}
        >
          <AppText
            weight="medium"
            size={12}
            style={styles.keepBookingButtonText}
          >
            No, Not now
          </AppText>
        </Pressable>
        <Pressable
          style={styles.confirmCancelButton}
          disabled={isCancelling}
          onPress={onConfirm}
        >
          <AppText
            weight="medium"
            size={12}
            style={styles.confirmCancelButtonText}
          >
            {isCancelling ? 'Cancelling...' : 'Cancel'}
          </AppText>
        </Pressable>
      </View>
    </SafeAreaView>
  );

  return (
    <BottomSheetScrollView
      style={styles.cancelSheetContent}
      contentContainerStyle={styles.cancelSheetScrollContent}
      showsVerticalScrollIndicator={false}
      scrollEnabled={policyExpanded}
      bounces={false}
      overScrollMode="never"
    >
      {content}
    </BottomSheetScrollView>
  );
};

// Lightweight OK/Cancel confirmation shown before the cancellation API is
// called — directly for a non-monthly (single) service, and from the detailed
// cancel bottom sheet for a monthly subscription.
export const CancelServiceConfirmDialog = ({
  visible,
  onConfirm,
  onCancel,
  isPackageCancellation = false,
  confirmationMessage,
}: {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isPackageCancellation?: boolean;
  /** Server-composed copy (API guide §2.4) — rendered as-is instead of the
   * dialog's own static message when present. */
  confirmationMessage?: string | null;
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.confirmDialogBackdrop}>
        <Pressable
          style={styles.confirmSlotBackdropPressable}
          onPress={onCancel}
        />
        <View style={styles.confirmDialogCard}>
          {isPackageCancellation ? (
            <AppText
              weight="semibold"
              size={16}
              style={styles.confirmDialogTitle}
            >
              {CANCEL_PACKAGE_TITLE}
            </AppText>
          ) : null}
          <AppText
            weight="regular"
            size={14}
            style={styles.confirmDialogMessage}
          >
            {confirmationMessage ||
              (isPackageCancellation
                ? CANCEL_PACKAGE_MESSAGE
                : CANCEL_SERVICE_MESSAGE)}
          </AppText>
          <View style={styles.confirmDialogActions}>
            <Pressable style={styles.confirmCancelButton} onPress={onCancel}>
              <AppText
                weight="medium"
                size={12}
                style={styles.confirmCancelButtonText}
              >
                Cancel
              </AppText>
            </Pressable>
            <Pressable style={styles.keepBookingButton} onPress={onConfirm}>
              <AppText
                weight="medium"
                size={12}
                style={styles.keepBookingButtonText}
              >
                OK
              </AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Pick-several-packages step before the bulk cancel API (API guide §3.2) —
// the actual OK/Cancel confirmation reuses CancelServiceConfirmDialog above
// with a message built from the selection count.
export const MultiCancelPackagesSheetContent = ({
  packages,
  selectedIds,
  onToggle,
  onClose,
  onConfirm,
  isCancelling,
}: {
  packages: BookingPackageCard[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  isCancelling: boolean;
}) => {
  return (
    <BottomSheetScrollView
      style={styles.cancelSheetContent}
      contentContainerStyle={styles.cancelSheetScrollContent}
      showsVerticalScrollIndicator={false}
      bounces={false}
      overScrollMode="never"
    >
      <SafeAreaView style={styles.cancelSheetContent}>
        <AppText weight="semibold" size={18} style={styles.cancelSheetTitle}>
          Cancel packages
        </AppText>
        <AppText weight="regular" size={12} style={styles.cancelSheetSubtitle}>
          Select the packages you want to cancel. Cancelling fails for all of
          them if even one can't be cancelled.
        </AppText>
        {packages.map(item => {
          const isSelected = selectedIds.includes(item.id);

          return (
            <Pressable
              key={item.id}
              style={styles.multiCancelPackageRow}
              onPress={() => onToggle(item.id)}
            >
              <View
                style={[
                  styles.multiCancelCheckbox,
                  isSelected && styles.multiCancelCheckboxSelected,
                ]}
              >
                {isSelected ? (
                  <SuccessTickIcon width={12} height={12} />
                ) : null}
              </View>
              <View style={styles.multiCancelPackageInfo}>
                <AppText
                  weight="medium"
                  size={13}
                  style={styles.multiCancelPackageTitle}
                >
                  {item.title}
                </AppText>
                <AppText
                  weight="regular"
                  size={11}
                  style={styles.multiCancelPackageTiming}
                >
                  {item.slotTiming}
                </AppText>
              </View>
            </Pressable>
          );
        })}
        <View style={styles.cancelSheetActions}>
          <Pressable
            style={styles.keepBookingButton}
            disabled={isCancelling}
            onPress={onClose}
          >
            <AppText
              weight="medium"
              size={12}
              style={styles.keepBookingButtonText}
            >
              No, Not now
            </AppText>
          </Pressable>
          <Pressable
            style={styles.confirmCancelButton}
            disabled={isCancelling || selectedIds.length === 0}
            onPress={onConfirm}
          >
            <AppText
              weight="medium"
              size={12}
              style={styles.confirmCancelButtonText}
            >
              {isCancelling
                ? 'Cancelling...'
                : selectedIds.length === 0
                ? 'Select packages to cancel'
                : `Cancel ${selectedIds.length} package${
                    selectedIds.length === 1 ? '' : 's'
                  }`}
            </AppText>
          </Pressable>
        </View>
      </SafeAreaView>
    </BottomSheetScrollView>
  );
};

export const RescheduleConfirmSheetContent = ({
  service,
  slotLabel,
  slotTiming,
  slots,
  policyExpanded,
  onPolicyExpandedChange,
  onClose,
  onConfirm,
}: {
  service: CartService | null;
  slotLabel: string;
  slotTiming: string;
  /** Every date the invoice currently has booked — when given, this renders
   * instead of the single `slotLabel`/`slotTiming` banner below. A package
   * reschedule is always one visit, so it never passes this. */
  slots?: QuotationSlotWindow[];
  policyExpanded: boolean;
  onPolicyExpandedChange: (expanded: boolean) => void;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  const content = (
    <SafeAreaView style={styles.cancelSheetContent}>
      <AppText weight="semibold" size={18} style={styles.cancelSheetTitle}>
        Reschedule Slot?
      </AppText>
      <AppText weight="regular" size={12} style={styles.cancelSheetSubtitle}>
        Are you sure you want to reschedule this visit?
      </AppText>
      <RescheduleConfirmIcon
        width={118}
        height={127}
        style={styles.cancelBookingImage}
      />
      {service ? <ServiceCard item={service} showActions={false} /> : null}
      {slots?.length ? (
        <BookedSlotCard slots={slots} filled />
      ) : (
        <View style={styles.rescheduleSlotBanner}>
          <AppText
            weight="regular"
            size={12}
            style={styles.rescheduleSlotBannerLabel}
          >
            {slotLabel}
          </AppText>
          <AppText
            weight="semibold"
            size={16}
            style={styles.rescheduleSlotBannerValue}
          >
            {slotTiming}
          </AppText>
        </View>
      )}
      <ReschedulePolicyCard
        expanded={policyExpanded}
        onExpandedChange={onPolicyExpandedChange}
      />
      <View style={styles.cancelSheetActions}>
        <Pressable style={styles.confirmCancelButton} onPress={onClose}>
          <AppText
            weight="medium"
            size={12}
            style={styles.confirmCancelButtonText}
          >
            Cancel
          </AppText>
        </Pressable>
        <Pressable style={styles.keepBookingButton} onPress={onConfirm}>
          <AppText
            weight="medium"
            size={12}
            style={styles.keepBookingButtonText}
          >
            Yes, Reschedule
          </AppText>
        </Pressable>
      </View>
    </SafeAreaView>
  );

  return (
    <BottomSheetScrollView
      style={styles.cancelSheetContent}
      contentContainerStyle={styles.cancelSheetScrollContent}
      showsVerticalScrollIndicator={false}
      scrollEnabled={policyExpanded}
      bounces={false}
      overScrollMode="never"
    >
      {content}
    </BottomSheetScrollView>
  );
};

export const ConfirmNewSlotModal = ({
  visible,
  service,
  oldSlot,
  newSlot,
  charges,
  requiresPayment,
  policyExpanded,
  onPolicyExpandedChange,
  isConfirming,
  onCancel,
  onConfirm,
  payAmount,
  cartId,
  getPaymentClientSecret,
  onBeforePayment,
  onPaymentSuccess,
  onPaymentError,
}: {
  visible: boolean;
  service: CartService | null;
  oldSlot: { label: string; value: string };
  newSlot: { label: string; value: string };
  charges: PriceSummaryDetails;
  requiresPayment: boolean;
  policyExpanded: boolean;
  onPolicyExpandedChange: (expanded: boolean) => void;
  isConfirming: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  // Paid reschedule → StripePayment button handles the pay flow.
  payAmount: number;
  cartId: number | string | null;
  getPaymentClientSecret: () => Promise<string>;
  onBeforePayment: () => Promise<void> | void;
  onPaymentSuccess: (result: any) => void;
  onPaymentError: (error: any) => void;
}) => {
  const confirmLabel = requiresPayment
    ? `Pay ${charges.totalValue} & Confirm`
    : 'Confirm Reschedule';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.confirmSlotBackdrop}>
        <Pressable
          style={styles.confirmSlotBackdropPressable}
          onPress={onCancel}
        />
        <SafeAreaView style={styles.confirmSlotSheet} edges={['bottom']}>
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
          <View style={styles.confirmSlotHandle} />
          <ScrollView
            style={styles.confirmSlotScroll}
            contentContainerStyle={styles.cancelSheetScrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
          >
            <AppText
              weight="semibold"
              size={18}
              style={styles.cancelSheetTitle}
            >
              Confirm new slot
            </AppText>
            <AppText
              weight="regular"
              size={12}
              style={styles.cancelSheetSubtitle}
            >
              Are you sure you want to reschedule this visit?
            </AppText>
            {service ? (
              <ServiceCard item={service} showActions={false} />
            ) : null}

            <View style={styles.slotCompareWrap}>
              <View style={styles.slotCompareRail}>
                <View style={styles.slotCompareRadio} />
                <View style={styles.slotCompareRailLine} />
                <View style={styles.slotCompareRadioActive}>
                  <View style={styles.slotCompareRadioDot} />
                </View>
              </View>
              <View style={styles.slotCompareContent}>
                <AppText
                  weight="medium"
                  size={12}
                  style={styles.slotCompareLabel}
                >
                  Old/Current slot
                </AppText>
                <View
                  style={[
                    styles.slotBannerOutlined,
                    styles.slotCompareBannerReset,
                  ]}
                >
                  <AppText
                    weight="regular"
                    size={12}
                    style={styles.slotBannerOutlinedLabel}
                  >
                    {oldSlot.label}
                  </AppText>
                  <AppText
                    weight="semibold"
                    size={16}
                    style={styles.slotBannerOutlinedValue}
                  >
                    {oldSlot.value}
                  </AppText>
                </View>
                <View
                  style={[
                    styles.rescheduleSlotBanner,
                    styles.slotCompareBannerReset,
                  ]}
                >
                  <AppText
                    weight="regular"
                    size={12}
                    style={styles.rescheduleSlotBannerLabel}
                  >
                    {newSlot.label}
                  </AppText>
                  <AppText
                    weight="semibold"
                    size={16}
                    style={styles.rescheduleSlotBannerValue}
                  >
                    {newSlot.value}
                  </AppText>
                </View>
                <AppText
                  weight="medium"
                  size={12}
                  style={styles.slotCompareLabel}
                >
                  New/Reschedule Slot
                </AppText>
              </View>
            </View>

            <PriceSummaryCard summary={charges} />
            <ReschedulePolicyCard
              expanded={policyExpanded}
              onExpandedChange={onPolicyExpandedChange}
            />
          </ScrollView>
          <View style={styles.confirmSlotFooter}>
            <Pressable
              style={styles.confirmCancelButton}
              disabled={isConfirming}
              onPress={onCancel}
            >
              <AppText
                weight="medium"
                size={12}
                style={styles.confirmCancelButtonText}
              >
                Cancel
              </AppText>
            </Pressable>
            {requiresPayment ? (
              <StripePayment
                amount={payAmount}
                id={cartId ?? ''}
                label={confirmLabel}
                loadingLabel="Processing..."
                disabled={isConfirming}
                getClientSecret={getPaymentClientSecret}
                onBeforePresent={onBeforePayment}
                onSuccess={onPaymentSuccess}
                onError={onPaymentError}
                style={styles.keepBookingButton}
                textStyle={styles.keepBookingButtonText}
              />
            ) : (
              <Pressable
                style={styles.keepBookingButton}
                disabled={isConfirming}
                onPress={onConfirm}
              >
                <AppText
                  weight="medium"
                  size={12}
                  style={styles.keepBookingButtonText}
                >
                  {confirmLabel}
                </AppText>
              </Pressable>
            )}
          </View>
        </SafeAreaView>
        {/* A native Modal is a separate OS window, so a toast rendered by any
            other instance (App's root one) is painted behind it. Mounting one
            here while the modal is open makes it the active
            react-native-toast-message instance — getRef() returns the most
            recently mounted. box-none keeps taps reaching the sheet. */}
        {visible ? (
          <View pointerEvents="box-none" style={styles.toastOverlay}>
            <ToastMessage />
          </View>
        ) : null}
      </View>
    </Modal>
  );
};
