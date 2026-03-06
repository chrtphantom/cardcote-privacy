/**
 * routes.js — Noms de routes centralisés
 *
 * Utiliser ces constantes au lieu de strings hardcodées
 * pour éviter les fautes de frappe et faciliter le refactoring.
 */

export const ROUTES = {
  // Stack screens
  CARD_DETAIL: 'CardDetail',
  SETTINGS: 'Settings',
  PREMIUM: 'Premium',
  WATCHLIST: 'Watchlist',

  // Home screens (dans les stacks)
  MARKET_HOME: 'MarketHome',
  CARDS_HOME: 'CardsHome',
  COLLECTION_HOME: 'CollectionHome',

  // Tab screens
  MARKET: 'Market',
  CARDS: 'Cards',
  COLLECTION: 'Collection',
};
