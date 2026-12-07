import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

type GetServiceFullDetailsPayload = {
  serviceId: string | number;
  sourceSearch?: string;
  openedFromSuggestion?: boolean;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetServiceTopPerformersPayload = {
  serviceId: string | number;
  limit?: number;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

export type ServiceDetailsPackage = {
  id?: string | number;
  packageId?: string | number;
  servicePackageId?: string | number;
  serviceId?: string | number;
  categoryId?: string | number;
  categoryName?: string;
  title?: string;
  name?: string;
  packageName?: string;
  overview?: string;
  description?: string;
  shortDescription?: string;
  image?: string;
  imageUrl?: string;
  packageImage?: string;
  pricing?: {
    singlePrice?: {
      actualPrice?: number;
      ourPrice?: number;
    };
    variations?: Array<{
      actualPrice?: number;
      ourPrice?: number;
    }>;
  };
  startingPrice?: number;
  startingActualPrice?: number;
  price?: number;
  actualPrice?: number;
  originalPrice?: number;
  rating?: number;
  averageRating?: number | null;
  reviewCount?: number | null;
  isMostBooked?: boolean;
  mostBooked?: boolean;
  hasSubscription?: boolean;
  subscription?: boolean;
  monthSubscription?: boolean;
  category?: string;
  type?: string;
};

export type ServiceDetailsCategory = {
  categoryId?: string | number;
  categoryName?: string;
  categoryImage?: string | null;
  packages?: ServiceDetailsPackage[];
  status?: string;
};

type ServiceDetailsReason = {
  id?: string | number;
  title?: string;
  description?: string | null;
  service3Dimage?: string | null;
  status?: string;
  displayOrder?: number;
};

export type ServiceDetailsData = {
  serviceId?: string | number;
  id?: string | number;
  serviceName?: string;
  name?: string;
  title?: string;
  overview?: string;
  description?: string;
  serviceDescription?: string;
  serviceImage?: string;
  image?: string;
  imageUrl?: string;
  rating?: number;
  reviewCount?: number;
  startingPrice?: number;
  categories?: ServiceDetailsCategory[];
  whyChooseUs?: ServiceDetailsReason[];
  packages?: ServiceDetailsPackage[];
  subServices?: ServiceDetailsPackage[];
  servicePackages?: ServiceDetailsPackage[];
  averageRating?: number;
};

export type ServiceTopPerformer = {
  staffId: string | number;
  staffName?: string;
  image?: string;
  grade?: string;
  serviceId?: string | number;
  serviceName?: string;
  skill?: string;
  topPerformer?: boolean;
  averageRating?: number;
  completedJobsCount?: number;
};

interface ServiceState {
  error: string;
  getServiceFullDetailsIsLoading: boolean;
  getServiceTopPerformersIsLoading: boolean;
  serviceDetails: ServiceDetailsData | null;
  topPerformers: ServiceTopPerformer[];
}

const initialState: ServiceState = {
  error: '',
  getServiceFullDetailsIsLoading: false,
  getServiceTopPerformersIsLoading: false,
  serviceDetails: null,
  topPerformers: [],
};

const normalizeServiceDetails = (
  responseData: any,
): ServiceDetailsData | null => {
  const data = responseData?.data ?? responseData;

  if (Array.isArray(data)) {
    return data[0] ?? null;
  }

  return data ?? null;
};

const normalizeTopPerformers = (responseData: any): ServiceTopPerformer[] => {
  const data = responseData?.data ?? responseData;

  if (!Array.isArray(data)) {
    return [];
  }

  return data;
};

export const getServiceFullDetailsRequest: any = createAsyncThunk(
  'service/getServiceFullDetailsRequest',
  async (payload: GetServiceFullDetailsPayload, thunkAPI) => {
    try {
      const endpoint = API_END_POINTS.serviceFullDetails(payload.serviceId, {
        sourceSearch: payload.sourceSearch,
        openedFromSuggestion: payload.openedFromSuggestion,
      });
      const response: any = await APIKit().get(endpoint);

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        console.log('SERVICE_FULL_DETAILS_API_DATA ===>', responseData?.data);
        payload?.callBack?.(responseData);
        return normalizeServiceDetails(responseData);
      }

      const message =
        response?.data?.message ?? 'Failed to fetch service details';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Failed to fetch service details';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getServiceTopPerformersRequest: any = createAsyncThunk(
  'service/getServiceTopPerformersRequest',
  async (payload: GetServiceTopPerformersPayload, thunkAPI) => {
    try {
      const endpoint = API_END_POINTS.serviceTopPerformers(
        payload.serviceId,
        payload.limit ?? 10,
      );
      const response: any = await APIKit().get(endpoint);

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return normalizeTopPerformers(responseData);
      }

      const message =
        response?.data?.message ?? 'Failed to fetch top performers';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Failed to fetch top performers';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const serviceSlice = createSlice({
  name: 'service',
  initialState,
  reducers: {
    resetServiceStates: state => {
      state.error = '';
      state.getServiceFullDetailsIsLoading = false;
      state.getServiceTopPerformersIsLoading = false;
      state.serviceDetails = null;
      state.topPerformers = [];
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getServiceFullDetailsRequest.pending, state => {
        state.error = '';
        state.getServiceFullDetailsIsLoading = true;
        state.serviceDetails = null;
      })
      .addCase(getServiceFullDetailsRequest.fulfilled, (state, action) => {
        state.getServiceFullDetailsIsLoading = false;
        state.serviceDetails = action.payload ?? null;
      })
      .addCase(getServiceFullDetailsRequest.rejected, (state, action) => {
        state.getServiceFullDetailsIsLoading = false;
        state.serviceDetails = null;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch service details';
      })
      .addCase(getServiceTopPerformersRequest.pending, state => {
        state.getServiceTopPerformersIsLoading = true;
        state.topPerformers = [];
      })
      .addCase(getServiceTopPerformersRequest.fulfilled, (state, action) => {
        state.getServiceTopPerformersIsLoading = false;
        state.topPerformers = action.payload ?? [];
      })
      .addCase(getServiceTopPerformersRequest.rejected, state => {
        state.getServiceTopPerformersIsLoading = false;
        state.topPerformers = [];
      });
  },
});

export const { resetServiceStates } = serviceSlice.actions;

export default serviceSlice.reducer;
