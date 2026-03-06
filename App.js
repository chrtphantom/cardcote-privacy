import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './src/constants/theme';
import { ROUTES } from './src/constants/routes';

// Sentry — monitoring d'erreurs en production (doit être initialisé en premier)
import { initSentry, Sentry } from './src/services/sentry';
initSentry();

// Error handling
import ErrorBoundary from './src/components/ErrorBoundary';

// Contexts
import { PremiumProvider } from './src/contexts/PremiumContext';
import { CurrencyProvider } from './src/contexts/CurrencyContext';
import { usePremium } from './src/contexts/PremiumContext';

// Notifications
import {
  registerForPushNotifications,
  checkPriceAlerts,
  scheduleDailyDigest,
} from './src/services/notifications';
import {
  getDigestSettings,
  getPortfolioHistory,
  getCollection,
  getTotalCollectionValue,
} from './src/services/storage';
import { fetchAllCards } from './src/services/api';

// Firebase — synchronise les données vers le serveur pour les notifications push
import { syncAllToFirebase, syncPremiumStatus } from './src/services/firebaseSync';

// Screens
import MarketScreen from './src/screens/MarketScreen';
import CardsScreen from './src/screens/CardsScreen';
import CollectionScreen from './src/screens/CollectionScreen';
import CardDetailScreen from './src/screens/CardDetailScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PremiumScreen from './src/screens/PremiumScreen';
import WatchlistScreen from './src/screens/WatchlistScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const stackScreenOptions = {
  headerStyle: {
    backgroundColor: COLORS.card,
  },
  headerTintColor: COLORS.white,
};

const MarketStack = () => {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name={ROUTES.MARKET_HOME} component={MarketScreen} options={{ title: 'Market' }} />
      <Stack.Screen
        name={ROUTES.CARD_DETAIL}
        component={CardDetailScreen}
        options={{ title: 'Card Details' }}
      />
      <Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name={ROUTES.PREMIUM} component={PremiumScreen} options={{ title: 'Premium' }} />
      <Stack.Screen
        name={ROUTES.WATCHLIST}
        component={WatchlistScreen}
        options={{ title: 'My Watchlist' }}
      />
    </Stack.Navigator>
  );
};

const CardsStack = () => {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name={ROUTES.CARDS_HOME} component={CardsScreen} options={{ title: 'Cards' }} />
      <Stack.Screen
        name={ROUTES.CARD_DETAIL}
        component={CardDetailScreen}
        options={{ title: 'Card Details' }}
      />
      <Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name={ROUTES.PREMIUM} component={PremiumScreen} options={{ title: 'Premium' }} />
      <Stack.Screen
        name={ROUTES.WATCHLIST}
        component={WatchlistScreen}
        options={{ title: 'My Watchlist' }}
      />
    </Stack.Navigator>
  );
};

const CollectionStack = () => {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name={ROUTES.COLLECTION_HOME}
        component={CollectionScreen}
        options={{ title: 'My Collection' }}
      />
      <Stack.Screen
        name={ROUTES.CARD_DETAIL}
        component={CardDetailScreen}
        options={{ title: 'Card Details' }}
      />
      <Stack.Screen name={ROUTES.SETTINGS} component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name={ROUTES.PREMIUM} component={PremiumScreen} options={{ title: 'Premium' }} />
      <Stack.Screen
        name={ROUTES.WATCHLIST}
        component={WatchlistScreen}
        options={{ title: 'My Watchlist' }}
      />
    </Stack.Navigator>
  );
};

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.lightGray,
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.gray,
      }}
    >
      <Tab.Screen
        name={ROUTES.MARKET}
        component={MarketStack}
        options={{
          title: 'Market',
          tabBarIcon: ({ color }) => <Ionicons name="trending-up" size={24} color={color} />,
        }}
      />

      <Tab.Screen
        name={ROUTES.CARDS}
        component={CardsStack}
        options={{
          title: 'Cards',
          tabBarIcon: ({ color }) => <Ionicons name="layers" size={24} color={color} />,
        }}
      />

      <Tab.Screen
        name={ROUTES.COLLECTION}
        component={CollectionStack}
        options={{
          title: 'Collection',
          tabBarIcon: ({ color }) => <Ionicons name="wallet" size={24} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

const AppContent = () => {
  const { isPremium, limits } = usePremium();

  useEffect(() => {
    if (isPremium) {
      registerForPushNotifications();
      checkPriceAlerts();

      // Vérifie les alertes de prix toutes les 5 minutes automatiquement
      const alertInterval = setInterval(
        () => {
          checkPriceAlerts();
        },
        5 * 60 * 1000
      ); // 5 minutes en millisecondes

      // Nettoyage : arrête le timer quand le composant se démonte
      // (évite les fuites mémoire)
      return () => clearInterval(alertInterval);
    }
    // Synchronise le statut premium + données vers Firebase
    syncPremiumStatus(isPremium);
    syncAllToFirebase();
  }, [isPremium]);

  // Schedule digest on app open (if enabled)
  useEffect(() => {
    (async () => {
      try {
        const settings = await getDigestSettings();
        if (!settings.enabled) return;

        await registerForPushNotifications();

        const allCards = await fetchAllCards();
        const currentValue = await getTotalCollectionValue(allCards);

        // Get yesterday's value from portfolio history
        const history = await getPortfolioHistory();
        const lastTwo = history.slice(-2);
        const previousValue = lastTwo.length > 1 ? lastTwo[lastTwo.length - 2].value : currentValue;

        // Find top gainer from collection
        let topGainerName = null;
        let topGainerPct = null;
        const collection = await getCollection();
        const collectionIds = Object.keys(collection);

        for (const card of allCards) {
          if (!collectionIds.includes(card.id)) continue;
          const price = parseFloat(card.price || 0) || parseFloat(card.foilPrice || 0);
          const delta7d =
            parseFloat(card.delta7dPrice || 0) || parseFloat(card.delta7dPriceFoil || 0);
          if (price > 0 && delta7d > 0) {
            const pct = (delta7d / (price - delta7d)) * 100;
            if (topGainerPct === null || pct > topGainerPct) {
              topGainerPct = pct;
              topGainerName = card.name;
            }
          }
        }

        const mode = limits.dailyDigest;
        await scheduleDailyDigest(currentValue, previousValue, topGainerName, topGainerPct, mode);
      } catch (err) {
        console.error('Error scheduling digest on startup:', err);
      }
    })();
  }, [limits.dailyDigest]);

  return <BottomTabNavigator />;
};

function App() {
  return (
    <ErrorBoundary>
      <PremiumProvider>
        <CurrencyProvider>
          <NavigationContainer>
            <AppContent />
          </NavigationContainer>
        </CurrencyProvider>
      </PremiumProvider>
    </ErrorBoundary>
  );
}

// Sentry.wrap() ajoute un monitoring global autour de toute l'app
// pour capturer les erreurs non-attrapées (crashes silencieux)
export default Sentry.wrap(App);
