import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'https://api.dotgg.gg';
const CACHE_KEY_CARDS = 'cached_cards';
const CACHE_KEY_PRICES = 'cached_prices_';
const CACHE_EXPIRY = 15 * 60 * 1000; // 15 minutes in ms
let lastRequestTime = 0;
const REQUEST_DELAY = 1000; // 1 second between requests

// Throttle API requests to respect rate limit
const throttledFetch = async (url) => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < REQUEST_DELAY) {
    await new Promise(resolve =>
      setTimeout(resolve, REQUEST_DELAY - timeSinceLastRequest)
    );
  }

  lastRequestTime = Date.now();
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
};

export const fetchAllCards = async (forceRefresh = false) => {
  try {
    if (!forceRefresh) {
      const cached = await AsyncStorage.getItem(CACHE_KEY_CARDS);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_EXPIRY) {
          return data;
        }
      }
    }

    const url = `${BASE_URL}/cgfw/getcards?game=riftbound`;
    const data = await throttledFetch(url);

    // Cache the result
    await AsyncStorage.setItem(
      CACHE_KEY_CARDS,
      JSON.stringify({ data, timestamp: Date.now() })
    );

    return data;
  } catch (error) {
    console.error('Error fetching cards:', error);
    // Try to return cached data even if expired
    const cached = await AsyncStorage.getItem(CACHE_KEY_CARDS);
    if (cached) {
      return JSON.parse(cached).data;
    }
    throw error;
  }
};

export const fetchCardPriceHistory = async (cardId) => {
  try {
    const cacheKey = `${CACHE_KEY_PRICES}${cardId}`;
    const cached = await AsyncStorage.getItem(cacheKey);

    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_EXPIRY) {
        return data;
      }
    }

    const url = `${BASE_URL}/cgfw/getcardprices?game=riftbound&cardid=${cardId}&timepattern=m`;
    const data = await throttledFetch(url);

    // Cache the result
    await AsyncStorage.setItem(
      cacheKey,
      JSON.stringify({ data, timestamp: Date.now() })
    );

    return data;
  } catch (error) {
    console.error(`Error fetching price history for ${cardId}:`, error);
    // Try to return cached data even if expired
    const cacheKey = `${CACHE_KEY_PRICES}${cardId}`;
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      return JSON.parse(cached).data;
    }
    throw error;
  }
};

export const clearCache = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const cacheKeys = keys.filter(key =>
      key === CACHE_KEY_CARDS || key.startsWith(CACHE_KEY_PRICES)
    );
    if (cacheKeys.length > 0) {
      await AsyncStorage.multiRemove(cacheKeys);
    }
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
};
