// core
import React from 'react';
import {Text, TouchableOpacity, View, ViewStyle} from 'react-native';

// Styles and themes
import {styles} from './styles';

interface RadioOption {
  id: string;
  label: string;
}

// Define the type for the props of radio button
interface RadioButtonProps {
  data: RadioOption[];
  value: string | boolean;
  onChangeValue: (selected: string) => void;
  containerStyle?: ViewStyle;
  labelStyle?: any;
  style?: ViewStyle;
  labelField?: string;
  valueField?: string;
  isDisabled?: boolean;
}

const RadioButton: React.FC<RadioButtonProps> = ({
  data,
  value,
  onChangeValue,
  containerStyle = {},
  labelStyle = {},
  style = {},
  labelField = 'label',
  valueField = 'id',
  isDisabled = false,
}) => {
  return (
    <View style={style}>
      {data?.map((item: any) => {
        return (
          <TouchableOpacity
            disabled={isDisabled}
            style={[styles.container, containerStyle]}
            onPress={() => onChangeValue(item)}
            key={item?.[valueField]}>
            {item?.[valueField] == value || item?.[labelField] == value ? (
              <View style={styles.selectedCircle1}>
                <View style={styles.selectedCircle2}></View>
              </View>
            ) : (
              <View style={styles.nonSelectedCircle}></View>
            )}
            <Text style={[styles.txt, labelStyle]}>{item?.[labelField]}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default RadioButton;
