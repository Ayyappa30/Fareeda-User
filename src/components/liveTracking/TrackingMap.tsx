import React from 'react';
import { Platform, StyleProp, Text, View, ViewStyle } from 'react-native';

import { LatLngPoint } from '../../types/liveTracking';
import { FONTS } from '../../themes';

interface TrackingMapProps {
  distanceInMeters: number;
  technicianLocation: LatLngPoint | null;
  mapRef: React.RefObject<any>;
  technicianRouteCoordinates: LatLngPoint[];
  userLocation: LatLngPoint | null;
  style?: StyleProp<ViewStyle>;
}

const TrackingMap: React.FC<TrackingMapProps> = ({
  distanceInMeters,
  technicianLocation,
  mapRef,
  technicianRouteCoordinates,
  userLocation,
  style,
}) => {
  let MapViewModule: any = null;

  try {
    MapViewModule = require('react-native-maps');
  } catch {
    MapViewModule = null;
  }

  const userToTechnicianPolyline =
    technicianRouteCoordinates.length > 1
      ? technicianRouteCoordinates
      : userLocation && technicianLocation
        ? [technicianLocation, userLocation]
      : [];

  const polylineStrokeWidth = Math.max(
    2,
    Math.min(6, Math.round(distanceInMeters / 500)),
  );

  if (!MapViewModule?.default) {
    return (
      <View
        style={[
          style,
          {
            alignItems: 'center',
            backgroundColor: '#E2E8F0',
            justifyContent: 'center',
            padding: 24,
          },
        ]}
      >
        <Text style={FONTS.txtStyleFuturaSemiBold(16, '#0F172A')}>
          Map preview unavailable
        </Text>
        <Text
          style={[
            FONTS.txtStyleFuturaRegular(13, '#475569'),
            { marginTop: 8, textAlign: 'center' },
          ]}
        >
          react-native-maps native module is not installed in this build yet.
        </Text>
      </View>
    );
  }

  if (!userLocation) {
    return (
      <View
        style={[
          style,
          {
            alignItems: 'center',
            backgroundColor: '#E2E8F0',
            justifyContent: 'center',
            padding: 24,
          },
        ]}
      >
        <Text style={FONTS.txtStyleFuturaSemiBold(16, '#0F172A')}>
          Fetching current location...
        </Text>
        <Text
          style={[
            FONTS.txtStyleFuturaRegular(13, '#475569'),
            { marginTop: 8, textAlign: 'center' },
          ]}
        >
          The map will open at your live location once GPS is available.
        </Text>
      </View>
    );
  }

  const MapView = MapViewModule.default;
  const Marker = MapViewModule.Marker;
  const Polyline = MapViewModule.Polyline;
  const PROVIDER_GOOGLE = MapViewModule.PROVIDER_GOOGLE;
  const mapProvider =
    Platform.OS === 'android' && PROVIDER_GOOGLE ? PROVIDER_GOOGLE : undefined;
  const initialRegion = {
    latitude: userLocation.latitude,
    longitude: userLocation.longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  return (
    <MapView
      key={`${userLocation.latitude}-${userLocation.longitude}`}
      ref={mapRef}
      provider={mapProvider}
      style={style}
      initialRegion={initialRegion}
      moveOnMarkerPress={false}
      showsCompass={true}
      showsBuildings={true}
      showsIndoorLevelPicker={false}
      showsUserLocation={false}
      showsMyLocationButton={false}
      toolbarEnabled={false}
    >
      {userToTechnicianPolyline.length > 1 ? (
        <Polyline
          coordinates={userToTechnicianPolyline}
          strokeColor="#B41E45"
          strokeWidth={polylineStrokeWidth}
        />
      ) : null}

      {userLocation ? (
        <Marker
          coordinate={userLocation}
          anchor={{x: 0.5, y: 1}}
          description="Current user position"
          identifier="user-location"
          pinColor="#2563EB"
          tracksViewChanges={false}
          title="Your Location"
        />
      ) : null}

      {technicianLocation || technicianRouteCoordinates[0] ? (
        <Marker
          coordinate={technicianLocation || technicianRouteCoordinates[0]}
          anchor={{x: 0.5, y: 1}}
          description="Current technician position"
          identifier="technician-location"
          pinColor="#F59E0B"
          tracksViewChanges={false}
          title="Technician Location"
        />
      ) : null}
    </MapView>
  );
};

export default TrackingMap;
