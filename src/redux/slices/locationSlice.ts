import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

type GetCustomerAddressPayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type CustomerAddressData = {
  addressType: string;
  apartmentOrVillaNo: string;
  streetName: string;
  buildingOrVillaName: string;
  landmark: string;
  formattedAddress: string;
  city: string;
  country: string;
  contactNumber: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
};

type AddCustomerAddressPayload = {
  data: CustomerAddressData;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type UpdateCustomerAddressPayload = {
  data: CustomerAddressData;
  id: string | number;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type DeleteCustomerAddressPayload = {
  id: string | number;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

interface LocationState {
  addCustomerAddressIsLoading: boolean;
  customerAddresses: any[];
  deleteCustomerAddressIsLoading: boolean;
  error: string;
  getCustomerAddressIsLoading: boolean;
  updateCustomerAddressIsLoading: boolean;
}

const initialState: LocationState = {
  addCustomerAddressIsLoading: false,
  customerAddresses: [],
  deleteCustomerAddressIsLoading: false,
  error: '',
  getCustomerAddressIsLoading: false,
  updateCustomerAddressIsLoading: false,
};

export const getCustomerAddressRequest: any = createAsyncThunk(
  'location/getCustomerAddressRequest',
  async (payload: GetCustomerAddressPayload | undefined, thunkAPI) => {
    try {
      const response: any = await APIKit().get(API_END_POINTS.getAddress);

      if (response?.status === 200) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return responseData?.data ?? [];
      }

      const message =
        response?.data?.message ?? 'Failed to fetch customer addresses';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const addCustomerAddressRequest: any = createAsyncThunk(
  'location/addCustomerAddressRequest',
  async (payload: AddCustomerAddressPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().post(
        API_END_POINTS.getAddress,
        payload.data,
      );

      if (response?.status === 200 || response?.status === 201) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message =
        response?.data?.message ?? 'Failed to add customer address';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const updateCustomerAddressRequest: any = createAsyncThunk(
  'location/updateCustomerAddressRequest',
  async (payload: UpdateCustomerAddressPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().put(
        `${API_END_POINTS.getAddress}/${payload.id}`,
        payload.data,
      );

      if (response?.status === 200 || response?.status === 201) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message =
        response?.data?.message ?? 'Failed to update customer address';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const deleteCustomerAddressRequest: any = createAsyncThunk(
  'location/deleteCustomerAddressRequest',
  async (payload: DeleteCustomerAddressPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().delete(
        `${API_END_POINTS.getAddress}/${payload.id}`,
      );

      if (response?.status === 200 || response?.status === 204) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message =
        response?.data?.message ?? 'Failed to delete customer address';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    resetLocationStates: state => {
      state.addCustomerAddressIsLoading = false;
      state.customerAddresses = [];
      state.deleteCustomerAddressIsLoading = false;
      state.error = '';
      state.getCustomerAddressIsLoading = false;
      state.updateCustomerAddressIsLoading = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getCustomerAddressRequest.pending, state => {
        state.error = '';
        state.getCustomerAddressIsLoading = true;
      })
      .addCase(getCustomerAddressRequest.fulfilled, (state, action) => {
        const responseData = action.payload;

        state.getCustomerAddressIsLoading = false;
        state.customerAddresses = Array.isArray(responseData)
          ? responseData
          : [];
      })
      .addCase(getCustomerAddressRequest.rejected, (state, action) => {
        state.getCustomerAddressIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch customer addresses';
      })
      .addCase(addCustomerAddressRequest.pending, state => {
        state.addCustomerAddressIsLoading = true;
        state.error = '';
      })
      .addCase(addCustomerAddressRequest.fulfilled, state => {
        state.addCustomerAddressIsLoading = false;
      })
      .addCase(addCustomerAddressRequest.rejected, (state, action) => {
        state.addCustomerAddressIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to add customer address';
      })
      .addCase(updateCustomerAddressRequest.pending, state => {
        state.error = '';
        state.updateCustomerAddressIsLoading = true;
      })
      .addCase(updateCustomerAddressRequest.fulfilled, state => {
        state.updateCustomerAddressIsLoading = false;
      })
      .addCase(updateCustomerAddressRequest.rejected, (state, action) => {
        state.updateCustomerAddressIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to update customer address';
      })
      .addCase(deleteCustomerAddressRequest.pending, state => {
        state.deleteCustomerAddressIsLoading = true;
        state.error = '';
      })
      .addCase(deleteCustomerAddressRequest.fulfilled, state => {
        state.deleteCustomerAddressIsLoading = false;
      })
      .addCase(deleteCustomerAddressRequest.rejected, (state, action) => {
        state.deleteCustomerAddressIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to delete customer address';
      });
  },
});

export const { resetLocationStates } = locationSlice.actions;

export default locationSlice.reducer;
