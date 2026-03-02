# CardCote - Setup & Quick Start Guide

## Prerequisites

- Node.js 18+ and npm installed
- Expo Go app installed on iOS/Android device
- Internet connection for API calls

## Installation

1. Navigate to the project directory:
```bash
cd CardCote
```

2. Install dependencies:
```bash
npm install
```

This will install all required packages including:
- React Navigation (tab + stack navigation)
- Async Storage (local data persistence)
- Expo Vector Icons (UI icons)

## Running the App

### Option 1: Expo Go (Recommended for Development)

1. Start the development server:
```bash
npm start
```

2. You'll see a QR code in the terminal. Open it with:
   - **iOS**: Camera app or Expo Go app
   - **Android**: Expo Go app

3. The app will load in Expo Go on your device

### Option 2: Android Emulator

```bash
npm run android
```

### Option 3: iOS Simulator (macOS only)

```bash
npm run ios
```

### Option 4: Web Browser

```bash
npm run web
```

## First Time Setup

When you first run the app:

1. **Marché Tab**:
   - App will fetch all 793 cards from DotGG API
   - Loading indicator appears while fetching
   - Top 10 gainers/losers display as you scroll
   - Pull down to refresh prices

2. **Cartes Tab**:
   - Browse all cards in a grid
   - Use search bar to find cards by name or ID
   - Click filter chips to narrow by set, color, or rarity

3. **Collection Tab**:
   - Starts empty (no cards in your collection yet)
   - Click the "+" button to add cards
   - Search for cards and set quantities
   - Collection persists between app restarts

## Folder Structure

```
CardCote/
├── src/
│   ├── constants/theme.js          # Colors, fonts, sizes
│   ├── services/
│   │   ├── api.js                  # API calls & caching
│   │   └── storage.js              # Local storage management
│   ├── screens/
│   │   ├── MarketScreen.js         # Price tracker
│   │   ├── CardsScreen.js          # Card database
│   │   ├── CollectionScreen.js     # Portfolio
│   │   └── CardDetailScreen.js     # Card details
│   └── components/
│       ├── CardTile.js             # Card grid tile
│       ├── PriceChange.js          # Price indicator
│       └── TopMoversCarousel.js    # Scrollable carousel
├── App.js                          # Main navigation setup
├── package.json                    # Dependencies
├── ARCHITECTURE.md                 # Technical details
└── SETUP.md                        # This file
```

## Key Features

### Marché (Market Screen)
- **Top Movers**: See which cards are gaining/losing value
- **Currency Toggle**: Switch between EUR (Cardmarket) and USD (TCGPlayer)
- **Price Table**: Full list of all cards with 24h/7d changes
- **Refresh**: Pull down to update prices from API

### Cartes (Cards Database)
- **Search**: Type card name or ID
- **Filter by Set**: Origins, Spiritforged, etc.
- **Filter by Color**: Chaos, Justice, Life, etc.
- **Filter by Rarity**: Common, Uncommon, Rare, etc.
- **Card Grid**: 2-column layout showing images and prices

### Collection (Portfolio)
- **Estimated Value**: Total EUR value of your collection
- **Card Count**: Total copies + unique cards
- **Set Progress**: See how many cards you own per set
- **Manage Cards**: Add/remove cards with +/- buttons
- **Collection Persistence**: Your data is saved locally

### Card Detail
- **Full Image**: Large card artwork
- **Card Stats**: Name, set, ID, type, color, cost
- **Effect Text**: Card mechanics and flavor text
- **Prices**: Normal and foil prices in EUR and USD
- **Price Changes**: 24h and 7d deltas
- **Buy Links**: Direct links to Cardmarket and TCGPlayer
- **Collection Add**: Adjust quantity you own with +/- buttons

## API Reference

The app uses the DotGG API for Riftbound TCG:

**Base URL**: https://api.dotgg.gg

**Rate Limiting**: Max 1 request/second (automatically throttled)

**Endpoints**:
- `GET /cgfw/getcards?game=riftbound` - Get all 793 cards
- `GET /cgfw/getcardprices?game=riftbound&cardid=XXX&timepattern=m` - Price history

**Caching**:
- Responses cached for 1 hour
- Falls back to expired cache if API is unavailable
- Manual clear with pull-to-refresh

## Troubleshooting

### App won't start
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Images not loading
- Check internet connection
- Verify API is accessible: https://api.dotgg.gg/cgfw/getcards?game=riftbound
- Restart Expo Go app

### Collection not saving
- Ensure you have granted storage permissions
- Check device storage is not full
- Restart the app and try again

### Prices not updating
- Pull down to refresh (triggers API call)
- Wait at least 1 second between refreshes (rate limit)
- Check internet connection

### Navigation issues
- Restart the app with `npm start` in terminal
- Restart Expo Go on your device

## Development Notes

### Adding a new screen
1. Create file in `src/screens/NewScreen.js`
2. Add to navigation in `App.js`
3. Export component as default

### Styling
- All colors defined in `src/constants/theme.js`
- Use `COLORS`, `FONTS`, `SIZES` for consistency
- Dark theme with pink accent color

### API calls
- Import from `src/services/api.js`
- All API calls are automatically throttled and cached
- Use `forceRefresh = true` to bypass cache

### Local storage
- Import from `src/services/storage.js`
- All collection data uses AsyncStorage
- Data persists between app launches

## Performance Tips

1. **Data Loading**: Cards are fetched once and cached
2. **Filtering**: Client-side filtering is instant
3. **Images**: Cards are loaded on-demand (lazy loading)
4. **Memory**: All 793 cards fit in memory (~1.6MB)

## Support

For issues with:
- **API**: https://dotgg.gg
- **React Navigation**: https://reactnavigation.org
- **Expo**: https://docs.expo.dev
- **React Native**: https://reactnative.dev

## Building for Production

```bash
# Android APK
eas build --platform android --local

# iOS IPA
eas build --platform ios --local
```

Requires EAS account and configuration (beyond scope of this guide).
