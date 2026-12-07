import React from 'react';
import {
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { COLORS, FONTS } from '../../themes';
import AppText from '../appText';

interface ReasonCardProps {
  title: string;
  description: string;
  descriptionContent?: React.ReactNode;
  icon: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  iconContainerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  descriptionStyle?: StyleProp<TextStyle>;
}

const ReasonCard: React.FC<ReasonCardProps> = ({
  title,
  description,
  descriptionContent,
  icon,
  containerStyle,
  iconContainerStyle,
  titleStyle,
  descriptionStyle,
}) => {
  return (
    <View style={[styles.card, containerStyle]}>
      <View style={[styles.iconWrap, iconContainerStyle]}>{icon}</View>
      <View style={styles.copyWrap}>
        <AppText style={[styles.title, titleStyle]}>{title}</AppText>
        {descriptionContent ?? (
          <AppText style={[styles.description, descriptionStyle]}>
            {description}
          </AppText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: 72,
    borderWidth: 0.5,
    borderColor: COLORS.borderSeparate,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginBottom: 20,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  copyWrap: {
    flex: 1,
  },
  title: {
    ...FONTS.txtStyleFuturaMedium(14, COLORS.black1),
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  description: {
    ...FONTS.txtStyleFuturaRegular(12, COLORS.grey1),
    letterSpacing: -0.5,
  },
});

export default ReasonCard;
