// core
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';

// custom component
import CustomDrawerContent from '../../components/drawer';

// routes
import screenPath from '../screenPath';

const Drawer = createDrawerNavigator();

const renderCustomDrawerContent = (props: any) => (
  <CustomDrawerContent {...props} />
);

const HomeDrawer: React.FC = () => (
  <Drawer.Navigator
    drawerContent={renderCustomDrawerContent}
    screenOptions={{ headerShown: false, swipeEnabled: false }}
  >
    {/* main */}
    {/* <Drawer.Screen name="home" component={screenPath.Home} />  */}

    {/* <Drawer.Screen name="notification" component={screenPath.Notification} /> */}
  </Drawer.Navigator>
);

export { HomeDrawer };
