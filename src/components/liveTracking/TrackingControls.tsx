import React from 'react';
import {View} from 'react-native';

import Button from '../button';
import {styles} from './styles';

interface TrackingControlsProps {
  isTracking: boolean;
  onClear: () => void;
  onRecenter: () => void;
  onStart: () => void;
  onStop: () => void;
}

const TrackingControls: React.FC<TrackingControlsProps> = ({
  isTracking,
  onClear,
  onRecenter,
  onStart,
  onStop,
}) => {
  return (
    <View style={styles.controlsWrapper}>
      <Button
        label={isTracking ? 'Stop Tracking' : 'Start Tracking'}
        onPress={isTracking ? onStop : onStart}
      />
      <View style={styles.controlsSpacer} />
      <Button label="Recenter" onPress={onRecenter} type="outlined" />
      <View style={styles.controlsSpacer} />
      <Button label="Clear Route" onPress={onClear} type="outlined" />
    </View>
  );
};

export default TrackingControls;
