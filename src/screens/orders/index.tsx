import React from 'react';
import { View } from 'react-native';

import { AppText } from '../../components';
import { styles } from './styles';

const Orders: React.FC = () => {
  return (
    <View style={styles.container}>
      <AppText weight="semibold" size={24} style={styles.title}>
        Orders
      </AppText>
      <AppText size={14} style={styles.subtitle}>
        Orders page content goes here.
      </AppText>
    </View>
  );
};

export default Orders;
