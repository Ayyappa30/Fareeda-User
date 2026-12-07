import React from 'react';
import { StyleProp, Text, TextProps, TextStyle } from 'react-native';
import { COLORS, FONTS } from '../../themes';
import { styles } from '../switch/styles';

interface AppTextProps extends TextProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
  size?: number;
  color?: string;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  isRequired?: boolean;
}

const getFontByWeight = (weight: AppTextProps['weight']) => {
  switch (weight) {
    case 'medium':
      return FONTS.txtStyleFuturaMedium;
    case 'semibold':
      return FONTS.txtStyleFuturaSemiBold;
    case 'bold':
      return FONTS.txtStyleFuturaBold;
    default:
      return FONTS.txtStyleFuturaRegular;
  }
};

const AppText: React.FC<AppTextProps> = ({
  children,
  style,
  size = 14,
  color = COLORS.darkBlack,
  weight = 'regular',
  isRequired = false,
  ...rest
}) => {
  const fontBuilder = getFontByWeight(weight);

  return (
    <Text style={[fontBuilder(size, color), style]} {...rest}>
      {children}
      {isRequired && <Text style={styles.requiredAsterisk}>*</Text>}
    </Text>
  );
};

export default AppText;
