import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '../../components/appText';
import ServiceAttributePill from '../../components/serviceAttributePill';
import StripePayment from '../../components/stripePayment/StripePayment';
import ToastMessage from '../../components/toastMessage';
import CancelBookingIcon from '../../assets/svg/cancel-booking';
import { COLORS } from '../../themes';
import type { PriceSummaryDetails } from './types';
import { BookedSlotCard } from './bookedSlotCard';
import type { QuotationSlotWindow } from './bookedSlotCard';
import {
  CancellationInfoCard,
  PriceSummaryCard,
  ReschedulePolicyCard,
} from './summaryCards';
import type { QuotationCancellationPreview } from './useQuotationBookingActions';
import {
  quotationSheetStyles as pickerStyles,
  quotationConfirmStyles as sheetStyles,
} from './quotationSheetStyles';
import { styles } from './styles';

const formatAmount = (amount: number, currency = 'AED') =>
  `${currency} ${Number(amount ?? 0).toFixed(2)}`;

/**
 * The cancellation preview as the shared PriceSummaryCard renders it, so the
 * quotation sheet shows the same summary card the package sheet does.
 */
const toRefundSummary = (
  preview: QuotationCancellationPreview,
): PriceSummaryDetails => {
  const currency = preview.currency ?? 'AED';

  return {
    title: 'Refund summary',
    lines: [
      {
        label: 'Amount paid',
        value: formatAmount(preview.totalPaidAmount, currency),
      },
      {
        label: 'Cancellation charge',
        value: preview.freeCancellationApplied
          ? 'Free'
          : formatAmount(preview.chargeAmount, currency),
      },
      // A flat fee whenever any charge applies, and zero otherwise.
      ...(preview.freeCancellationApplied
        ? []
        : [
            {
              label: 'Service fee',
              value: formatAmount(preview.serviceFee, currency),
            },
            {
              label: 'Total deduction',
              value: formatAmount(preview.totalDeduction, currency),
              valueStyle: 'muted' as const,
              // The deduction lands on the original invoice first rather than
              // being spread, so the split is worth naming.
              note:
                preview.refunds?.length > 1
                  ? preview.refunds
                      .map(
                        refund =>
                          `${refund.invoiceNumber}: ${formatAmount(
                            refund.refundAmount,
                            currency,
                          )}`,
                      )
                      .join('  ·  ')
                  : undefined,
            },
          ]),
    ],
    totalLabel: 'Refund amount',
    totalValue: formatAmount(
      preview.totalRefundAmount ?? preview.refundAmount ?? 0,
      currency,
    ),
  };
};

export const QuotationCancelSheet = ({
  visible,
  preview,
  isBusy,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  preview: QuotationCancellationPreview | null;
  isBusy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  const [policyExpanded, setPolicyExpanded] = React.useState(false);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.confirmSlotBackdrop}>
        <Pressable
          style={styles.confirmSlotBackdropPressable}
          onPress={onClose}
        />
        <SafeAreaView
          style={[styles.confirmSlotSheet, pickerStyles.autoHeightSheet]}
          edges={['bottom']}
        >
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
          <View style={styles.confirmSlotHandle} />
          {!preview ? (
            <View style={pickerStyles.centered}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          ) : (
            <>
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
                  Cancel Booking?
                </AppText>
                <AppText
                  weight="regular"
                  size={12}
                  style={styles.cancelSheetSubtitle}
                >
                  {/* The server words the question when it has a rule to cite;
                      there is no way to cancel one added service alone. */}
                  {preview.confirmationMessage ??
                    preview.reason ??
                    'Cancelling stops every service on this booking.'}
                </AppText>
                <CancelBookingIcon
                  width={118}
                  height={127}
                  style={styles.cancelBookingImage}
                />
                <PriceSummaryCard summary={toRefundSummary(preview)} />
                <CancellationInfoCard
                  expanded={policyExpanded}
                  onExpandedChange={setPolicyExpanded}
                />
              </ScrollView>
              <View style={styles.confirmSlotFooter}>
                <Pressable
                  style={styles.confirmCancelButton}
                  disabled={isBusy}
                  onPress={onClose}
                >
                  <AppText
                    weight="medium"
                    size={12}
                    style={styles.confirmCancelButtonText}
                  >
                    No, Not now
                  </AppText>
                </Pressable>
                <Pressable
                  style={styles.keepBookingButton}
                  disabled={isBusy}
                  onPress={onConfirm}
                >
                  <AppText
                    weight="medium"
                    size={12}
                    style={styles.keepBookingButtonText}
                  >
                    {isBusy ? 'Cancelling...' : 'Cancel'}
                  </AppText>
                </Pressable>
              </View>
            </>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
};

export type QuotationConfirmService = {
  category: string;
  title: string;
  price?: string;
  oldPrice?: string;
  property?: string;
  staff?: string;
  duration?: string;
};

/**
 * The quotation flow's own confirm step. The package sheet is a different
 * design — an illustration and single-line slot banners — so this is separate
 * rather than a variant of it.
 */
export const QuotationConfirmSlotModal = ({
  visible,
  service,
  oldSlots,
  newSlots,
  charges,
  requiresPayment,
  payAmount,
  bookingReferenceId,
  isConfirming,
  onCancel,
  onConfirm,
  getPaymentClientSecret,
  onPaymentSuccess,
  onPaymentError,
}: {
  visible: boolean;
  service: QuotationConfirmService | null;
  oldSlots: QuotationSlotWindow[];
  newSlots: QuotationSlotWindow[];
  charges: PriceSummaryDetails;
  requiresPayment: boolean;
  payAmount: number;
  bookingReferenceId: string;
  isConfirming: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  getPaymentClientSecret: () => Promise<string>;
  onPaymentSuccess: (result: any) => void;
  onPaymentError: (error: any) => void;
}) => {
  const [policyExpanded, setPolicyExpanded] = React.useState(false);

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
        <SafeAreaView
          style={[styles.confirmSlotSheet, pickerStyles.autoHeightSheet]}
          edges={['bottom']}
        >
          <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
          <View style={styles.confirmSlotHandle} />
          <ScrollView
            style={styles.confirmSlotScroll}
            contentContainerStyle={sheetStyles.confirmContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
          >
            <AppText style={sheetStyles.confirmTitle}>Confirm new slot</AppText>
            <AppText style={sheetStyles.confirmSubtitle}>
              Are you sure you want to reschedule this visit?
            </AppText>

            {service ? (
              <View style={sheetStyles.serviceCard}>
                <AppText style={sheetStyles.serviceCategory}>
                  {service.category}
                </AppText>
                <AppText style={sheetStyles.serviceTitle}>
                  {service.title}
                </AppText>
                {service.price ? (
                  <View style={sheetStyles.servicePriceRow}>
                    <AppText style={sheetStyles.servicePrice}>
                      {service.price}
                    </AppText>
                    {service.oldPrice ? (
                      <AppText style={sheetStyles.serviceOldPrice}>
                        {service.oldPrice}
                      </AppText>
                    ) : null}
                  </View>
                ) : null}
                <ServiceAttributePill
                  propertyType={service.property ?? ''}
                  staff={service.staff ?? ''}
                  duration={service.duration ?? ''}
                />
              </View>
            ) : null}

            {/* The rail the package confirm sheet uses: an empty marker on the
                slot being left, a filled one on the slot being moved to, joined
                down the left of both cards. */}
            <View style={sheetStyles.slotBody}>
              <View style={styles.slotCompareRail}>
                <View style={styles.slotCompareRadio} />
                <View style={styles.slotCompareRailLine} />
                <View style={styles.slotCompareRadioActive}>
                  <View style={styles.slotCompareRadioDot} />
                </View>
              </View>
              <View style={sheetStyles.slotCards}>
                <AppText style={sheetStyles.slotCaption}>
                  Old/Current slot
                </AppText>
                <BookedSlotCard slots={oldSlots} />
                <BookedSlotCard slots={newSlots} filled />
                <AppText style={sheetStyles.slotCaption}>
                  New/Reschedule Slot
                </AppText>
              </View>
            </View>

            <PriceSummaryCard summary={charges} />
            <ReschedulePolicyCard
              expanded={policyExpanded}
              onExpandedChange={setPolicyExpanded}
            />
          </ScrollView>
          <View style={styles.confirmSlotFooter}>
            <Pressable
              style={sheetStyles.outlineButton}
              disabled={isConfirming}
              onPress={onCancel}
            >
              <AppText style={sheetStyles.outlineButtonLabel}>Cancel</AppText>
            </Pressable>
            {requiresPayment ? (
              <StripePayment
                amount={payAmount}
                id={bookingReferenceId}
                label={`Pay ${charges.totalValue} & Confirm`}
                loadingLabel="Processing..."
                disabled={isConfirming}
                getClientSecret={getPaymentClientSecret}
                onSuccess={onPaymentSuccess}
                onError={onPaymentError}
                style={sheetStyles.primaryButton}
                textStyle={sheetStyles.primaryButtonLabel}
              />
            ) : (
              <Pressable
                style={sheetStyles.primaryButton}
                disabled={isConfirming}
                onPress={onConfirm}
              >
                <AppText style={sheetStyles.primaryButtonLabel}>
                  {isConfirming ? 'Confirming...' : 'Confirm Reschedule'}
                </AppText>
              </Pressable>
            )}
          </View>
          {visible ? (
            <View pointerEvents="box-none" style={styles.toastOverlay}>
              <ToastMessage />
            </View>
          ) : null}
        </SafeAreaView>
      </View>
    </Modal>
  );
};
