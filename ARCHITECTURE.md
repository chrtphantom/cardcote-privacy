# CardCote - Architecture & Implementation Guide

## Project Overview

CardCote is a React Native + Expo app for tracking TCG (Trading Card Game) card investments. It fetches live price data from the DotGG API for Riftbound TCG and allows users to manage their personal card collection.

## File Structure

```
CardCote/
├── App.js                          # Main app entry, navigation setup
├── package.json                    # Dependencies
├── src/
│   ├── constants/
│   │   └── theme.js               # Design tokens (colors, sizes, fonts)
│   ├── services/
│   │   ├── api.js                 # DotGG API client with caching
│   │   └── storage.js             # AsyncStorage for collection data
│   ├── screens/
│   │   ├── MarketScreen.js        # Tab 1: Price tracker & top movers
│   │   ├── CardsScreen.js         # Tab 2: Card database with filters
│   │   ├── CollectionScreen.js    # Tab 3: Portfolio management
│   │   └── CardDetailScreen.js    # Shared detail screen (stack)
│   └── components/
│       ├── CardTile.js            # Card image tile for grids
│       ├── PriceChange.js         # Price delta indicator
│       └── TopMoversCarousel.js   # Horizontal scrolling carousel
```

## Core Features

### 1. Market Screen (Marché)
- **Top Movers**: Two horizontal carousels showing top 10 gainers/losers (7-day change)
- **Currency Toggle**: EUR (Cardmarket) or USD (TCGPlayer) pricing
- **Price Table**: Sortable list of all 793 cards with:
  - Card name, rarity
  - Current price (normal & foil)
  - 24-hour and 7-day price changes
  - Pull-to-refresh to update data

**Key Data Points**:
- Pricing uses `cmPrice` (EUR) and `cmDelta7dPrice` (7d change)
- Cards filtered by `delta7dPrice` to find top movers
- Tap any card to view full details

### 2. Cards Screen (Cartes)
- **Search**: Find cards by name or ID
- **Filters**: Chainable filters by Set, Color/Domain, Rarity
- **Grid Display**: 2-column layout with card images, names, and prices
- **Interactive Chips**: Tap to toggle filters

**Features**:
- Multi-select filters work together (AND logic)
- Real-time search as user types
- All 793 cards loaded once, filtered client-side

### 3. Collection Screen
- **Portfolio Header**: Displays estimated value (€XXX) in large text
- **Stats**: Total cards owned, unique cards count
- **Set Progress**: Progress bars for each set (Origins X/298, Spiritforged X/221)
- **Owned Cards**: List with +/- quantity controls
- **Add Cards Modal**: Search and select cards to add to collection

**Data Persistence**:
- Uses AsyncStorage (stored locally on device)
- Key: `cardcote_collection` (mapping cardId → quantity)
- Calculates total value using Cardmarket prices (`cmPrice`)

### 4. Card Detail Screen
- **Large Image**: Full card artwork
- **Card Info**: Name, set, ID, rarity, type, color, cost, might
- **Effect & Flavor Text**: Full card descriptions
- **Price Section**: Normal and foil prices, 24h/7d changes
- **Collection Controls**: +/- buttons to adjust quantity owned
- **Buy Links**: Direct links to Cardmarket and TCGPlayer

## Technical Architecture

### API Service (`src/services/api.js`)

**Throttling**: Maximum 1 request per second to respect rate limits

**Caching Strategy**:
- 1-hour TTL for cached responses
- Separate caches for card list and individual price histories
- Falls back to expired cache if API fails
- Clear cache with `clearCache()` function

**Key Functions**:
```javascript
fetchAllCards(forceRefresh = false)      // Get all 793 cards
fetchCardPriceHistory(cardId)            // Get price history for a card
clearCache()                             // Manual cache purge
```

### Storage Service (`src/services/storage.js`)

**Collection Format**:
```javascript
{
  "OGN-179": 2,      // 2 copies of Acceptable Losses
  "SFS-045": 1,      // 1 copy of another card
  // ...
}
```

**Key Functions**:
```javascript
getCollection()                          // Get all owned cards
addCardToCollection(cardId, quantity)    // Add/remove cards
getTotalCollectionValue(allCards)        // Calculate portfolio value
getCollectionStats(allCards)             // Get set completion stats
```

### Theme System (`src/constants/theme.js`)

**Color Palette**:
- Background: `#1A1A2E` (dark navy)
- Card BG: `#16213E` (slightly lighter)
- Accent: `#E94560` (pink/red)
- Success: `#00D084` (green for gains)
- Danger: `#FF4444` (red for losses)
- Text: White, gray shades

**Responsive Sizing**: Uses size tokens (xs, sm, md, lg, xl, xxl) for consistent spacing

## Navigation Structure

**Bottom Tab Navigation** (3 tabs):
1. Marché (trending-up icon) → MarketStack
2. Cartes (layers icon) → CardsStack
3. Collection (wallet icon) → CollectionStack

**Stack Navigation** (per tab):
- Each tab has its own stack navigator
- Tab home → Card detail (shared CardDetailScreen)
- Header styling: dark card background, white text

## Data Flow

```
API (DotGG)
    ↓
api.js (fetch + cache)
    ↓
Screen Components (state)
    ↓
Display + User Actions
    ↓
storage.js (persist collection)
    ↓
AsyncStorage
```

**Real-time Updates**:
- Pull-to-refresh on MarketScreen triggers `fetchAllCards(true)`
- Tab focus with `useFocusEffect` to reload collection data when switching tabs
- Card detail screen loads current quantity on mount

## Key Dependencies

- `@react-navigation/native` - Core navigation
- `@react-navigation/native-stack` - Stack navigation for details
- `@react-navigation/bottom-tabs` - Tab bar navigation
- `@react-native-async-storage/async-storage` - Local storage
- `@expo/vector-icons` (Ionicons) - Tab bar and UI icons
- `react-native` - Core framework
- `expo` - Build and runtime

## API Data Structure

Each card object from DotGG:
```javascript
{
  id: "OGN-179",
  slug: "ogn-179-acceptable-losses",
  name: "Acceptable Losses",
  set_name: "Origins",
  rarity: "Uncommon",
  type: "Spell",
  color: ["Chaos"],
  cost: "1",
  might: null,
  effect: "[Action] ...",
  flavor: "...",
  image: "https://static.dotgg.gg/riftbound/cards/OGN-179.webp",
  price: "0.230000",           // USD (TCGPlayer)
  foilPrice: "1.070000",       // USD Foil
  deltaPrice: "0.010000",      // 24h change USD
  delta7dPrice: "0.010000",    // 7d change USD
  cmPrice: "0.13",             // EUR (Cardmarket)
  cmFoilPrice: "0.98",         // EUR Foil
  cmDeltaPrice: "-0.070000",   // 24h change EUR
  cmDelta7dPrice: "-0.120000", // 7d change EUR
  cmurl: "https://www.cardmarket.com/..."
}
```

## Performance Considerations

1. **Data Loading**:
   - All 793 cards fetched once on app start
   - Subsequent renders use cached data
   - No pagination needed (all cards fit in cache)

2. **Memory**:
   - 793 cards × ~2KB per card = ~1.6MB (acceptable)
   - Images loaded on-demand by React Native

3. **Battery**:
   - Throttled API requests (1/sec max)
   - Efficient FlatList components
   - No background sync (user-initiated refresh only)

## Testing the App

1. **Start Expo**:
   ```bash
   npm install
   npm start
   ```

2. **Open in Expo Go** (iOS/Android):
   - Scan QR code from terminal

3. **Test Each Tab**:
   - Marché: Verify top movers load, currency toggle works
   - Cartes: Search and filter cards by set/color/rarity
   - Collection: Add cards, adjust quantities, view stats

4. **Test Card Detail**:
   - Tap any card to view details
   - Verify buy links work
   - Test +/- buttons for collection

## Future Enhancements

- Price alert notifications
- Advanced charting (7-day price history)
- Portfolio statistics & ROI calculation
- Wishlist feature
- Export collection as CSV
- Dark/light theme toggle
- Offline mode support
- Card condition tracking (near mint, played, etc.)
