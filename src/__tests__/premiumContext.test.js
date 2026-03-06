const { FREE_LIMITS } = require('../contexts/PremiumContext');

describe('PremiumContext', () => {
  describe('FREE_LIMITS', () => {
    test('FREE_LIMITS is defined', () => {
      expect(FREE_LIMITS).toBeDefined();
    });

    test('FREE_LIMITS has all expected keys', () => {
      expect(FREE_LIMITS.maxCollectionCards).toBeDefined();
      expect(FREE_LIMITS.maxWatchlistCards).toBeDefined();
      expect(FREE_LIMITS.chartPeriods).toBeDefined();
      expect(FREE_LIMITS.chartInteractive).toBeDefined();
      expect(FREE_LIMITS.canExport).toBeDefined();
      expect(FREE_LIMITS.canImport).toBeDefined();
      expect(FREE_LIMITS.dualPricing).toBeDefined();
      expect(FREE_LIMITS.similarCards).toBeDefined();
      expect(FREE_LIMITS.priceAlerts).toBeDefined();
      expect(FREE_LIMITS.watchlistScreen).toBeDefined();
      expect(FREE_LIMITS.collectionHistory).toBeDefined();
      expect(FREE_LIMITS.plTracker).toBeDefined();
      expect(FREE_LIMITS.dailyDigest).toBeDefined();
      expect(FREE_LIMITS.portfolioInsights).toBeDefined();
    });

    test('FREE_LIMITS has correct free tier values', () => {
      expect(FREE_LIMITS.maxCollectionCards).toBe(20);
      expect(FREE_LIMITS.maxWatchlistCards).toBe(5);
      expect(FREE_LIMITS.chartPeriods).toEqual(['7d']);
      expect(FREE_LIMITS.chartInteractive).toBe(false);
      expect(FREE_LIMITS.canExport).toBe(false);
      expect(FREE_LIMITS.canImport).toBe(false);
      expect(FREE_LIMITS.dualPricing).toBe(false);
      expect(FREE_LIMITS.similarCards).toBe(false);
      expect(FREE_LIMITS.priceAlerts).toBe(false);
      expect(FREE_LIMITS.watchlistScreen).toBe(false);
      expect(FREE_LIMITS.collectionHistory).toBe(false);
      expect(FREE_LIMITS.plTracker).toBe(false);
      expect(FREE_LIMITS.dailyDigest).toBe('weekly');
      expect(FREE_LIMITS.portfolioInsights).toBe(false);
    });

    test('FREE_LIMITS restricts collection to 20 cards max', () => {
      expect(FREE_LIMITS.maxCollectionCards).toBe(20);
      expect(FREE_LIMITS.maxCollectionCards).not.toBe(Infinity);
    });

    test('FREE_LIMITS restricts watchlist to 5 cards max', () => {
      expect(FREE_LIMITS.maxWatchlistCards).toBe(5);
      expect(FREE_LIMITS.maxWatchlistCards).not.toBe(Infinity);
    });

    test('FREE_LIMITS only allows 7d chart period', () => {
      expect(FREE_LIMITS.chartPeriods.length).toBe(1);
      expect(FREE_LIMITS.chartPeriods[0]).toBe('7d');
    });

    test('FREE_LIMITS has interactive charts disabled', () => {
      expect(FREE_LIMITS.chartInteractive).toBe(false);
    });

    test('FREE_LIMITS disables export and import', () => {
      expect(FREE_LIMITS.canExport).toBe(false);
      expect(FREE_LIMITS.canImport).toBe(false);
    });

    test('FREE_LIMITS disables advanced features', () => {
      expect(FREE_LIMITS.dualPricing).toBe(false);
      expect(FREE_LIMITS.similarCards).toBe(false);
      expect(FREE_LIMITS.priceAlerts).toBe(false);
      expect(FREE_LIMITS.watchlistScreen).toBe(false);
      expect(FREE_LIMITS.collectionHistory).toBe(false);
      expect(FREE_LIMITS.plTracker).toBe(false);
      expect(FREE_LIMITS.portfolioInsights).toBe(false);
    });

    test('FREE_LIMITS sets daily digest to weekly', () => {
      expect(FREE_LIMITS.dailyDigest).toBe('weekly');
    });
  });

  describe('Provider and hook exports', () => {
    test('PremiumProvider is exported', () => {
      const { PremiumProvider } = require('../contexts/PremiumContext');
      expect(PremiumProvider).toBeDefined();
      expect(typeof PremiumProvider).toBe('function');
    });

    test('usePremium hook is exported', () => {
      const { usePremium } = require('../contexts/PremiumContext');
      expect(usePremium).toBeDefined();
      expect(typeof usePremium).toBe('function');
    });
  });
});
