// core
import React from 'react';
import {ActivityIndicator, View} from 'react-native';

// Styles and themes
import {COLORS} from '../../themes';
import {styles} from './styles';

interface SimpleLoaderProps {
  color?: string;
}

const SimpleLoader: React.FC<SimpleLoaderProps> = ({
  color = COLORS.primary,
}) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={color} size="large" />
    </View>
  );
};

export default SimpleLoader;
