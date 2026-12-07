// core
import React from 'react';
import {
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  StyleProp,
  Text,
  TextProps,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

// Styles and themes
// import crashlytics from '@react-native-firebase/crashlytics';
import { COLORS } from '../../themes';
import { styles } from './styles';

interface ButtonProps {
  label?: string;
  buttonStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  onPress?: () => void;
  disabled?: boolean;
  type?: 'filled' | 'outlined';
  loader?: boolean;
  leftIcon?: React.ReactNode;
  labelNumberOfLines?: TextProps['numberOfLines'];
  labelEllipsizeMode?: TextProps['ellipsizeMode'];
}

const Button: React.FC<ButtonProps> = ({
  label = 'Click Me',
  buttonStyle,
  labelStyle,
  onPress = () => {},
  disabled = false,
  type = 'filled',
  loader = false,
  leftIcon,
  labelNumberOfLines,
  labelEllipsizeMode = 'tail',
}) => {
  const getButtonStyles = () => {
    let baseStyle;

    if (type == 'filled') {
      baseStyle = [
        styles.filledButton,
        { backgroundColor: disabled ? COLORS.grey : COLORS.primary },
      ];
    } else if (type == 'outlined') {
      baseStyle = [
        styles.outlinedButton,
        { backgroundColor: COLORS.white },
      ];
    }

    return [baseStyle, buttonStyle];
  };

  const getTextStyles = () => {
    let baseStyle;

    if (type == 'filled') {
      baseStyle = styles.textStyle;
    } else if (type == 'outlined') {
      baseStyle = [styles.textStyle, { color: COLORS.primary }];
    }

    return [baseStyle, labelStyle];
  };

  const buttonStyles = getButtonStyles();
  const textStyles = getTextStyles();

  const buttonOnpress = () => {
    // crashlytics().log(`BUTTON PRESSED   :  ${label}`);
    Keyboard.dismiss();
    onPress();
  };

  return (
    <TouchableOpacity
      activeOpacity={loader ? 1 : 0.5}
      style={buttonStyles}
      disabled={disabled}
      onPress={loader ? () => {} : buttonOnpress}
    >
      {loader ? (
        <ActivityIndicator
          size="small"
          color={type == 'filled' ? COLORS.white : COLORS.primary}
        />
      ) : (
        <View style={localStyles.contentWrap}>
          {leftIcon ? <View style={localStyles.iconWrap}>{leftIcon}</View> : null}
          <Text
            style={textStyles}
            numberOfLines={labelNumberOfLines}
            ellipsizeMode={labelEllipsizeMode}
          >
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const localStyles = StyleSheet.create({
  contentWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  iconWrap: {
    marginRight: 8,
  },
});

export default Button;
