// components/StripePayment.js
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  StyleProp,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useStripe, PaymentSheetError } from '@stripe/stripe-react-native';
import APIKit from '../../apiServices';
import { API_END_POINTS } from '../../apiServices/apiEndpoint';
import { COLORS } from '../../themes';
import { showToast } from '../toastMessage';

type StripePaymentProps = {
  amount: number | string;
  id: number | string;
  onSuccess?: (paymentIntent: any) => void;
  onError?: (error: any) => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  // Custom button copy (defaults to the card-flow "Proceed to pay").
  label?: string;
  loadingLabel?: string;
  // Extra disabled control combined with the internal loading state.
  disabled?: boolean;
  // Override the default card-checkout client-secret fetch (e.g. reschedule
  // uses its own create-intent call). When omitted, the card flow runs.
  getClientSecret?: () => Promise<string>;
  // Runs after the sheet is initialised, right before it is presented — lets
  // the caller dismiss any covering RN Modal so the native sheet can appear.
  onBeforePresent?: () => Promise<void> | void;
};

type PaymentApiError = Error & {
  isPaymentApiError?: boolean;
};

export default function StripePayment({
  id,
  onSuccess,
  onError,
  style,
  textStyle,
  label,
  loadingLabel,
  disabled,
  getClientSecret,
  onBeforePresent,
}: StripePaymentProps) {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);
  const [, setBookingId] = useState<number | string | null>(null);
  const mountedRef = React.useRef(true);

  React.useEffect(
    () => () => {
      mountedRef.current = false;
    },
    [],
  );

  const safeSetLoading = (value: boolean) => {
    if (mountedRef.current) {
      setLoading(value);
    }
  };

  const getApiErrorMessage = (response: any, fallback: string) =>
    response?.data?.message ?? response?.message ?? fallback;

  const createPaymentApiError = (message: string) => {
    const error: PaymentApiError = new Error(message);
    error.isPaymentApiError = true;
    return error;
  };

  const fetchClientSecret = async () => {
    try {
      const checkoutResponse: any = await APIKit().post(
        API_END_POINTS.cardCheckout,
        {
          cartId: id,
        },
      );
      // console.log(
      //   'CHECKOUT_FULL_RESPONSE ===>',
      //   checkoutResponse?.status,
      //   JSON.stringify(checkoutResponse?.data, null, 2),
      // );

      if (checkoutResponse?.status !== 200) {
        const message = getApiErrorMessage(
          checkoutResponse,
          'Checkout failed. Please try again',
        );
        throw createPaymentApiError(message);
      }

      const checkoutBookingId = checkoutResponse?.data?.data?.bookingId;
      console.log('checkoutBookingId==>', checkoutBookingId);

      if (checkoutBookingId === undefined || checkoutBookingId === null) {
        throw createPaymentApiError(
          'Booking id missing from checkout response',
        );
      }

      setBookingId(checkoutBookingId);

      // Checkout already returns the Stripe clientSecret for a fresh, unconfirmed
      // intent — use it and skip create-intent. Calling create-intent again
      // returns an already-succeeded intent the sheet cannot present.
      const checkoutClientSecret = checkoutResponse?.data?.data?.clientSecret;
      if (checkoutClientSecret) {
        console.log('clientSecret (checkout)==>', checkoutClientSecret);
        return checkoutClientSecret;
      }
      console.log('checkoutBookingId 1212121212', checkoutBookingId);
      const intentResponse: any = await APIKit().post(
        API_END_POINTS.createPaymentIntent,
        {
          bookingId: checkoutBookingId,
        },
      );
      console.log(
        'CREATE_INTENT_FULL_RESPONSE ===>',
        intentResponse?.status,
        JSON.stringify(intentResponse?.data, null, 2),
      );

      if (intentResponse?.status !== 200) {
        const message = getApiErrorMessage(
          intentResponse,
          'Payment intent failed. Please try again',
        );
        throw createPaymentApiError(message);
      }

      const clientSecret = intentResponse?.data?.data?.clientSecret;
      console.log('clientSecret==>', clientSecret);
      if (!clientSecret) {
        throw createPaymentApiError(
          'Client secret missing from payment response',
        );
      }

      return clientSecret;
    } catch (error) {
      if ((error as PaymentApiError)?.isPaymentApiError) {
        throw error;
      }

      const message = error instanceof Error ? error.message : 'Payment error';
      throw createPaymentApiError(message);
    }
  };

  const handlePay = async () => {
    try {
      safeSetLoading(true);

      // Reschedule passes getClientSecret to use its own API; the card flow
      // omits it and falls back to the default cart-checkout fetch.
      const clientSecret = getClientSecret
        ? await getClientSecret()
        : await fetchClientSecret();

      const { error } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: 'FareedaCare',
        allowsDelayedPaymentMethods: true,
        googlePay: {
          merchantCountryCode: 'AE',
          currencyCode: 'AED',
          testEnv: true,
        },
        applePay: {
          merchantCountryCode: 'AE',
        },
      });

      if (error) {
        console.log('STRIPE_INIT_ERROR ===>', JSON.stringify(error));
        onError?.(error);
        Alert.alert('Init error', error.message);
      } else {
        // Let the caller dismiss any covering modal before presenting.
        await onBeforePresent?.();

        const result = await presentPaymentSheet();
        if (result.error) {
          console.log(
            'STRIPE_PRESENT_ERROR ===>',
            JSON.stringify(result.error),
          );
          if (result.error.code === PaymentSheetError.Canceled) {
            //console.log("Payment canceled");
          } else {
            if (result.error?.stripeErrorCode) onError?.(result.error);
            else Alert.alert('Payment failed!', result.error?.message);
          }
        } else {
          onSuccess?.(result);
        }
      }
    } catch (e) {
      const paymentError = e as PaymentApiError;
      const message = e instanceof Error ? e.message : 'Payment error';
      showToast('error', message, '');
      if (!paymentError?.isPaymentApiError) {
        onError?.(e);
      }
    } finally {
      safeSetLoading(false);
    }
  };

  return (
    <Pressable
      style={[styles.button, style]}
      onPress={handlePay}
      disabled={loading || disabled}
    >
      <Text style={[styles.buttonText, textStyle]}>
        {loading ? loadingLabel ?? 'Processing...' : label ?? 'Proceed to pay'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 15,
    padding: 15,
    backgroundColor: COLORS.primary,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#fff',
  },
});
