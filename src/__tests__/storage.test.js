const AsyncStorage = require('@react-native-async-storage/async-storage');
const {
  getCollection,
  saveCollection,
  getWatchlist,
  saveWatchlist,
} = require('../services/storage');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Storage Service', () => {
  test('getCollection returns empty object when no data', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(null);
    const result = await getCollection();
    expect(result).toEqual({});
  });

  test('getCollection returns stored data', async () => {
    const mockData = { 'card-1': 3, 'card-2': 1 };
    AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify(mockData));
    const result = await getCollection();
    expect(result).toEqual(mockData);
  });

  test('saveCollection stores data correctly', async () => {
    const collection = { 'card-1': 5 };
    await saveCollection(collection);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'cardcote_collection',
      JSON.stringify(collection)
    );
  });

  test('getWatchlist returns empty array when no data', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(null);
    const result = await getWatchlist();
    expect(result).toEqual([]);
  });

  test('saveWatchlist stores data correctly', async () => {
    const watchlist = ['card-1', 'card-2'];
    await saveWatchlist(watchlist);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'cardcote_watchlist',
      JSON.stringify(watchlist)
    );
  });
});
