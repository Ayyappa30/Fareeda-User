import React from 'react';
import { Modal, View } from 'react-native';

import { COLORS } from '../../themes';
import AppText from '../appText';
import Button from '../button';
import OtpInput from '../otpInput';
import { styles } from './styles';

// Resend cooldown, shown as 00:59 counting down to 00:00.
const RESEND_SECONDS = 59;

const formatTimer = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds,
  ).padStart(2, '0')}`;
};

type DeleteAccountOtpModalProps = {
  visible: boolean;
  /** Number the OTP was sent to, e.g. "+971 501234567". */
  phoneLabel: string;
  isSubmitting: boolean;
  errorMessage: string;
  onSubmit: (otp: string) => void;
  /** Re-requests the OTP; resolves true on success so the timer can restart. */
  onResend: () => Promise<boolean>;
};

// Presentational only: the delete-account flow (send-otp / confirm APIs and the
// teardown) lives in the Menu screen. This collects the 6-digit code, runs the
// resend cooldown, and hands actions back via onSubmit / onResend.
const DeleteAccountOtpModal: React.FC<DeleteAccountOtpModalProps> = ({
  visible,
  phoneLabel,
  isSubmitting,
  errorMessage,
  onSubmit,
  onResend,
}) => {
  const [otp, setOtp] = React.useState('');
  // Bumped on each open to clear OtpInput's own boxes — the Modal keeps its
  // children mounted, so without this a reopened modal shows the last attempt.
  const [resetTrigger, setResetTrigger] = React.useState(0);
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [isResending, setIsResending] = React.useState(false);

  // Reset the field and start the cooldown fresh each time the modal opens.
  React.useEffect(() => {
    if (visible) {
      setOtp('');
      setResetTrigger(prev => prev + 1);
      setSecondsLeft(RESEND_SECONDS);
    }
  }, [visible]);

  // Tick the cooldown down once per second until it reaches 00:00.
  React.useEffect(() => {
    if (secondsLeft <= 0) {
      return undefined;
    }
    const id = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(id);
  }, [secondsLeft]);

  const handleVerify = () => {
    onSubmit(otp);
  };

  const handleResend = async () => {
    setIsResending(true);
    const sent = await onResend();
    if (sent) {
      setSecondsLeft(RESEND_SECONDS);
    }
    setIsResending(false);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      // The modal can only be dismissed by completing the flow: neither an
      // outside tap nor the Android back gesture (onRequestClose) closes it.
      onRequestClose={() => {}}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <AppText weight="semibold" size={18} style={styles.title}>
            Enter OTP
          </AppText>
          <AppText size={12} color={COLORS.grey} style={styles.subtitle}>
            Sent to {phoneLabel}
          </AppText>

          <OtpInput
            otpValue={setOtp}
            error={!errorMessage}
            errMessage={errorMessage}
            resetTrigger={resetTrigger}
          />

          <Button
            label="Verify OTP"
            onPress={handleVerify}
            disabled={isSubmitting || otp.trim().length !== 6}
            loader={isSubmitting}
            buttonStyle={styles.verifyButton}
          />

          <Button
            label={secondsLeft > 0 ? formatTimer(secondsLeft) : 'Resend OTP'}
            type="outlined"
            onPress={handleResend}
            disabled={secondsLeft > 0 || isResending}
            loader={isResending}
            buttonStyle={styles.resendButton}
          />
        </View>
      </View>
    </Modal>
  );
};

export default DeleteAccountOtpModal;
