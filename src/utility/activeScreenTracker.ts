/** Module-level singleton (same pattern as src/components/sockets) so a push
 * handler outside the component tree can tell whether the customer is
 * currently on a given quote's chat screen — per the API guide's foreground
 * suppression rule for CHAT_MESSAGE/QUOTE_MESSAGE/QUOTE_UPDATED. */

let activeQuoteChatId: string | null = null;

export const setActiveQuoteChat = (quoteId: string | null) => {
  activeQuoteChatId = quoteId;
};

export const getActiveQuoteChatId = () => activeQuoteChatId;
