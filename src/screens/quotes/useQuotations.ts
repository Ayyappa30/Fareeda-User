import { useCallback, useEffect, useRef, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import { STORAGE_KEYS } from '../../constants/storage';
import { getStorageValue } from '../../utility/asyncstorage';
import type { QuoteListItem } from '../../redux/slices/quoteSlice';

export const QUOTES_PAGE_SIZE = 10;

const USER_QUOTATION_REQUESTS = `
  query UserQuotationRequests($page: Int, $size: Int) {
    userQuotationRequests(page: $page, size: $size) {
      page
      size
      totalElements
      totalPages
      requests {
        quoteId
        bookingCancelled
        serviceName
        status
        canEdit
        hasUnreadMessages
        unreadMessageCount
        createdAt
      }
    }
  }
`;

type QuotationRequestNode = {
  quoteId: string;
  serviceName: string;
  status: string;
  canEdit: boolean;
  hasUnreadMessages: boolean;
  unreadMessageCount: number;
  createdAt: string;
};

/** "2026-09-02T14:20:00" -> "02-09-2026" */
const formatCreatedAt = (value: string) => {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');

  return `${day}-${month}-${parsed.getFullYear()}`;
};

/** "IN_DISCUSSION" -> "In discussion" */
const humanizeStatus = (status: string) => {
  const words = status.replace(/_/g, ' ').toLowerCase().trim();

  return words.charAt(0).toUpperCase() + words.slice(1);
};

const toQuoteListItem = (node: QuotationRequestNode): QuoteListItem => ({
  id: node.quoteId,
  quoteNumber: node.quoteId,
  status: humanizeStatus(node.status),
  service: node.serviceName,
  propertyType: formatCreatedAt(node.createdAt),
  hasUnreadMessages: node.hasUnreadMessages,
  unreadMessageCount: node.unreadMessageCount,
});

export const useQuotations = () => {
  const [quotes, setQuotes] = useState<QuoteListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  // Guards against onEndReached firing more than once for the same page.
  const isFetchingRef = useRef(false);
  // `hasMore` state only updates on next render, but isFetchingRef.current
  // is cleared synchronously as soon as the request finishes — if
  // onEndReached fires again in that gap, loadMore's closure would still
  // see the stale `hasMore` from before this page loaded. Mirror it in a
  // ref so loadMore always reads the latest value.
  const hasMoreRef = useRef(false);

  const fetchPage = useCallback(async (page: number) => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    const isFirstPage = page === 0;

    if (isFirstPage) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      // GraphQL expects the token under its own header, not `authorization`.
      const accessToken = await getStorageValue(STORAGE_KEYS.ACCESS_TOKEN);

      const response: any = await APIKit().post(
        API_END_POINTS.graphql,
        {
          query: USER_QUOTATION_REQUESTS,
          variables: { page, size: QUOTES_PAGE_SIZE },
        },
        {
          headers: {
            'X-Customer-Authorization': `Bearer ${accessToken ?? ''}`,
          },
          // The token travels in X-Customer-Authorization above; APIKit's
          // request interceptor would otherwise also attach the standard
          // `authorization: Bearer <token>` header, which this endpoint must
          // not receive.
          skipAuth: true,
        } as any,
      );

      console.log(
        'USER_QUOTATIONS_RESPONSE ===>',
        response?.status,
        JSON.stringify(response?.data),
      );

      const errors = response?.data?.errors;

      if (errors?.length) {
        throw new Error(errors[0]?.message ?? 'GraphQL request failed');
      }

      const result = response?.data?.data?.userQuotationRequests;
      const requests: QuotationRequestNode[] = result?.requests ?? [];
      const mapped = requests.map(toQuoteListItem);

      setQuotes(current => (isFirstPage ? mapped : [...current, ...mapped]));
      const nextHasMore =
        result?.totalPages !== undefined
          ? page + 1 < result.totalPages
          : mapped.length === QUOTES_PAGE_SIZE;
      hasMoreRef.current = nextHasMore;
      setHasMore(nextHasMore);
    } catch (error: any) {
      console.log(
        'USER_QUOTATIONS_ERROR ===>',
        JSON.stringify(error?.response?.data ?? error?.message),
      );
      if (isFirstPage) {
        setQuotes([]);
        hasMoreRef.current = false;
        setHasMore(false);
      }
      // `error.message` here can be a raw GraphQL error like "INTERNAL_ERROR
      // for <trace-id>" — a backend trace id, not something to show a
      // customer. The technical detail stays in the console log above.
      showToast('error', 'Could not load quotes. Please try again.', '');
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  const nextPageRef = useRef(0);

  const refetch = useCallback(() => {
    nextPageRef.current = 0;
    return fetchPage(0);
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (!hasMoreRef.current || isFetchingRef.current) {
      return;
    }

    nextPageRef.current += 1;
    fetchPage(nextPageRef.current);
  }, [fetchPage]);

  useEffect(() => {
    refetch();
    // Only on mount — `refetch` is stable, re-running it on every render
    // would refire the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Opening a quote's chat marks it read server-side; clear the dot here too
  // rather than waiting on a refetch.
  const markQuoteReadLocally = useCallback((quoteId: string) => {
    setQuotes(current =>
      current.map(quote =>
        quote.id === quoteId
          ? { ...quote, hasUnreadMessages: false, unreadMessageCount: 0 }
          : quote,
      ),
    );
  }, []);

  return {
    quotes,
    isLoading,
    isLoadingMore,
    hasMore,
    refetch,
    loadMore,
    markQuoteReadLocally,
  };
};
