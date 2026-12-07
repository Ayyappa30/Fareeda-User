// core
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, type Action } from '@reduxjs/toolkit';
import { persistReducer } from 'redux-persist';

// slice
import authSlice, { resetAuthStates } from './slices/authSlice';
import bookingSlice from './slices/bookingSlice';
import cartSlice from './slices/cartSlice';
import commonSlice from './slices/commonSlice';
import homeSlice from './slices/homeSlice';
import locationSlice from './slices/locationSlice';
import notificationSlice from './slices/notificationSlice';
import packageSlice from './slices/packageSlice';
import quoteSlice from './slices/quoteSlice';
import searchSlice from './slices/searchSlice';
import serviceSlice from './slices/serviceSlice';

// The cart is blacklisted at the root (server state must always be refetched),
// so the logged-out cart gets its own nested persist covering `guestItems`
// only. This is what carries a guest cart across the login round-trip.
const cartPersistConfig = {
  key: 'cart',
  storage: AsyncStorage,
  whitelist: ['guestItems'],
};

const combinedReducer = combineReducers({
  auth: authSlice,
  booking: bookingSlice,
  cart: persistReducer(cartPersistConfig, cartSlice),
  common: commonSlice,
  home: homeSlice,
  location: locationSlice,
  // History and the on/off preference are server-backed (GET/PUT
  // notification-preferences, GET notifications) per the API guide, so
  // there's nothing here worth persisting locally — same as auth/common/etc.
  notification: notificationSlice,
  package: packageSlice,
  quote: quoteSlice,
  search: searchSlice,
  service: serviceSlice,
});

// Logging out must clear EVERY slice, not just `auth`. resetAuthStates only
// touches the auth slice, so booking details, cart, search and package data
// from the previous session stayed in memory — visible to the next user until
// the app was fully restarted. Passing `undefined` makes each reducer return
// its own initial state, so no slice can be forgotten here as new ones are
// added. `_persist` is owned by the persistReducer wrapping this in store.ts,
// so it is unaffected.
const rootReducer: typeof combinedReducer = (state, action: Action) => {
  if (action.type === resetAuthStates.type) {
    return combinedReducer(undefined, action);
  }

  return combinedReducer(state, action);
};

export type RootState = ReturnType<typeof combinedReducer>;
export default rootReducer;
