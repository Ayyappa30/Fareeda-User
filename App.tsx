import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { AppState, LogBox, StatusBar, StyleSheet, View } from 'react-native';
import RNBootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StripeProvider } from '@stripe/stripe-react-native';
import { STRIPE_PUBLISHABLE_KEY } from '@env';
import { persistor, store } from './src/redux/store';
import { navigationRef, RouteStack } from './src/routes';
import navigationServices from './src/routes/navigationServices';
import { STORAGE_KEYS } from './src/constants/storage';
import { getStorageValue } from './src/utility/asyncstorage';
import ToastMessage from './src/components/toastMessage';
import InternetChecker from './src/components/noInternet';
import AnimatedSplash from './src/components/animatedSplash';
import ForceUpdate from './src/components/forceUpdate';
import { checkForceUpdate, ForceUpdateState } from './src/utility/forceUpdate';
import { initPushNotifications } from './src/utility/pushNotifications';

LogBox.ignoreAllLogs();

const AppNavigator = ({
  initialRouteName,
  onReady,
}: {
  initialRouteName: string;
  onReady: () => void;
}) => {
  return (
    <NavigationContainer ref={navigationRef} onReady={onReady}>
      <RouteStack initialRouteName={initialRouteName} />
    </NavigationContainer>
  );
};

function App() {
  // null until the stored token is read — the navigator must mount ONCE with the
  // correct route. React Navigation only reads initialRouteName at mount, so we
  // wait for the async token check before rendering it (otherwise a cold resume
  // mounts at 'login' before the token loads and looks like a logout).
  const [initialRouteName, setInitialRouteName] = React.useState<string | null>(
    null,
  );

  useEffect(() => {
    routeSetup();
  }, []);

  const routeSetup = async () => {
    try {
      const token = (await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)) || '';
      setInitialRouteName(token ? 'userBottomTab' : 'login');
    } catch {
      setInitialRouteName('login');
    }
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    initPushNotifications().then(cleanup => {
      unsubscribe = cleanup;
    });

    return () => unsubscribe?.();
  }, []);

  // Store-version gate. Checked once at launch and again whenever the app
  // returns to the foreground, so coming back from the store clears the gate
  // without the user having to kill and relaunch.
  const [forceUpdateState, setForceUpdateState] =
    React.useState<ForceUpdateState>({ isNeeded: false, storeUrl: '' });

  useEffect(() => {
    let isActive = true;

    const runForceUpdateCheck = async () => {
      const state = await checkForceUpdate();

      if (isActive) {
        setForceUpdateState(state);
      }
    };

    runForceUpdateCheck();

    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') {
        runForceUpdateCheck();
      }
    });

    return () => {
      isActive = false;
      subscription.remove();
    };
  }, []);

  // The animated splash covers the app until its exit animation finishes.
  const [isSplashAnimating, setIsSplashAnimating] = React.useState(true);

  const handleSplashFinish = React.useCallback(() => {
    setIsSplashAnimating(false);
  }, []);

  // Hiding on the navigator's `onReady` — rather than as soon as the token is
  // read — means the first screen has actually rendered behind the splash.
  // Hiding earlier uncovered a blank frame between the splash and the UI.
  //
  // fade: false is deliberate. AnimatedSplash is already painting the identical
  // frame (same white, same logo, same size), so an instant swap is invisible;
  // a cross-fade would show the app briefly through the dissolving native view.
  const handleNavigationReady = React.useCallback(() => {
    navigationServices.onNavigatorReady();
    RNBootSplash.hide({ fade: false });
  }, []);

  // Keep the native splash visible until we know where to land.
  if (!initialRouteName) {
    return null;
  }

  return (
    <StripeProvider
      publishableKey={String(STRIPE_PUBLISHABLE_KEY)}
      merchantIdentifier="merchant.fareedacare" // required for Apple Pay
    >
      <Provider store={store}>
        <PersistGate persistor={persistor}>
          <SafeAreaProvider>
            <StatusBar
              // barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
              barStyle={'dark-content'}
              backgroundColor="#F2F2F2"
              translucent
            />
            <View style={styles.container}>
              <AppNavigator
                initialRouteName={initialRouteName}
                onReady={handleNavigationReady}
              />
            </View>
            <ToastMessage />
            <InternetChecker />
            <ForceUpdate
              visible={forceUpdateState.isNeeded}
              fallbackStoreUrl={forceUpdateState.storeUrl}
            />
            {isSplashAnimating ? (
              <AnimatedSplash onFinish={handleSplashFinish} />
            ) : null}
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
