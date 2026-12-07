// core
import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  StyleProp,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

// svg icons

// Styles and themes
import { COLORS } from '../../themes';
import IntimationText from '../intimationText';
import { styles } from './styles';

interface InputProps {
  label?: string;
  labelStyle?: any;
  inputStyle?: any;
  inputBoxStyle?: any;
  value: string;
  onChange?: (text: string) => void;
  placeholder: string;
  placeholderTextColor: string;
  keyboardType?: KeyboardTypeOptions;
  editable?: boolean;
  multiline?: boolean;
  secureTextEntry?: boolean;
  leftIcon?: any;
  maxLength?: any;
  rightIcon?: any;
  leftIconOnPress?: () => void;
  rightIconOnpress?: () => void;
  isRequired?: boolean;
  onFocus?: () => void;
  onBlur?: (e: any) => void;
  error?: string | false;
  containerStyle?: StyleProp<ViewStyle>;
  mainContainerStyle?: StyleProp<ViewStyle>;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

const InputField: React.FC<InputProps> = ({
  label = '',
  value,
  onChange,
  placeholder = '',
  placeholderTextColor = COLORS.grey,
  keyboardType,
  editable = true,
  multiline = false,
  secureTextEntry = false,
  leftIcon,
  maxLength,
  rightIcon,
  leftIconOnPress,
  rightIconOnpress,
  labelStyle = styles.labelStyle,
  inputStyle = styles.input,
  inputBoxStyle = {},
  isRequired = false,
  onFocus = () => {},
  onBlur = () => {},
  error = '',
  containerStyle,
  autoCapitalize = 'none',
  mainContainerStyle,
}) => {
  const [show, setShow] = useState(secureTextEntry);
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus();
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    onBlur(e);
  };

  return (
    <View style={mainContainerStyle}>
      <View style={[styles.container, containerStyle]}>
        {/* Label */}
        {!!label && (
          <Text style={[styles.labelStyle, labelStyle]}>
            {label}
            {isRequired && <Text style={styles.required}>*</Text>}
          </Text>
        )}
        <View
          style={[
            styles.inputContainer,
            inputBoxStyle,
            isFocused && styles.focusedInputContainer,
            error && {
              borderColor: '#FF0000',
            },
          ]}
        >
          {/* Left Icon */}
          {leftIcon && (
            <TouchableOpacity
              style={styles.leftIcon}
              onPress={leftIconOnPress}
              activeOpacity={leftIconOnPress ? 0.5 : 1}
            >
              {leftIcon}
            </TouchableOpacity>
          )}

          {/* TextInput */}
          <TextInput
            style={[styles.input, inputStyle, !editable && styles.editable]}
            onChangeText={onChange}
            value={value}
            placeholder={placeholder}
            placeholderTextColor={placeholderTextColor}
            keyboardType={keyboardType}
            autoCorrect={false}
            editable={editable}
            multiline={multiline}
            secureTextEntry={show}
            maxLength={maxLength}
            onFocus={handleFocus}
            onBlur={handleBlur}
            autoCapitalize={autoCapitalize}
          />

          {/* Right Icon */}
          {secureTextEntry ? (
            <TouchableOpacity
              onPress={() => setShow(!show)}
              style={styles.icon}
              activeOpacity={0.5}
            ></TouchableOpacity>
          ) : (
            rightIcon && (
              <TouchableOpacity
                style={styles.icon}
                onPress={rightIconOnpress}
                activeOpacity={rightIconOnpress ? 0.5 : 1}
              >
                {rightIcon}
              </TouchableOpacity>
            )
          )}
        </View>
      </View>
      <IntimationText message={error ? error : undefined} type={'error'} />
    </View>
  );
};

export default InputField;
