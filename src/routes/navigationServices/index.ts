// core
import { CommonActions, createNavigationContainerRef } from '@react-navigation/native';
// Type-only — erased before bundling, so this doesn't create a runtime
// circular dependency with routes/index.tsx (which imports the ref value
// below, not a type).
import type { RootStackParamList } from '../index';

type Params = {[key: string]: any};

// The canonical ref — `src/routes/index.tsx` re-exports this same instance
// for `<NavigationContainer ref={navigationRef}>` in App.tsx (rather than
// each creating its own separate `createNavigationContainerRef()`, which is
// what used to happen here: a ref never attached to anything, so
// `isReady()` was always false and every call through this service was
// silently dropped, not just at launch).
const navigationRef = createNavigationContainerRef<RootStackParamList>();

// A notification tapped while the app is still launching (killed-state tap)
// fires the push listeners before NavigationContainer has mounted —
// isReady() is false and the call used to be dropped silently. The most
// recent dropped call is replayed once onNavigatorReady() runs (see App.tsx).
let pendingNavigation: (() => void) | null = null;

function navigate(name: string, params?: Params) {
  console.log('NAVIGATION_SERVICE_NAVIGATE ===>', {
    name,
    params,
    isReady: navigationRef.isReady(),
  });
  if (navigationRef.isReady()) {
    navigationRef.navigate(name as any, params as any);
  } else {
    console.log(
      'NAVIGATION_SERVICE_NAVIGATE_QUEUED ===> navigator not ready yet, will replay once ready',
    );
    pendingNavigation = () => navigationRef.navigate(name as any, params as any);
  }
}

function navigateAndReset(name: string, params?: Params) {
  console.log('NAVIGATION_SERVICE_NAVIGATE_AND_RESET ===>', {
    name,
    params,
    isReady: navigationRef.isReady(),
  });
  if (navigationRef.isReady()) {
    navigationRef.resetRoot({
      index: 0,
      routes: [{name, params}],
    });
  } else {
    console.log(
      'NAVIGATION_SERVICE_NAVIGATE_AND_RESET_QUEUED ===> navigator not ready yet, will replay once ready',
    );
    pendingNavigation = () =>
      navigationRef.resetRoot({
        index: 0,
        routes: [{name, params}],
      });
  }
}

/** For landing on a notification's target screen right after login — resets
 * the stack to [Home, target] instead of pushing on top of login/OTP, so
 * the back button returns to Home rather than back into the auth flow. */
function navigateFromAuthTo(name: string, params?: Params) {
  const routes = [
    { name: 'userBottomTab', params: { screen: 'home' } },
    { name, params },
  ];
  console.log('NAVIGATION_SERVICE_NAVIGATE_FROM_AUTH_TO ===>', {
    name,
    params,
    isReady: navigationRef.isReady(),
  });
  if (navigationRef.isReady()) {
    navigationRef.resetRoot({ index: 1, routes: routes as any });
  } else {
    console.log(
      'NAVIGATION_SERVICE_NAVIGATE_FROM_AUTH_TO_QUEUED ===> navigator not ready yet, will replay once ready',
    );
    pendingNavigation = () =>
      navigationRef.resetRoot({ index: 1, routes: routes as any });
  }
}

/** Called once from App.tsx's NavigationContainer onReady. */
function onNavigatorReady() {
  if (pendingNavigation) {
    console.log('NAVIGATION_SERVICE_REPLAYING_QUEUED_NAVIGATION');
    const run = pendingNavigation;
    pendingNavigation = null;
    run();
  }
}

function goBack() {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.goBack());
  }
}

export default {
  navigationRef,
  navigate,
  navigateAndReset,
  navigateFromAuthTo,
  goBack,
  onNavigatorReady,
};
