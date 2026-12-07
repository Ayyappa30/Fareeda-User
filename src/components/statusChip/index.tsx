import React from 'react';
import { View } from 'react-native';

import AppText from '../appText';
import { COLORS } from '../../themes';
import { styles } from './styles';

/** Maps a booking / slot status to its chip label + colors (from Figma). */
export const getStatusChipInfo = (status?: string) => {
  const normalized = String(status ?? '').toUpperCase();

  if (normalized.includes('COMPLETE')) {
    return {
      label: 'Completed',
      backgroundColor: COLORS.statusGreen,
      textColor: COLORS.white,
    };
  }

  if (normalized.includes('CANCEL')) {
    return {
      label: 'Cancelled',
      backgroundColor: COLORS.statusRed,
      textColor: COLORS.white,
    };
  }

  if (normalized.includes('IN_PROGRESS')) {
    return {
      label: 'In Progress',
      backgroundColor: COLORS.backgroundGrey,
      textColor: COLORS.darkGrey,
    };
  }

  // Everything else (UPCOMING / confirmed) → neutral grey.
  return {
    label: 'Upcoming',
    backgroundColor: COLORS.backgroundGrey,
    textColor: COLORS.darkGrey,
  };
};

export interface StatusChipProps {
  status?: string;
}

const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const chip = getStatusChipInfo(status);

  return (
    <View style={[styles.statusChip, { backgroundColor: chip.backgroundColor }]}>
      <AppText
        weight="regular"
        size={12}
        color={chip.textColor}
        style={styles.statusChipText}
      >
        {chip.label}
      </AppText>
    </View>
  );
};

export default StatusChip;
