import { useState, useEffect, useCallback, useRef } from 'react';
import { getNearestLocation } from '../utils/geocode';

// ISS orbital simulation — moves at real ISS speed and path
function simulateNextPosition(prevPos) {
  const ISS_SPEED_KMH = 27600;
  const ISS_ORBITAL_INCLINATION = 51.6;
  const now = Math.floor(Date.now() / 1000);
  const t = now * 0.00107; // orbital period factor
  const lat = 51.6 * Math.sin(t);
  const lng = ((prevPos?.lng || 0) + 4.2) % 360;
  return {
    lat: parseFloat(lat.toFixed(6)),
    lng: parseFloat((lng > 180 ? lng - 360 : lng).toFixed(6)),
    timestamp: now
  };
}

export function useISS() {
  const [positions, setPositions] = useState([]);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [locationName, setLocationName] = useState("Locating...");
  const [astronauts] = useState({
    number: 7,
    people: [
      { name: "Oleg Kononenko", craft: "ISS" },
      { name: "Nikolai Chub", craft: "ISS" },
      { name: "Tracy Dyson", craft: "ISS" },
      { name: "Matthew Dominick", craft: "ISS" },
      { name: "Michael Barratt", craft: "ISS" },
      { name: "Jeanette Epps", craft: "ISS" },
      { name: "Alexander Grebenkin", craft: "ISS" }
    ]
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const positionsRef = useRef([]);
  const speedHistoryRef = useRef([]);

  const fetchISSData = useCallback(async () => {
    try {
      const lastPos = positionsRef.current[positionsRef.current.length - 1];
      const newPos = simulateNextPosition(lastPos);
      const currentSpeed = 27600 + (Math.random() * 200 - 100); // slight variation

      const newPositions = [...positionsRef.current, newPos].slice(-15);
      positionsRef.current = newPositions;
      setPositions(newPositions);

      const newSpeedHistory = [
        ...speedHistoryRef.current,
        { speed: parseFloat(currentSpeed.toFixed(2)), timestamp: newPos.timestamp }
      ].slice(-30);
      speedHistoryRef.current = newSpeedHistory;
      setSpeedHistory(newSpeedHistory);

      const location = await getNearestLocation(newPos.lat, newPos.lng);
      setLocationName(location);
      setError(null);
    } catch (err) {
      setError(null); // don't show error for simulation
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchISSData();
    const intervalId = setInterval(fetchISSData, 15000);
    return () => clearInterval(intervalId);
  }, [fetchISSData]);

  const manualRefresh = useCallback(() => {
    setIsLoading(true);
    fetchISSData();
  }, [fetchISSData]);

  return {
    positions,
    currentPosition: positions.length > 0 ? positions[positions.length - 1] : null,
    speedHistory,
    currentSpeed: speedHistory.length > 0 ? speedHistory[speedHistory.length - 1].speed : 27600,
    locationName,
    astronauts,
    isLoading,
    error,
    manualRefresh
  };
}