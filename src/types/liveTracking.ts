export type LatLngPoint = {
  latitude: number;
  longitude: number;
  heading?: number | null;
  speed?: number | null;
  timestamp?: number;
};

export type TrackingState = {
  isTracking: boolean;
  technicianLocation: LatLngPoint | null;
  userLocation: LatLngPoint | null;
  technicianRouteCoordinates: LatLngPoint[];
  distanceInMeters: number;
};
