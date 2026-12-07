import { useCallback, useState } from 'react';

import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { showToast } from '../../components/toastMessage';
import { useStripeCheckout } from './useStripeCheckout';

/** One working window on one date; nothing crosses midnight. */
export type InvoiceSlot = {
  /** YYYY-MM-DD */
  slotDate: string;
  /** HH:mm */
  startTime: string;
  /** HH:mm */
  endTime: string;
};

export const MAX_INVOICE_SLOTS = 30;

/**
 * Both ways an invoice is paid. An invoice that still needs a schedule sends
 * the chosen slots with the pay request; one whose slots are already settled
 * (`availableAction: PAY` — e.g. an add-on to a confirmed booking) pays
 * straight away. Either way the returned client secret opens the Stripe sheet.
 */
export const useInvoiceActions = (
  quoteId: string,
  onCompleted?: () => void,
) => {
  const { presentForClientSecret } = useStripeCheckout();
  const [isBusy, setIsBusy] = useState(false);

  /** The pay call and the Stripe sheet, shared by both entry points. */
  const startPayment = useCallback(
    async (invoiceId: string | number, body: { slots?: InvoiceSlot[] }) => {
      setIsBusy(true);

      try {
        console.log(
          'INVOICE_PAY_REQUEST ===>',
          invoiceId,
          JSON.stringify(body, null, 2),
        );

        const payResponse: any = await APIKit().post(
          API_END_POINTS.payInvoice(quoteId, invoiceId),
          body,
        );
        console.log(
          'INVOICE_PAY_RESPONSE ===>',
          payResponse?.status,
          JSON.stringify(payResponse?.data),
        );

        const clientSecret = payResponse?.data?.data?.clientSecret;

        if (!clientSecret) {
          throw new Error('Payment could not be started');
        }

        const outcome = await presentForClientSecret(
          clientSecret,
          payResponse?.data?.data?.currency,
        );

        // A failed or abandoned payment keeps any slots already sent, so there
        // is nothing to undo and the customer does not have to pick again.
        if (outcome === 'cancelled') {
          return;
        }

        showToast('success', 'Payment submitted', '');
        onCompleted?.();
      } catch (error: any) {
        console.log(
          'INVOICE_ACTION_ERROR ===>',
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
    [quoteId, presentForClientSecret, onCompleted],
  );

  const confirmSlotsAndPay = useCallback(
    async (invoiceId: string | number | undefined, slots: InvoiceSlot[]) => {
      if (invoiceId === undefined || invoiceId === null) {
        showToast('error', 'Invoice is not available yet', '');
        return;
      }

      if (!slots.length) {
        showToast('error', 'Please choose at least one slot', '');
        return;
      }

      if (slots.length > MAX_INVOICE_SLOTS) {
        showToast(
          'error',
          `You can choose up to ${MAX_INVOICE_SLOTS} slots`,
          '',
        );
        return;
      }

      // The slots are validated server-side before anything is written.
      await startPayment(invoiceId, { slots });
    },
    [startPayment],
  );

  /** No schedule to choose — the invoice's slots are already fixed. */
  const payInvoice = useCallback(
    async (invoiceId: string | number) => {
      if (isBusy) {
        return;
      }

      await startPayment(invoiceId, {});
    },
    [isBusy, startPayment],
  );

  return { confirmSlotsAndPay, payInvoice, isBusy };
};
