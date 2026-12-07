// core
import React from 'react';
import {moderateScale, scale} from 'react-native-size-matters';
import SwitchToggle from 'react-native-switch-toggle';

// Styles and themes
import {COLORS} from '../../themes';
import {styles} from './styles';

interface SwitchProps {
  value: boolean;
  onPress: () => void;
}

const ToggleSwitch: React.FC<SwitchProps> = ({value, onPress}) => {
  return (
    <SwitchToggle
      switchOn={value}
      onPress={onPress}
      circleColorOff={COLORS.primary}
      circleColorOn={COLORS.white}
      backgroundColorOn={COLORS.primary}
      backgroundColorOff={COLORS.gray_4}
      containerStyle={{
        width: scale(33),
        height: scale(19),
        borderRadius: scale(20),
        padding: value ? moderateScale(7) : 0,
      }}
      circleStyle={styles.circleStyle}
    />
  );
};

export default ToggleSwitch;
