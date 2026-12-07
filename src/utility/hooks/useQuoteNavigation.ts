import React from 'react';
import { useNavigation } from '@react-navigation/native';

import { STORAGE_KEYS } from '../../constants/storage';
import { NavigationProp } from '../../routes';
import { getStorageValue } from '../asyncstorage';

// "Get a Quote" is reachable while logged out, but the Quotes screen is
// user-scoped. `auth` is blacklisted from redux-persist, so the stored token —
// not state.auth — is what survives a restart and decides where to land.
export const useQuoteNavigation = (serviceId?: number | string | null) => {
  const navigation = useNavigation<NavigationProp>();

  return React.useCallback(async () => {
    const accessToken = (
      await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)
    )?.trim();

    // A card shown inside a service or package already knows which service the
    // quote is for; the generic home card leaves the dropdown to the customer.
    const numericServiceId = Number(serviceId);
    const params = Number.isFinite(numericServiceId)
      ? { serviceId: numericServiceId }
      : { preselectService: false };

    if (accessToken) {
      navigation.navigate('createQuote', params);
      return;
    }

    navigation.navigate('login', {
      returnTo: { screen: 'createQuote', params },
    });
  }, [navigation, serviceId]);
};
