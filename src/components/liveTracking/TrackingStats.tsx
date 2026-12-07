import React from 'react';
import {Text, View} from 'react-native';

import {LatLngPoint} from '../../types/liveTracking';
import {COLORS, FONTS} from '../../themes';
import {styles} from './styles';

interface TrackingStatsProps {
  distanceInMeters: number;
  isTracking: boolean;
  technicianLocation: LatLngPoint | null;
  pointsCount: number;
  userLocation: LatLngPoint | null;
}

const TrackingStats: React.FC<TrackingStatsProps> = ({
  distanceInMeters,
  isTracking,
  technicianLocation,
  pointsCount,
  userLocation,
}) => {
  const speedInKmph = Math.max(
    0,
    Math.round(((technicianLocation?.speed ?? 0) * 3.6 + Number.EPSILON) * 10) /
      10,
  );
  const distanceInKm =
    Math.round((distanceInMeters / 1000 + Number.EPSILON) * 100) / 100;

  return (
    <View style={styles.statsCard}>
      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>Status</Text>
        <Text
          style={[
            styles.statsValue,
            {color: isTracking ? COLORS.primary : '#64748B'},
          ]}>
          {isTracking ? 'Tracking Active' : 'Tracking Stopped'}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>User to Technician</Text>
        <Text style={styles.statsValue}>{distanceInKm} km</Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>Technician Speed</Text>
        <Text style={styles.statsValue}>{speedInKmph} km/h</Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statsLabel}>Polyline Points</Text>
        <Text style={styles.statsValue}>{pointsCount}</Text>
      </View>

      {userLocation ? (
        <View style={styles.coordinatesBlock}>
          <Text style={FONTS.txtStyleFuturaRegular(12, '#475569')}>
            You: {userLocation.latitude.toFixed(6)},{' '}
            {userLocation.longitude.toFixed(6)}
          </Text>
          {technicianLocation ? (
            <Text
              style={[
                FONTS.txtStyleFuturaRegular(12, '#475569'),
                {marginTop: 4},
              ]}>
              Technician: {technicianLocation.latitude.toFixed(6)},{' '}
              {technicianLocation.longitude.toFixed(6)}
            </Text>
          ) : null}
        </View>
      ) : technicianLocation ? (
        <View style={styles.coordinatesBlock}>
          <Text style={FONTS.txtStyleFuturaRegular(12, '#475569')}>
            Technician: {technicianLocation.latitude.toFixed(6)},{' '}
            {technicianLocation.longitude.toFixed(6)}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default TrackingStats;
