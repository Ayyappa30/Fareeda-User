import React from 'react';
import {
  ImageBackground,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import AppText from '../appText';
import { COLORS } from '../../themes';
import { QUOTE_CARD_HEIGHT_VALUE, QUOTE_CARD_WIDTH, styles } from './styles';

type NotFindingQuoteCardProps = {
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
};

const NotFindingQuoteCard = ({ style, onPress }: NotFindingQuoteCardProps) => (
  <ImageBackground
    source={require('../../assets/home-service.jpg')}
    style={[styles.quoteCard, style]}
    imageStyle={styles.quoteImage}
  >
    <Svg
      style={styles.quoteGradient}
      width={QUOTE_CARD_WIDTH}
      height={QUOTE_CARD_HEIGHT_VALUE}
    >
      <Defs>
        <LinearGradient id="quoteGradient" x1="100%" y1="20%" x2="0%" y2="80%">
          <Stop offset="26.1%" stopColor="#398D8F" stopOpacity="0" />
          <Stop offset="81.07%" stopColor="#398D8F" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <Rect
        width={QUOTE_CARD_WIDTH}
        height={QUOTE_CARD_HEIGHT_VALUE}
        fill="url(#quoteGradient)"
      />
    </Svg>
    <View style={styles.quoteTint}>
      <View>
        <AppText
          weight="bold"
          size={24}
          color={COLORS.borderGrey1}
          style={styles.quoteTitle}
        >
          Not Finding{'\n'}What you need?
        </AppText>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.borderGrey1}
          style={styles.quoteDescription}
        >
          Send a request and get pricing
        </AppText>
      </View>
      <Pressable style={styles.quoteButton} onPress={onPress}>
        <AppText
          weight="regular"
          size={12}
          color={COLORS.black1}
          style={styles.quoteText}
        >
          Get a Quote
        </AppText>
      </Pressable>
    </View>
  </ImageBackground>
);

export default NotFindingQuoteCard;
