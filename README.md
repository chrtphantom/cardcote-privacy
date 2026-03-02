# CardCote - TCG Card Investment Tracker

A modern React Native + Expo app for tracking Trading Card Game (TCG) card prices and managing your personal collection. Built for Riftbound TCG with live price data from DotGG API.

## Overview

CardCote helps traders and collectors:
- Track card price movements in real-time
- Monitor top-performing and underperforming cards
- Manage a personal card collection with quantity tracking
- Calculate portfolio value automatically
- Compare prices across marketplaces (Cardmarket EUR & TCGPlayer USD)

## Features

### Marché (Market Screen)
Real-time price tracking and market analysis:
- **Top 10 Gainers/Losers**: Horizontal carousels showing biggest 7-day movers
- **Full Price Table**: All 793 cards with live prices and change indicators
- **Currency Toggle**: Switch between EUR (Cardmarket) and USD (TCGPlayer) pricing
- **Pull-to-Refresh**: Update prices from the DotGG API
- **Live Indicators**: Green for gains, red for losses

### Cartes (Cards Screen)
Browse and discover cards with powerful filtering:
- **Search**: Find cards by name or set ID instantly
- **Multi-Filter**: Combine filters by Set, Color/Domain, and Rarity
- **Card Grid**: Beautiful 2-column layout with images and prices
- **Quick View**: Tap any card to see full details

### Collection (Portfolio Management)
Manage your card collection and track value:
- **Portfolio Value**: Large display of total estimated value in EUR
- **Collection Stats**: Track total cards owned and unique count
- **Set Completion**: Progress bars for each set (Origins, Spiritforged, etc.)
- **Card Management**: Add/remove cards with +/- buttons
- **Persistent Storage**: Collection saved locally on your device

### Card Details
Complete card information and trading tools:
- **Full Card Image**: High-quality artwork view
- **Card Stats**: Name, set, ID, type, color, cost, might
- **Game Text**: Effect and flavor text
- **Price Information**: Normal & foil prices in both currencies
- **Price History**: 24-hour and 7-day price changes
- **Trading Links**: Direct buttons to buy on Cardmarket or TCGPlayer
- **Collection Management**: Adjust quantity with +/- buttons

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (tabs + stack)
- **Storage**: AsyncStorage (device-local persistence)
- **Icons**: Expo Vector Icons (Ionicons)
- **API**: DotGG Riftbound TCG API
- **State Management**: React Hooks (useState, useCallback, etc.)
- **Styling**: React Native StyleSheet (dark theme)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo Go app (iOS/Android)

### Installation

```bash
# Navigate to project
cd CardCote

# Install dependencies
npm install

# Start development server
npm start
```

Scan the QR code with Expo Go (iOS Camera or Android Expo app) to run the app.

### Alternative Start Methods

```bash
# iOS Simulator (macOS)
npm run ios

# Android Emulator
npm run android

# Web Browser
npm run web
```

## Project Structure

```
CardCote/
├── App.js                              # Main app entry & navigation
├── package.json                        # Dependencies & scripts
├── README.md                           # This file
├── ARCHITECTURE.md                     # Technical architecture
├── SETUP.md                            # Setup guide
├── src/
│   ├── constants/
│   │   └── theme.js                   # Colors, fonts, sizes
│   ├── services/
│   │   ├── api.js                     # DotGG API client
│   │   └── storage.js                 # Collection persistence
│   ├── screens/
│   │   ├── MarketScreen.js            # Price tracker tab
│   │   ├── CardsScreen.js             # Card database tab
│   │   ├── CollectionScreen.js        # Portfolio tab
│   │   └── CardDetailScreen.js        # Detail view (stack)
│   └── components/
│       ├── CardTile.js                # Card grid tile
│       ├── PriceChange.js             # Price indicator
│       └── TopMoversCarousel.js       # Carousel
└── node_modules/                       # Dependencies
```

## API Integration

### DotGG API
- **Base URL**: https://api.dotgg.gg
- **Rate Limit**: 1 request/second (auto-throttled)
- **Caching**: 1-hour cache with fallback to expired cache

### Endpoints Used
```
GET /cgfw/getcards?game=riftbound
→ Returns all 793 Riftbound cards with current prices

GET /cgfw/getcardprices?game=riftbound&cardid=XXX&timepattern=m
→ Returns price history for a specific card
```

### Card Data Structure
```javascript
{
  id: "OGN-179",
  name: "Acceptable Losses",
  set_name: "Origins",
  rarity: "Uncommon",
  type: "Spell",
  color: ["Chaos"],
  price: "0.230000",              // USD
  foilPrice: "1.070000",          // USD Foil
  cmPrice: "0.13",                // EUR (Cardmarket)
  cmFoilPrice: "0.98",            // EUR Foil
  deltaPrice: "0.010000",         // 24h change USD
  delta7dPrice: "0.010000",       // 7d change USD
  cmDeltaPrice: "-0.070000",      // 24h change EUR
  cmDelta7dPrice: "-0.120000",    // 7d change EUR
  image: "https://static.dotgg.gg/riftbound/cards/OGN-179.webp",
  cmurl: "https://www.cardmarket.com/..."
}
```

## Design System

### Colors
- **Background**: `#1A1A2E` (Dark Navy)
- **Cards**: `#16213E` (Slightly Lighter)
- **Accent**: `#E94560` (Pink/Red)
- **Success**: `#00D084` (Green)
- **Danger**: `#FF4444` (Red)
- **Text**: White with gray hierarchy

### Typography
- **Large**: 24pt (main values)
- **Heading**: 20pt (section titles)
- **Title**: 16pt (card names)
- **Body**: 14pt (standard text)
- **Small**: 12pt (secondary info)

### Sizing
- Consistent padding/margin: 4, 8, 12, 16, 20, 24px
- Border radius: 8px
- Card aspect ratio: 0.71 (standard card dimensions)

## Key Concepts

### Collection Management
- Local-only storage (no server sync)
- Card quantities stored as: `{ cardId: quantity }`
- Value calculated using Cardmarket prices (cmPrice)
- Set completion tracked automatically

### Price Changes
- **24h Change**: Last 24-hour price movement
- **7d Change**: Last 7-day price movement
- **Color-coded**: Green (+), Red (-)
- **Both currencies**: EUR and USD tracked separately

### Search & Filtering
- Real-time search as you type
- Client-side filtering (all data in memory)
- Multiple filters work together (AND logic)
- No network requests during search

### Top Movers Algorithm
- Sorted by 7-day price change (`delta7dPrice`)
- Top 10 gainers (highest delta)
- Top 10 losers (lowest delta)
- Updates with pull-to-refresh

## Performance

- **Data Size**: 793 cards × ~2KB = ~1.6MB (fits in memory)
- **Image Loading**: On-demand lazy loading
- **Cache**: 1-hour TTL, falls back to expired data
- **Rate Limiting**: 1 req/sec to respect API limits
- **Rendering**: Optimized FlatList for lists and grids

## Local Storage

Uses React Native AsyncStorage:
- **Key**: `cardcote_collection`
- **Format**: JSON object mapping card IDs to quantities
- **Persistence**: Survives app restarts
- **Privacy**: Data never leaves the device

## Troubleshooting

### App Won't Start
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

### Images Not Loading
- Check internet connection
- Verify API health: https://api.dotgg.gg/cgfw/getcards?game=riftbound
- Restart Expo Go

### Collection Not Saving
- Ensure storage permissions granted
- Check device storage space
- Try restarting the app

### Prices Not Updating
- Pull down to refresh (override cache)
- Wait 1+ second between refreshes (rate limit)
- Verify internet connection

## Development Guide

### Adding a New Feature

1. **API Data**: Add to `src/services/api.js`
2. **Storage Logic**: Add to `src/services/storage.js`
3. **Screen Component**: Create in `src/screens/`
4. **Navigation**: Add to `App.js` navigation structure
5. **Styling**: Use theme tokens from `src/constants/theme.js`

### Code Style
- Functional components with Hooks
- Async/await for API calls
- PropTypes for component validation
- StyleSheet for all styling

### Testing
1. Test each tab independently
2. Test card detail navigation from all tabs
3. Test +/- buttons in collection
4. Verify currency toggle updates all prices
5. Test search and filters
6. Test pull-to-refresh

## Building for Production

### Expo Build
```bash
eas build --platform android --local
eas build --platform ios --local
```

Requires EAS account setup (see Expo docs).

### App Size
- Bundle: ~10-15MB
- With assets: 20-30MB

## Browser Support

Works on:
- iOS (Expo Go or TestFlight build)
- Android (Expo Go or APK)
- Web (development only)

## Future Roadmap

- Advanced price charting
- Portfolio ROI tracking
- Price alerts & notifications
- CSV export
- Wishlist feature
- Card condition tracking
- Multi-user sync (Firebase)
- Dark/light theme toggle
- Offline mode

## Contributing

This is a personal project. For modifications:
1. Fork or branch from this codebase
2. Make changes following the code style
3. Test all three tabs thoroughly
4. Ensure API calls work with DotGG API

## License

Private project. Riftbound TCG data from DotGG.

## Support & Resources

- **React Navigation**: https://reactnavigation.org
- **Expo**: https://docs.expo.dev
- **React Native**: https://reactnative.dev
- **DotGG API**: https://dotgg.gg
- **Cardmarket**: https://cardmarket.com
- **TCGPlayer**: https://tcgplayer.com

## Changelog

### v1.0.0 (Initial Release)
- Marché (Market) tab with price tracking
- Cartes (Cards) database with search & filters
- Collection (Portfolio) management
- Card detail view with trading links
- EUR/USD price support
- Local collection persistence
- Dark theme design
- API caching & rate limiting

---

**Built with React Native + Expo** | Riftbound TCG Market Tracker
