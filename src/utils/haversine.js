/**
 * Calculates the speed of an object between two sets of coordinates.
 * @param {Object} pos1 - { lat: Number, lng: Number }
 * @param {Object} pos2 - { lat: Number, lng: Number }
 * @param {Number} timeDiffSeconds - time difference in seconds
 * @returns {Number} speed in km/h
 */
export function calculateSpeed(pos1, pos2, timeDiffSeconds) {
  if (!pos1 || !pos2 || timeDiffSeconds <= 0) return 0;
  
  const R = 6371; // Earth's radius in km
  const toRad = (deg) => deg * (Math.PI / 180);
  
  const dLat = toRad(pos2.lat - pos1.lat);
  const dLon = toRad(pos2.lng - pos1.lng);
  
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(pos1.lat)) * Math.cos(toRad(pos2.lat)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  const distanceKm = R * c;
  
  // Calculate speed: (distance / time) * 3600 to get km/h
  return (distanceKm / timeDiffSeconds) * 3600;
}
