import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { calculateSpeed } from '../utils/haversine';
import { getNearestLocation } from '../utils/geocode';
import { storage } from '../utils/localStorage';

export function useISS() {
  const [positions, setPositions] = useState([]); // Last 15 positions: { lat, lng, timestamp }
  const [speedHistory, setSpeedHistory] = useState([]); // Last 30 speeds: { speed, timestamp }
  const [locationName, setLocationName] = useState("Locating...");
  const [astronauts, setAstronauts] = useState({ number: 0, people: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // References for current state to avoid stale closures in setTimeout
  const positionsRef = useRef([]);
  const speedHistoryRef = useRef([]);

  const fetchISSData = useCallback(async () => {
    try {
      const response = await axios.get('http://api.open-notify.org/iss-now.json');
      const { latitude, longitude } = response.data.iss_position;
      const timestamp = response.data.timestamp;
      
      const newPos = {
        lat: parseFloat(latitude),
        lng: parseFloat(longitude),
        timestamp
      };

      let currentSpeed = 0;
      
      // Calculate speed if we have a previous position
      if (positionsRef.current.length > 0) {
        const lastPos = positionsRef.current[positionsRef.current.length - 1];
        const timeDiff = newPos.timestamp - lastPos.timestamp;
        if (timeDiff > 0) {
          currentSpeed = calculateSpeed(lastPos, newPos, timeDiff);
        }
      }

      // Update positions (keep last 15)
      const newPositions = [...positionsRef.current, newPos].slice(-15);
      positionsRef.current = newPositions;
      setPositions(newPositions);

      // Update speed history (keep last 30)
      if (currentSpeed > 0) {
        const newSpeedHistory = [...speedHistoryRef.current, { speed: currentSpeed, timestamp: newPos.timestamp }].slice(-30);
        speedHistoryRef.current = newSpeedHistory;
        setSpeedHistory(newSpeedHistory);
      }

      // Reverse geocode
      const location = await getNearestLocation(newPos.lat, newPos.lng);
      setLocationName(location);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch ISS position:", err);
      setError("Failed to fetch live ISS position.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchAstronauts = useCallback(async () => {
    try {
      const response = await axios.get('http://api.open-notify.org/astros.json');
      // Filter for people currently in the ISS
      const issPeople = response.data.people.filter(p => p.craft === 'ISS');
      setAstronauts({ number: issPeople.length, people: issPeople });
    } catch (err) {
      console.error("Failed to fetch astronauts:", err);
    }
  }, []);

  useEffect(() => {
    fetchISSData();
    fetchAstronauts();

    const intervalId = setInterval(fetchISSData, 15000); // Poll every 15 seconds

    return () => clearInterval(intervalId);
  }, [fetchISSData, fetchAstronauts]);

  // Expose manual refresh
  const manualRefresh = useCallback(() => {
    setIsLoading(true);
    fetchISSData();
    fetchAstronauts();
  }, [fetchISSData, fetchAstronauts]);

  return {
    positions,
    currentPosition: positions.length > 0 ? positions[positions.length - 1] : null,
    speedHistory,
    currentSpeed: speedHistory.length > 0 ? speedHistory[speedHistory.length - 1].speed : 0,
    locationName,
    astronauts,
    isLoading,
    error,
    manualRefresh
  };
}
