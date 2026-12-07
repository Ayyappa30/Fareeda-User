import React from 'react';
import { View } from 'react-native';

import AppText from '../appText';
import {
  addressHome as HomeIcon,
  people as PeopleIcon,
  timer as TimerIcon,
} from '../../assets/svg';
import { styles } from './styles';

export interface ServiceAttributePillProps {
  /** e.g. "2 BHK" */
  propertyType: string;
  /** e.g. "3 staffs" */
  staff: string;
  /** e.g. "4 - Hour" */
  duration: string;
}

/**
 * The property / staff / duration row shown under a service name — used by the
 * slot sheet and the quotation booking details.
 */
const ServiceAttributePill: React.FC<ServiceAttributePillProps> = ({
  propertyType,
  staff,
  duration,
}) => (
  <View style={styles.pill}>
    <View style={[styles.cell, styles.cellDivider]}>
      <HomeIcon width={16} height={16} />
      <AppText numberOfLines={1} style={styles.text}>
        {propertyType}
      </AppText>
    </View>
    <View style={[styles.cell, styles.cellDivider]}>
      <PeopleIcon width={16} height={16} />
      <AppText numberOfLines={1} style={styles.text}>
        {staff}
      </AppText>
    </View>
    <View style={styles.cell}>
      <TimerIcon width={16} height={16} />
      <AppText numberOfLines={1} style={styles.text}>
        {duration}
      </AppText>
    </View>
  </View>
);

export default ServiceAttributePill;
