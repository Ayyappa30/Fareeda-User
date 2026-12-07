import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';

type CartCallBacks = {
  callBack?: (response: any) => void;
  errCallBack?: (response: any) => void;
};

type CartItemPayload = CartCallBacks & {
  data?: any;
};

type UpdateCartItemPayload = CartCallBacks & {
  cartItemId: string | number;
  data?: any;
};

type DeleteCartItemPayload = CartCallBacks & {
  cartItemId: string | number;
};

type UpdateCartAddressPayload = CartCallBacks & {
  addressId: string | number;
};

type DeleteCartSlotPayload = CartCallBacks & {
  cartItemId: string | number;
  slotId?: string | number;
};

type CartSlotPayload = CartCallBacks & {
  cartItemId?: string | number;
  date?: string;
  days?: number;
  duration?: number;
  durationUnit?: string;
  packageId?: string | number;
  serviceId?: string | number;
  staffCount?: number;
  isSubscription?: boolean;
  data?: any;
  /** `yyyy-MM-dd`. Pages past the API's 60-day-per-call cap — a reschedule
   * picker that needs to reach further out than that passes this. */
  fromDate?: string;
};

const getApiErrorPayload = (error: any, fallbackMessage: string) => {
  const status = error?.response?.status ?? error?.status;
  const message =
    error?.response?.data?.message ??
    error?.data?.message ??
    error?.message ??
    fallbackMessage;

  return { status, message };
};

type CartSelectedSlotPayload = CartSlotPayload & {
  slotId?: string | number;
};

// A guest (logged-out) cart lives only on the device: the cart API is
// user-scoped, so nothing can be written server-side until the user signs in.
// `payload` is the exact body the add-cart-item endpoint expects, replayed
// verbatim after login; `display` carries the values already shown on the
// package screen so the cart can render the item without inventing any pricing.
export type GuestCartItem = {
  localId: string;
  payload: any;
  display: any;
};

// Guest ids are prefixed so screens shared with the signed-in cart can tell a
// device-only item from a real server cart item id.
export const GUEST_CART_ITEM_PREFIX = 'guest-cart-';

export const isGuestCartItemId = (id?: string | number | null) =>
  String(id ?? '').startsWith(GUEST_CART_ITEM_PREFIX);

interface CartState {
  addCartItemIsLoading: boolean;
  availableSlots: any[];
  cartItems: any[];
  deleteCartItemIsLoading: boolean;
  error: string;
  getAvailableSlotsIsLoading: boolean;
  getCartItemsIsLoading: boolean;
  getSelectedSlotIsLoading: boolean;
  guestItems: GuestCartItem[];
  saveSlotIsLoading: boolean;
  selectedSlot: any;
  updateCartAddressIsLoading: boolean;
  updateCartItemIsLoading: boolean;
  updateSlotIsLoading: boolean;
}

const initialState: CartState = {
  addCartItemIsLoading: false,
  availableSlots: [],
  cartItems: [],
  deleteCartItemIsLoading: false,
  error: '',
  getAvailableSlotsIsLoading: false,
  getCartItemsIsLoading: false,
  getSelectedSlotIsLoading: false,
  guestItems: [],
  saveSlotIsLoading: false,
  selectedSlot: null,
  updateCartAddressIsLoading: false,
  updateCartItemIsLoading: false,
  updateSlotIsLoading: false,
};

const isSuccessStatus = (status?: number) =>
  !!status && status >= 200 && status < 300;

const getResponseData = (response: any) =>
  response?.data?.data ?? response?.data;

const hasTimeSlotShape = (item: any) =>
  item?.startTime !== undefined ||
  item?.endTime !== undefined ||
  item?.hour !== undefined ||
  item?.startHour !== undefined;

const getTimeSlotItems = (payload: any) => {
  const slotItems = Array.isArray(payload)
    ? payload
    : payload?.slots ?? payload?.timeSlots ?? payload?.availableSlots ?? [];

  return Array.isArray(slotItems) && slotItems.some(hasTimeSlotShape)
    ? slotItems
    : [];
};

const getSlotEndpoint = (isSubscription?: boolean) =>
  isSubscription
    ? API_END_POINTS.cartSubscriptionAvailableSlots
    : API_END_POINTS.cartAvailableSlots;

const getSlotSaveEndpoint = (
  cartItemId: string | number,
  isSubscription?: boolean,
) =>
  isSubscription
    ? API_END_POINTS.cartItemMonthlySlot(cartItemId)
    : API_END_POINTS.cartItemSlot(cartItemId);

export const getCartItemsRequest: any = createAsyncThunk(
  'cart/getCartItemsRequest',
  async (payload: CartCallBacks | undefined, thunkAPI) => {
    try {
      console.log('GET_CART_ITEMS_REQUEST ===>', API_END_POINTS.cart);
      const response: any = await APIKit().get(API_END_POINTS.cart);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload?.callBack?.(responseData);
        return getResponseData(response);
      }

      const message = response?.data?.message ?? 'Failed to fetch cart items';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const addCartItemRequest: any = createAsyncThunk(
  'cart/addCartItemRequest',
  async (payload: CartItemPayload, thunkAPI) => {
    try {
      console.log('ADD_CART_ITEM_REQUEST_PAYLOAD ===>', payload.data ?? {});
      const response: any = await APIKit().post(
        API_END_POINTS.cartItems,
        payload.data ?? {},
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const errorPayload = getApiErrorPayload(
        response,
        'Failed to add cart item',
      );
      payload.errCallBack?.(errorPayload);
      return thunkAPI.rejectWithValue(errorPayload);
    } catch (error: any) {
      const errorPayload = getApiErrorPayload(error, 'Unknown error');
      payload.errCallBack?.(errorPayload);
      return thunkAPI.rejectWithValue(errorPayload);
    }
  },
);

export const updateCartItemRequest: any = createAsyncThunk(
  'cart/updateCartItemRequest',
  async (payload: UpdateCartItemPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().put(
        API_END_POINTS.cartItem(payload.cartItemId),
        payload.data ?? {},
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const errorPayload = getApiErrorPayload(
        response,
        'Failed to update cart item',
      );
      payload.errCallBack?.(errorPayload);
      return thunkAPI.rejectWithValue(errorPayload);
    } catch (error: any) {
      const errorPayload = getApiErrorPayload(error, 'Unknown error');
      payload.errCallBack?.(errorPayload);
      return thunkAPI.rejectWithValue(errorPayload);
    }
  },
);

export const deleteCartItemRequest: any = createAsyncThunk(
  'cart/deleteCartItemRequest',
  async (payload: DeleteCartItemPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().delete(
        API_END_POINTS.cartItem(payload.cartItemId),
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return payload.cartItemId;
      }

      const message = response?.data?.message ?? 'Failed to delete cart item';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const updateCartAddressRequest: any = createAsyncThunk(
  'cart/updateCartAddressRequest',
  async (payload: UpdateCartAddressPayload, thunkAPI) => {
    try {
      const requestPayload = {
        addressId: payload.addressId,
      };

      console.log('UPDATE_CART_ADDRESS_REQUEST ===>', {
        endpoint: API_END_POINTS.cartAddress,
        payload: requestPayload,
      });

      const response: any = await APIKit().patch(
        API_END_POINTS.cartAddress,
        requestPayload,
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        console.log('UPDATE_CART_ADDRESS_RESPONSE ===>', responseData);
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const message =
        response?.data?.message ?? 'Failed to update cart address';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getCartAvailableSlotsRequest: any = createAsyncThunk(
  'cart/getCartAvailableSlotsRequest',
  async (payload: CartSlotPayload | undefined, thunkAPI) => {
    try {
      const endpoint = getSlotEndpoint(payload?.isSubscription);
      const params = {
        cartItemId: payload?.cartItemId,
        days: payload?.days,
        duration: payload?.duration,
        durationUnit: payload?.durationUnit,
        packageId: payload?.packageId,
        serviceId: payload?.serviceId,
        staffCount: payload?.staffCount,
        fromDate: payload?.fromDate,
      };

      console.log('GET_CART_AVAILABLE_SLOTS_REQUEST ===>', {
        endpoint,
        params,
      });
      const response: any = await APIKit().get(endpoint, { params });

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        console.log('GET_CART_AVAILABLE_SLOTS_RESULT ===>', responseData);
        payload?.callBack?.(responseData);
        return getResponseData(response);
      }

      const message =
        response?.data?.message ?? 'Failed to fetch available slots';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload?.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const createCartSlotRequest: any = createAsyncThunk(
  'cart/createCartSlotRequest',
  async (payload: CartSlotPayload, thunkAPI) => {
    try {
      if (payload.cartItemId === undefined || payload.cartItemId === null) {
        const message = 'Cart item id is required to save slot';
        payload.errCallBack?.(message);
        return thunkAPI.rejectWithValue(message);
      }

      const response: any = await APIKit().post(
        getSlotSaveEndpoint(payload.cartItemId, payload.isSubscription),
        payload.data ?? {},
      );
      console.log('CREATE_CART_SLOT_REQUEST ===>', {
        endpoint: getSlotSaveEndpoint(
          payload.cartItemId,
          payload.isSubscription,
        ),
        payload: payload.data ?? {},
      });
      console.log('CREATE_CART_SLOT_RAW_RESPONSE ===>', response);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        console.log('CREATE_CART_SLOT_RESPONSE ===>', responseData);
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const message = response?.data?.message ?? 'Failed to save slot';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getCartSelectedSlotRequest: any = createAsyncThunk(
  'cart/getCartSelectedSlotRequest',
  async (payload: CartSelectedSlotPayload, thunkAPI) => {
    try {
      if (payload.cartItemId === undefined || payload.cartItemId === null) {
        const message = 'Cart item id is required to fetch selected slot';
        payload.errCallBack?.(message);
        return thunkAPI.rejectWithValue(message);
      }

      console.log(
        'GET_CART_SELECTED_SLOT_REQUEST ===>',
        API_END_POINTS.cartItemSlotGet(payload.cartItemId),
      );
      const response: any = await APIKit().get(
        API_END_POINTS.cartItemSlotGet(payload.cartItemId),
      );
      console.log('GET_CART_SELECTED_SLOT_RESPONSE ===>', response);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const message =
        response?.data?.message ?? 'Failed to fetch selected slot';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const getCartSlotAvailabilityRequest: any = createAsyncThunk(
  'cart/getCartSlotAvailabilityRequest',
  async (payload: CartSlotPayload, thunkAPI) => {
    try {
      const endpoint = API_END_POINTS.cartSelectedSlot;
      const params = {
        date: payload.date,
        duration: payload.duration,
        durationUnit: payload.durationUnit,
        packageId: payload.packageId,
        staffCount: payload.staffCount,
      };

      console.log('GET_CART_SLOT_AVAILABILITY_PARAMS ===>', {
        endpoint,
        params,
        payload,
      });
      const response: any = await APIKit().get(endpoint, { params });

      console.log('GET_CART_SLOT_AVAILABILITY_RAW_RESPONSE ===>', response);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        console.log('GET_CART_SLOT_AVAILABILITY_RESULT ===>', responseData);
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const message =
        response?.data?.message ?? 'Failed to fetch slot availability';
      console.log('GET_CART_SLOT_AVAILABILITY_NON_SUCCESS ===>', {
        status: response?.status,
        message,
        response,
      });
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      console.log('GET_CART_SLOT_AVAILABILITY_ERROR ===>', {
        message,
        error,
      });
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const updateCartSlotRequest: any = createAsyncThunk(
  'cart/updateCartSlotRequest',
  async (payload: CartSelectedSlotPayload, thunkAPI) => {
    try {
      if (payload.cartItemId === undefined || payload.cartItemId === null) {
        const message = 'Cart item id is required to update slot';
        payload.errCallBack?.(message);
        return thunkAPI.rejectWithValue(message);
      }

      const response: any = await APIKit().put(
        payload.isSubscription
          ? API_END_POINTS.cartItemMonthlySlot(payload.cartItemId)
          : API_END_POINTS.cartItemSlotEdit(
              payload.cartItemId,
              payload.slotId ?? '',
            ),
        payload.data ?? {},
      );
      console.log('UPDATE_CART_SLOT_REQUEST ===>', {
        endpoint: payload.isSubscription
          ? API_END_POINTS.cartItemMonthlySlot(payload.cartItemId)
          : API_END_POINTS.cartItemSlotEdit(
              payload.cartItemId,
              payload.slotId ?? '',
            ),
        payload: payload.data ?? {},
      });
      console.log('UPDATE_CART_SLOT_RAW_RESPONSE ===>', response);

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        console.log('UPDATE_CART_SLOT_RESPONSE ===>', responseData);
        payload.callBack?.(responseData);
        return getResponseData(response);
      }

      const message = response?.data?.message ?? 'Failed to update slot';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

export const deleteCartSlotRequest: any = createAsyncThunk(
  'cart/deleteCartSlotRequest',
  async (payload: DeleteCartSlotPayload, thunkAPI) => {
    try {
      const response: any = await APIKit().delete(
        API_END_POINTS.cartItemSlotDelete(payload.cartItemId),
      );

      if (isSuccessStatus(response?.status)) {
        const responseData = response.data;
        payload.callBack?.(responseData);
        return payload.cartItemId;
      }

      const message = response?.data?.message ?? 'Failed to delete slot';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    } catch (error: any) {
      const message = error?.message ?? 'Unknown error';
      payload.errCallBack?.(message);
      return thunkAPI.rejectWithValue(message);
    }
  },
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCartStates: state => {
      state.addCartItemIsLoading = false;
      state.availableSlots = [];
      state.cartItems = [];
      state.deleteCartItemIsLoading = false;
      state.error = '';
      state.getAvailableSlotsIsLoading = false;
      state.getCartItemsIsLoading = false;
      state.getSelectedSlotIsLoading = false;
      state.saveSlotIsLoading = false;
      state.selectedSlot = null;
      state.updateCartItemIsLoading = false;
      state.updateSlotIsLoading = false;
    },
    clearSelectedCartSlot: state => {
      state.selectedSlot = null;
    },
    addGuestCartItem: (state, action: PayloadAction<GuestCartItem>) => {
      state.guestItems.push(action.payload);
    },
    updateGuestCartItem: (state, action: PayloadAction<GuestCartItem>) => {
      const index = state.guestItems.findIndex(
        item => item.localId === action.payload.localId,
      );

      if (index >= 0) {
        state.guestItems[index] = action.payload;
      }
    },
    removeGuestCartItem: (state, action: PayloadAction<string>) => {
      state.guestItems = state.guestItems.filter(
        item => item.localId !== action.payload,
      );
    },
    clearGuestCart: state => {
      state.guestItems = [];
    },
  },
  extraReducers: builder => {
    builder
      .addCase(getCartItemsRequest.pending, state => {
        state.error = '';
        state.getCartItemsIsLoading = true;
      })
      .addCase(getCartItemsRequest.fulfilled, (state, action) => {
        state.getCartItemsIsLoading = false;
        state.cartItems = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.cartItems ?? action.payload?.items ?? [];
      })
      .addCase(getCartItemsRequest.rejected, (state, action) => {
        state.getCartItemsIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch cart items';
      })
      .addCase(addCartItemRequest.pending, state => {
        state.addCartItemIsLoading = true;
        state.error = '';
      })
      .addCase(addCartItemRequest.fulfilled, state => {
        state.addCartItemIsLoading = false;
      })
      .addCase(addCartItemRequest.rejected, (state, action) => {
        state.addCartItemIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to add cart item';
      })
      .addCase(updateCartItemRequest.pending, state => {
        state.error = '';
        state.updateCartItemIsLoading = true;
      })
      .addCase(updateCartItemRequest.fulfilled, state => {
        state.updateCartItemIsLoading = false;
      })
      .addCase(updateCartItemRequest.rejected, (state, action) => {
        state.updateCartItemIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to update cart item';
      })
      .addCase(deleteCartItemRequest.pending, state => {
        state.deleteCartItemIsLoading = true;
        state.error = '';
      })
      .addCase(deleteCartItemRequest.fulfilled, (state, action) => {
        state.deleteCartItemIsLoading = false;
        state.cartItems = state.cartItems.filter(item => {
          const itemId = item?.id ?? item?.cartItemId ?? item?._id;
          return String(itemId) !== String(action.payload);
        });
      })
      .addCase(deleteCartItemRequest.rejected, (state, action) => {
        state.deleteCartItemIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to delete cart item';
      })
      .addCase(updateCartAddressRequest.pending, state => {
        state.error = '';
        state.updateCartAddressIsLoading = true;
      })
      .addCase(updateCartAddressRequest.fulfilled, state => {
        state.updateCartAddressIsLoading = false;
      })
      .addCase(updateCartAddressRequest.rejected, (state, action) => {
        state.updateCartAddressIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to update cart address';
      })
      .addCase(getCartAvailableSlotsRequest.pending, state => {
        state.error = '';
        state.getAvailableSlotsIsLoading = true;
      })
      .addCase(getCartAvailableSlotsRequest.fulfilled, (state, action) => {
        state.getAvailableSlotsIsLoading = false;
        state.availableSlots = getTimeSlotItems(action.payload);
      })
      .addCase(getCartAvailableSlotsRequest.rejected, (state, action) => {
        state.getAvailableSlotsIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch available slots';
      })
      .addCase(getCartSlotAvailabilityRequest.pending, state => {
        state.error = '';
        state.getAvailableSlotsIsLoading = true;
      })
      .addCase(getCartSlotAvailabilityRequest.fulfilled, (state, action) => {
        state.getAvailableSlotsIsLoading = false;
        state.availableSlots = getTimeSlotItems(action.payload);
      })
      .addCase(getCartSlotAvailabilityRequest.rejected, (state, action) => {
        state.getAvailableSlotsIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch slot availability';
      })
      .addCase(createCartSlotRequest.pending, state => {
        state.error = '';
        state.saveSlotIsLoading = true;
      })
      .addCase(createCartSlotRequest.fulfilled, (state, action) => {
        state.saveSlotIsLoading = false;
        state.selectedSlot = action.payload ?? null;
      })
      .addCase(createCartSlotRequest.rejected, (state, action) => {
        state.saveSlotIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to save slot';
      })
      .addCase(getCartSelectedSlotRequest.pending, state => {
        state.error = '';
        state.getSelectedSlotIsLoading = true;
      })
      .addCase(getCartSelectedSlotRequest.fulfilled, (state, action) => {
        state.getSelectedSlotIsLoading = false;
        state.selectedSlot = action.payload ?? null;
      })
      .addCase(getCartSelectedSlotRequest.rejected, (state, action) => {
        state.getSelectedSlotIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to fetch selected slot';
      })
      .addCase(updateCartSlotRequest.pending, state => {
        state.error = '';
        state.updateSlotIsLoading = true;
      })
      .addCase(updateCartSlotRequest.fulfilled, (state, action) => {
        state.updateSlotIsLoading = false;
        state.selectedSlot = action.payload ?? null;
      })
      .addCase(updateCartSlotRequest.rejected, (state, action) => {
        state.updateSlotIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to update slot';
      })
      .addCase(deleteCartSlotRequest.pending, state => {
        state.error = '';
        state.updateSlotIsLoading = true;
      })
      .addCase(deleteCartSlotRequest.fulfilled, state => {
        state.updateSlotIsLoading = false;
        state.selectedSlot = null;
      })
      .addCase(deleteCartSlotRequest.rejected, (state, action) => {
        state.updateSlotIsLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Failed to delete slot';
      });
  },
});

export const {
  addGuestCartItem,
  clearGuestCart,
  clearSelectedCartSlot,
  removeGuestCartItem,
  resetCartStates,
  updateGuestCartItem,
} = cartSlice.actions;

export default cartSlice.reducer;
