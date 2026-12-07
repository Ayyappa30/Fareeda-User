import { BASE_API_URL } from '@env';
import VersionCheck from 'react-native-version-check';

export interface ForceUpdateState {
  isNeeded: boolean;
  storeUrl: string;
}

const NO_UPDATE: ForceUpdateState = { isNeeded: false, storeUrl: '' };

/**
 * Only the production API points at the app that's actually published — every
 * other environment (dev, test, stage) runs the same package id against
 * whatever the store happens to have live, which is exactly what triggered
 * this: publishing a Play Store release made a test-environment build think
 * it was out of date too.
 */
const PRODUCTION_API_URL = 'https://app.fareedacare.com/api';

const isProductionEnvironment = () =>
  String(BASE_API_URL ?? '').replace(/\/+$/, '') === PRODUCTION_API_URL;

/**
 * Compares the installed version against the one published on the App Store /
 * Play Store.
 *
 * Any failure — offline, the app not published yet, a store lookup that returns
 * nothing — resolves to "no update needed". Blocking the app on a check that
 * could not complete would lock users out of a perfectly good build.
 */
export const checkForceUpdate = async (): Promise<ForceUpdateState> => {
  const isProduction = isProductionEnvironment();
  // console.error, not console.log: release/production bundles strip every
  // console.log (babel.config.js, finding C-10) but keep console.error, and
  // this needs to be visible in exactly the release/UAT build it's gating.
  console.error('FORCE_UPDATE_ENV_CHECK ===>', {
    BASE_API_URL,
    PRODUCTION_API_URL,
    isProduction,
  });

  if (!isProduction) {
    return NO_UPDATE;
  }

  try {
    const updateNeeded = await VersionCheck.needUpdate();
    console.error('FORCE_UPDATE_RESPONSE ===>', JSON.stringify(updateNeeded));

    if (!updateNeeded?.isNeeded) {
      return NO_UPDATE;
    }

    // needUpdate() does not always carry storeUrl (it is absent when the
    // version came from a cached lookup), and the gate is useless without a
    // link to update from, so fall back to building the URL directly.
    const storeUrl =
      updateNeeded.storeUrl || (await VersionCheck.getStoreUrl()) || '';

    if (!storeUrl) {
      return NO_UPDATE;
    }

    return { isNeeded: true, storeUrl };
  } catch (error) {
    console.error('FORCE_UPDATE_ERROR ===>', error);
    return NO_UPDATE;
  }
};
