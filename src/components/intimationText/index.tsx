// core
import React from 'react';
import {Text} from 'react-native';

// styles and themes
import {COLORS, FONTS} from '../../themes';

interface ErrorTextProps {
  message?: string;
  type?: 'error' | 'success' | 'default';
  fontSize?: number;
}

const IntimationText: React.FC<ErrorTextProps> = ({
  message,
  type,
  fontSize = 10,
}) => {
  const getColor = (): string => {
    switch (type) {
      case 'error':
        return '#FF0000';
      case 'success':
        return COLORS.green_1;
      default:
        return COLORS.gray_1;
    }
  };

  return message ? (
    <Text
      style={[
        FONTS.txtStyleFuturaRegular(fontSize, COLORS.primary),
        {color: getColor()},
      ]}>
      {message ?? ''}
    </Text>
  ) : null;
};

export default IntimationText;
