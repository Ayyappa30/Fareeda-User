import React, { useCallback, useEffect, useRef } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';

interface Coordinate {
  latitude: number;
  longitude: number;
}

interface ReusableMapViewProps {
  coordinate: Coordinate | null;
  markerContent?: React.ReactNode;
  onMapLocationPress?: (coordinate: Coordinate) => void;
  onMarkerDragEnd?: (coordinate: Coordinate) => void;
  /** Tapping the pin — in centre-pointer mode this re-fetches the user's location. */
  onMarkerPress?: () => void;
}

const DEFAULT_COORDINATE: Coordinate = {
  latitude: 25.2048,
  longitude: 55.2708,
};

const DEFAULT_DELTA = 0.01;
// ~1m. Movements below this are map jitter, not a new location, so they must
// not trigger another reverse-geocode.
const COORDINATE_EPSILON = 0.00001;
// Collapses the repeated region-change callbacks a fling produces into one.
const REGION_SETTLE_DELAY = 350;

const isSameCoordinate = (first?: Coordinate | null, second?: Coordinate | null) =>
  !!first &&
  !!second &&
  Math.abs(first.latitude - second.latitude) < COORDINATE_EPSILON &&
  Math.abs(first.longitude - second.longitude) < COORDINATE_EPSILON;

const ReusableMapView: React.FC<ReusableMapViewProps> = ({
  coordinate,
  markerContent,
  onMapLocationPress,
  onMarkerDragEnd,
  onMarkerPress,
}) => {
  const mapRef = useRef<MapView>(null);
  const mapProvider = Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined;
  // The coordinate the map is already centred on. Comparing against it is what
  // stops the recentre effect from yanking the map back while the user drags.
  const appliedCoordinateRef = useRef<Coordinate | null>(null);
  // Callers null the coordinate while fetching a fresh fix. Holding the last
  // known one keeps the map mounted through that gap — unmounting it made the
  // whole map tear down and redraw, which read as a flicker.
  const lastCoordinateRef = useRef<Coordinate | null>(null);
  const regionSettleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  // Live zoom level, so recentring on a tap keeps the zoom the user chose
  // instead of snapping back to the default deltas.
  const currentRegionRef = useRef<Region | null>(null);

  const clearRegionSettleTimer = useCallback(() => {
    if (regionSettleTimerRef.current) {
      clearTimeout(regionSettleTimerRef.current);
      regionSettleTimerRef.current = null;
    }
  }, []);

  if (coordinate) {
    lastCoordinateRef.current = coordinate;
  }

  const renderedCoordinate = coordinate ?? lastCoordinateRef.current;
  const mapCoordinate = renderedCoordinate ?? DEFAULT_COORDINATE;

  useEffect(() => () => clearRegionSettleTimer(), [clearRegionSettleTimer]);

  useEffect(() => {
    if (
      !coordinate ||
      isSameCoordinate(appliedCoordinateRef.current, coordinate)
    ) {
      return;
    }

    appliedCoordinateRef.current = coordinate;
    mapRef.current?.animateToRegion(
      {
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        latitudeDelta: DEFAULT_DELTA,
        longitudeDelta: DEFAULT_DELTA,
      },
      500,
    );
  }, [coordinate]);

  // Fires once the pan/pinch settles. A fling can still report more than once,
  // so the callback is debounced and sub-metre changes are dropped — together
  // that keeps the reverse-geocode to one request per real move.
  const handleRegionChangeComplete = useCallback(
    (region: Region) => {
      currentRegionRef.current = region;

      const nextCoordinate = {
        latitude: region.latitude,
        longitude: region.longitude,
      };

      if (isSameCoordinate(appliedCoordinateRef.current, nextCoordinate)) {
        // Settled on the coordinate we already own — either our own recentre
        // animation or a no-op move. Drop anything an intermediate frame of
        // that animation queued, so it can't fire a second lookup.
        clearRegionSettleTimer();
        return;
      }

      clearRegionSettleTimer();

      regionSettleTimerRef.current = setTimeout(() => {
        appliedCoordinateRef.current = nextCoordinate;
        onMapLocationPress?.(nextCoordinate);
      }, REGION_SETTLE_DELAY);
    },
    [clearRegionSettleTimer, onMapLocationPress],
  );

  // A tap anywhere on the map (or on a POI) selects that point: the camera
  // recentres on it so the centre pointer and the fetched address agree, and
  // the same callback the drag flow uses does the reverse-geocode — one
  // request per tap, no second state.
  const handleMapPress = useCallback(
    (nextCoordinate: Coordinate) => {
      clearRegionSettleTimer();

      // Claimed before animating so every region event the animation emits is
      // recognised as ours and never queues a duplicate lookup.
      appliedCoordinateRef.current = nextCoordinate;

      mapRef.current?.animateToRegion(
        {
          latitude: nextCoordinate.latitude,
          longitude: nextCoordinate.longitude,
          latitudeDelta:
            currentRegionRef.current?.latitudeDelta ?? DEFAULT_DELTA,
          longitudeDelta:
            currentRegionRef.current?.longitudeDelta ?? DEFAULT_DELTA,
        },
        250,
      );

      onMapLocationPress?.(nextCoordinate);
    },
    [clearRegionSettleTimer, onMapLocationPress],
  );

  if (!renderedCoordinate) {
    return null;
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={mapProvider}
        style={styles.map}
        initialRegion={{
          latitude: mapCoordinate.latitude,
          longitude: mapCoordinate.longitude,
          latitudeDelta: DEFAULT_DELTA,
          longitudeDelta: DEFAULT_DELTA,
        }}
        showsCompass={true}
        showsBuildings={true}
        showsUserLocation={false}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        // Pan and pinch stay on; tilt/rotate are off so a two-finger gesture
        // always reads as a zoom.
        scrollEnabled
        zoomEnabled
        pitchEnabled={false}
        rotateEnabled={false}
        onRegionChangeComplete={handleRegionChangeComplete}
        onPoiClick={event => {
          handleMapPress(event.nativeEvent.coordinate);
        }}
        onPress={event => {
          handleMapPress(event.nativeEvent.coordinate);
        }}
      >
        {/* Without a centre pointer the pin lives on the map and is dragged
            directly — kept so callers that don't pass markerContent behave as
            before. */}
        {!markerContent ? (
          <Marker
            coordinate={renderedCoordinate}
            anchor={{ x: 0.5, y: 1 }}
            draggable
            onDragEnd={event => {
              const draggedCoordinate = event.nativeEvent.coordinate;
              clearRegionSettleTimer();
              appliedCoordinateRef.current = draggedCoordinate;
              onMarkerDragEnd?.(draggedCoordinate);
            }}
            onPress={onMarkerPress}
          />
        ) : null}
      </MapView>

      {/* Fixed centre pointer: the map moves underneath it, and whatever it
          lands on becomes the selected location. The wrapper covers the top
          half of the map and bottom-aligns its child, so the pin's tip — not
          its centre — sits exactly on the map centre, whatever its height. */}
      {markerContent ? (
        // box-none so pans and pinches still reach the map everywhere except
        // the pin itself, which is tappable to re-locate the user.
        <View style={styles.centerPointer} pointerEvents="box-none">
          {onMarkerPress ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onMarkerPress}
              hitSlop={12}
            >
              {markerContent}
            </TouchableOpacity>
          ) : (
            markerContent
          )}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  centerPointer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: '50%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});

export default ReusableMapView;
