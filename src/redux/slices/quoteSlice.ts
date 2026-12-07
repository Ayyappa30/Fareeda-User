import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * Server-driven (e.g. "NEW", "IN_DISCUSSION"), so this stays a plain string
 * rather than a union the API could outgrow.
 */
export type QuoteStatus = string;

export type QuoteSlot = {
  /** e.g. "16/09" */
  date: string;
  /** e.g. "SUN" */
  day: string;
  /** e.g. "4PM - 11PM" */
  time: string;
};

export type QuoteListItem = {
  id: string;
  quoteNumber: string;
  status: QuoteStatus;
  service: string;
  propertyType: string;
  // Filled in once the quotation has been prepared; the bookings list renders
  // the richer card only when these are present.
  categoryTitle?: string;
  slots?: QuoteSlot[];
  slotBadge?: string;
  orderNumber?: string;
  price?: string;
  items?: string[];
  bookingCancelled?: boolean;
  hasUnreadMessages?: boolean;
  unreadMessageCount?: number;
};

type QuoteState = {
  quotes: QuoteListItem[];
};

const initialState: QuoteState = {
  quotes: [],
};

const quoteSlice = createSlice({
  name: 'quote',
  initialState,
  reducers: {
    addQuote: (state, action: PayloadAction<QuoteListItem>) => {
      state.quotes.unshift(action.payload);
    },
  },
});

export const { addQuote } = quoteSlice.actions;
export default quoteSlice.reducer;
