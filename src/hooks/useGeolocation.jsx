import { useState, useEffect, useCallback } from "react";

export function useGeolocation(defaultPosition = null) {
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState(defaultPosition);
  const [error, setError] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isWatching, setIsWatching] = useState(false);
  const [watchId, setWatchId] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const MAX_RETRIES = 3;

  const clearWatch = useCallback(() => {
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setIsWatching(false);
    }
  }, [watchId]);

  const getPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Your browser does not support geolocation.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    const success = (pos) => {
      const newPos = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };

      // Check if the position is significantly different from the previous one
      if (position && retryCount < MAX_RETRIES) {
        const distance = getDistance(
          position.lat,
          position.lng,
          newPos.lat,
          newPos.lng
        );

        // If the new position is more than 1km away from the previous one,
        // and we haven't exceeded retry count, try again
        if (distance > 1) {
          setRetryCount((prev) => prev + 1);
          navigator.geolocation.getCurrentPosition(success, error, options);
          return;
        }
      }

      setPosition(newPos);
      setAccuracy(pos.coords.accuracy);
      setLastUpdated(new Date());
      setRetryCount(0);
      setIsLoading(false);
    };

    const error = (err) => {
      if (retryCount < MAX_RETRIES) {
        setRetryCount((prev) => prev + 1);
        navigator.geolocation.getCurrentPosition(success, error, options);
        return;
      }

      setError(`Location error: ${err.message}`);
      setIsLoading(false);
      setRetryCount(0);
    };

    navigator.geolocation.getCurrentPosition(success, error, options);
  }, [position, retryCount]);

  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Your browser does not support geolocation.");
      return;
    }

    if (isWatching) {
      clearWatch();
      return;
    }

    setIsLoading(true);
    setError(null);

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const newPos = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };

        // Only update if accuracy is better than previous or position is significantly different
        if (
          !position ||
          pos.coords.accuracy < accuracy ||
          getDistance(position.lat, position.lng, newPos.lat, newPos.lng) > 0.1
        ) {
          setPosition(newPos);
          setAccuracy(pos.coords.accuracy);
          setLastUpdated(new Date());
        }
        setIsLoading(false);
      },
      (err) => {
        setError(`Location error: ${err.message}`);
        setIsLoading(false);
        clearWatch();
      },
      options
    );

    setWatchId(id);
    setIsWatching(true);
  }, [isWatching, clearWatch, position, accuracy]);

  const getDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }, []);

  const deg2rad = (deg) => {
    return deg * (Math.PI / 180);
  };

  const getFormattedDistance = useCallback((distance) => {
    if (distance < 1) {
      return `${(distance * 1000).toFixed(0)} meters`;
    }
    return `${distance.toFixed(1)} km`;
  }, []);

  const getFormattedTime = useCallback((date) => {
    if (!date) return "Never";
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;
    if (hours < 24) return `${hours} hours ago`;
    return `${days} days ago`;
  }, []);

  useEffect(() => {
    return () => {
      clearWatch();
    };
  }, [clearWatch]);

  return {
    isLoading,
    position,
    error,
    accuracy,
    lastUpdated,
    isWatching,
    getPosition,
    startWatching,
    clearWatch,
    getDistance,
    getFormattedDistance,
    getFormattedTime,
  };
}
