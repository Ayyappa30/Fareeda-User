import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

type SearchLabelItem =
  | string
  | {
      keyword?: string;
      name?: string;
      searchText?: string;
      title?: string;
      [key: string]: any;
    };

type GetPopularSearchPayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetRecentSearchPayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type ClearRecentSearchPayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetExploreServicePayload = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetSearchResultPayload = {
  search: string;
  limit?: number;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type GetQuerySuggestionPayload = {
  search: string;
  limit?: number;
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

export type ExploreServiceItem = {
  categoryId?: string | number;
  categoryImage?: string;
  categoryName?: string;
  serviceId: string | number;
  serviceImage: string;
  serviceName: string;
};

export type SearchResultCategoryItem = {
  id: string | number;
  name: string;
  serviceId: string | number;
  packageIds: ArrayBuffer;
};

export type SearchResultPackageItem = {
  actualPrice: number;
  categoryId: string | number;
  categoryName: string;
  id: string | number;
  image: string;
  monthSubscription: boolean;
  name: string;
  rating: number;
  reviewCount: number;
  serviceId: string | number;
  serviceName: string;
  startingPrice: number;
};

type SearchResultData = {
  categories: SearchResultCategoryItem[];
  packages: SearchResultPackageItem[];
  searchTerm: string;
  services: ExploreServiceItem[];
};

type QuerySuggestionData = SearchResultData & {
  suggestions: string[];
};

export type RecentSearchItem = {
  id: string | number;
  searchText: string;
  searchedAt?: string;
};

interface SearchState {
  error: string;
  exploreServices: ExploreServiceItem[];
  clearRecentSearchIsLoading: boolean;
  getExploreServiceIsLoading: boolean;
  getRecentSearchIsLoading: boolean;
  getPopularSearchIsLoading: boolean;
  getQuerySuggestionIsLoading: boolean;
  getSearchResultIsLoading: boolean;
  popularSearches: string[];
  querySuggestion: QuerySuggestionData;
  recentSearches: RecentSearchItem[];
  searchResult: SearchResultData;
}

const initialState: SearchState = {
  error: '',
  exploreServices: [],
  clearRecentSearchIsLoading: false,
  getExploreServiceIsLoading: false,
  getRecentSearchIsLoading: false,
  getPopularSearchIsLoading: false,
  getQuerySuggestionIsLoading: false,
  getSearchResultIsLoading: false,
  popularSearches: [],
  querySuggestion: {
    categories: [],
    packages: [],
    searchTerm: '',
    services: [],
    suggestions: [],
  },
  recentSearches: [],
  searchResult: {
    categories: [],
    packages: [],
    searchTerm: '',
    services: [],
  },
};

const normalizePopularSearches = (payload: any): string[] => {
  const items = Array.isArray(payload)
    ? payload
    : payload?.popularSearches ??
      payload?.popularSearch ??
      payload?.searches ??
      payload?.data ??
      [];

  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item: SearchLabelItem) => {
      if (typeof item === 'string') {
        return item;
      }

      return (
        item?.title ?? item?.name ?? item?.keyword ?? item?.searchText ?? ''
      );
    })
    .filter((item: string) => item.trim().length > 0);
};

const normalizeRecentSearches = (payload: any): RecentSearchItem[] => {
  const items = Array.isArray(payload)
    ? payload
    : payload?.recentSearches ??
      payload?.recentSearch ??
      payload?.searches ??
      payload?.data ??
      [];

  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item: any, index: number) => {
      if (typeof item === 'string') {
        return {
          id: `${item}-${index}`,
          searchText: item,
        };
      }

      return {
        id: item?.id ?? `${item?.searchText ?? 'recent'}-${index}`,
        searchedAt: item?.searchedAt,
        searchText: item?.searchText ?? item?.title ?? item?.name ?? '',
      };
    })
    .filter(item => item.searchText.trim().length > 0);
};

const normalizeExploreServices = (payload: any): ExploreServiceItem[] => {
  const items = Array.isArray(payload)
    ? payload
    : payload?.exploreServices ??
      payload?.services ??
      payload?.exploreService ??
      payload?.data ??
      [];

  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item: any, index: number) => ({
      categoryId: item?.categoryId,
      categoryImage: item?.categoryImage,
      categoryName: item?.categoryName,
      serviceId:
        item?.serviceId ?? item?.categoryId ?? item?.id ?? `service-${index}`,
      serviceImage:
        item?.serviceImage ?? item?.categoryImage ?? item?.image ?? '',
      serviceName:
        item?.serviceName ??
        item?.categoryName ??
        item?.name ??
        item?.title ??
        '',
    }))
    .filter(item => item.serviceName.trim().length > 0);
};

const normalizeSearchResult = (payload: any): SearchResultData => {
  const data = payload?.data ?? payload ?? {};
  const categories = Array.isArray(data?.categories) ? data.categories : [];
  const services = Array.isArray(data?.services) ? data.services : [];
  const packages = Array.isArray(data?.packages) ? data.packages : [];

  return {
    categories: categories
      .map((item: any, index: number) => ({
        id: item?.id ?? `category-${index}`,
        name: item?.name ?? item?.categoryName ?? '',
        serviceId: item?.serviceId ?? '',
        packageIds: item?.packageIds ?? [],
      }))
      .filter((item: SearchResultCategoryItem) => item.name.trim().length > 0),
    packages: packages
      .map((item: any, index: number) => ({
        actualPrice: Number(item?.actualPrice ?? 0),
        categoryId: item?.categoryId ?? '',
        categoryName: item?.categoryName ?? '',
        id: item?.id ?? `package-${index}`,
        image: item?.image ?? '',
        monthSubscription: Boolean(item?.monthSubscription),
        name: item?.name ?? item?.title ?? '',
        rating: Number(item?.rating ?? 0),
        reviewCount: Number(item?.reviewCount ?? 0),
        serviceId: item?.serviceId ?? '',
        serviceName: item?.serviceName ?? '',
        startingPrice: Number(item?.startingPrice ?? 0),
      }))
      .filter((item: SearchResultPackageItem) => item.name.trim().length > 0),
    searchTerm: data?.searchTerm ?? '',
    services: services
      .map((item: any, index: number) => ({
        serviceId: item?.id ?? item?.serviceId ?? `service-${index}`,
        serviceImage: item?.image ?? item?.serviceImage ?? '',
        serviceName: item?.name ?? item?.serviceName ?? '',
      }))
      .filter((item: ExploreServiceItem) => item.serviceName.trim().length > 0),
  };
};

const logSearchSuggestionResponse = (responseData: any) => {
  const suggestionData =
    responseData?.data?.searchSuggestions ??
    responseData?.searchSuggestions ??
    responseData;

  console.log('GRAPHQL_SEARCH_SUGGESTIONS ===>', {
    services: suggestionData?.services ?? [],
    packages: suggestionData?.packages ?? [],
  });
};

const normalizeQuerySuggestion = (payload: any): QuerySuggestionData => {
  const data =
    payload?.data?.searchSuggestions ?? payload?.searchSuggestions ?? payload;
  const normalizedResult = normalizeSearchResult(data);
  const suggestions = Array.isArray(data?.suggestions) ? data.suggestions : [];

  return {
    ...normalizedResult,
    suggestions: suggestions.filter(
      (item: any) => typeof item === 'string' && item.trim().length > 0,
    ),
  };
};

export const getPopularSearchRequest: any = createAsyncThunk(
  'search/getPopularSearchRequest',
  async (payload: GetPopularSearchPayload | undefined, thunkAPI) => {
    try {
      const response: any = await APIKit().get(API_END_POINTS.popularSearch);

      if (response?.status === 200) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return responseData?.data ?? [];
      }

      const message =
        response?.data?.message ?? 'Failed to fetch popular searches';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getRecentSearchRequest: any = createAsyncThunk(
  'search/getRecentSearchRequest',
  async (payload: GetRecentSearchPayload | undefined, thunkAPI) => {
    try {
      const response: any = await APIKit().get(API_END_POINTS.recentSearch, {
        params: {
          limit: 5,
        },
      });
      console.log('recent response:', response);
      if (response?.status === 200) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return responseData?.data ?? [];
      }

      const message =
        response?.data?.message ?? 'Failed to fetch recent searches';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const clearRecentSearchRequest: any = createAsyncThunk(
  'search/clearRecentSearchRequest',
  async (payload: ClearRecentSearchPayload | undefined, thunkAPI) => {
    try {
      const response: any = await APIKit().delete(API_END_POINTS.clearRecent);

      if (response?.status === 200) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return responseData?.data ?? '';
      }

      const message =
        response?.data?.message ?? 'Failed to clear recent searches';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getExploreServiceRequest: any = createAsyncThunk(
  'search/getExploreServiceRequest',
  async (payload: GetExploreServicePayload | undefined, thunkAPI) => {
    try {
      const response: any = await APIKit().get(API_END_POINTS.exploreService);
      if (response?.status === 200) {
        const responseData = response.data;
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

export const getSearchResultRequest: any = createAsyncThunk(
  'search/getSearchResultRequest',
  async (payload: GetSearchResultPayload, thunkAPI) => {
    try {
      const params = {
        search: payload.search,
        limit: payload.limit ?? 10,
      };
      console.log('GET_SEARCH_RESULT_REQUEST ===>', {
        endpoint: API_END_POINTS.searchResult,
        params,
      });
      const response: any = await APIKit().get(API_END_POINTS.searchResult, {
        params,
      });
      console.log('GET_SEARCH_RESULT_RESPONSE ===>', {
        status: response?.status,
        data: response?.data,
      });

      if (response?.status === 200) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return responseData?.data ?? {};
      }

      const message =
        response?.data?.message ?? 'Failed to fetch search result';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';

      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getQuerySuggestionRequest: any = createAsyncThunk(
  'search/getQuerySuggestionRequest',
  async (payload: GetQuerySuggestionPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().post(
        API_END_POINTS.querySuggestion,
        {
          query: `
          query SearchSuggestions($search: String!, $limit: Int) {
            searchSuggestions(search: $search, limit: $limit) {
              searchTerm
              suggestions
              categories {
                id
                name
                serviceId
                packageIds
              }
              services {
                id
                name
                image
                averageRating
                reviewCount
              }
              packages {
                id
                serviceId
                serviceName
                categoryId
                categoryName
                name
                image
                rating
                reviewCount
                startingPrice
                actualPrice
                monthSubscription
              }
            }
          }
        `,
          variables: {
            limit: payload.limit ?? 10,
            search: payload.search,
          },
        },
        // The GraphQL search-suggestions endpoint is called without the bearer
        // token; APIKit's request interceptor honours this flag and leaves the
        // authorization header off.
        { skipAuth: true } as any,
      );

      if (response?.status === 200) {
        const responseData = response.data;
        logSearchSuggestionResponse(responseData);
        payload.callBack?.(responseData);
        return responseData;
      }

      const message =
        response?.data?.message ?? 'Failed to fetch search suggestions';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    clearQuerySuggestion: state => {
      state.getQuerySuggestionIsLoading = false;
      state.querySuggestion = initialState.querySuggestion;
    },
    clearSearchResult: state => {
      state.getSearchResultIsLoading = false;
      state.searchResult = initialState.searchResult;
    },
    saveRecentSearchLocally: (state, action) => {
      const searchText =
        typeof action.payload === 'string' ? action.payload.trim() : '';

      if (!searchText) {
        return;
      }

      state.recentSearches = [
        {
          id: `local-${Date.now()}`,
          searchedAt: new Date().toISOString(),
          searchText,
        },
        ...state.recentSearches.filter(
          item => item.searchText.toLowerCase() !== searchText.toLowerCase(),
        ),
      ].slice(0, 5);
    },
    resetSearchStates: state => {
      state.error = '';
      state.exploreServices = [];
      state.clearRecentSearchIsLoading = false;
      state.getExploreServiceIsLoading = false;
      state.getRecentSearchIsLoading = false;
      state.getPopularSearchIsLoading = false;
      state.getQuerySuggestionIsLoading = false;
      state.getSearchResultIsLoading = false;
      state.popularSearches = [];
      state.querySuggestion = initialState.querySuggestion;
      state.recentSearches = [];
      state.searchResult = initialState.searchResult;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getPopularSearchRequest.pending, state => {
        state.error = '';
        state.getPopularSearchIsLoading = true;
      })
      .addCase(getPopularSearchRequest.fulfilled, (state, action) => {
        state.getPopularSearchIsLoading = false;
        state.popularSearches = normalizePopularSearches(action.payload);
      })
      .addCase(getPopularSearchRequest.rejected, (state, action) => {
        state.getPopularSearchIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch popular searches';
      })
      .addCase(getRecentSearchRequest.pending, state => {
        state.error = '';
        state.getRecentSearchIsLoading = true;
      })
      .addCase(getRecentSearchRequest.fulfilled, (state, action) => {
        state.getRecentSearchIsLoading = false;
        state.recentSearches = normalizeRecentSearches(action.payload);
      })
      .addCase(getRecentSearchRequest.rejected, (state, action) => {
        state.getRecentSearchIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch recent searches';
      })
      .addCase(clearRecentSearchRequest.pending, state => {
        state.clearRecentSearchIsLoading = true;
        state.error = '';
      })
      .addCase(clearRecentSearchRequest.fulfilled, state => {
        state.clearRecentSearchIsLoading = false;
        state.recentSearches = [];
      })
      .addCase(clearRecentSearchRequest.rejected, (state, action) => {
        state.clearRecentSearchIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to clear recent searches';
      })
      .addCase(getExploreServiceRequest.pending, state => {
        state.error = '';
        state.getExploreServiceIsLoading = true;
      })
      .addCase(getExploreServiceRequest.fulfilled, (state, action) => {
        state.getExploreServiceIsLoading = false;
        state.exploreServices = normalizeExploreServices(action.payload);
      })
      .addCase(getExploreServiceRequest.rejected, (state, action) => {
        state.getExploreServiceIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch explore services';
      })
      .addCase(getSearchResultRequest.pending, state => {
        state.error = '';
        state.getSearchResultIsLoading = true;
      })
      .addCase(getSearchResultRequest.fulfilled, (state, action) => {
        state.getSearchResultIsLoading = false;
        state.searchResult = normalizeSearchResult(action.payload);
      })
      .addCase(getSearchResultRequest.rejected, (state, action) => {
        state.getSearchResultIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch search result';
      })
      .addCase(getQuerySuggestionRequest.pending, state => {
        state.error = '';
        state.getQuerySuggestionIsLoading = true;
      })
      .addCase(getQuerySuggestionRequest.fulfilled, (state, action) => {
        state.getQuerySuggestionIsLoading = false;
        state.querySuggestion = normalizeQuerySuggestion(action.payload);
      })
      .addCase(getQuerySuggestionRequest.rejected, (state, action) => {
        state.getQuerySuggestionIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch search suggestions';
      });
  },
});

export const {
  clearQuerySuggestion,
  clearSearchResult,
  resetSearchStates,
  saveRecentSearchLocally,
} = searchSlice.actions;

export default searchSlice.reducer;
