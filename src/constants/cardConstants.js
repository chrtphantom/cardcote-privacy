// Card game constants - centralized to avoid duplication across screens

// Rarity colors - used for badges, bars, and text coloring
// Note: Promo uses #f97316 (orange) consistently
export const RARITY_COLORS = {
  Common: '#a8bac5',
  Uncommon: '#6dc74e',
  Rare: '#4dabf5',
  Epic: '#c77dff',
  Showcase: '#ffd700',
  Promo: '#f97316',
};

// Rarity SVG icon URLs from riftbound.gg
// Showcase and Promo both use overnumbered.svg (promo.svg does NOT exist)
export const RARITY_ICONS = {
  Common: 'https://static.dotgg.gg/riftbound/rarity/common.svg',
  Uncommon: 'https://static.dotgg.gg/riftbound/rarity/uncommon.svg',
  Rare: 'https://static.dotgg.gg/riftbound/rarity/rare.svg',
  Epic: 'https://static.dotgg.gg/riftbound/rarity/epic.svg',
  Showcase: 'https://static.dotgg.gg/riftbound/rarity/overnumbered.svg',
  Promo: 'https://static.dotgg.gg/riftbound/rarity/overnumbered.svg',
};

// Color/domain WebP icon URLs from riftbound.gg
export const COLOR_ICONS = {
  Fury: 'https://static.dotgg.gg/riftbound/colors/fury.webp',
  Body: 'https://static.dotgg.gg/riftbound/colors/body.webp',
  Mind: 'https://static.dotgg.gg/riftbound/colors/mind.webp',
  Calm: 'https://static.dotgg.gg/riftbound/colors/calm.webp',
  Chaos: 'https://static.dotgg.gg/riftbound/colors/chaos.webp',
  Order: 'https://static.dotgg.gg/riftbound/colors/order.webp',
  Colorless: 'https://static.dotgg.gg/riftbound/colors/colorless.webp',
};

// Color bar colors for stats displays
export const COLOR_COLORS = {
  Fury: '#e74c3c',
  Body: '#27ae60',
  Mind: '#3498db',
  Calm: '#1abc9c',
  Chaos: '#9b59b6',
  Order: '#f1c40f',
  Colorless: '#95a5a6',
};

// Category icons for collection stats
export const CATEGORY_ICONS = {
  Regular: 'https://static.dotgg.gg/riftbound/type/champion.svg',
  Promo: 'https://static.dotgg.gg/riftbound/type/token.svg',
  Rune: 'https://static.dotgg.gg/riftbound/type/rune.svg',
};

// Supertype to icon name mapping for CardsScreen
export const SUPERTYPE_ICON_MAP = {
  Champion: 'champion',
  Signature: 'spell',
  Basic: 'rune',
  Token: 'token',
};

// Display orders
export const RARITY_ORDER = ['Common', 'Uncommon', 'Rare', 'Epic', 'Showcase', 'Promo'];
export const RARITY_ORDER_NO_PROMO = ['Common', 'Uncommon', 'Rare', 'Epic', 'Showcase'];
export const COLOR_ORDER = ['Fury', 'Body', 'Mind', 'Calm', 'Chaos', 'Order', 'Colorless'];
export const CATEGORY_ORDER = ['Regular', 'Promo', 'Rune'];
export const SET_ORDER = {
  Spiritforged: 0,
  Origins: 1,
  'Origins Proving Grounds': 1,
  'Proving Grounds': 2,
  'Arcane Box Set': 3,
};

// Sort order for rarity (numeric, for sorting)
export const RARITY_SORT_ORDER = {
  Common: 0,
  Uncommon: 1,
  Rare: 2,
  Epic: 3,
  Showcase: 4,
  Promo: 5,
};

// Riftbound special codes found in card text
export const RIFTBOUND_CODES = {
  ':rb_might:': '\u2694',
  ':rb_cost:': '\u25c6',
  ':rb_buff:': '\u25b2',
  ':rb_debuff:': '\u25bc',
  ':rb_shield:': '\ud83d\udee1',
  ':rb_health:': '\u2764',
};
