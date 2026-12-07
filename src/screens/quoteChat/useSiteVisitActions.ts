import { useCallback, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import type { ChatSiteVisit } from './useQuoteChat';
import { useStripeCheckout } from './useStripeCheckout';

/**
 * Site-visit confirmation and payment.
 *
 * `onCompleted` runs after a call that writes a chat message, so the thread can
 * be refetched to show it. `onPaid` patches the card's own state immediately,
 * since the visit's real status only lands later via the webhook-driven
 * `SITE_VISIT_UPDATED` socket frame.
 */
export const useSiteVisitActions = (
  quoteId: string,
  onCompleted?: () => void,
  onPaid?: (siteVisitId: number, patch: Partial<ChatSiteVisit>) => void,
) => {
  const { presentForClientSecret } = useStripeCheckout();
  const [isBusy, setIsBusy] = useState(false);

  const confirmFreeVisit = useCallback(
    async (siteVisitId?: string | number) => {
      if (siteVisitId === undefined || siteVisitId === null) {
        showToast('error', 'Site visit is not available yet', '');
        return;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().post(
          API_END_POINTS.confirmSiteVisit(quoteId, siteVisitId),
          {},
        );
        console.log(
          'SITE_VISIT_CONFIRM_RESPONSE ===>',
          response?.status,
          JSON.stringify(response?.data),
        );

        showToast(
          'success',
          response?.data?.message ?? 'Site visit confirmed',
          '',
        );

        // Absent on a repeat call — nothing new was written to the thread.
        if (response?.data?.data?.systemMessageId) {
          onCompleted?.();
        }
      } catch (error: any) {
        console.log(
          'SITE_VISIT_CONFIRM_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast(
          'error',
          error?.response?.data?.message ??
            error?.message ??
            'Could not confirm the site visit',
          '',
        );
      } finally {
        setIsBusy(false);
      }
    },
    [quoteId, onCompleted],
  );

  const payForVisit = useCallback(
    async (siteVisitId?: string | number) => {
      if (siteVisitId === undefined || siteVisitId === null) {
        showToast('error', 'Site visit is not available yet', '');
        return;
      }

      setIsBusy(true);

      try {
        const response: any = await APIKit().post(
          API_END_POINTS.paySiteVisit(quoteId, siteVisitId),
          {},
        );
        console.log(
          'SITE_VISIT_PAY_RESPONSE ===>',
          response?.status,
          JSON.stringify(response?.data),
        );

        const clientSecret = response?.data?.data?.clientSecret;

        if (!clientSecret) {
          throw new Error('Payment could not be started');
        }

        const outcome = await presentForClientSecret(
          clientSecret,
          response?.data?.data?.currency,
        );

        if (outcome === 'cancelled') {
          return;
        }

        // The visit only reaches PAID on the backend once Stripe's webhook
        // lands, which can trail the sheet closing by a beat. Reflect the
        // outcome the client already knows about right away — the eventual
        // SITE_VISIT_UPDATED frame (or the refetch below) overwrites this
        // with the authoritative state once it arrives.
        onPaid?.(Number(siteVisitId), {
          visitStatus: 'PAID',
          paymentStatus: 'PAID',
          availableAction: 'NONE',
        });
        showToast('success', 'Payment submitted', '');
        onCompleted?.();
      } catch (error: any) {
        console.log(
          'SITE_VISIT_PAY_ERROR ===>',
          JSON.stringify(error?.response?.data ?? error?.message),
        );
        showToast(
          'error',
          error?.response?.data?.message ??
            error?.message ??
            'Could not start the payment',
          '',
        );
      } finally {
        setIsBusy(false);
      }
    },
    [quoteId, presentForClientSecret, onCompleted, onPaid],
  );

  return { confirmFreeVisit, payForVisit, isBusy };
};
