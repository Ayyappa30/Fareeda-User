import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { STORAGE_KEYS } from '../../constants/storage';
import {
  removeStorageValue,
  setStorageValue,
} from '../../utility/asyncstorage';

type UserDetails = {
  id?: string | number;
  name?: string;
  email?: string;
  mobile?: string;
  [key: string]: any;
};

interface AuthState {
  accessToken: string;
  authIsLoading: boolean;
  error: string;
  isAuthenticated: boolean;
  otpReferenceId: string;
  otpTimer: number;
  refreshToken: string;
  registrationToken: string;
  sendOtpIsLoading: boolean;
  userDetails: UserDetails | null;
  verifyOtpIsLoading: boolean;
}

type SendOtpPayload = {
  data: {
    countryCode: string;
    mobileNumber: string;
  };
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type VerifyOtpPayload = {
  data: {
    mobileNumber: string;
    otp: string;
    otpReferenceId: string;
  };
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type CreateProfilePayload = {
  data: {
    email: string;
    name: string;
    registrationToken: string;
  };
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetProfilePayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type UpdateProfilePayload = {
  data: {
    email: string;
    name: string;
  };
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

const initialState: AuthState = {
  accessToken: '',
  authIsLoading: false,
  error: '',
  isAuthenticated: false,
  otpReferenceId: '',
  otpTimer: 0,
  refreshToken: '',
  registrationToken: '',
  sendOtpIsLoading: false,
  userDetails: null,
  verifyOtpIsLoading: false,
};

const persistAuthState = async ({
  accessToken,
  refreshToken,
  userDetails,
}: {
  accessToken: string;
  refreshToken: string;
  userDetails: UserDetails | null;
}) => {
  await setStorageValue(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  await setStorageValue(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  if (userDetails?.id !== undefined && userDetails?.id !== null) {
    await setStorageValue(STORAGE_KEYS.USER_ID, String(userDetails.id));
  }
  await setStorageValue(STORAGE_KEYS.USER_DETAILS, JSON.stringify(userDetails));
};

const clearAuthStorage = async () => {
  await removeStorageValue(STORAGE_KEYS.ACCESS_TOKEN);
  await removeStorageValue(STORAGE_KEYS.REFRESH_TOKEN);
  await removeStorageValue(STORAGE_KEYS.USER_ID);
  await removeStorageValue(STORAGE_KEYS.USER_DETAILS);
};

export const sendOtpRequest: any = createAsyncThunk(
  'auth/sendOtpRequest',
  async (payload: SendOtpPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().post(
        API_END_POINTS.sendOtp,
        payload.data,
      );
      if (response?.status === 200) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message = response?.data?.message ?? 'Failed to send OTP';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const verifyOtpRequest: any = createAsyncThunk(
  'auth/verifyOtpRequest',
  async (payload: VerifyOtpPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().post(
        API_END_POINTS.verifyOtp,
        payload.data,
      );
      console.log('verifyOtpRequest response:', response);
      if (response?.status === 200) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message = response?.data?.message ?? 'Failed to verify OTP';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const createProfileRequest: any = createAsyncThunk(
  'auth/createProfileRequest',
  async (payload: CreateProfilePayload, thunkAPI) => {
    try {
      const response: any = await APIKit().post(
        API_END_POINTS.createProfile,
        payload.data,
      );
      console.log('createProfile response:', response);
      if (response?.status === 200) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message = response?.data?.message ?? 'Failed to create account';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getProfileRequest: any = createAsyncThunk(
  'auth/getProfileRequest',
  async (payload: GetProfilePayload | undefined, thunkAPI) => {
    try {
      const response: any = await APIKit().get(API_END_POINTS.getProfile);

      if (response?.status === 200) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message = response?.data?.message ?? 'Failed to fetch profile';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const updateProfileRequest: any = createAsyncThunk(
  'auth/updateProfileRequest',
  async (payload: UpdateProfilePayload, thunkAPI) => {
    try {
      const response: any = await APIKit(undefined, true).put(
        API_END_POINTS.updateProfile,
        payload.data,
      );

      if (response?.status === 200) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message = response?.data?.message ?? 'Failed to update profile';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const logoutRequest = createAsyncThunk(
  'auth/logoutRequest',
  async () => {
    await clearAuthStorage();
    return true;
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    resetAuthStates: state => {
      state.accessToken = '';
      state.authIsLoading = false;
      state.error = '';
      state.isAuthenticated = false;
      state.otpReferenceId = '';
      state.otpTimer = 0;
      state.refreshToken = '';
      state.registrationToken = '';
      state.sendOtpIsLoading = false;
      state.userDetails = null;
      state.verifyOtpIsLoading = false;
      clearAuthStorage();
    },
    updateAuthStates: (
      state,
      action: PayloadAction<{
        accessToken?: string;
        refreshToken?: string;
        userDetails?: UserDetails | null;
      }>,
    ) => {
      const accessToken = action.payload.accessToken ?? state.accessToken;
      const refreshToken = action.payload.refreshToken ?? state.refreshToken;
      const userDetails =
        action.payload.userDetails === undefined
          ? state.userDetails
          : action.payload.userDetails;

      state.accessToken = accessToken;
      state.isAuthenticated = Boolean(accessToken);
      state.refreshToken = refreshToken;
      state.userDetails = userDetails;

      if (accessToken) {
        persistAuthState({ accessToken, refreshToken, userDetails });
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(sendOtpRequest.pending, state => {
        state.authIsLoading = true;
        state.sendOtpIsLoading = true;
        state.error = '';
      })
      .addCase(sendOtpRequest.fulfilled, (state, action) => {
        state.authIsLoading = false;
        state.sendOtpIsLoading = false;
        state.otpReferenceId = action.payload?.otpReferenceId ?? '';
        state.otpTimer = action.payload?.expiresInSeconds ?? 0;
      })
      .addCase(sendOtpRequest.rejected, (state, action) => {
        state.authIsLoading = false;
        state.sendOtpIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to send OTP';
      })
      .addCase(verifyOtpRequest.pending, state => {
        state.authIsLoading = true;
        state.verifyOtpIsLoading = true;
        state.error = '';
      })
      .addCase(verifyOtpRequest.fulfilled, (state, action) => {
        const responseData = action.payload ?? {};
        const isNewUser = Boolean(responseData?.isNewUser);
        const accessToken = responseData?.accessToken ?? '';
        const refreshToken = responseData?.refreshToken ?? '';
        const userDetails = {
          email: responseData?.email,
          id: responseData?.userId,
          mobile: responseData?.mobileNumber,
          name: responseData?.name,
        };

        state.authIsLoading = false;
        state.verifyOtpIsLoading = false;
        state.registrationToken = isNewUser
          ? responseData?.registrationToken ?? ''
          : '';

        if (isNewUser) {
          state.accessToken = '';
          state.isAuthenticated = false;
          state.refreshToken = '';
          state.userDetails = null;
          return;
        }

        state.accessToken = accessToken;
        state.isAuthenticated = Boolean(accessToken);
        state.refreshToken = refreshToken;
        state.userDetails = userDetails;

        if (accessToken) {
          persistAuthState({ accessToken, refreshToken, userDetails });
        }
      })
      .addCase(verifyOtpRequest.rejected, (state, action) => {
        state.authIsLoading = false;
        state.verifyOtpIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to verify OTP';
      })
      .addCase(createProfileRequest.pending, state => {
        state.authIsLoading = true;
        state.error = '';
      })
      .addCase(createProfileRequest.fulfilled, (state, action) => {
        const responseData = action.payload ?? {};
        const accessToken = responseData?.accessToken ?? '';
        const refreshToken = responseData?.refreshToken ?? '';
        const userDetails = {
          email: responseData?.email,
          id: responseData?.userId,
          mobile: responseData?.mobileNumber,
          name: responseData?.name,
        };

        state.accessToken = accessToken;
        state.authIsLoading = false;
        state.isAuthenticated = Boolean(accessToken);
        state.refreshToken = refreshToken;
        state.registrationToken = '';
        state.userDetails = userDetails;

        if (accessToken) {
          persistAuthState({ accessToken, refreshToken, userDetails });
        }
      })
      .addCase(createProfileRequest.rejected, (state, action) => {
        state.authIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to create account';
      })
      .addCase(getProfileRequest.pending, state => {
        state.error = '';
      })
      .addCase(getProfileRequest.fulfilled, (state, action) => {
        const responseData = action.payload ?? {};
        const userDetails = {
          email: responseData?.email,
          id: responseData?.userId,
          mobile: responseData?.mobileNumber,
          name: responseData?.name,
          profileImage: responseData?.profileImage,
        };

        state.userDetails = userDetails;
        setStorageValue(STORAGE_KEYS.USER_DETAILS, JSON.stringify(userDetails));
      })
      .addCase(getProfileRequest.rejected, (state, action) => {
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch profile';
      })
      .addCase(updateProfileRequest.pending, state => {
        state.authIsLoading = true;
        state.error = '';
      })
      .addCase(updateProfileRequest.fulfilled, (state, action) => {
        const responseData = action.payload ?? {};
        const userDetails = {
          ...(state.userDetails ?? {}),
          email: responseData?.email,
          id: responseData?.userId,
          mobile: responseData?.mobileNumber,
          name: responseData?.name,
          profileImage: responseData?.profileImage,
        };

        state.authIsLoading = false;
        state.userDetails = userDetails;
        setStorageValue(STORAGE_KEYS.USER_DETAILS, JSON.stringify(userDetails));
      })
      .addCase(updateProfileRequest.rejected, (state, action) => {
        state.authIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to update profile';
      });
  },
});

export const { resetAuthStates, updateAuthStates } = authSlice.actions;

export default authSlice.reducer;
