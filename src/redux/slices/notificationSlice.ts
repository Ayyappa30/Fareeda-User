import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { NotificationHistoryItem } from '../../types/notifications';

const PAGE_SIZE = 20;

interface NotificationState {
  fcmToken: string;
  /** FR-11 — mirrors GET/PUT /api/user/notification-preferences. */
  enabled: boolean;
  items: NotificationHistoryItem[];
  page: number;
  totalPages: number;
  totalElements: number;
  isLoading: boolean;
  isLoadingMore: boolean;
}

const initialState: NotificationState = {
  fcmToken: '',
  enabled: true,
  items: [],
  page: 0,
  totalPages: 0,
  totalElements: 0,
  isLoading: false,
  isLoadingMore: false,
};

export const fetchNotificationPreference = createAsyncThunk(
  'notification/fetchPreference',
  async (_: void, thunkAPI) => {
    try {
      const response: any = await APIKit().get(
        API_END_POINTS.notificationPreferences,
      );
      console.log(
        'FETCH_NOTIFICATION_PREFERENCE_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );
      return Boolean(response?.data?.data?.pushEnabled ?? true);
    } catch (error: any) {
      console.log('FETCH_NOTIFICATION_PREFERENCE_ERROR ===>', error?.message);
      return thunkAPI.rejectWithValue(error?.message);
    }
  },
);

export const updateNotificationPreference = createAsyncThunk(
  'notification/updatePreference',
  async (pushEnabled: boolean, thunkAPI) => {
    try {
      const response: any = await APIKit().put(
        API_END_POINTS.notificationPreferences,
        { pushEnabled },
      );
      console.log(
        'UPDATE_NOTIFICATION_PREFERENCE_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );
      return Boolean(response?.data?.data?.pushEnabled ?? pushEnabled);
    } catch (error: any) {
      console.log('UPDATE_NOTIFICATION_PREFERENCE_ERROR ===>', error?.message);
      return thunkAPI.rejectWithValue(error?.message);
    }
  },
);

export const fetchNotifications = createAsyncThunk(
  'notification/fetchNotifications',
  async (params: { page?: number } = {}, thunkAPI) => {
    const page = params.page ?? 0;
    try {
      const response: any = await APIKit().get(
        API_END_POINTS.notifications({ page, size: PAGE_SIZE }),
      );
      console.log(
        'FETCH_NOTIFICATIONS_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );
      const data = response?.data?.data ?? {};

      return {
        page,
        items: (data.data ?? []) as NotificationHistoryItem[],
        totalPages: data.totalPages ?? 0,
        totalElements: data.totalElements ?? 0,
      };
    } catch (error: any) {
      console.log('FETCH_NOTIFICATIONS_ERROR ===>', error?.message);
      return thunkAPI.rejectWithValue(error?.message);
    }
  },
);

/** Rejects with the server's message so the caller can show
 * "This notification can be deleted after 48 hours" verbatim on a 409. */
export const deleteNotification = createAsyncThunk(
  'notification/deleteNotification',
  async (notificationId: number, thunkAPI) => {
    try {
      const response: any = await APIKit().delete(
        API_END_POINTS.deleteNotification(notificationId),
      );
      console.log(
        'DELETE_NOTIFICATION_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );
      return notificationId;
    } catch (error: any) {
      console.log('DELETE_NOTIFICATION_ERROR ===>', error?.message);
      return thunkAPI.rejectWithValue(
        error?.message ?? 'Could not delete notification',
      );
    }
  },
);

export const clearOldNotifications = createAsyncThunk(
  'notification/clearOldNotifications',
  async (_: void, thunkAPI) => {
    try {
      const response: any = await APIKit().delete(
        API_END_POINTS.clearNotifications,
      );
      console.log(
        'CLEAR_NOTIFICATIONS_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );
      // deletedCount tells us how many, not which ones — refetch page 0 for
      // the authoritative list rather than guessing which items aged out.
    } catch (error: any) {
      console.log('CLEAR_NOTIFICATIONS_ERROR ===>', error?.message);
      return thunkAPI.rejectWithValue(error?.message);
    }
  },
);

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setFcmToken: (state, action: PayloadAction<string>) => {
      state.fcmToken = action.payload;
    },
    /** Optimistic insert for a push received while the app is open — the
     * server already wrote the authoritative row; this just avoids waiting
     * on a refetch if the Notifications tab happens to be open. */
    notificationArrived: (
      state,
      action: PayloadAction<NotificationHistoryItem>,
    ) => {
      if (state.items.some(item => item.id === action.payload.id)) {
        return;
      }
      state.items.unshift(action.payload);
      state.totalElements += 1;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchNotificationPreference.fulfilled, (state, action) => {
        state.enabled = action.payload;
      })
      .addCase(updateNotificationPreference.fulfilled, (state, action) => {
        state.enabled = action.payload;
      })
      .addCase(fetchNotifications.pending, (state, action) => {
        if ((action.meta.arg?.page ?? 0) === 0) {
          state.isLoading = true;
        } else {
          state.isLoadingMore = true;
        }
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        const { page, items, totalPages, totalElements } = action.payload;
        state.items = page === 0 ? items : [...state.items, ...items];
        state.page = page;
        state.totalPages = totalPages;
        state.totalElements = totalElements;
        state.isLoading = false;
        state.isLoadingMore = false;
      })
      .addCase(fetchNotifications.rejected, state => {
        state.isLoading = false;
        state.isLoadingMore = false;
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload);
        state.totalElements = Math.max(0, state.totalElements - 1);
      });
  },
});

export const { setFcmToken, notificationArrived } = notificationSlice.actions;

export default notificationSlice.reducer;
