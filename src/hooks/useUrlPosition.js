import { useSearchParams } from "react-router-dom";
import { useCallback, useMemo } from "react";

export function useUrlPosition() {
  const [searchParams, setSearchParams] = useSearchParams();

  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  const isValidLatitude = useCallback((value) => {
    const num = parseFloat(value);
    return !isNaN(num) && num >= -90 && num <= 90;
  }, []);

  const isValidLongitude = useCallback((value) => {
    const num = parseFloat(value);
    return !isNaN(num) && num >= -180 && num <= 180;
  }, []);

  const isValidPosition = useMemo(() => {
    return isValidLatitude(lat) && isValidLongitude(lng);
  }, [lat, lng, isValidLatitude, isValidLongitude]);

  const formattedPosition = useMemo(() => {
    if (!isValidPosition) return null;
    return {
      lat: parseFloat(lat).toFixed(6),
      lng: parseFloat(lng).toFixed(6),
    };
  }, [lat, lng, isValidPosition]);

  const setPosition = useCallback(({ lat, lng }) => {
    if (!isValidLatitude(lat) || !isValidLongitude(lng)) {
      console.error("Invalid position values");
      return;
    }

    const newParams = new URLSearchParams(searchParams);
    newParams.set("lat", lat.toString());
    newParams.set("lng", lng.toString());
    setSearchParams(newParams);
  }, [searchParams, setSearchParams, isValidLatitude, isValidLongitude]);

  const clearPosition = useCallback(() => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("lat");
    newParams.delete("lng");
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const getPosition = useCallback(() => {
    if (!isValidPosition) return null;
    return {
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    };
  }, [lat, lng, isValidPosition]);

  const getFormattedPosition = useCallback((precision = 6) => {
    if (!isValidPosition) return null;
    return {
      lat: parseFloat(lat).toFixed(precision),
      lng: parseFloat(lng).toFixed(precision),
    };
  }, [lat, lng, isValidPosition]);

  const getPositionString = useCallback((precision = 6) => {
    if (!isValidPosition) return null;
    return `${parseFloat(lat).toFixed(precision)}, ${parseFloat(lng).toFixed(precision)}`;
  }, [lat, lng, isValidPosition]);

  return {
    lat,
    lng,
    isValidPosition,
    formattedPosition,
    setPosition,
    clearPosition,
    getPosition,
    getFormattedPosition,
    getPositionString,
  };
}
