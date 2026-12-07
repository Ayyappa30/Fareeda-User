import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  LayoutChangeEvent,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

import AppText from '../appText';
import Button from '../button';
import { COLORS } from '../../themes';
import {
  LOGO,
  headerLogo as HeaderLogo,
  callCallingDarkIcon as CallIcon,
} from '../../assets/svg';
import quotationCardPattern from '../../assets/quotation-card-pattern.png';
import { styles } from './styles';

export type QuotationLineItemColumn = {
  label: string;
  price: string;
};

export type QuotationSummaryItem = {
  id: string;
  name: string;
  amount: string;
  materialPrice?: string;
};

export type QuotationLineItem = {
  id: string;
  name: string;
  columns: QuotationLineItemColumn[];
};

const PATTERN_TILE_SIZE = 100;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface QuotationInvoiceCardProps {
  quoteNumber: string;
  status?: string;
  customerName: string;
  customerPhone: string;
  invoiceTime: string;
  invoiceDate: string;
  lineItems: QuotationLineItem[];
  /** One row per item in the price summary, with its material price beneath. */
  summaryItems: QuotationSummaryItem[];
  subtotal: string;
  /** "Free" or an amount. */
  serviceFee: string;
  /** Struck through beside the fee when it has been waived. */
  serviceFeeOriginal?: string;
  vatLabel: string;
  vatAmount: string;
  total: string;
  ctaLabel?: string;
  onPressCta?: () => void;
  /** Shown above the Call button; absent rather than a made-up fallback. */
  callNumber?: string;
  onPressCall?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const QuotationInvoiceCard: React.FC<QuotationInvoiceCardProps> = ({
  quoteNumber,
  status = 'Awaiting for payment',
  customerName,
  customerPhone,
  invoiceTime,
  invoiceDate,
  lineItems,
  summaryItems,
  subtotal,
  serviceFee,
  serviceFeeOriginal,
  vatLabel,
  vatAmount,
  total,
  ctaLabel = 'Confirm Slot & Pay',
  onPressCta,
  callNumber,
  onPressCall,
  containerStyle,
}) => {
  const [wrapperSize, setWrapperSize] = useState({
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  });

  const handleWrapperLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setWrapperSize({ width, height });
  };

  const columns = Math.ceil(wrapperSize.width / PATTERN_TILE_SIZE);
  const rows = Math.ceil(wrapperSize.height / PATTERN_TILE_SIZE);
  const tileCount = columns * rows;

  console.log('wrapperSize', quoteNumber);

  return (
    <View
      style={[styles.wrapper, containerStyle]}
      onLayout={handleWrapperLayout}
    >
      <View style={styles.backgroundPattern} pointerEvents="none">
        {Array.from({ length: tileCount }).map((_, index) => {
          const row = Math.floor(index / columns);
          const col = index % columns;

          return (
            <Image
              key={index}
              source={quotationCardPattern}
              style={[
                styles.backgroundPatternTile,
                {
                  left: col * PATTERN_TILE_SIZE,
                  top: row * PATTERN_TILE_SIZE,
                },
              ]}
            />
          );
        })}
      </View>
      <AppText
        weight="semibold"
        size={18}
        color={COLORS.white}
        style={styles.title}
      >
        Quotation Invoice
      </AppText>

      <View style={styles.card}>
        <View style={styles.logoRow}>
          <View style={styles.logoGroup}>
            <HeaderLogo width={101} height={22} />
          </View>
          <View style={styles.invoiceMeta}>
            <AppText
              weight="semibold"
              size={12}
              color={COLORS.liteBlack}
              style={styles.invoiceLabel}
            >
              INVOICE
            </AppText>
            <View style={styles.invoiceDateRow}>
              <AppText
                weight="regular"
                size={10}
                color={COLORS.grey1}
                style={styles.invoiceDateText}
              >
                {invoiceTime}
              </AppText>
              <View style={styles.invoiceDivider} />
              <AppText
                weight="regular"
                size={10}
                color={COLORS.grey1}
                style={styles.invoiceDateText}
              >
                {invoiceDate}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.bookedSlotBox}>
          <View style={styles.bookedSlotTopRow}>
            <AppText
              weight="medium"
              size={12}
              color={COLORS.borderGrey1}
              style={styles.quoteNumberText}
            >
              {quoteNumber}
            </AppText>
            <View style={styles.statusChip}>
              <AppText
                weight="regular"
                size={10}
                color={COLORS.liteBlack}
                style={styles.statusChipText}
              >
                {status}
              </AppText>
            </View>
          </View>
          <View style={styles.customerRow}>
            <AppText
              weight="medium"
              size={12}
              color={COLORS.white}
              style={styles.customerText}
            >
              {customerName}
            </AppText>
            <AppText
              weight="medium"
              size={12}
              color={COLORS.white}
              style={styles.customerText}
            >
              {customerPhone}
            </AppText>
          </View>
          {/* <View style={styles.bookedSlotDivider}>
            <View style={styles.bookedSlotBottomRow}>
              <AppText
                weight="regular"
                size={12}
                color={COLORS.white}
                style={styles.bookedSlotLabel}
              >
                Booked slot
              </AppText>
              <AppText
                weight="semibold"
                size={14}
                color={COLORS.white}
                style={styles.bookedSlotValue}
              >
                {bookedSlot}
              </AppText>
            </View>
          </View> */}
        </View>

        <View style={styles.lineItemsWrap}>
          {lineItems.map((item, index) => (
            <View key={item.id} style={styles.lineItem}>
              <AppText
                weight="medium"
                size={14}
                color={COLORS.liteBlack}
                style={styles.lineItemName}
              >
                {item.name}
              </AppText>
              <View
                style={[
                  styles.lineItemRow,
                  index === lineItems.length - 1 && styles.lineItemRowLast,
                ]}
              >
                <View style={styles.lineItemColumns}>
                  {item.columns.map((column, columnIndex) => (
                    <View key={columnIndex} style={styles.lineItemColumn}>
                      <AppText style={styles.lineItemColumnLabel}>
                        {column.label}
                      </AppText>
                      <AppText style={styles.lineItemColumnPrice}>
                        {column.price}
                      </AppText>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ))}

          <View style={styles.priceSummaryBox}>
            <View style={styles.priceSummaryHeader}>
              <AppText style={styles.priceSummaryLabel}>Price summary</AppText>
            </View>

            {summaryItems.map(item => (
              <View key={item.id} style={styles.summaryItem}>
                <View style={styles.summaryRow}>
                  <AppText style={styles.summaryItemName}>{item.name}</AppText>
                  <AppText style={styles.summaryItemAmount}>
                    {item.amount}
                  </AppText>
                </View>
                {item.materialPrice ? (
                  <View style={styles.summaryRow}>
                    <AppText style={styles.summaryMaterialLabel}>
                      + Material price
                    </AppText>
                    <AppText style={styles.summaryMaterialValue}>
                      {item.materialPrice}
                    </AppText>
                  </View>
                ) : null}
              </View>
            ))}

            <View style={styles.summaryRow}>
              <AppText style={styles.summaryLabel}>Sub total price</AppText>
              <AppText style={styles.summaryStrongValue}>{subtotal}</AppText>
            </View>

            <View style={styles.summaryRow}>
              <AppText style={styles.summaryLabel}>Service fee</AppText>
              <View style={styles.serviceFeeGroup}>
                {serviceFeeOriginal ? (
                  <AppText style={styles.serviceFeeStruck}>
                    {serviceFeeOriginal}
                  </AppText>
                ) : null}
                <AppText style={styles.serviceFeeValue}>{serviceFee}</AppText>
              </View>
            </View>

            <View style={styles.summaryRow}>
              <AppText style={styles.summaryLabel}>{vatLabel}</AppText>
              <AppText style={styles.vatValue}>{vatAmount}</AppText>
            </View>

            <View style={styles.summaryRow}>
              <AppText style={styles.totalLabel}>Total Price</AppText>
              <AppText style={styles.totalValue}>{total}</AppText>
            </View>
          </View>
        </View>

        {onPressCta ? (
          <Button
            label={ctaLabel}
            onPress={onPressCta}
            buttonStyle={styles.ctaButton}
            labelStyle={styles.ctaLabel}
          />
        ) : null}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerTextWrap}>
          <AppText
            weight="semibold"
            size={16}
            color={COLORS.white}
            style={styles.footerTitle}
          >
            Still have an confusion?
          </AppText>
          <AppText
            weight="regular"
            size={10}
            color={COLORS.white}
            style={styles.footerSubtitle}
          >
            Connect with us via phone call to get the better clarification
          </AppText>
          {callNumber ? (
            <AppText
              weight="medium"
              size={11}
              color={COLORS.white}
              style={styles.footerNumber}
              numberOfLines={1}
            >
              {callNumber}
            </AppText>
          ) : null}
        </View>
        <Pressable style={styles.callButton} onPress={onPressCall}>
          <AppText
            weight="regular"
            size={12}
            color={COLORS.black1}
            style={styles.callButtonText}
          >
            Call
          </AppText>
          <CallIcon width={14} height={14} />
        </Pressable>
      </View>
    </View>
  );
};

export default QuotationInvoiceCard;
