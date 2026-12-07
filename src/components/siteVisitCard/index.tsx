import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import AppText from '../appText';
import Button from '../button';
import { COLORS } from '../../themes';
import {
  calendarTwoIcon as CalendarIcon,
  clockOutlineIcon as ClockIcon,
  profileTwoUserIcon as ProfileIcon,
} from '../../assets/svg';
import { styles } from './styles';

export type SiteVisitStaffMember = {
  name: string;
  role: string;
};

export interface SiteVisitCardProps {
  status?: string;
  date: string;
  time: string;
  staff: SiteVisitStaffMember[];
  price: string;
  // Absent when the visit has no action available in its current state — the
  // CTA is left out entirely rather than shown disabled.
  ctaLabel?: string;
  onPressCta?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

const SiteVisitCard: React.FC<SiteVisitCardProps> = ({
  status = 'Waiting for confirmation',
  date,
  time,
  staff,
  price,
  ctaLabel,
  onPressCta,
  containerStyle,
}) => {
  return (
    <View style={[styles.wrapper, containerStyle]}>
      <View style={styles.header}>
        <AppText
          weight="semibold"
          size={14}
          color={COLORS.liteBlack}
          style={styles.title}
        >
          Site visit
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

      <View style={styles.body}>
        <View style={styles.row}>
          <View style={styles.rowLabelGroup}>
            <CalendarIcon width={14} height={14} />
            <AppText
              weight="regular"
              size={12}
              color={COLORS.textBlack}
              style={styles.rowLabel}
            >
              Date
            </AppText>
          </View>
          <AppText
            weight="semibold"
            size={14}
            color={COLORS.liteBlack}
            style={styles.rowValue}
          >
            {date}
          </AppText>
        </View>

        <View style={styles.row}>
          <View style={styles.rowLabelGroup}>
            <ClockIcon width={14} height={14} />
            <AppText
              weight="regular"
              size={12}
              color={COLORS.textBlack}
              style={styles.rowLabel}
            >
              Time
            </AppText>
          </View>
          <AppText
            weight="semibold"
            size={14}
            color={COLORS.liteBlack}
            style={styles.rowValue}
          >
            {time}
          </AppText>
        </View>

        <View style={[styles.row, styles.rowNoBorder]}>
          <AppText
            weight="medium"
            size={12}
            color={COLORS.textBlack}
            style={styles.priceLabel}
          >
            Price
          </AppText>
          <AppText
            weight="semibold"
            size={16}
            color={COLORS.liteBlack}
            style={styles.priceValue}
          >
            {price}
          </AppText>
        </View>

        {ctaLabel ? (
          <Button
            label={ctaLabel}
            onPress={onPressCta}
            buttonStyle={styles.ctaButton}
            labelStyle={styles.ctaButtonText}
          />
        ) : null}
      </View>
    </View>
  );
};

export default SiteVisitCard;
