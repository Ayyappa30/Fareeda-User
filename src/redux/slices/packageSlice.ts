import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

type GetPackageDetailsPayload = {
  packageId?: string | number;
  sourceSearch?: string;
  openedFromSuggestion?: boolean;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type PackageTextItem = {
  id?: string | number;
  title: string;
  description?: string | null;
  image?: string | null;
  status?: string;
};

type PackageStepItem = PackageTextItem & {
  image: string;
};

type PackageFaqItem = {
  question: string;
  answer: string;
};

type PackageMaterialItem = {
  id?: string | number;
  variationName: string;
  cost?: number | null;
  image?: string | null;
  materialName: string;
  requiredQuantity?: string | null;
  materialDescription?: string | null;
  unit?: string | null;
};

type PackageStaffHourlyPricingItem = {
  minimumStaffCount: number;
  maximumStaffCount: number;
  requiredTime: string;
  hourActualPrice: number;
  hourOurPrice: number;
};

type PackageStaffPricingItem = {
  actualPrice: number;
  ourPrice: number;
  pricePerHours?: PackageStaffHourlyPricingItem[];
  minimumStaffCount?: number;
  maximumStaffCount?: number;
  priceForHours?: boolean;
  requiredTime?: string;
  hourActualPrice?: number;
  hourOurPrice?: number;
};

type PackageVariationPricingItem = {
  variableName: string;
  actualPrice: number;
  ourPrice: number;
  staffBasedPricingEnabled: boolean;
  staffPricing: PackageStaffPricingItem[];
  // Each variation carries its own materials. This is authoritative — the
  // package-level `materials` list is a flattened view and matching it back by
  // variation name is unreliable.
  materials?: PackageMaterialItem[];
};

type PackagePricing = {
  singlePrice: {
    actualPrice: number;
    ourPrice: number;
  } | null;
  variations: PackageVariationPricingItem[];
};

type PackageCartDetails = {
  id?: string | number;
  cartItemId?: string | number;
  property?: string | null;
  propertyType?: string | null;
  planName?: string | null;
  variationName?: string | null;
  materialType?: boolean | null;
  withMaterial?: boolean | null;
  usingMaterial?: boolean | null;
  staffCount?: number | null;
  duration?: number | null;
  durationValue?: number | null;
  durationUnit?: string | null;
  priceType?: string | null;
  price?: string | number | null;
  totalPrice?: string | number | null;
  ourPrice?: string | number | null;
};

export type PackageDetailsData = {
  packageId: number;
  serviceId: number;
  categoryId: number;
  categoryName: string;
  categoryEditNote: string;
  packageName: string;
  image: string;
  usingMaterial: boolean;
  priceType: string;
  overview: string;
  includedItems: PackageTextItem[];
  notIncludedItems: PackageTextItem[];
  serviceSteps: PackageStepItem[];
  fareedaStandards: PackageTextItem[];
  faq: PackageFaqItem[];
  liveTrack: boolean;
  autoAssignStaff: boolean;
  monthSubscription: boolean;
  inactive: boolean;
  alreadyAddedToCart?: boolean;
  cartItem?: PackageCartDetails | null;
  cartDetails?: PackageCartDetails | null;
  addedCartItem?: PackageCartDetails | null;
  materials: PackageMaterialItem[];
  pricing: PackagePricing;
  averageRating: number;
  reviewCount: number;
};

interface PackageState {
  error: string;
  getPackageDetailsIsLoading: boolean;
  packageDetails: PackageDetailsData | null;
}

const initialState: PackageState = {
  error: '',
  getPackageDetailsIsLoading: false,
  packageDetails: null,
};

export const getPackageDetailsRequest: any = createAsyncThunk(
  'package/getPackageDetailsRequest',
  async (payload: GetPackageDetailsPayload | undefined, thunkAPI) => {
    try {
      const packageId = payload?.packageId;
      const endpoint = API_END_POINTS.packageDetails(packageId ?? '', {
        sourceSearch: payload?.sourceSearch,
        openedFromSuggestion: payload?.openedFromSuggestion,
      });
      console.log('PACKAGE_DETAILS_API_ENDPOINT ===>', endpoint);
      const response: any = await APIKit().get(endpoint);

      console.log('package api data==>', response);
      if (response?.status >= 200 && response?.status < 300) {
        const responseData = response.data;
        console.log('PACKAGE_DETAILS_API_DATA ===>', responseData?.data);
        payload?.callBack?.(responseData);
        return responseData?.data ?? null;
      }

      const message =
        response?.data?.message ?? 'Failed to fetch package details';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const packageSlice = createSlice({
  name: 'package',
  initialState,
  reducers: {
    resetPackageStates: state => {
      state.error = '';
      state.getPackageDetailsIsLoading = false;
      state.packageDetails = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getPackageDetailsRequest.pending, state => {
        state.error = '';
        state.getPackageDetailsIsLoading = true;
      })
      .addCase(getPackageDetailsRequest.fulfilled, (state, action) => {
        state.getPackageDetailsIsLoading = false;
        state.packageDetails = action.payload;
      })
      .addCase(getPackageDetailsRequest.rejected, (state, action) => {
        state.getPackageDetailsIsLoading = false;
        state.packageDetails = null;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch package details';
      });
  },
});

export const { resetPackageStates } = packageSlice.actions;

export default packageSlice.reducer;
