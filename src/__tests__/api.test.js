const AsyncStorage = require('@react-native-async-storage/async-storage');
const { fetchAllCards, fetchCardPriceHistory } = require('../services/api');

// Mock fetch globally
global.fetch = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  AsyncStorage.getItem.mockResolvedValue(null);
  AsyncStorage.setItem.mockResolvedValue();
});

describe('API Service', () => {
  test('fetchAllCards fetches from DotGG API', async () => {
    const mockCards = [
      { id: 1, name: 'Test Card', price: 10.5 },
      { id: 2, name: 'Test Card 2', price: 5.0 },
    ];
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockCards),
    });

    const result = await fetchAllCards(true); // forceRefresh to skip cache
    expect(result).toEqual(mockCards);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test('fetchAllCards uses AsyncStorage cache when available', async () => {
    const mockCards = [{ id: 1, name: 'Cached Card' }];
    const cachedData = JSON.stringify({ data: mockCards, timestamp: Date.now() });
    AsyncStorage.getItem.mockResolvedValueOnce(cachedData);

    const result = await fetchAllCards();
    expect(result).toEqual(mockCards);
    expect(global.fetch).not.toHaveBeenCalled(); // Should use cache, not fetch
  });

  test('fetchAllCards caches result after fetching', async () => {
    const mockCards = [{ id: 1, name: 'New Card' }];
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockCards),
    });

    await fetchAllCards(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'cached_cards',
      expect.stringContaining('"data"')
    );
  });

  test('fetchAllCards throws on network error with no cache', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'));
    await expect(fetchAllCards(true)).rejects.toThrow();
  });

  test('fetchCardPriceHistory returns price data', async () => {
    const mockHistory = [
      { date: '2025-01-01', price: 10 },
      { date: '2025-01-02', price: 12 },
    ];
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockHistory),
    });

    const result = await fetchCardPriceHistory('test-id');
    expect(Array.isArray(result)).toBe(true);
  });
});
