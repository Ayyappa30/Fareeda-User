// core
import React from 'react';
import {DimensionValue, View} from 'react-native';

// Styles and themes
import {styles} from './styles';
import {COLORS} from '../../themes';

interface BarProps {
  barColor?: string;
  percentage?: string;
}

const ProgressBar: React.FC<BarProps> = ({
  barColor = COLORS.orange_5,
  percentage = '50%',
}) => {
  return (
    <View style={styles.barContainer}>
      <View style={styles.barOutter}>
        <View
          style={[
            styles.barInner,
            {width: percentage as DimensionValue, backgroundColor: barColor},
          ]}
        />
      </View>
    </View>
  );
};

export default ProgressBar;
