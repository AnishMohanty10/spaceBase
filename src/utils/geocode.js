import axios from 'axios';

export async function getNearestLocation(lat, lng) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
    const response = await axios.get(url);
    
    if (response.data) {
      const { city, countryName, locality, principalSubdivision } = response.data;
      if (city && countryName) return `${city}, ${countryName}`;
      if (locality && countryName) return `${locality}, ${countryName}`;
      if (principalSubdivision && countryName) return `${principalSubdivision}, ${countryName}`;
      if (countryName) return countryName;
    }

    // Over ocean fallback
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(1)}°${latDir} ${Math.abs(lng).toFixed(1)}°${lngDir} — Over the Ocean`;

  } catch (error) {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(1)}°${latDir} ${Math.abs(lng).toFixed(1)}°${lngDir}`;
  }
}