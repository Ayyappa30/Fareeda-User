import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import AppText from '../appText';
import { COLORS } from '../../themes';
import { styles } from './styles';

interface ChatBubbleProps {
  text: string;
  /** Sent time, shown under the text as in any messaging app. */
  time?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const BubbleTime: React.FC<{ time?: string }> = ({ time }) =>
  time ? (
    <AppText
      weight="regular"
      size={9}
      color={COLORS.suggestText}
      style={styles.bubbleTime}
    >
      {time}
    </AppText>
  ) : null;

export const ReceiverMessage: React.FC<ChatBubbleProps> = ({
  text,
  time,
  containerStyle,
}) => (
  <View style={[styles.receiverRow, containerStyle]}>
    <View style={styles.receiverBubble}>
      <AppText
        weight="regular"
        size={12}
        color={COLORS.black1}
        style={styles.bubbleText}
      >
        {text}
      </AppText>
      <BubbleTime time={time} />
    </View>
  </View>
);

export const SenderMessage: React.FC<ChatBubbleProps> = ({
  text,
  time,
  containerStyle,
}) => (
  <View style={[styles.senderRow, containerStyle]}>
    <View style={styles.senderBubble}>
      <AppText
        weight="regular"
        size={12}
        color={COLORS.black1}
        style={styles.bubbleText}
      >
        {text}
      </AppText>
      <BubbleTime time={time} />
    </View>
  </View>
);

/**
 * A SYSTEM event — a slot chosen, a quotation edited — shown as a centred chip
 * between the rails rather than as a message from either side.
 */
export const ChatSystemNotice: React.FC<{ text: string; time?: string }> = ({
  text,
  time,
}) => (
  <View style={styles.dayDividerRow}>
    <View style={styles.dayDividerLine} />
    <View style={styles.systemChip}>
      <AppText
        weight="regular"
        size={11}
        color={COLORS.primary}
        style={styles.systemChipText}
      >
        {text}
      </AppText>
      {time ? (
        <AppText
          weight="regular"
          size={9}
          color={COLORS.suggestText}
          style={styles.systemChipTime}
        >
          {time}
        </AppText>
      ) : null}
    </View>
    <View style={styles.dayDividerLine} />
  </View>
);

/** "──── Today ────" separator between messages from different days. */
export const ChatDayDivider: React.FC<{ label: string }> = ({ label }) => (
  <View style={styles.dayDividerRow}>
    <View style={styles.dayDividerLine} />
    <AppText
      weight="regular"
      size={10}
      color={COLORS.suggestText}
      style={styles.dayDividerLabel}
    >
      {label}
    </AppText>
    <View style={styles.dayDividerLine} />
  </View>
);
