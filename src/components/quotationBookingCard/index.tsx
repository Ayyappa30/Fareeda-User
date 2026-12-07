import React from 'react';
import { Image, Pressable, View } from 'react-native';

import AppText from '../appText';
import StatusChip from '../statusChip';
import { QuoteListItem } from '../../redux/slices/quoteSlice';
import SlotConnector from '../../assets/quote-slot-connector.svg';
import quoteInvoiceIcon from '../../assets/quote-invoice-icon.png';
import { COLORS } from '../../themes';
import { styles } from './styles';

export interface QuotationBookingCardProps {
  quote: QuoteListItem;
  onPress: () => void;
}

const QuotationBookingCard: React.FC<QuotationBookingCardProps> = ({
  quote,
  onPress,
}) => {
  const slots = quote.slots ?? [];
  const items = quote.items ?? [];

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {/* Completed and cancelled bookings carry no slot to list, but still get
          the box so the card reads the same on every tab. */}
      {slots.length > 0 || quote.slotBadge ? (
        <View style={styles.slotBox}>
          <View style={styles.slotIconGroup}>
            <Image
              source={quoteInvoiceIcon}
              style={styles.slotIcon}
              resizeMode="contain"
            />
            <AppText style={styles.slotIconLabel}>Booked slot</AppText>
          </View>
          <View style={styles.slotList}>
            {slots.map((slot, index) => (
              <React.Fragment key={`${slot.date}-${slot.time}`}>
                {index > 0 && (
                  <SlotConnector
                    width={8}
                    height={14}
                    color={COLORS.black2}
                    style={styles.slotConnector}
                  />
                )}
                <View style={styles.slotRow}>
                  <View style={styles.slotDateBox}>
                    <AppText style={styles.slotDateText}>{slot.date}</AppText>
                    <AppText style={styles.slotDateText}>{slot.day}</AppText>
                  </View>
                  <AppText style={styles.slotTimeText}>{slot.time}</AppText>
                </View>
              </React.Fragment>
            ))}
            {quote.slotBadge ? (
              <View style={styles.slotBadge}>
                <AppText style={styles.slotBadgeText}>
                  {quote.slotBadge}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText style={styles.categoryTitle}>
            {quote.categoryTitle ?? quote.service}
          </AppText>
          {String(quote.status ?? '')
            .toUpperCase()
            .includes('IN_PROGRESS') ? (
            <StatusChip status={quote.status} />
          ) : null}
        </View>
        <View style={styles.bodyDetails}>
          <View style={styles.orderRow}>
            <AppText style={styles.orderNumber}>
              {quote.orderNumber ?? quote.quoteNumber}
            </AppText>
            {quote.price ? (
              <AppText style={styles.price}>{quote.price}</AppText>
            ) : null}
          </View>
          {items.map(item => (
            <View key={item} style={styles.itemRow}>
              <AppText style={styles.itemBullet}>{'•'}</AppText>
              <AppText style={styles.itemText}>{item}</AppText>
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
};

export default QuotationBookingCard;
