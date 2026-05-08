import axios from 'axios';

/**
 * Fetches the nearest place name using BigDataCloud reverse geocoding.
 * @param {Number} lat 
 * @param {Number} lng 
 * @returns {String} Location name or fallback text
 */
export async function getNearestLocation(lat, lng) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`;
    const response = await axios.get(url);
    
    if (response.data) {
      const { city, countryName, locality } = response.data;
      
      // Try to build a descriptive string
      if (city && countryName) return `${city}, ${countryName}`;
      if (city) return city;
      if (countryName) return countryName;
      if (locality) return locality;
      
      return "Over the Ocean";
    }

    return "Unknown Location";
  } catch (error) {
    console.error("Reverse geocoding failed", error);
    return "Location Unavailable";
  }
}
