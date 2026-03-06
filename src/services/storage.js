import AsyncStorage from '@react-native-async-storage/async-storage';
import { error } from '../utils/logger';

const COLLECTION_KEY = 'cardcote_collection';
const WATCHLIST_KEY = 'cardcote_watchlist';
const PORTFOLIO_HISTORY_KEY = 'cardcote_portfolio_history';

export const getCollection = async () => {
  try {
    const data = await AsyncStorage.getItem(COLLECTION_KEY);
    return data ? JSON.parse(data) : {};
  } catch (err) {
    error('Storage', 'Error getting collection', err);
    return {};
  }
};

export const saveCollection = async (collection) => {
  try {
    await AsyncStorage.setItem(COLLECTION_KEY, JSON.stringify(collection));
    return true;
  } catch (err) {
    error('Storage', 'Error saving collection', err);
    return false;
  }
};

export const addCardToCollection = async (cardId, quantity = 1) => {
  try {
    const collection = await getCollection();
    const current = collection[cardId] || 0;
    collection[cardId] = Math.max(0, current + quantity);

    if (collection[cardId] === 0) {
      delete collection[cardId];
    }

    await saveCollection(collection);
    return collection[cardId] || 0;
  } catch (err) {
    error('Storage', 'Error adding card to collection', err);
    throw err;
  }
};

export const removeCardFromCollection = async (cardId) => {
  try {
    const collection = await getCollection();
    delete collection[cardId];
    await saveCollection(collection);
    return true;
  } catch (err) {
    error('Storage', 'Error removing card from collection', err);
    throw err;
  }
};

export const getTotalCollectionValue = async (allCards) => {
  try {
    const collection = await getCollection();
    let totalValue = 0;

    Object.entries(collection).forEach(([cardId, quantity]) => {
      const card = allCards.find((c) => c.id === cardId);
      if (card) {
        const rawP = parseFloat(card.price || 0);
        const price = rawP > 0 ? rawP : parseFloat(card.foilPrice || 0);
        totalValue += price * quantity;
      }
    });

    return totalValue;
  } catch (err) {
    error('Storage', 'Error calculating collection value', err);
    return 0;
  }
};

// ===== WATCHLIST =====
export const getWatchlist = async () => {
  try {
    const data = await AsyncStorage.getItem(WATCHLIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    error('Storage', 'Error getting watchlist', err);
    return [];
  }
};

export const saveWatchlist = async (watchlist) => {
  try {
    await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    return true;
  } catch (err) {
    error('Storage', 'Error saving watchlist', err);
    return false;
  }
};

export const toggleWatchlistCard = async (cardId) => {
  try {
    const watchlist = await getWatchlist();
    const index = watchlist.indexOf(cardId);
    if (index >= 0) {
      watchlist.splice(index, 1);
    } else {
      watchlist.push(cardId);
    }
    await saveWatchlist(watchlist);
    return watchlist;
  } catch (err) {
    error('Storage', 'Error toggling watchlist', err);
    throw err;
  }
};

// ===== PORTFOLIO HISTORY =====
export const getPortfolioHistory = async () => {
  try {
    const data = await AsyncStorage.getItem(PORTFOLIO_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    error('Storage', 'Error getting portfolio history', err);
    return [];
  }
};

export const savePortfolioSnapshot = async (value) => {
  try {
    const history = await getPortfolioHistory();
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Don't save duplicate for same day — update last entry if same day
    if (history.length > 0 && history[history.length - 1].date === today) {
      history[history.length - 1].value = value;
    } else {
      history.push({ date: today, value });
    }

    // Keep max 365 days of history
    const trimmed = history.slice(-365);
    await AsyncStorage.setItem(PORTFOLIO_HISTORY_KEY, JSON.stringify(trimmed));
    return true;
  } catch (err) {
    error('Storage', 'Error saving portfolio snapshot', err);
    return false;
  }
};

export const getCollectionStats = async (allCards, fullSet = false) => {
  try {
    const collection = await getCollection();
    const allCardIds = new Set(allCards.map((c) => c.id));

    // Only count cards that exist in the API
    let totalCards = 0;
    let uniqueCards = 0;
    Object.entries(collection).forEach(([cardId, qty]) => {
      if (allCardIds.has(cardId)) {
        totalCards += qty;
        uniqueCards++;
      }
    });

    // Group by set — matching riftbound.gg rules exactly:
    // Exclude: Rune type, Promo cards, "Arcane Box Set"
    // "Origins Proving Grounds" → counted in "Origins" (their IDs start with OGN)
    // Full-set copies: Legend=1, Battlefield=1, Token IDs (contains "-T")=1, all others=3
    // Unique: 1 copy per card
    // Owned is capped at the max copies for that card
    const bySet = {};
    allCards.forEach((card) => {
      const type = card.type || '';
      const isPromo = card.promo === '1' || card.promo === 1;
      if (type === 'Rune' || isPromo) return;

      let set = card.set_name || 'Unknown';
      if (set === 'Origins Proving Grounds') set = 'Origins';
      if (set === 'Arcane Box Set') return;

      const code = card.id ? card.id.split('-')[0] : '???';
      if (!bySet[set]) bySet[set] = { owned: 0, total: 0, code };

      const hasTokenId = card.id && card.id.includes('-T');
      if (fullSet) {
        let copies = 3;
        if (type === 'Legend') copies = 1;
        else if (type === 'Battlefield') copies = 1;
        else if (hasTokenId) copies = 1;
        bySet[set].total += copies;
        if (collection[card.id]) bySet[set].owned += Math.min(collection[card.id], copies);
      } else {
        bySet[set].total += 1;
        if (collection[card.id]) bySet[set].owned += Math.min(collection[card.id], 1);
      }
    });

    // Group by rarity
    const byRarity = {};
    allCards.forEach((card) => {
      const rarity = card.rarity || 'Unknown';
      if (!byRarity[rarity]) byRarity[rarity] = { owned: 0, total: 0 };
      if (fullSet) {
        const type = card.type || '';
        let copies = 3;
        if (type === 'Legend') copies = 1;
        else if (type === 'Battlefield') copies = 1;
        byRarity[rarity].total += copies;
      } else {
        byRarity[rarity].total += 1;
      }
      if (collection[card.id])
        byRarity[rarity].owned += Math.min(
          collection[card.id],
          fullSet ? (card.type === 'Legend' || card.type === 'Battlefield' ? 1 : 3) : 1
        );
    });

    // Group by color
    const byColor = {};
    allCards.forEach((card) => {
      const colors = card.color ? (Array.isArray(card.color) ? card.color : [card.color]) : [];
      if (colors.length === 0) {
        const c = 'Colorless';
        if (!byColor[c]) byColor[c] = { owned: 0, total: 0 };
        byColor[c].total += 1;
        if (collection[card.id]) byColor[c].owned += Math.min(collection[card.id], 1);
      } else {
        colors.forEach((color) => {
          const c = color || 'Colorless';
          if (!byColor[c]) byColor[c] = { owned: 0, total: 0 };
          byColor[c].total += 1;
          if (collection[card.id]) byColor[c].owned += Math.min(collection[card.id], 1);
        });
      }
    });

    // Group by category (type)
    const byCategory = {};
    allCards.forEach((card) => {
      const isPromo = card.promo === '1' || card.promo === 1;
      let cat;
      if (isPromo) cat = 'Promo';
      else if ((card.type || '') === 'Rune') cat = 'Rune';
      else cat = 'Regular';
      if (!byCategory[cat]) byCategory[cat] = { owned: 0, total: 0 };
      byCategory[cat].total += 1;
      if (collection[card.id]) byCategory[cat].owned += Math.min(collection[card.id], 1);
    });

    return {
      totalCards,
      uniqueCards,
      bySet,
      byRarity,
      byColor,
      byCategory,
    };
  } catch (err) {
    error('Storage', 'Error getting collection stats', err);
    return {
      totalCards: 0,
      uniqueCards: 0,
      bySet: {},
      byRarity: {},
      byColor: {},
      byCategory: {},
    };
  }
};

// ===== HELPERS =====
export const getUniqueCardCount = async () => {
  try {
    const collection = await getCollection();
    return Object.keys(collection).length;
  } catch {
    return 0;
  }
};

// ===== PRICE ALERTS =====
const ALERTS_KEY = 'cardcote_price_alerts';

export const getPriceAlerts = async () => {
  try {
    const data = await AsyncStorage.getItem(ALERTS_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const setPriceAlert = async (cardId, alertData) => {
  try {
    const alerts = await getPriceAlerts();
    if (alertData === null) {
      delete alerts[cardId];
    } else {
      alerts[cardId] = alertData;
    }
    await AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    return alerts;
  } catch {
    return {};
  }
};

// ===== PURCHASE PRICES (P&L) =====
const PURCHASE_PRICES_KEY = 'cardcote_purchase_prices';

export const getPurchasePrices = async () => {
  try {
    const data = await AsyncStorage.getItem(PURCHASE_PRICES_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const setPurchasePrice = async (cardId, price) => {
  try {
    const prices = await getPurchasePrices();
    if (price === null) {
      delete prices[cardId];
    } else {
      prices[cardId] = parseFloat(price);
    }
    await AsyncStorage.setItem(PURCHASE_PRICES_KEY, JSON.stringify(prices));
    return prices;
  } catch {
    return {};
  }
};

// ===== DAILY DIGEST SETTINGS =====
const DIGEST_KEY = 'cardcote_digest_settings';

export const getDigestSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(DIGEST_KEY);
    return data ? JSON.parse(data) : { enabled: false, hour: 9, minute: 0 };
  } catch {
    return { enabled: false, hour: 9, minute: 0 };
  }
};

export const saveDigestSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(DIGEST_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
};
