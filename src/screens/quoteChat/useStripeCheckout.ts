import { useCallback } from 'react';
import { useStripe, PaymentSheetError } from '@stripe/stripe-react-native';

/** Outcome of presenting the sheet — cancelling is not an error. */
export type StripeCheckoutResult = 'paid' | 'cancelled';

/**
 * Opens the Stripe payment sheet for a client secret. Shared by the site-visit
 * and invoice payment flows, which differ only in how they obtain the secret.
 */
export const useStripeCheckout = () => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const presentForClientSecret = useCallback(
    async (
      clientSecret: string,
      currency = 'AED',
    ): Promise<StripeCheckoutResult> => {
      const { error: initError } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: 'Fareeda',
        allowsDelayedPaymentMethods: true,
        googlePay: {
          merchantCountryCode: 'AE',
          currencyCode: currency,
          testEnv: __DEV__,
        },
        applePay: { merchantCountryCode: 'AE' },
      });

      if (initError) {
        throw new Error(initError.message);
      }

      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        if (presentError.code === PaymentSheetError.Canceled) {
          return 'cancelled';
        }

        throw new Error(presentError.message);
      }

      return 'paid';
    },
    [initPaymentSheet, presentPaymentSheet],
  );

  return { presentForClientSecret };
};
