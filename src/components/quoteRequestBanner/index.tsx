import React from 'react';
import { Pressable, StyleProp, TextStyle, View, ViewStyle } from 'react-native';

import QuoteBannerBg from '../../assets/serviceDetails/quote-banner';
import AppText from '../appText';
import { styles } from './styles';

type QuoteRequestBannerProps = {
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  cardStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
  buttonStyle?: StyleProp<ViewStyle>;
  buttonTextStyle?: StyleProp<TextStyle>;
};

const QuoteRequestBanner = ({
  title = 'Not Finding\nWhat you need?',
  subtitle = 'Send a request and get pricing',
  buttonLabel = 'Get a Quote',
  onPress,
  containerStyle,
  cardStyle,
  titleStyle,
  subtitleStyle,
  buttonStyle,
  buttonTextStyle,
}: QuoteRequestBannerProps) => (
  <View style={[styles.section, containerStyle]}>
    <View style={[styles.card, cardStyle]}>
      <QuoteBannerBg
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        style={styles.background}
      />
      <View style={styles.overlay}>
        <AppText style={[styles.title, titleStyle]}>{title}</AppText>
        <AppText style={[styles.subtitle, subtitleStyle]}>{subtitle}</AppText>
        <Pressable style={[styles.button, buttonStyle]} onPress={onPress}>
          <AppText style={[styles.buttonText, buttonTextStyle]}>
            {buttonLabel}
          </AppText>
        </Pressable>
      </View>
    </View>
  </View>
);

export default QuoteRequestBanner;
