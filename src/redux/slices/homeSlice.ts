import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

type HomeListPayload = {
  limit?: number;
  page?: number;
  size?: number;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

export type FeaturedCategory = {
  categoryId: number;
  serviceId: number | null;
  categoryName: string;
  categoryImage: string;
};

export type FeaturedService = {
  serviceId: number;
  serviceName: string;
  serviceImage: string;
  homeService3DImage: string | null;
  mostBooked?: boolean;
  monthlySubscription?: boolean;
  subscription?: boolean;
  monthSubscription?: boolean;
  hasSubscription?: boolean;
  showInFeatured?: boolean;
  rating: number;
  reviewCount: number;
  actualPrice?: number;
  startingPrice: number;
  packageCount: number;
  packageId?: number;
  packageName?: string;
  description?: string;
  image?: string;
  categoryId?: number;
  categoryName?: string;
  categoryImage?: string | null;
  bookedCount?: number | null;
  latestBookingId?: number;
  latestOrderNumber?: string;
  lastBookedAt?: string;
  averageRating: number;
};

interface HomeState {
  error: string;
  exploreServices: FeaturedService[];
  featuredCategories: FeaturedCategory[];
  featuredServices: FeaturedService[];
  featuredServicesTotalElements: number;
  featuredServicesPage: number;
  featuredServicesSize: number;
  recentBookings: FeaturedService[];
  recentBookingsTotalElements: number;
  recentBookingsPage: number;
  recentBookingsSize: number;
  mostBookedServices: FeaturedService[];
  mostBookedTotalElements: number;
  mostBookedPage: number;
  mostBookedSize: number;
  getExploreServicesIsLoading: boolean;
  getFeaturedCategoriesIsLoading: boolean;
  getFeaturedServicesIsLoading: boolean;
  getRecentBookingsIsLoading: boolean;
  getMostBookedIsLoading: boolean;
}

const initialState: HomeState = {
  error: '',
  exploreServices: [],
  featuredCategories: [],
  featuredServices: [],
  featuredServicesTotalElements: 0,
  featuredServicesPage: 0,
  featuredServicesSize: 10,
  recentBookings: [],
  recentBookingsTotalElements: 0,
  recentBookingsPage: 0,
  recentBookingsSize: 10,
  mostBookedServices: [],
  mostBookedTotalElements: 0,
  mostBookedPage: 0,
  mostBookedSize: 10,
  getExploreServicesIsLoading: false,
  getFeaturedCategoriesIsLoading: false,
  getFeaturedServicesIsLoading: false,
  getRecentBookingsIsLoading: false,
  getMostBookedIsLoading: false,
};

const logApiResult = (endpoint: string, response: any) => {
  console.log(`curl -X GET "${endpoint}"`);
  console.log(response);
};

const getResponseItems = (responseData: any) => {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData?.data)) {
    return responseData.data;
  }

  if (Array.isArray(responseData?.data?.data)) {
    return responseData.data.data;
  }

  if (Array.isArray(responseData?.packages)) {
    return responseData.packages;
  }

  if (Array.isArray(responseData?.data?.packages)) {
    return responseData.data.packages;
  }

  return [];
};

const mapFeaturedServiceResponse = (item: any): FeaturedService => {
  const serviceId = Number(item?.serviceId ?? item?.packageId ?? 0);
  const serviceName = String(
    item?.serviceName ?? item?.packageName ?? item?.name ?? '',
  );

  return {
    serviceId,
    serviceName,
    serviceImage: String(item?.serviceImage ?? item?.image ?? ''),
    homeService3DImage: item?.homeService3DImage ?? null,
    mostBooked: Boolean(item?.mostBooked),
    monthlySubscription: Boolean(item?.monthlySubscription),
    subscription: Boolean(item?.subscription),
    monthSubscription: Boolean(item?.monthSubscription),
    hasSubscription: Boolean(item?.hasSubscription),
    showInFeatured: Boolean(item?.showInFeatured),
    // API sends averageRating; fall back to it so `rating` (used by the cards)
    // reflects the real value instead of 0.
    rating: Number(item?.averageRating ?? 0),
    reviewCount: Number(item?.reviewCount ?? 0),
    actualPrice:
      item?.actualPrice !== undefined && item?.actualPrice !== null
        ? Number(item.actualPrice)
        : undefined,
    startingPrice: Number(item?.startingPrice ?? 0),
    packageCount: Number(item?.packageCount ?? 0),
    packageId: item?.packageId ?? undefined,
    packageName: item?.packageName ?? undefined,
    description: item?.description ?? undefined,
    image: item?.image ?? undefined,
    categoryId: item?.categoryId ?? undefined,
    categoryName: item?.categoryName ?? undefined,
    categoryImage: item?.categoryImage ?? undefined,
    bookedCount: item?.bookedCount ?? undefined,
    latestBookingId: item?.latestBookingId ?? undefined,
    latestOrderNumber: item?.latestOrderNumber ?? undefined,
    lastBookedAt: item?.lastBookedAt ?? undefined,
    averageRating: Number(item?.averageRating ?? 0),
  };
};

export const getFeaturedCategoriesRequest: any = createAsyncThunk(
  'home/getFeaturedCategoriesRequest',
  async (payload: HomeListPayload | undefined, thunkAPI) => {
    try {
      const limit = payload?.limit ?? 10;
      const endpoint = `${API_END_POINTS.getcategories}?limit=${limit}`;
      const response: any = await APIKit().get(endpoint);

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        logApiResult(endpoint, responseData);
        payload?.callBack?.(responseData);
        return responseData?.data ?? [];
      }

      const message =
        response?.data?.message ?? 'Failed to fetch featured categories';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getFeaturedServicesRequest: any = createAsyncThunk(
  'home/getFeaturedServicesRequest',
  async (payload: HomeListPayload | undefined, thunkAPI) => {
    try {
      const page = payload?.page ?? 0;
      const size = payload?.size ?? payload?.limit ?? 10;
      const endpoint = `${API_END_POINTS.getFeaturedServices}?page=${page}&size=${size}`;
      const response: any = await APIKit().get(
        API_END_POINTS.getFeaturedServices,
        {
          params: {
            page,
            size,
          },
        },
      );

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        logApiResult(endpoint, responseData);
        payload?.callBack?.(responseData);
        return {
          items: getResponseItems(responseData).map(mapFeaturedServiceResponse),
          page: Number(responseData?.data?.page ?? page),
          size: Number(responseData?.data?.size ?? size),
          totalElements: Number(
            responseData?.data?.totalElements ??
              getResponseItems(responseData).length,
          ),
        };
      }

      const message =
        response?.data?.message ?? 'Failed to fetch featured services';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getExploreServicesRequest: any = createAsyncThunk(
  'home/getExploreServicesRequest',
  async (payload: HomeListPayload | undefined, thunkAPI) => {
    try {
      const endpoint = API_END_POINTS.exploreService;
      const response: any = await APIKit().get(endpoint);

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        logApiResult(endpoint, responseData);
        payload?.callBack?.(responseData);
        return responseData?.data ?? [];
      }

      const message =
        response?.data?.message ?? 'Failed to fetch explore services';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getRecentBookingsRequest: any = createAsyncThunk(
  'home/getRecentBookingsRequest',
  async (payload: HomeListPayload | undefined, thunkAPI) => {
    try {
      const page = payload?.page ?? 0;
      const size = payload?.size ?? payload?.limit ?? 10;
      const endpoint = `${API_END_POINTS.recentBooked}?page=${page}&size=${size}`;
      const response: any = await APIKit().get(API_END_POINTS.recentBooked, {
        params: {
          page,
          size,
        },
      });
      console.log(
        'RECENT_BOOKED_FULL_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data, null, 2),
      );

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        logApiResult(endpoint, responseData);
        payload?.callBack?.(responseData);
        return {
          items: getResponseItems(responseData).map(mapFeaturedServiceResponse),
          page: Number(responseData?.data?.page ?? page),
          size: Number(responseData?.data?.size ?? size),
          totalElements: Number(
            responseData?.data?.totalElements ??
              getResponseItems(responseData).length,
          ),
        };
      }

      const message =
        response?.data?.message ?? 'Failed to fetch recent bookings';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getMostBookedRequest: any = createAsyncThunk(
  'home/getMostBookedRequest',
  async (payload: HomeListPayload | undefined, thunkAPI) => {
    try {
      const page = payload?.page ?? 0;
      const size = payload?.size ?? payload?.limit ?? 10;
      const endpoint = `${API_END_POINTS.mostBooked}?page=${page}&size=${size}`;
      const response: any = await APIKit().get(API_END_POINTS.mostBooked, {
        params: {
          page,
          size,
        },
      });

      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        logApiResult(endpoint, responseData);
        payload?.callBack?.(responseData);
        return {
          items: getResponseItems(responseData).map(mapFeaturedServiceResponse),
          page: Number(responseData?.data?.page ?? page),
          size: Number(responseData?.data?.size ?? size),
          totalElements: Number(
            responseData?.data?.totalElements ??
              getResponseItems(responseData).length,
          ),
        };
      }

      const message =
        response?.data?.message ?? 'Failed to fetch most booked services';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {
    resetHomeStates: state => {
      state.error = '';
      state.exploreServices = [];
      state.featuredCategories = [];
      state.featuredServices = [];
      state.featuredServicesTotalElements = 0;
      state.featuredServicesPage = 0;
      state.featuredServicesSize = 10;
      state.recentBookings = [];
      state.recentBookingsTotalElements = 0;
      state.recentBookingsPage = 0;
      state.recentBookingsSize = 10;
      state.mostBookedServices = [];
      state.mostBookedTotalElements = 0;
      state.mostBookedPage = 0;
      state.mostBookedSize = 10;
      state.getExploreServicesIsLoading = false;
      state.getFeaturedCategoriesIsLoading = false;
      state.getFeaturedServicesIsLoading = false;
      state.getRecentBookingsIsLoading = false;
      state.getMostBookedIsLoading = false;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getExploreServicesRequest.pending, state => {
        state.error = '';
        state.getExploreServicesIsLoading = true;
      })
      .addCase(getExploreServicesRequest.fulfilled, (state, action) => {
        const responseData = action.payload;

        state.getExploreServicesIsLoading = false;
        state.exploreServices = Array.isArray(responseData) ? responseData : [];
      })
      .addCase(getExploreServicesRequest.rejected, (state, action) => {
        state.getExploreServicesIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch explore services';
      })
      .addCase(getFeaturedCategoriesRequest.pending, state => {
        state.error = '';
        state.getFeaturedCategoriesIsLoading = true;
      })
      .addCase(getFeaturedCategoriesRequest.fulfilled, (state, action) => {
        const responseData = action.payload;

        state.getFeaturedCategoriesIsLoading = false;
        state.featuredCategories = Array.isArray(responseData)
          ? responseData
          : [];
      })
      .addCase(getFeaturedCategoriesRequest.rejected, (state, action) => {
        state.getFeaturedCategoriesIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch featured categories';
      })
      .addCase(getFeaturedServicesRequest.pending, state => {
        state.error = '';
        state.getFeaturedServicesIsLoading = true;
      })
      .addCase(getFeaturedServicesRequest.fulfilled, (state, action) => {
        const responseData = action.payload;
        const items = Array.isArray(responseData?.items)
          ? responseData.items
          : [];
        const requestedPage = Number(action.meta.arg?.page ?? 0);

        state.getFeaturedServicesIsLoading = false;
        state.featuredServices =
          requestedPage > 0 ? [...state.featuredServices, ...items] : items;
        state.featuredServicesTotalElements = Number(
          responseData?.totalElements ?? state.featuredServices.length,
        );
        state.featuredServicesPage = Number(
          responseData?.page ?? requestedPage,
        );
        state.featuredServicesSize = Number(responseData?.size ?? 10);
      })
      .addCase(getFeaturedServicesRequest.rejected, (state, action) => {
        state.getFeaturedServicesIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch featured services';
      })
      .addCase(getRecentBookingsRequest.pending, state => {
        state.error = '';
        state.getRecentBookingsIsLoading = true;
      })
      .addCase(getRecentBookingsRequest.fulfilled, (state, action) => {
        const responseData = action.payload;
        const items = Array.isArray(responseData?.items)
          ? responseData.items
          : [];
        const requestedPage = Number(action.meta.arg?.page ?? 0);

        state.getRecentBookingsIsLoading = false;
        state.recentBookings =
          requestedPage > 0 ? [...state.recentBookings, ...items] : items;
        state.recentBookingsTotalElements = Number(
          responseData?.totalElements ?? state.recentBookings.length,
        );
        state.recentBookingsPage = Number(responseData?.page ?? requestedPage);
        state.recentBookingsSize = Number(responseData?.size ?? 10);
      })
      .addCase(getRecentBookingsRequest.rejected, (state, action) => {
        state.getRecentBookingsIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch recent bookings';
      })
      .addCase(getMostBookedRequest.pending, state => {
        state.error = '';
        state.getMostBookedIsLoading = true;
      })
      .addCase(getMostBookedRequest.fulfilled, (state, action) => {
        const responseData = action.payload;
        const items = Array.isArray(responseData?.items)
          ? responseData.items
          : [];
        const requestedPage = Number(action.meta.arg?.page ?? 0);

        state.getMostBookedIsLoading = false;
        state.mostBookedServices =
          requestedPage > 0 ? [...state.mostBookedServices, ...items] : items;
        state.mostBookedTotalElements = Number(
          responseData?.totalElements ?? state.mostBookedServices.length,
        );
        state.mostBookedPage = Number(responseData?.page ?? requestedPage);
        state.mostBookedSize = Number(responseData?.size ?? 10);
      })
      .addCase(getMostBookedRequest.rejected, (state, action) => {
        state.getMostBookedIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch most booked services';
      });
  },
});

export const { resetHomeStates } = homeSlice.actions;

export default homeSlice.reducer;
