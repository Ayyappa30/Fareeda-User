// core
import React, {ReactNode} from 'react';
import {StyleProp, Text, TouchableOpacity, View, ViewStyle} from 'react-native';

// Styles and themes
import {COLORS} from '../../themes';
import {styles} from './styles';

// Define the type for the props of radio button
interface FileuploadActionProps {
  label?: string;
  value?: string | ReactNode;
  placeholder?: string;
  rightIconOnpress?: () => void;
  rightIcon?: any;
  containerStyle?: StyleProp<ViewStyle>;
  isRequired?: boolean;
  rightTouchDisable?: boolean;
  onRootPress?: () => void;
  isRootTouchEnabled?: boolean;
}

const FileuploadAction: React.FC<FileuploadActionProps> = ({
  label,
  value,
  placeholder,
  rightIconOnpress,
  rightIcon,
  containerStyle,
  isRequired = false,
  rightTouchDisable = false,
  onRootPress = () => {},
  isRootTouchEnabled = false,
}) => {
  return (
    <View style={[styles.container]}>
      {/* Label */}
      {label && (
        <Text style={styles.labelStyle}>
          {label}
          {isRequired && <Text style={styles.required}>*</Text>}
        </Text>
      )}
      <TouchableOpacity
        onPress={onRootPress}
        disabled={isRootTouchEnabled}
        style={[
          styles.inputContainer,
          containerStyle,
          isRootTouchEnabled &&
            rightTouchDisable && {
              backgroundColor: COLORS.gray_12,
            },
        ]}>
        {/* Value */}
        <Text style={styles.valueStyle} numberOfLines={1}>
          {value ? value : placeholder}
        </Text>

        {/* Right Icon */}
        <TouchableOpacity
          disabled={rightTouchDisable}
          style={styles.icon}
          onPress={rightIconOnpress}
          activeOpacity={0.5}
          hitSlop={15}>
          {rightIcon}
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

export default FileuploadAction;
