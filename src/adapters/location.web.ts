import type { LocationAdapter, LocationPoint } from "./types";

function point(position: GeolocationPosition): LocationPoint {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    timestamp: position.timestamp,
  };
}

function message(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) return "Location permission was denied.";
  if (error.code === error.POSITION_UNAVAILABLE) return "Location is unavailable.";
  return "Location request timed out.";
}

export const webLocation: LocationAdapter = {
  isSupported: () => typeof navigator !== "undefined" && "geolocation" in navigator,
  current: () =>
    new Promise((resolve, reject) => {
      if (!webLocation.isSupported()) {
        reject(new Error("Location is not supported on this device."));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => resolve(point(position)),
        (error) => reject(new Error(message(error))),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 },
      );
    }),
  watch: (onPoint, onError) => {
    if (!webLocation.isSupported()) {
      onError("Location is not supported on this device.");
      return { stop() {} };
    }
    try {
      const watchId = navigator.geolocation.watchPosition(
        (position) => onPoint(point(position)),
        (error) => onError(message(error)),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 30_000 },
      );
      return { stop: () => navigator.geolocation.clearWatch(watchId) };
    } catch (error) {
      onError(error instanceof Error ? error.message : "Unable to start location tracking.");
      return { stop() {} };
    }
  },
};
