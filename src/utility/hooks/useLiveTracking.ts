import {useEffect, useRef, useState} from 'react';
import Geolocation from '@react-native-community/geolocation';
import {Alert} from 'react-native';

import {getRouteCoordinates} from '../../redux/slices/commonSlice';
import {store} from '../../redux/store';
import {LatLngPoint} from '../../types/liveTracking';
import {promptForLocationPermission} from '../permissions/locationPermission';

const TECHNICIAN_STEP_DISTANCE_IN_METERS = 20;
const TECHNICIAN_UPDATE_INTERVAL_IN_MS = 2000;
const TECHNICIAN_SPEED_IN_METERS_PER_SECOND =
  TECHNICIAN_STEP_DISTANCE_IN_METERS /
  (TECHNICIAN_UPDATE_INTERVAL_IN_MS / 1000);

const toRadians = (value: number) => (value * Math.PI) / 180;

const getDistanceInMeters = (
  startPoint: LatLngPoint,
  endPoint: LatLngPoint,
): number => {
  const earthRadius = 6371000;
  const latitudeDiff = toRadians(endPoint.latitude - startPoint.latitude);
  const longitudeDiff = toRadians(endPoint.longitude - startPoint.longitude);

  const haversineValue =
    Math.sin(latitudeDiff / 2) * Math.sin(latitudeDiff / 2) +
    Math.cos(toRadians(startPoint.latitude)) *
      Math.cos(toRadians(endPoint.latitude)) *
      Math.sin(longitudeDiff / 2) *
      Math.sin(longitudeDiff / 2);

  const centralAngle =
    2 * Math.atan2(Math.sqrt(haversineValue), Math.sqrt(1 - haversineValue));

  return earthRadius * centralAngle;
};

const getBearingInDegrees = (
  startPoint: LatLngPoint,
  endPoint: LatLngPoint,
): number => {
  const latitudeStart = toRadians(startPoint.latitude);
  const latitudeEnd = toRadians(endPoint.latitude);
  const longitudeDiff = toRadians(endPoint.longitude - startPoint.longitude);

  const y = Math.sin(longitudeDiff) * Math.cos(latitudeEnd);
  const x =
    Math.cos(latitudeStart) * Math.sin(latitudeEnd) -
    Math.sin(latitudeStart) *
      Math.cos(latitudeEnd) *
      Math.cos(longitudeDiff);

  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

const getDestinationPoint = (
  baseLocation: LatLngPoint,
  distanceInMeters: number,
  bearingInDegrees: number,
): LatLngPoint => ({
  ...(() => {
    const earthRadius = 6371000;
    const angularDistance = distanceInMeters / earthRadius;
    const bearingInRadians = toRadians(bearingInDegrees);
    const latitudeInRadians = toRadians(baseLocation.latitude);
    const longitudeInRadians = toRadians(baseLocation.longitude);

    const destinationLatitude = Math.asin(
      Math.sin(latitudeInRadians) * Math.cos(angularDistance) +
        Math.cos(latitudeInRadians) *
          Math.sin(angularDistance) *
          Math.cos(bearingInRadians),
    );

    const destinationLongitude =
      longitudeInRadians +
      Math.atan2(
        Math.sin(bearingInRadians) *
          Math.sin(angularDistance) *
          Math.cos(latitudeInRadians),
        Math.cos(angularDistance) -
          Math.sin(latitudeInRadians) * Math.sin(destinationLatitude),
      );

    return {
      latitude: (destinationLatitude * 180) / Math.PI,
      longitude: (destinationLongitude * 180) / Math.PI,
    };
  })(),
  heading: bearingInDegrees,
  speed: 9,
  timestamp: Date.now(),
});

const createInitialTechnicianLocation = (
  baseLocation: LatLngPoint,
): LatLngPoint => getDestinationPoint(baseLocation, 3000, 45);

const buildRouteWithExplicitEndpoints = (
  origin: LatLngPoint,
  destination: LatLngPoint,
  decodedRouteCoordinates: LatLngPoint[],
): LatLngPoint[] => {
  const sanitizedMiddlePoints = decodedRouteCoordinates.filter(
    point =>
      getDistanceInMeters(point, origin) > 10 &&
      getDistanceInMeters(point, destination) > 10,
  );

  return [origin, ...sanitizedMiddlePoints, destination];
};

const interpolateCoordinate = (
  startPoint: LatLngPoint,
  endPoint: LatLngPoint,
  fraction: number,
): LatLngPoint => ({
  latitude:
    startPoint.latitude + (endPoint.latitude - startPoint.latitude) * fraction,
  longitude:
    startPoint.longitude +
    (endPoint.longitude - startPoint.longitude) * fraction,
});

const enrichTrackingPoint = (
  point: LatLngPoint,
  nextPoint?: LatLngPoint,
): LatLngPoint => ({
  ...point,
  heading: nextPoint ? getBearingInDegrees(point, nextPoint) : point.heading ?? 0,
  speed: nextPoint ? TECHNICIAN_SPEED_IN_METERS_PER_SECOND : 0,
  timestamp: Date.now(),
});

const createSimulationCheckpoints = (
  routeCoordinates: LatLngPoint[],
  stepDistanceInMeters: number,
): LatLngPoint[] => {
  if (routeCoordinates.length < 2) {
    return routeCoordinates;
  }

  const cumulativeDistances = [0];

  for (let index = 1; index < routeCoordinates.length; index += 1) {
    cumulativeDistances[index] =
      cumulativeDistances[index - 1] +
      getDistanceInMeters(routeCoordinates[index - 1], routeCoordinates[index]);
  }

  const totalDistance = cumulativeDistances[cumulativeDistances.length - 1];

  if (totalDistance <= stepDistanceInMeters) {
    return routeCoordinates.map((point, index) =>
      enrichTrackingPoint(point, routeCoordinates[index + 1]),
    );
  }

  const checkpoints: LatLngPoint[] = [];
  let targetDistance = 0;
  let segmentIndex = 1;

  while (targetDistance < totalDistance && segmentIndex < routeCoordinates.length) {
    while (
      segmentIndex < cumulativeDistances.length &&
      cumulativeDistances[segmentIndex] < targetDistance
    ) {
      segmentIndex += 1;
    }

    if (segmentIndex >= routeCoordinates.length) {
      break;
    }

    const segmentStart = routeCoordinates[segmentIndex - 1];
    const segmentEnd = routeCoordinates[segmentIndex];
    const segmentStartDistance = cumulativeDistances[segmentIndex - 1];
    const segmentLength =
      cumulativeDistances[segmentIndex] - segmentStartDistance;
    const distanceIntoSegment = targetDistance - segmentStartDistance;
    const interpolationFraction =
      segmentLength === 0 ? 0 : distanceIntoSegment / segmentLength;

    checkpoints.push(
      interpolateCoordinate(segmentStart, segmentEnd, interpolationFraction),
    );
    targetDistance += stepDistanceInMeters;
  }

  checkpoints.push(routeCoordinates[routeCoordinates.length - 1]);

  return checkpoints.map((point, index) =>
    enrichTrackingPoint(point, checkpoints[index + 1]),
  );
};

const mapPositionToLatLng = (position: any): LatLngPoint => ({
  latitude: position.coords.latitude,
  longitude: position.coords.longitude,
  heading: position.coords.heading,
  speed: position.coords.speed,
  timestamp: position.timestamp,
});

export const useLiveTracking = (_initialTechnicianLocation?: LatLngPoint) => {
  const [isTracking, setIsTracking] = useState(false);
  const [userLocation, setUserLocation] = useState<LatLngPoint | null>(
    null,
  );
  const [technicianLocation, setTechnicianLocation] =
    useState<LatLngPoint | null>(null);
  const [technicianRouteCoordinates, setTechnicianRouteCoordinates] = useState<
    LatLngPoint[]
  >([]);
  const [distanceInMeters, setDistanceInMeters] = useState(0);

  const watchIdRef = useRef<number | null>(null);
  const technicianIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const activeRouteIndexRef = useRef(0);
  const isFetchingRouteRef = useRef(false);
  const technicianOriginRef = useRef<LatLngPoint | null>(null);

  const startTechnicianSimulation = async (baseUserLocation: LatLngPoint) => {
    if (isFetchingRouteRef.current) {
      return;
    }

    isFetchingRouteRef.current = true;

    const seededTechnicianLocation = createInitialTechnicianLocation(
      baseUserLocation,
    );
    technicianOriginRef.current = seededTechnicianLocation;
    setTechnicianLocation(seededTechnicianLocation);
    setTechnicianRouteCoordinates([seededTechnicianLocation, baseUserLocation]);

    try {
      const decodedRouteCoordinates = await store
        .dispatch(
          getRouteCoordinates({
            data: {
              origin: seededTechnicianLocation,
              destination: baseUserLocation,
            },
          }),
        )
        .unwrap();

      if (decodedRouteCoordinates.length < 2) {
        throw new Error('Route returned too few coordinates.');
      }

      const roadRouteCoordinates = buildRouteWithExplicitEndpoints(
        seededTechnicianLocation,
        baseUserLocation,
        decodedRouteCoordinates,
      );
      const simulationCheckpoints = createSimulationCheckpoints(
        roadRouteCoordinates,
        TECHNICIAN_STEP_DISTANCE_IN_METERS,
      );

      activeRouteIndexRef.current = 0;
      routeCoordinatesRef.current = simulationCheckpoints;
      setTechnicianRouteCoordinates(simulationCheckpoints);
      setTechnicianLocation(simulationCheckpoints[0] || seededTechnicianLocation);
    } catch (error: any) {
      console.log('Route fetch error:', error?.message || error);
      Alert.alert(
        'Unable to fetch road route',
        error?.message ||
          'Could not fetch a road route from Google. Check your Routes API key setup.',
      );
      const fallbackCheckpoints = createSimulationCheckpoints(
        [seededTechnicianLocation, baseUserLocation],
        TECHNICIAN_STEP_DISTANCE_IN_METERS,
      );

      activeRouteIndexRef.current = 0;
      routeCoordinatesRef.current = fallbackCheckpoints;
      setTechnicianRouteCoordinates(fallbackCheckpoints);
      setTechnicianLocation(fallbackCheckpoints[0] || seededTechnicianLocation);
    } finally {
      isFetchingRouteRef.current = false;
    }

    if (technicianIntervalRef.current) {
      clearInterval(technicianIntervalRef.current);
    }

    technicianIntervalRef.current = setInterval(() => {
      setTechnicianLocation(previousTechnicianLocation => {
        const routeCoordinates = routeCoordinatesRef.current;

        if (!previousTechnicianLocation || routeCoordinates.length < 2) {
          return previousTechnicianLocation;
        }

        const isAtFinalCheckpoint =
          activeRouteIndexRef.current >= routeCoordinates.length - 1;

        if (isAtFinalCheckpoint) {
          if (technicianIntervalRef.current) {
            clearInterval(technicianIntervalRef.current);
            technicianIntervalRef.current = null;
          }

          return routeCoordinates[routeCoordinates.length - 1];
        }

        const nextRouteIndex = activeRouteIndexRef.current + 1;

        activeRouteIndexRef.current = nextRouteIndex;

        if (
          nextRouteIndex >= routeCoordinates.length - 1 &&
          technicianIntervalRef.current
        ) {
          clearInterval(technicianIntervalRef.current);
          technicianIntervalRef.current = null;
        }

        return routeCoordinates[nextRouteIndex];
      });
    }, TECHNICIAN_UPDATE_INTERVAL_IN_MS);
  };

  const baseUserLocationRef = useRef<LatLngPoint | null>(null);
  const routeCoordinatesRef = useRef<LatLngPoint[]>([]);

  const stopTracking = () => {
    setIsTracking(false);

    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (technicianIntervalRef.current) {
      clearInterval(technicianIntervalRef.current);
      technicianIntervalRef.current = null;
    }
  };

  const seedUserAndTechnician = (position: any) => {
    const resolvedUserLocation = mapPositionToLatLng(position);

    baseUserLocationRef.current = resolvedUserLocation;
    setUserLocation(resolvedUserLocation);

    if (!technicianLocation) {
      startTechnicianSimulation(resolvedUserLocation);
    }
  };

  const startTracking = async () => {
    const granted = await promptForLocationPermission();

    if (!granted || isTracking) {
      return;
    }

    setIsTracking(true);
    Geolocation.setRNConfiguration({
      skipPermissionRequests: true,
      authorizationLevel: 'whenInUse',
      locationProvider: 'playServices',
    });

    Geolocation.getCurrentPosition(
      position => {
        seedUserAndTechnician(position);
      },
      error => {
        console.log('Initial high accuracy location error:', error);

        Geolocation.getCurrentPosition(
          fallbackPosition => {
            seedUserAndTechnician(fallbackPosition);
          },
          fallbackError => {
            console.log('Fallback location error:', fallbackError);
            Alert.alert(
              'Unable to fetch location',
              `Could not read your current location. Error: ${fallbackError?.message || 'Unknown error'}`,
            );
          },
          {
            enableHighAccuracy: false,
            timeout: 20000,
            maximumAge: 15000,
          },
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000,
      },
    );

    watchIdRef.current = Geolocation.watchPosition(
      position => {
        const nextUserLocation: LatLngPoint = mapPositionToLatLng(position);

        baseUserLocationRef.current = nextUserLocation;
        setUserLocation(nextUserLocation);

        if (
          !technicianLocation &&
          !technicianIntervalRef.current &&
          !isFetchingRouteRef.current
        ) {
          startTechnicianSimulation(nextUserLocation);
        }
      },
      error => {
        console.log('Live tracking error:', error);
        stopTracking();
      },
      {
        enableHighAccuracy: false,
        distanceFilter: 1,
        interval: 2000,
        fastestInterval: 2000,
        maximumAge: 10000,
        timeout: 20000,
      },
    );
  };

  const clearTracking = () => {
    setUserLocation(null);
    setTechnicianLocation(null);
    setTechnicianRouteCoordinates([]);
    setDistanceInMeters(0);
    baseUserLocationRef.current = null;
    routeCoordinatesRef.current = [];
    activeRouteIndexRef.current = 0;
    technicianOriginRef.current = null;

    if (technicianIntervalRef.current) {
      clearInterval(technicianIntervalRef.current);
      technicianIntervalRef.current = null;
    }
  };

  useEffect(() => {
    routeCoordinatesRef.current = technicianRouteCoordinates;
  }, [technicianRouteCoordinates]);

  useEffect(() => {
    if (userLocation && technicianLocation) {
      setDistanceInMeters(getDistanceInMeters(userLocation, technicianLocation));
    }
  }, [technicianLocation, userLocation]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        Geolocation.clearWatch(watchIdRef.current);
      }

      if (technicianIntervalRef.current) {
        clearInterval(technicianIntervalRef.current);
      }
    };
  }, []);

  return {
    isTracking,
    technicianLocation,
    technicianRouteCoordinates,
    userLocation,
    distanceInMeters,
    startTracking,
    stopTracking,
    clearTracking,
  };
};
