/**
 * Utility functions for localStorage caching and persistence
 */

export const storage = {
  get: (key) => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return null;
    }
  },

  set: (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  },

  remove: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  },

  /**
   * Sets cached data with an expiry time (in minutes)
   */
  setCached: (key, data, expiryMinutes = 15) => {
    const item = {
      data,
      fetchedAt: new Date().getTime(),
      expiryMinutes
    };
    storage.set(key, item);
  },

  /**
   * Retrieves cached data if it hasn't expired
   */
  getCached: (key) => {
    const item = storage.get(key);
    if (!item) return null;

    const now = new Date().getTime();
    const expiryMs = item.expiryMinutes * 60 * 1000;
    
    if (now - item.fetchedAt > expiryMs) {
      storage.remove(key); // Expired
      return null;
    }

    return item; // Returns { data, fetchedAt, expiryMinutes }
  }
};
