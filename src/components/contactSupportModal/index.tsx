import React from 'react';
import { Linking, Modal, Pressable, View } from 'react-native';

import {
  callCalling as CallIcon,
  whatsapp as WhatsAppIcon,
} from '../../assets/svg';
import { COLORS } from '../../themes';
import AppText from '../appText';
import { showToast } from '../toastMessage';
import { styles } from './styles';

// Support contact details. Kept together so they can be swapped in one place if
// the numbers change.
export const SUPPORT_CONTACT = {
  /** Shown to the user, spaced for readability. */
  tollFreeDisplay: '+971 800 23232',
  /** Dialled/messaged — digits and a leading + only, as tel:/wa.me require. */
  tollFreeDial: '+97180023232',
  /** WhatsApp expects the number WITHOUT a leading + or spaces. */
  whatsAppNumber: '97180023232',
  websiteDisplay: 'fareedacare.com',
  websiteUrl: 'https://fareedacare.com/',
};

type ContactSupportModalProps = {
  visible: boolean;
  onClose: () => void;
};

const ContactSupportModal: React.FC<ContactSupportModalProps> = ({
  visible,
  onClose,
}) => {
  const openUrl = React.useCallback(
    async (url: string, failureMessage: string) => {
      try {
        await Linking.openURL(url);
      } catch {
        showToast('error', failureMessage, '');
      }
    },
    [],
  );

  // Prefer the WhatsApp app; fall back to wa.me, which opens the app when it is
  // installed and the web client otherwise. canOpenURL needs the whatsapp
  // scheme declared (LSApplicationQueriesSchemes on iOS) — without it the
  // check returns false and we simply take the wa.me route.
  const handleWhatsAppPress = React.useCallback(async () => {
    const appUrl = `whatsapp://send?phone=${SUPPORT_CONTACT.whatsAppNumber}`;
    const webUrl = `https://wa.me/${SUPPORT_CONTACT.whatsAppNumber}`;

    try {
      const canOpenApp = await Linking.canOpenURL(appUrl);

      await Linking.openURL(canOpenApp ? appUrl : webUrl);
    } catch {
      showToast('error', 'Unable to open WhatsApp', '');
    }
  }, []);

  const handleCallPress = React.useCallback(() => {
    openUrl(
      `tel:${SUPPORT_CONTACT.tollFreeDial}`,
      'Unable to open the dialler',
    );
  }, [openUrl]);

  const handleWebsitePress = React.useCallback(() => {
    openUrl(SUPPORT_CONTACT.websiteUrl, 'Unable to open the website');
  }, [openUrl]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        {/* Dismiss on outside tap. Sits behind the card so taps on the card
            itself are not caught by it. */}
        <Pressable style={styles.backdropPressable} onPress={onClose} />

        <View style={styles.card}>
          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <AppText weight="medium" size={16} style={styles.closeIcon}>
              ✕
            </AppText>
          </Pressable>

          <AppText weight="semibold" size={20} style={styles.title}>
            Need Help?
          </AppText>
          <AppText weight="regular" size={12} style={styles.subtitle}>
            Our team is here to help with bookings, pricing and anything else.
          </AppText>

          <View style={styles.divider} />

          <AppText weight="regular" size={11} style={styles.fieldLabel}>
            Toll free
          </AppText>
          <Pressable onPress={handleCallPress} hitSlop={6}>
            <AppText weight="semibold" size={22} style={styles.tollFree}>
              {SUPPORT_CONTACT.tollFreeDisplay}
            </AppText>
          </Pressable>

          <AppText weight="regular" size={11} style={styles.fieldLabel}>
            Website
          </AppText>
          <Pressable onPress={handleWebsitePress} hitSlop={6}>
            <AppText weight="medium" size={14} style={styles.website}>
              {SUPPORT_CONTACT.websiteDisplay}
            </AppText>
          </Pressable>

          <View style={styles.actionRow}>
            <Pressable
              style={[styles.actionButton, styles.whatsAppButton]}
              onPress={handleWhatsAppPress}
              accessibilityRole="button"
            >
              <WhatsAppIcon width={18} height={18} color={COLORS.white} />
              <AppText weight="medium" size={13} style={styles.actionLabel}>
                WhatsApp
              </AppText>
            </Pressable>

            <Pressable
              style={[styles.actionButton, styles.callButton]}
              onPress={handleCallPress}
              accessibilityRole="button"
            >
              <CallIcon width={18} height={18} />
              <AppText weight="medium" size={13} style={styles.actionLabel}>
                Call us
              </AppText>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ContactSupportModal;
