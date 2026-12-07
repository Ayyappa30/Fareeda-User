import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import React from 'react';
import { BackHandler, View } from 'react-native';

import Home from '../../screens/home';
import Booking from '../../screens/booking';
import Menu from '../../screens/menu';
import FloatingBottomTabBar from './FloatingBottomTabBar';
import { styles } from './styles';
import type { BottomTabParamList } from '..';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const BottomTab: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const openMenu = React.useCallback(() => {
    setIsMenuOpen(true);
  }, []);
  const closeMenu = React.useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  // The menu is a custom in-tree overlay, not a native Modal or an RN drawer,
  // so nothing handles the Android back button for it. Without this the press
  // falls through to the OS, which finishes the Activity and closes the app.
  React.useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        closeMenu();
        return true;
      },
    );

    return () => subscription.remove();
  }, [isMenuOpen, closeMenu]);

  const renderTabBar = React.useCallback(
    (props: BottomTabBarProps) => (
      <FloatingBottomTabBar
        {...props}
        isMenuOpen={isMenuOpen}
        onMenuPress={openMenu}
      />
    ),
    [isMenuOpen, openMenu],
  );

  return (
    <View style={styles.navigatorWrap}>
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={renderTabBar}
      >
        <Tab.Screen name="home" component={Home} options={{ title: 'Home' }} />
        <Tab.Screen
          name="booking"
          component={Booking}
          options={{ title: 'Bookings' }}
        />
        <Tab.Screen name="menu" component={Menu} options={{ title: 'Menu' }} />
      </Tab.Navigator>
      {isMenuOpen ? (
        <View style={styles.drawerOverlay}>
          <Menu onClose={closeMenu} />
        </View>
      ) : null}
    </View>
  );
};

export default BottomTab;
