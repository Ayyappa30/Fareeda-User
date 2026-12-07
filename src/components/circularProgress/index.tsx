import React from 'react';
import {StyleSheet, View} from 'react-native';
import Svg, {Circle} from 'react-native-svg';
// import UserIcon from '../../assets/svg/cc/common/cc_home_userIcon.svg';
import {COLORS} from '../../themes';
const CircularProgress = ({size = 120, strokeWidth = 10, progress = 70}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * progress) / 100;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <Circle
          stroke="#E6E6E6"
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <Circle
          stroke={COLORS.primary}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View
        style={{
          position: 'absolute',
        }}>
        {/* <UserIcon /> */}
      </View>
      {/* <Text style={styles.percentageText}>{progress}%</Text> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // width: 140,
    // height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    position: 'absolute',
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
});

export default CircularProgress;
