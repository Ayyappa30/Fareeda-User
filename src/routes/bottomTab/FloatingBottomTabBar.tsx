import React from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '../../components';
import {
  activeBookings,
  activeHome,
  activeMenu,
  inAcitveBookings,
  inActiveMenu,
  inactiveHome,
} from '../../assets/svg';
import { styles } from './styles';

type FloatingBottomTabBarProps = BottomTabBarProps & {
  isMenuOpen?: boolean;
  onMenuPress?: () => void;
};

type FloatingTabItemProps = {
  routeName: string;
  label: string;
  isFocused: boolean;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const TAB_ANIMATION_DURATION = 280;

const iconByRoute = (routeName: string, active: boolean) => {
  if (routeName === 'home') {
    const Icon = active ? activeHome : inactiveHome;
    return <Icon width={20} height={20} />;
  }
  if (routeName === 'booking') {
    const Icon = active ? activeBookings : inAcitveBookings;
    return <Icon width={20} height={20} />;
  }
  const Icon = active ? activeMenu : inActiveMenu;
  return <Icon width={20} height={20} />;
};

const FloatingTabItem: React.FC<FloatingTabItemProps> = ({
  routeName,
  label,
  isFocused,
  onPress,
}) => {
  const progress = React.useRef(new Animated.Value(isFocused ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(progress, {
      toValue: isFocused ? 1 : 0,
      duration: TAB_ANIMATION_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isFocused, progress]);

  const animatedTabStyle = {
    flex: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.9],
    }),
    backgroundColor: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [styles.inactiveTabColor.color, styles.activeTabColor.color],
    }),
    borderColor: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [
        styles.inactiveTabBorder.color,
        styles.activeTabColor.color,
      ],
    }),
  };
  const animatedLabelStyle = {
    opacity: progress,
    maxWidth: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 72],
    }),
    marginLeft: progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 8],
    }),
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      style={[styles.tabItem, animatedTabStyle]}
    >
      {iconByRoute(routeName, isFocused)}
      <Animated.View style={[styles.tabLabelWrap, animatedLabelStyle]}>
        <AppText weight="medium" size={12} style={styles.tabLabelActive}>
          {label}
        </AppText>
      </Animated.View>
    </AnimatedPressable>
  );
};

const FloatingBottomTabBar: React.FC<FloatingBottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
  isMenuOpen = false,
  onMenuPress,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.floatingBarWrap, { bottom: insets.bottom + 12 }]}>
      <View style={styles.floatingBar}>
        {state.routes.map((route, index) => {
          const isFocused =
            route.name === 'menu' ? isMenuOpen : state.index === index;
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : (options as BottomTabNavigationOptions).title || route.name;

          const onPress = () => {
            if (route.name === 'menu') {
              onMenuPress?.();
              return;
            }

            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <FloatingTabItem
              key={route.key}
              routeName={route.name}
              label={label}
              isFocused={isFocused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
};

export default FloatingBottomTabBar;
