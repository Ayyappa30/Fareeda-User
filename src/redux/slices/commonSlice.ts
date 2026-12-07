import axios from 'axios';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { STORAGE_KEYS } from '../../constants/storage';
import { LatLngPoint } from '../../types/liveTracking';
import {
  getStorageValue,
  removeStorageValue,
  setStorageValue,
} from '../../utility/asyncstorage';
import { decodePolyline } from '../../utility/mapPolyline';
import { getGoogleMapsApiKey } from '../../utility/googleMapsConfig';
import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

const GOOGLE_DIRECTIONS_API_URL =
  'https://maps.googleapis.com/maps/api/directions/json';
const DEFAULT_INITIAL_ROUTE = 'userBottomTab';

type UserDetails = {
  id?: string | number;
  name?: string;
  email?: string;
  mobile?: string;
  [key: string]: any;
};

// const initialState: CommonState = {
//   accessToken: '',
//   authIsLoading: false,
//   initialRouteName: DEFAULT_INITIAL_ROUTE,
//   isAppLockEnabled: false,
//   isAuthenticated: false,
//   isHydrated: false,
//   userDetails: null,
// };

export const bootstrapAuth = createAsyncThunk(
  'common/bootstrapAuth',
  async () => {
    const accessToken =
      (await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN)) || '';
    const userDetailsRaw = await getStorageValue(STORAGE_KEYS.USER_DETAILS);

    return {
      accessToken,
      userDetails: userDetailsRaw ? JSON.parse(userDetailsRaw) : null,
    };
  },
);

export const logoutRequest = createAsyncThunk('common/logout', async () => {
  await removeStorageValue(STORAGE_KEYS.ACCESS_TOKEN);
  await removeStorageValue(STORAGE_KEYS.USER_DETAILS);

  return true;
});

export const getRouteCoordinates: any = createAsyncThunk(
  'common/getRouteCoordinates',
  async (
    payload: {
      data: {
        destination: LatLngPoint;
        origin: LatLngPoint;
      };
      callBack?: (response: LatLngPoint[]) => void;
      errCallBack?: (response: any) => void;
    },
    thunkAPI,
  ) => {
    try {
      const googleMapsApiKey = await getGoogleMapsApiKey();

      const directionsResponse = await axios.get(GOOGLE_DIRECTIONS_API_URL, {
        params: {
          destination: `${payload.data.destination.latitude},${payload.data.destination.longitude}`,
          key: googleMapsApiKey,
          mode: 'driving',
          origin: `${payload.data.origin.latitude},${payload.data.origin.longitude}`,
        },
        timeout: 30000,
      });

      const route = directionsResponse?.data?.routes?.[0];
      const routeSteps = route?.legs?.[0]?.steps ?? [];

      if (!routeSteps.length) {
        throw new Error('No road route returned from Google Directions API.');
      }

      const routeCoordinates = routeSteps.flatMap(
        (step: { polyline?: { points?: string } }) =>
          step?.polyline?.points ? decodePolyline(step.polyline.points) : [],
      );

      if (!routeCoordinates.length) {
        throw new Error(
          'Google returned a route, but no step coordinates were available.',
        );
      }

      payload.callBack?.(routeCoordinates);
      return routeCoordinates;
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);
export const dummyApi: any = createAsyncThunk(
  'getAllDummyData',
  async (
    data: {
      query: any;
      callBack: (response: any) => void;
      errCallBack: (response: any) => void;
    },
    thunkAPI,
  ) => {
    try {
      const response: any = await APIKit().get(`${API_END_POINTS.DummyAPi}`);
      if (response?.status === 200 || response?.status === 201) {
        console.log('response', response);
        return response.data;
      }
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error?.message ?? 'Unknown error');
    }
  },
);

// Define the initial state
interface CommonState {
  isLoading: boolean;
  role: string;
  isAppLockEnabled: boolean;
  dropDownOptions: any;
  collectionCenters: any;
  dummyData: any[];
}

const initialState: any = {
  isLoading: false,
  role: '',
  isAppLockEnabled: false,
  dropDownOptions: null,
  collectionCenters: [],
  dummyData: [],
  accessToken: '',
  authIsLoading: false,
  initialRouteName: DEFAULT_INITIAL_ROUTE,
  isAuthenticated: false,
  isHydrated: false,
  userDetails: null,
};

// Slice
const commonSlice = createSlice({
  name: 'common',
  initialState,
  reducers: {
    resetAuthStates: state => {
      state.accessToken = '';
      state.authIsLoading = false;
      state.initialRouteName = DEFAULT_INITIAL_ROUTE;
      state.isAuthenticated = false;
      state.userDetails = null;
      void removeStorageValue(STORAGE_KEYS.ACCESS_TOKEN);
      void removeStorageValue(STORAGE_KEYS.USER_DETAILS);
    },
    updateAppLockStatus: (state, action: PayloadAction<boolean>) => {
      state.isAppLockEnabled = action.payload;
    },
    updateInitialRouteName: (state, action: PayloadAction<string>) => {
      state.initialRouteName = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(dummyApi.pending, state => {
        state.isLoading = true;
      })
      .addCase(dummyApi.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dummyData = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(dummyApi.rejected, state => {
        state.isLoading = false;
      });
  },
});

export const { resetAuthStates, updateAppLockStatus, updateInitialRouteName } =
  commonSlice.actions;

export default commonSlice.reducer;
