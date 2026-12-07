import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText } from '../../components';
import { COLORS } from '../../themes';
import { styles } from './styles';
import { SafeAreaView } from 'react-native-safe-area-context';

const menuItems = [
  {
    id: 'profile',
    title: 'My Profile',
    subtitle: 'Manage your personal information',
  },
  {
    id: 'bookings',
    title: 'My Bookings',
    subtitle: 'View upcoming and past services',
  },
  {
    id: 'address',
    title: 'Saved Addresses',
    subtitle: 'Manage your home and service locations',
  },
  {
    id: 'payment',
    title: 'Payment Methods',
    subtitle: 'Cards, wallets and invoices',
  },
  {
    id: 'support',
    title: 'Help & Support',
    subtitle: 'Get help with bookings or account issues',
  },
];

const ProfileMenu: React.FC = () => {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.headerWrap}>
        <AppText weight="semibold" size={18} style={styles.titleBlack}>
          Menu
        </AppText>
      </View>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      ></ScrollView>
    </SafeAreaView>
  );
};

export default ProfileMenu;
