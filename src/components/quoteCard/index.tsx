import React from 'react';
import { Pressable, View } from 'react-native';

import AppText from '../appText';
import { COLORS } from '../../themes';
import { notificationBell as NotificationBellIcon } from '../../assets/svg';
import { QuoteListItem } from '../../redux/slices/quoteSlice';
import { styles } from './styles';

export interface QuoteCardProps {
  quote: QuoteListItem;
  onPress: () => void;
}

const QuoteCard: React.FC<QuoteCardProps> = ({ quote, onPress }) => {
  const hasUnreadMessages = !!quote.hasUnreadMessages;
  const unreadMessageCount = quote.unreadMessageCount ?? 0;

  return (
    <Pressable
      style={[styles.card, hasUnreadMessages && styles.cardUnread]}
      onPress={onPress}
    >
      <View style={styles.cardTopRow}>
        <AppText
          weight="semibold"
          size={14}
          color={COLORS.liteBlack}
          style={styles.quoteNumber}
        >
          {quote.quoteNumber}
        </AppText>
        <View style={styles.cardMetaRow}>
          {hasUnreadMessages ? (
            <View style={styles.unreadBadge}>
              <AppText
                weight="semibold"
                size={10}
                color={COLORS.white}
                style={styles.unreadBadgeText}
              >
                {unreadMessageCount}
              </AppText>
            </View>
          ) : null}
          <View style={styles.statusChip}>
            <AppText
              weight="regular"
              size={10}
              color={COLORS.liteBlack}
              style={styles.statusChipText}
            >
              {quote.status}
            </AppText>
          </View>
        </View>
      </View>
      <View style={styles.cardBottomRow}>
        <View style={styles.cardMetaRow}>
          {/* <View style={styles.cardMetaItem}> */}
          <AppText
            weight="regular"
            size={12}
            color={COLORS.textBlack}
            style={styles.cardMetaText}
          >
            {quote.service}
          </AppText>
          {/* </View> */}
        </View>
        {/* {quote.status === 'New' ? (
          <NotificationBellIcon width={15} height={15} />
        ) : null} */}
      </View>
    </Pressable>
  );
};

export default QuoteCard;
