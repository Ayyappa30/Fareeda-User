import React from 'react';
import { Pressable, View } from 'react-native';
import ArrowDownFaqIcon from '../../assets/svg/arrow-down-faq.svg';
import ArrowUpFaqIcon from '../../assets/svg/arrow-up-faq.svg';
import ReschedulePolicyArrowIcon from '../../assets/svg/reschedule-policy-arrow-down.svg';
import { AppText } from '../../components';
import {
  CART_CANCELLATION_MONTHLY_PURCHASE_TITLE,
  CART_CANCELLATION_ONE_TIME_SERVICE_TITLE,
  CART_CANCELLATION_POLICY_BULLETS,
  CART_CANCELLATION_POLICY_LABEL,
  CART_MONTHLY_CANCELLATION_POLICY_BULLETS,
} from '../cart/staticData';
import { BookedSlotCard } from './bookedSlotCard';
import { styles } from './styles';
import {
  PriceSummaryDetails,
  RefundDetails,
  RescheduleSlotPricing,
} from './types';

export const PriceSummaryCard = ({
  summary,
  embedded = false,
}: {
  summary: PriceSummaryDetails;
  embedded?: boolean;
}) => (
  <View style={[styles.priceSummaryCard, embedded && styles.summaryCardFlat]}>
    <AppText weight="regular" size={11} style={styles.priceSummaryTitle}>
      {summary.title}
    </AppText>
    <View style={styles.priceSummaryDivider} />
    {summary.lines.map(line => (
      <View key={line.label} style={styles.priceSummaryRow}>
        <View style={styles.priceSummaryLabelWrap}>
          <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
            {line.label}
          </AppText>
          {line.note ? (
            <AppText weight="regular" size={10} style={styles.priceSummaryNote}>
              {line.note}
            </AppText>
          ) : null}
        </View>
        <View style={styles.priceSummaryAmountRow}>
          {line.oldValue ? (
            <AppText
              weight="regular"
              size={11}
              style={styles.priceSummaryOldPrice}
            >
              {line.oldValue}
            </AppText>
          ) : null}
          <AppText
            weight={line.valueStyle === 'strong' ? 'semibold' : 'medium'}
            size={12}
            style={[
              styles.priceSummaryPrice,
              line.valueStyle === 'muted' && styles.priceSummaryMutedValue,
              line.valueStyle === 'strong' && styles.priceSummaryStrongValue,
            ]}
          >
            {line.value}
          </AppText>
        </View>
      </View>
    ))}
    <View style={styles.priceSummaryTotalRow}>
      <AppText
        weight="semibold"
        size={16}
        style={styles.priceSummaryTotalLabel}
      >
        {summary.totalLabel}
      </AppText>
      <AppText
        weight="semibold"
        size={16}
        style={styles.priceSummaryTotalValue}
      >
        {summary.totalValue}
      </AppText>
    </View>
  </View>
);

export const PolicyBullet = ({ text }: { text: string }) => (
  <View style={styles.infoBulletRow}>
    <View style={styles.infoBulletDot} />
    <AppText weight="regular" size={10} style={styles.infoBulletText}>
      {text}
    </AppText>
  </View>
);

// Reusable expandable summary card used for "Refund Details" and
// "Reschedule slot pricing" below the price summary. The total row is always
// visible; the per-service breakdown (children) shows when expanded.
export const SummaryDropdownCard = ({
  title,
  totalLabel,
  totalValue,
  children,
  embedded = false,
}: {
  title: string;
  totalLabel: string;
  totalValue: string;
  children?: React.ReactNode;
  embedded?: boolean;
}) => {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <View
      style={[styles.priceSummaryCard, embedded && styles.summaryCardNested]}
    >
      <Pressable
        style={styles.summaryDropdownHeader}
        onPress={() => setExpanded(value => !value)}
      >
        <AppText weight="regular" size={11} style={styles.summaryDropdownTitle}>
          {title}
        </AppText>
        {expanded ? (
          <ArrowUpFaqIcon width={14} height={14} />
        ) : (
          <ArrowDownFaqIcon width={14} height={14} />
        )}
      </Pressable>
      <View style={styles.priceSummaryDivider} />
      {expanded && children ? (
        <View style={styles.summaryDropdownBody}>{children}</View>
      ) : (
        <View style={styles.priceSummaryTotalRow}>
          <AppText
            weight="semibold"
            size={14}
            style={styles.priceSummaryTotalLabel}
          >
            {totalLabel}
          </AppText>
          <AppText
            weight="semibold"
            size={14}
            style={styles.priceSummaryTotalValue}
          >
            {totalValue}
          </AppText>
        </View>
      )}
    </View>
  );
};

// "Refund Details" dropdown shown when the booking has cancelled service(s).
export const RefundDetailsCard = ({
  data,
  embedded = false,
}: {
  data: RefundDetails;
  embedded?: boolean;
}) => (
  <SummaryDropdownCard
    title="Refund Details"
    totalLabel={data.totalLabel}
    totalValue={data.totalValue}
    embedded={embedded}
  >
    {data.services.map((service, index) => (
      <View
        key={`${service.name}-${index}`}
        style={[
          styles.refundServiceBlock,
          index === data.services.length - 1 && styles.refundServiceBlockLast,
        ]}
      >
        <View style={styles.priceSummaryRow}>
          <AppText weight="medium" size={12} style={styles.refundServiceName}>
            {service.name}
          </AppText>
          <AppText weight="semibold" size={12} style={styles.priceSummaryPrice}>
            {service.price}
          </AppText>
        </View>
        <View style={styles.priceSummaryRow}>
          <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
            Cancellation Charge
          </AppText>
          <AppText
            weight="regular"
            size={12}
            style={styles.refundBreakdownValue}
          >
            {service.cancellationCharge}
          </AppText>
        </View>
        <View style={styles.priceSummaryRow}>
          <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
            Service Fee
          </AppText>
          <AppText
            weight="regular"
            size={12}
            style={styles.refundBreakdownValue}
          >
            {service.serviceFee}
          </AppText>
        </View>
        <View style={styles.priceSummaryRow}>
          <AppText weight="semibold" size={12} style={styles.refundServiceName}>
            {service.refundLabel}
          </AppText>
          <AppText weight="semibold" size={12} style={styles.priceSummaryPrice}>
            {service.refundAmount}
          </AppText>
        </View>
      </View>
    ))}
  </SummaryDropdownCard>
);

// "Reschedule slot pricing" dropdown shown when the booking has rescheduled
// service(s) — each with the old/new slot comparison and its charges.
export const RescheduleSlotPricingCard = ({
  data,
  embedded = false,
}: {
  data: RescheduleSlotPricing;
  embedded?: boolean;
}) => (
  <SummaryDropdownCard
    title="Reschedule slot pricing"
    totalLabel={data.totalLabel}
    totalValue={data.totalValue}
    embedded={embedded}
  >
    {data.services.map((service, index) => (
      <View
        key={`${service.name}-${index}`}
        style={styles.reschedulePricingBlock}
      >
        <AppText weight="medium" size={14} style={styles.reschedulePricingName}>
          {service.name}
        </AppText>
        <View style={styles.slotCompareWrap}>
          <View style={styles.slotCompareRail}>
            <View style={styles.slotCompareRadio} />
            <View style={styles.slotCompareRailLine} />
            <View style={styles.slotCompareRadioActive}>
              <View style={styles.slotCompareRadioDot} />
            </View>
          </View>
          <View style={styles.slotCompareContent}>
            <AppText weight="medium" size={12} style={styles.slotCompareLabel}>
              Old/Current slot
            </AppText>
            {service.oldSlots?.length ? (
              <BookedSlotCard slots={service.oldSlots} />
            ) : (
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
                  Booked slot
                </AppText>
                <AppText
                  weight="semibold"
                  size={16}
                  style={styles.slotBannerOutlinedValue}
                >
                  {service.oldSlot}
                </AppText>
              </View>
            )}
            {service.newSlots?.length ? (
              <BookedSlotCard slots={service.newSlots} filled />
            ) : (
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
                  Booked slot
                </AppText>
                <AppText
                  weight="semibold"
                  size={16}
                  style={styles.rescheduleSlotBannerValue}
                >
                  {service.newSlot}
                </AppText>
              </View>
            )}
            <AppText weight="medium" size={12} style={styles.slotCompareLabel}>
              New/Reschedule Slot
            </AppText>
          </View>
        </View>
        <View style={styles.priceSummaryRow}>
          <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
            Reschedule Charge
          </AppText>
          <AppText
            weight="regular"
            size={12}
            style={styles.refundBreakdownValue}
          >
            {service.rescheduleCharge}
          </AppText>
        </View>
        <View style={styles.priceSummaryRow}>
          <AppText weight="regular" size={12} style={styles.priceSummaryLabel}>
            Service Fee
          </AppText>
          <AppText
            weight="regular"
            size={12}
            style={styles.refundBreakdownValue}
          >
            {service.serviceFee}
          </AppText>
        </View>
        <View style={styles.priceSummaryRow}>
          <AppText
            weight="semibold"
            size={12}
            style={styles.reschedulePricingName}
          >
            {service.totalLabel}
          </AppText>
          <AppText weight="semibold" size={12} style={styles.priceSummaryPrice}>
            {service.totalValue}
          </AppText>
        </View>
      </View>
    ))}
  </SummaryDropdownCard>
);

export const CancellationInfoCard = ({
  expanded,
  onExpandedChange,
  isMonthly = false,
}: {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  isMonthly?: boolean;
}) => {
  const toggleExpanded = () => {
    onExpandedChange(!expanded);
  };

  // Single slot → One-Time policy; multiple slots → monthly-purchase policy.
  const sectionTitle = isMonthly
    ? CART_CANCELLATION_MONTHLY_PURCHASE_TITLE
    : CART_CANCELLATION_ONE_TIME_SERVICE_TITLE;
  const cancellationBullets = isMonthly
    ? CART_MONTHLY_CANCELLATION_POLICY_BULLETS
    : CART_CANCELLATION_POLICY_BULLETS;

  return (
    <View style={[styles.infoCard, styles.infoBlock]}>
      <Pressable
        onPress={toggleExpanded}
        style={({ pressed }) => [pressed && styles.infoCardPressed]}
      >
        <View style={styles.infoHeaderRow}>
          <AppText weight="semibold" size={14} style={styles.infoTitle}>
            Cancellation & Refund Policy
          </AppText>
          {expanded ? (
            <ArrowUpFaqIcon width={14} height={14} />
          ) : (
            <ArrowDownFaqIcon width={14} height={14} />
          )}
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.infoExpandedContent}>
          <View style={styles.infoDivider} />
          <AppText weight="semibold" size={12} style={styles.infoSectionTitle}>
            {sectionTitle}
          </AppText>

          <AppText weight="medium" size={10} style={styles.infoPolicyLabel}>
            {CART_CANCELLATION_POLICY_LABEL}
          </AppText>
          {cancellationBullets.map(text => (
            <PolicyBullet key={text} text={text} />
          ))}
        </View>
      ) : null}
    </View>
  );
};

export const RESCHEDULE_POLICY_ONE_TIME_TITLE = 'One-Time Service Bookings';
export const RESCHEDULE_POLICY_LABEL = 'Rescheduling Policy : ';
export const RESCHEDULE_POLICY_BULLETS = [
  'Rescheduling within the first 30 minutes after booking is free of charge.',
  'Rescheduling more than 2 hours before the scheduled service time is free of charge.',
  'Rescheduling requests made within 2 hours of the scheduled service time cannot be completed through the application. Please contact our support team for assistance.',
];

export const ReschedulePolicyCard = ({
  expanded,
  onExpandedChange,
}: {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
}) => {
  const toggleExpanded = () => {
    onExpandedChange(!expanded);
  };

  return (
    <View style={[styles.infoCard, styles.reschedulePolicyCard]}>
      <Pressable
        onPress={toggleExpanded}
        style={({ pressed }) => [pressed && styles.infoCardPressed]}
      >
        <View style={styles.infoHeaderRow}>
          <AppText weight="semibold" size={14} style={styles.infoTitle}>
            Reschedule Policy
          </AppText>
          <View style={styles.reschedulePolicyChip}>
            <ReschedulePolicyArrowIcon width={14} height={14} />
          </View>
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.infoExpandedContent}>
          <View style={styles.infoDivider} />
          <AppText weight="medium" size={12} style={styles.infoSectionTitle}>
            {RESCHEDULE_POLICY_ONE_TIME_TITLE}
          </AppText>
          <AppText weight="medium" size={10} style={styles.infoPolicyLabel}>
            {RESCHEDULE_POLICY_LABEL}
          </AppText>
          {RESCHEDULE_POLICY_BULLETS.map(text => (
            <PolicyBullet key={text} text={text} />
          ))}
        </View>
      ) : null}
    </View>
  );
};
