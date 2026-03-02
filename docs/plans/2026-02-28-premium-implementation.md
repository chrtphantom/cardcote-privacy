# Système Premium CardCote — Plan d'Implémentation

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Construire le système premium complet de CardCote — fondations (PremiumContext, limites, PremiumScreen), features traders (alertes, watchlist, P&L, historique, cartes similaires), et notifications push.

**Architecture:** Un `PremiumContext` central wrappé autour de toute l'app fournit `isPremium` à tous les écrans via `usePremium()`. Le statut est persisté dans AsyncStorage (`cardcote_premium_status`). Un `CurrencyContext` séparé gère la devise USD/EUR. Les features premium sont protégées par un composant `PremiumGate` qui affiche un overlay cadenas si non-premium.

**Tech Stack:** React Native + Expo, AsyncStorage, expo-notifications, react-navigation, react-native-svg (déjà installé)

---

## PHASE 1 — FONDATIONS

---

### Tâche 1 : PremiumContext

**Fichiers :**
- Créer : `src/contexts/PremiumContext.js`
- Modifier : `App.js` (wrap avec PremiumProvider)

**Étape 1 : Créer le dossier contexts**
```bash
mkdir CardCote/src/contexts
```

**Étape 2 : Créer `src/contexts/PremiumContext.js`**
```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREMIUM_KEY = 'cardcote_premium_status';

export const FREE_LIMITS = {
  maxCollectionCards: 20,
  maxWatchlistCards: 5,
  chartPeriods: ['7d'],
  chartInteractive: false,
  canExport: false,
  canImport: false,
  dualPricing: false,
  similarCards: false,
  priceAlerts: false,
  watchlistScreen: false,
  collectionHistory: false,
  plTracker: false,
};

const PremiumContext = createContext(null);

export const PremiumProvider = ({ children }) => {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(PREMIUM_KEY).then((val) => {
      setIsPremium(val === 'true');
      setLoading(false);
    });
  }, []);

  const activatePremium = async () => {
    await AsyncStorage.setItem(PREMIUM_KEY, 'true');
    setIsPremium(true);
  };

  const deactivatePremium = async () => {
    await AsyncStorage.setItem(PREMIUM_KEY, 'false');
    setIsPremium(false);
  };

  const limits = isPremium
    ? {
        maxCollectionCards: Infinity,
        maxWatchlistCards: Infinity,
        chartPeriods: ['7d', '30d', 'All'],
        chartInteractive: true,
        canExport: true,
        canImport: true,
        dualPricing: true,
        similarCards: true,
        priceAlerts: true,
        watchlistScreen: true,
        collectionHistory: true,
        plTracker: true,
      }
    : FREE_LIMITS;

  if (loading) return null;

  return (
    <PremiumContext.Provider value={{ isPremium, activatePremium, deactivatePremium, limits }}>
      {children}
    </PremiumContext.Provider>
  );
};

export const usePremium = () => {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium must be used inside PremiumProvider');
  return ctx;
};
```

**Étape 3 : Modifier `App.js` — wrapper PremiumProvider**

Dans `App.js`, ajouter l'import et wrapper :
```javascript
// Ajouter en haut
import { PremiumProvider } from './src/contexts/PremiumContext';

// Modifier le return de App()
export default function App() {
  return (
    <PremiumProvider>
      <NavigationContainer>
        <BottomTabNavigator />
      </NavigationContainer>
    </PremiumProvider>
  );
}
```

**Vérification :** Lancer l'app dans Expo Go → elle doit s'ouvrir normalement, sans crash.

---

### Tâche 2 : CurrencyContext

**Fichiers :**
- Créer : `src/contexts/CurrencyContext.js`
- Modifier : `App.js` (wrap avec CurrencyProvider)

**Étape 1 : Créer `src/contexts/CurrencyContext.js`**
```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENCY_KEY = 'cardcote_currency';

const CurrencyContext = createContext(null);

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    AsyncStorage.getItem(CURRENCY_KEY).then((val) => {
      if (val === 'EUR' || val === 'USD') setCurrency(val);
    });
  }, []);

  const toggleCurrency = async () => {
    const next = currency === 'USD' ? 'EUR' : 'USD';
    await AsyncStorage.setItem(CURRENCY_KEY, next);
    setCurrency(next);
  };

  return (
    <CurrencyContext.Provider value={{ currency, toggleCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider');
  return ctx;
};
```

**Étape 2 : Modifier `App.js` — ajouter CurrencyProvider**
```javascript
// Ajouter l'import
import { CurrencyProvider } from './src/contexts/CurrencyContext';

// Modifier le return (ordre : PremiumProvider > CurrencyProvider > NavigationContainer)
export default function App() {
  return (
    <PremiumProvider>
      <CurrencyProvider>
        <NavigationContainer>
          <BottomTabNavigator />
        </NavigationContainer>
      </CurrencyProvider>
    </PremiumProvider>
  );
}
```

**Vérification :** App démarre normalement.

---

### Tâche 3 : PremiumScreen (le paywall)

**Fichiers :**
- Créer : `src/screens/PremiumScreen.js`

**Créer `src/screens/PremiumScreen.js`**
```javascript
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { usePremium } from '../contexts/PremiumContext';

const FEATURES = [
  { icon: 'bell-ring', label: 'Alertes de prix', desc: 'Notifié quand une carte passe sous ton seuil' },
  { icon: 'star-outline', label: 'Watchlist illimitée', desc: '5 cartes max en gratuit → illimitée' },
  { icon: 'wallet', label: 'Collection illimitée', desc: '20 cartes max en gratuit → illimitée' },
  { icon: 'trending-up', label: 'Graphique 30j / All', desc: 'Accès à tout l\'historique + crosshair' },
  { icon: 'cash-multiple', label: 'P&L Tracker', desc: 'Prix d\'achat + profit réel par carte' },
  { icon: 'chart-line', label: 'Historique collection', desc: 'Graphique de valeur de ton portfolio' },
  { icon: 'currency-usd', label: 'Toggle USD / EUR', desc: 'Switche entre Cardmarket et TCGPlayer' },
  { icon: 'cards', label: 'Cartes similaires', desc: 'Découverte basée sur le set et la valeur' },
];

const PremiumScreen = ({ navigation }) => {
  const { isPremium, activatePremium, deactivatePremium } = usePremium();

  const handleToggle = async () => {
    if (isPremium) {
      await deactivatePremium();
    } else {
      await activatePremium();
    }
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="crown" size={48} color="#ffd700" />
        <Text style={styles.title}>CardCote Premium</Text>
        <Text style={styles.subtitle}>
          {isPremium ? 'Tu es actuellement Premium' : 'Débloquer toutes les fonctionnalités'}
        </Text>
      </View>

      <View style={styles.featuresList}>
        {FEATURES.map((f) => (
          <View key={f.label} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <MaterialCommunityIcons name={f.icon} size={22} color={COLORS.accent} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureLabel}>{f.label}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
            <MaterialCommunityIcons name="check-circle" size={18} color={COLORS.success} />
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.ctaButton, isPremium && styles.ctaButtonDeactivate]}
        onPress={handleToggle}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons
          name={isPremium ? 'lock-open' : 'crown'}
          size={20}
          color={COLORS.white}
        />
        <Text style={styles.ctaText}>
          {isPremium ? 'Désactiver Premium (simulation)' : 'Activer Premium (simulation)'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Mode simulation — aucun vrai paiement. Les achats in-app seront activés lors du lancement officiel.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.lg, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: SIZES.xl, paddingTop: SIZES.lg },
  title: { color: COLORS.white, fontSize: FONTS.large, fontWeight: 'bold', marginTop: SIZES.md },
  subtitle: { color: COLORS.gray, fontSize: FONTS.body, marginTop: SIZES.xs, textAlign: 'center' },
  featuresList: { marginBottom: SIZES.xl },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    gap: SIZES.md,
  },
  featureIcon: {
    width: 36, height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center',
  },
  featureText: { flex: 1 },
  featureLabel: { color: COLORS.white, fontSize: FONTS.body, fontWeight: '600' },
  featureDesc: { color: COLORS.gray, fontSize: FONTS.small, marginTop: 2 },
  ctaButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    padding: SIZES.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  ctaButtonDeactivate: { backgroundColor: COLORS.gray },
  ctaText: { color: COLORS.white, fontSize: FONTS.title, fontWeight: 'bold' },
  disclaimer: { color: COLORS.gray, fontSize: FONTS.small, textAlign: 'center' },
});

export default PremiumScreen;
```

**Vérification :** L'écran sera accessible après la Tâche 4 (navigation).

---

### Tâche 4 : SettingsScreen + navigation engrenage

**Fichiers :**
- Créer : `src/screens/SettingsScreen.js`
- Modifier : `App.js` (ajouter les écrans Settings et Premium aux stacks + engrenage dans MarketScreen header)
- Modifier : `src/screens/MarketScreen.js` (ajouter icône engrenage dans le header)

**Étape 1 : Créer `src/screens/SettingsScreen.js`**
```javascript
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { usePremium } from '../contexts/PremiumContext';
import { useCurrency } from '../contexts/CurrencyContext';

const SettingsScreen = ({ navigation }) => {
  const { isPremium } = usePremium();
  const { currency, toggleCurrency } = useCurrency();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Section Premium */}
      <Text style={styles.sectionTitle}>ABONNEMENT</Text>
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate('Premium')}
        activeOpacity={0.7}
      >
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="crown" size={22} color="#ffd700" />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Statut Premium</Text>
            <Text style={[styles.rowValue, { color: isPremium ? COLORS.success : COLORS.gray }]}>
              {isPremium ? 'Actif' : 'Inactif — Passer Premium'}
            </Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.gray} />
      </TouchableOpacity>

      {/* Section Devise */}
      <Text style={styles.sectionTitle}>DEVISE</Text>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="currency-usd" size={22} color={COLORS.accent} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Devise d'affichage</Text>
            <Text style={styles.rowValue}>{currency === 'USD' ? 'USD — TCGPlayer' : 'EUR — Cardmarket'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.toggleButton} onPress={toggleCurrency}>
          <Text style={styles.toggleText}>{currency === 'USD' ? 'USD' : 'EUR'}</Text>
          <MaterialCommunityIcons name="swap-horizontal" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Section App */}
      <Text style={styles.sectionTitle}>APP</Text>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="information-outline" size={22} color={COLORS.gray} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Version</Text>
            <Text style={styles.rowValue}>CardCote 1.0.0</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.lg, paddingBottom: 40 },
  sectionTitle: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontWeight: '600',
    letterSpacing: 1,
    marginTop: SIZES.lg,
    marginBottom: SIZES.sm,
    marginLeft: SIZES.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.xs,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md, flex: 1 },
  rowText: { flex: 1 },
  rowLabel: { color: COLORS.white, fontSize: FONTS.body },
  rowValue: { color: COLORS.gray, fontSize: FONTS.small, marginTop: 2 },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    gap: 4,
  },
  toggleText: { color: COLORS.white, fontSize: FONTS.small, fontWeight: 'bold' },
});

export default SettingsScreen;
```

**Étape 2 : Modifier `App.js` — ajouter Settings et Premium aux stacks**

Ajouter les imports en haut :
```javascript
import SettingsScreen from './src/screens/SettingsScreen';
import PremiumScreen from './src/screens/PremiumScreen';
```

Dans `MarketStack`, ajouter les 2 nouveaux écrans :
```javascript
const MarketStack = () => {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="MarketHome"
        component={MarketScreen}
        options={{ title: 'Marché' }}
      />
      <Stack.Screen
        name="CardDetail"
        component={CardDetailScreen}
        options={{ title: 'Card Details' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Réglages' }}
      />
      <Stack.Screen
        name="Premium"
        component={PremiumScreen}
        options={{ title: 'Premium' }}
      />
    </Stack.Navigator>
  );
};
```

Faire pareil dans `CollectionStack` et `CardsStack` (pour pouvoir naviguer vers Settings depuis n'importe quel onglet si besoin).

**Étape 3 : Modifier `MarketScreen.js` — ajouter l'icône engrenage**

Dans `MarketScreen`, ajouter la prop `navigation` déjà disponible et configurer le header.

Après les imports existants, ajouter `useLayoutEffect` dans les imports React :
```javascript
import React, { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
```

À l'intérieur de `MarketScreen`, juste après la déclaration du composant (`const MarketScreen = ({ navigation }) => {`), ajouter :
```javascript
useLayoutEffect(() => {
  navigation.setOptions({
    headerRight: () => (
      <TouchableOpacity
        onPress={() => navigation.navigate('Settings')}
        style={{ marginRight: SIZES.md }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <MaterialCommunityIcons name="cog-outline" size={24} color={COLORS.white} />
      </TouchableOpacity>
    ),
  });
}, [navigation]);
```

**Vérification :** Ouvrir l'app dans Expo Go → une icône engrenage apparaît en haut à droite de l'écran Marché → tap → Settings s'ouvre → tap "Statut Premium" → PremiumScreen s'ouvre → bouton "Activer Premium" fonctionne.

---

### Tâche 5 : PremiumGate (composant réutilisable)

**Fichiers :**
- Créer : `src/components/PremiumGate.js`

```javascript
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { usePremium } from '../contexts/PremiumContext';
import { useNavigation } from '@react-navigation/native';

const PremiumGate = ({ feature, children, fallback, overlay = false }) => {
  const { isPremium } = usePremium();
  const navigation = useNavigation();

  if (isPremium) return children;

  // Mode overlay : affiche le contenu mais avec un overlay par-dessus
  if (overlay) {
    return (
      <View style={{ position: 'relative' }}>
        <View style={styles.blurred} pointerEvents="none">
          {children}
        </View>
        <TouchableOpacity
          style={styles.overlay}
          onPress={() => navigation.navigate('Settings')}
          activeOpacity={0.9}
        >
          <MaterialCommunityIcons name="lock" size={28} color={COLORS.white} />
          <Text style={styles.overlayTitle}>Premium</Text>
          <Text style={styles.overlayDesc}>{feature || 'Fonctionnalité Premium'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Mode remplacement : affiche le fallback ou un prompt par défaut
  if (fallback) return fallback;

  return (
    <TouchableOpacity
      style={styles.prompt}
      onPress={() => navigation.navigate('Settings')}
      activeOpacity={0.8}
    >
      <MaterialCommunityIcons name="lock-outline" size={20} color={COLORS.accent} />
      <Text style={styles.promptText}>{feature || 'Fonctionnalité Premium'}</Text>
      <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.gray} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  blurred: { opacity: 0.3 },
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(26,26,46,0.85)',
    borderRadius: SIZES.radius,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.xs,
    padding: SIZES.md,
  },
  overlayTitle: {
    color: '#ffd700',
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  overlayDesc: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    textAlign: 'center',
  },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  promptText: {
    flex: 1,
    color: COLORS.gray,
    fontSize: FONTS.body,
  },
});

export default PremiumGate;
```

---

### Tâche 6 : Limites Free — Collection (20 cartes) et Watchlist (5 cartes)

**Fichiers :**
- Modifier : `src/screens/CardDetailScreen.js`
- Modifier : `src/services/storage.js` (ajouter une fonction pour compter les cartes uniques)

**Étape 1 : Ajouter `getUniqueCardCount` dans `storage.js`**

À la fin de `storage.js`, ajouter :
```javascript
export const getUniqueCardCount = async () => {
  try {
    const collection = await getCollection();
    return Object.keys(collection).length;
  } catch {
    return 0;
  }
};
```

**Étape 2 : Modifier `CardDetailScreen.js` — imports**

Ajouter dans les imports :
```javascript
import { usePremium } from '../contexts/PremiumContext';
// Et dans les imports storage :
import { addCardToCollection, getCollection, getWatchlist, toggleWatchlistCard, getUniqueCardCount } from '../services/storage';
```

**Étape 3 : Ajouter `usePremium` dans le composant**

Juste après `const { card } = route.params;`, ajouter :
```javascript
const { isPremium, limits } = usePremium();
```

**Étape 4 : Modifier `handleQuantityChange` pour bloquer à 20 cartes et ajouter le toast**

Remplacer la fonction `handleQuantityChange` existante par :
```javascript
const handleQuantityChange = async (qty) => {
  const newQuantity = quantity + qty;
  if (newQuantity < 0) return;

  // Vérifier la limite Free si on ajoute (qty > 0) et si la carte n'est pas déjà dans la collection
  if (qty > 0 && quantity === 0) {
    const currentCount = await getUniqueCardCount();
    if (currentCount >= limits.maxCollectionCards) {
      setToastMessage(`Limite ${limits.maxCollectionCards} cartes atteinte — Passe Premium`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }
  }

  try {
    setLoading(true);
    await addCardToCollection(card.id, qty);
    setQuantity(newQuantity);
    // Toast de confirmation
    const msg = qty > 0
      ? `${card.name} ajouté à la collection (x${newQuantity})`
      : newQuantity === 0
        ? `${card.name} retiré de la collection`
        : `${card.name} — quantité : ${newQuantity}`;
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  } catch (error) {
    console.error('Error updating collection:', error);
  } finally {
    setLoading(false);
  }
};
```

**Étape 5 : Modifier `handleToggleWatchlist` pour bloquer à 5 cartes**

Remplacer la fonction `handleToggleWatchlist` existante par :
```javascript
const handleToggleWatchlist = async () => {
  try {
    // Vérifier la limite watchlist si on ajoute
    if (!isWatchlisted) {
      const watchlist = await getWatchlist();
      if (watchlist.length >= limits.maxWatchlistCards) {
        setToastMessage(`Limite ${limits.maxWatchlistCards} watchlist atteinte — Passe Premium`);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        return;
      }
    }
    const result = await toggleWatchlistCard(card.id);
    setIsWatchlisted(result.includes(card.id));
    const msg = result.includes(card.id)
      ? `${card.name} added to Watchlist`
      : `${card.name} removed from Watchlist`;
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  } catch (error) {
    console.error('Error toggling watchlist:', error);
  }
};
```

**Vérification :** En mode Free (premium désactivé), essaie d'ajouter une 21ème carte → message d'erreur. Essaie d'ajouter une 6ème watchlist → message d'erreur. En mode Premium → aucune limite.

---

### Tâche 7 : Gating du graphique (7d statique en Free)

**Fichiers :**
- Modifier : `src/components/ExpandedPriceChart.js`
- Modifier : `src/screens/CardDetailScreen.js`

**Étape 1 : Modifier `ExpandedPriceChart.js` — accepter `isPremium` en prop**

Dans `ExpandedPriceChart`, modifier la signature du composant :
```javascript
const ExpandedPriceChart = ({ cardId, currency, onDetailsPress, embedded = false, isPremium = false }) => {
```

Modifier la constante `PERIODS` pour filtrer selon le statut :
```javascript
// Remplacer la const PERIODS statique par une valeur calculée dans le composant
// (après la signature du composant)
const PERIODS = isPremium
  ? [{ label: '7d', days: 7 }, { label: '30d', days: 30 }, { label: 'All', days: null }]
  : [{ label: '7d', days: 7 }];
```

Et dans le `useState` du selectedPeriod :
```javascript
const [selectedPeriod, setSelectedPeriod] = useState('7d'); // toujours 7d par défaut
```

Pour bloquer le crosshair en mode Free — dans le gestionnaire de touch, au début de `handleTouchMove` (ou équivalent), ajouter :
```javascript
if (!isPremium) return; // pas d'interactivité en free
```

Après les boutons de période (7d / 30d / All), afficher un prompt si non-premium :
```javascript
{!isPremium && (
  <View style={styles.premiumChartPrompt}>
    <MaterialCommunityIcons name="lock" size={14} color={COLORS.accent} />
    <Text style={styles.premiumChartText}>30j / All — Premium</Text>
  </View>
)}
```

Ajouter le style :
```javascript
premiumChartPrompt: {
  flexDirection: 'row', alignItems: 'center', gap: 4,
  marginLeft: SIZES.sm,
},
premiumChartText: { color: COLORS.accent, fontSize: FONTS.small },
```

**Étape 2 : Modifier `CardDetailScreen.js` — passer `isPremium` au chart**

Trouver l'utilisation de `<ExpandedPriceChart` dans CardDetailScreen et ajouter la prop :
```javascript
<ExpandedPriceChart
  cardId={card.id}
  currency={currency}  // sera ajouté à la Tâche 8
  isPremium={isPremium}
  embedded={true}
/>
```

**Vérification :** En Free → seul le bouton 7d est actif, le crosshair ne fonctionne pas. En Premium → 7d / 30d / All disponibles et crosshair interactif.

---

## PHASE 2 — FEATURES PREMIUM

---

### Tâche 8 : Toggle USD/EUR dans tous les écrans (CurrencyContext)

**Fichiers :**
- Modifier : `src/screens/MarketScreen.js`
- Modifier : `src/screens/CardDetailScreen.js`
- Modifier : `src/screens/CardsScreen.js`
- Modifier : `src/screens/CollectionScreen.js`

**Principe :** Remplacer le `useState('USD')` local de chaque écran par `useCurrency()` du contexte.

**Dans `MarketScreen.js` :**

Supprimer :
```javascript
const [currency, setCurrency] = useState('USD');
```

Remplacer par (en haut du composant, avec les autres hooks) :
```javascript
import { useCurrency } from '../contexts/CurrencyContext';
// ...
const { currency } = useCurrency();
```

Supprimer aussi tout bouton/toggle currency local dans MarketScreen (il est maintenant dans Settings).

**Dans `CardDetailScreen.js` :**

Ajouter import :
```javascript
import { useCurrency } from '../contexts/CurrencyContext';
```

En haut du composant, ajouter :
```javascript
const { currency } = useCurrency();
```

Et utiliser `currency` pour afficher les prix :
```javascript
// Si currency === 'EUR', utiliser cmPrice, cmFoilPrice, cmDeltaPrice, cmDelta7dPrice
// Si currency === 'USD', utiliser price, foilPrice, deltaPrice, delta7dPrice
const normalPrice = currency === 'EUR'
  ? parseFloat(card.cmPrice || card.cmFoilPrice || 0)
  : (parseFloat(card.price || 0) > 0 ? parseFloat(card.price) : parseFloat(card.foilPrice || 0));

const currencySymbol = currency === 'EUR' ? '€' : '$';
```

**Dans `CardsScreen.js` et `CollectionScreen.js` :** même opération — supprimer le useState local de currency, importer `useCurrency`.

**Vérification :** Aller dans Settings → toggle USD/EUR → revenir sur Marché → les prix changent de devise sur toute l'app.

---

### Tâche 9 : Alertes de prix dans Card Detail

**Fichiers :**
- Modifier : `src/services/storage.js` (fonctions alertes)
- Modifier : `src/screens/CardDetailScreen.js` (UI alertes)

**Étape 1 : Ajouter les fonctions d'alertes dans `storage.js`**
```javascript
const ALERTS_KEY = 'cardcote_price_alerts';

export const getPriceAlerts = async () => {
  try {
    const data = await AsyncStorage.getItem(ALERTS_KEY);
    return data ? JSON.parse(data) : {};
  } catch { return {}; }
};

export const setPriceAlert = async (cardId, alertData) => {
  // alertData : { low: number|null, high: number|null, currency: 'USD'|'EUR' }
  try {
    const alerts = await getPriceAlerts();
    if (alertData === null) {
      delete alerts[cardId];
    } else {
      alerts[cardId] = alertData;
    }
    await AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    return alerts;
  } catch { return {}; }
};
```

**Étape 2 : Ajouter la section alertes dans `CardDetailScreen.js`**

Ajouter les states en haut du composant :
```javascript
const [priceAlert, setPriceAlertState] = useState(null); // { low, high, currency }
const [showAlertModal, setShowAlertModal] = useState(false);
const [alertLow, setAlertLow] = useState('');
const [alertHigh, setAlertHigh] = useState('');
```

Importer dans les fonctions storage :
```javascript
import { ..., getPriceAlerts, setPriceAlert } from '../services/storage';
```

Dans `useEffect` (après `loadQuantity` et `loadWatchlistStatus`), ajouter :
```javascript
const loadAlerts = async () => {
  const alerts = await getPriceAlerts();
  if (alerts[card.id]) {
    setPriceAlertState(alerts[card.id]);
    setAlertLow(alerts[card.id].low?.toString() || '');
    setAlertHigh(alerts[card.id].high?.toString() || '');
  }
};
loadAlerts();
```

Ajouter une fonction pour sauvegarder l'alerte :
```javascript
const handleSaveAlert = async () => {
  const alertData = {
    low: alertLow ? parseFloat(alertLow) : null,
    high: alertHigh ? parseFloat(alertHigh) : null,
    currency,
    cardName: card.name,
  };
  await setPriceAlert(card.id, alertData);
  setPriceAlertState(alertData);
  setShowAlertModal(false);
  setToastMessage('Alerte sauvegardée');
  setShowToast(true);
  setTimeout(() => setShowToast(false), 2000);
};

const handleDeleteAlert = async () => {
  await setPriceAlert(card.id, null);
  setPriceAlertState(null);
  setAlertLow('');
  setAlertHigh('');
  setToastMessage('Alerte supprimée');
  setShowToast(true);
  setTimeout(() => setShowToast(false), 2000);
};
```

Ajouter la section UI après la section Buy Buttons (avant le Toast), avec `PremiumGate` :
```javascript
{/* Section Alertes de prix */}
<View style={styles.section}>
  <Text style={styles.sectionTitle}>Alerte de prix</Text>
  <PremiumGate feature="Alertes de prix — Premium">
    <TouchableOpacity
      style={styles.alertRow}
      onPress={() => setShowAlertModal(true)}
    >
      <MaterialCommunityIcons
        name={priceAlert ? 'bell-ring' : 'bell-outline'}
        size={20}
        color={priceAlert ? COLORS.accent : COLORS.gray}
      />
      <Text style={styles.alertText}>
        {priceAlert
          ? `Alerte: ${priceAlert.low ? `Sous ${priceAlert.low}${currency === 'EUR' ? '€' : '$'}` : ''} ${priceAlert.high ? `Au-dessus ${priceAlert.high}${currency === 'EUR' ? '€' : '$'}` : ''}`
          : 'Définir une alerte de prix'}
      </Text>
      <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.gray} />
    </TouchableOpacity>
  </PremiumGate>
</View>

{/* Modal alerte */}
<Modal visible={showAlertModal} transparent animationType="slide" onRequestClose={() => setShowAlertModal(false)}>
  <View style={styles.modalOverlay}>
    <View style={styles.alertModal}>
      <Text style={styles.alertModalTitle}>Alerte de prix — {card.name}</Text>
      <Text style={styles.alertModalLabel}>Notifier si prix descend sous :</Text>
      <TextInput
        style={styles.alertInput}
        value={alertLow}
        onChangeText={setAlertLow}
        placeholder={`Ex: 5.00`}
        placeholderTextColor={COLORS.gray}
        keyboardType="decimal-pad"
      />
      <Text style={styles.alertModalLabel}>Notifier si prix monte au-dessus de :</Text>
      <TextInput
        style={styles.alertInput}
        value={alertHigh}
        onChangeText={setAlertHigh}
        placeholder={`Ex: 50.00`}
        placeholderTextColor={COLORS.gray}
        keyboardType="decimal-pad"
      />
      <View style={styles.alertModalButtons}>
        <TouchableOpacity style={styles.alertBtnSave} onPress={handleSaveAlert}>
          <Text style={styles.alertBtnSaveText}>Sauvegarder</Text>
        </TouchableOpacity>
        {priceAlert && (
          <TouchableOpacity style={styles.alertBtnDelete} onPress={handleDeleteAlert}>
            <Text style={styles.alertBtnDeleteText}>Supprimer</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.alertBtnCancel} onPress={() => setShowAlertModal(false)}>
          <Text style={styles.alertBtnCancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>
```

Ajouter l'import `TextInput` et `PremiumGate` dans les imports de CardDetailScreen si pas déjà présents.

Ajouter les styles nécessaires (alertRow, alertText, alertModal, alertInput, alertBtnSave, etc.) dans `StyleSheet.create()`.

---

### Tâche 10 : Écran Watchlist dédié

**Fichiers :**
- Créer : `src/screens/WatchlistScreen.js`
- Modifier : `App.js` (ajouter WatchlistScreen aux stacks)
- Modifier : `src/screens/MarketScreen.js` (ajouter bouton/lien vers Watchlist)

**Créer `src/screens/WatchlistScreen.js`**
```javascript
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { getWatchlist, toggleWatchlistCard, getPriceAlerts } from '../services/storage';
import { fetchAllCards } from '../services/api';
import PriceChange from '../components/PriceChange';
import { useCurrency } from '../contexts/CurrencyContext';

const SORT_OPTIONS = [
  { key: 'price_desc', label: 'Prix ↓' },
  { key: 'price_asc', label: 'Prix ↑' },
  { key: 'delta_desc', label: 'Variation ↓' },
  { key: 'date_desc', label: 'Récent' },
];

const WatchlistScreen = ({ navigation }) => {
  const [watchlistCards, setWatchlistCards] = useState([]);
  const [alerts, setAlerts] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortKey, setSortKey] = useState('price_desc');
  const { currency } = useCurrency();

  const load = async () => {
    const [watchlistIds, allCards, priceAlerts] = await Promise.all([
      getWatchlist(),
      fetchAllCards(),
      getPriceAlerts(),
    ]);
    const cards = allCards.filter(c => watchlistIds.includes(c.id));
    setWatchlistCards(cards);
    setAlerts(priceAlerts);
    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const sorted = [...watchlistCards].sort((a, b) => {
    const priceA = currency === 'EUR' ? parseFloat(a.cmPrice || 0) : parseFloat(a.price || 0);
    const priceB = currency === 'EUR' ? parseFloat(b.cmPrice || 0) : parseFloat(b.price || 0);
    const dA = currency === 'EUR' ? parseFloat(a.cmDeltaPrice || 0) : parseFloat(a.deltaPrice || 0);
    const dB = currency === 'EUR' ? parseFloat(b.cmDeltaPrice || 0) : parseFloat(b.deltaPrice || 0);
    if (sortKey === 'price_desc') return priceB - priceA;
    if (sortKey === 'price_asc') return priceA - priceB;
    if (sortKey === 'delta_desc') return dB - dA;
    return 0;
  });

  const handleRemove = async (cardId) => {
    await toggleWatchlistCard(cardId);
    load();
  };

  const renderCard = ({ item }) => {
    const price = currency === 'EUR' ? parseFloat(item.cmPrice || 0) : parseFloat(item.price || 0);
    const delta = currency === 'EUR' ? parseFloat(item.cmDeltaPrice || 0) : parseFloat(item.deltaPrice || 0);
    const symbol = currency === 'EUR' ? '€' : '$';
    const hasAlert = !!alerts[item.id];

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('CardDetail', { card: item })}
        activeOpacity={0.8}
      >
        <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardId}>{item.id}</Text>
          <PriceChange delta={delta} currency={currency} />
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.price}>{symbol}{price.toFixed(2)}</Text>
          {hasAlert && (
            <MaterialCommunityIcons name="bell-ring" size={14} color={COLORS.accent} />
          )}
          <TouchableOpacity onPress={() => handleRemove(item.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialCommunityIcons name="star" size={20} color="#ffd700" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.accent} />
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Sort buttons */}
      <View style={styles.sortRow}>
        {SORT_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortBtn, sortKey === opt.key && styles.sortBtnActive]}
            onPress={() => setSortKey(opt.key)}
          >
            <Text style={[styles.sortBtnText, sortKey === opt.key && styles.sortBtnTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {sorted.length === 0 ? (
        <View style={styles.center}>
          <MaterialCommunityIcons name="star-outline" size={48} color={COLORS.gray} />
          <Text style={styles.emptyText}>Aucune carte en watchlist</Text>
          <Text style={styles.emptySubtext}>Ajoute des cartes avec l'étoile dans Card Detail</Text>
        </View>
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={COLORS.accent} />
          }
          contentContainerStyle={{ padding: SIZES.md }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: SIZES.md, padding: SIZES.xl },
  emptyText: { color: COLORS.white, fontSize: FONTS.title, fontWeight: 'bold' },
  emptySubtext: { color: COLORS.gray, fontSize: FONTS.body, textAlign: 'center' },
  sortRow: { flexDirection: 'row', gap: SIZES.xs, padding: SIZES.md, paddingBottom: 0 },
  sortBtn: {
    paddingHorizontal: SIZES.md, paddingVertical: SIZES.xs,
    borderRadius: 20, backgroundColor: COLORS.card,
  },
  sortBtnActive: { backgroundColor: COLORS.accent },
  sortBtnText: { color: COLORS.gray, fontSize: FONTS.small },
  sortBtnTextActive: { color: COLORS.white, fontWeight: 'bold' },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: SIZES.md,
    backgroundColor: COLORS.card, borderRadius: SIZES.radius,
    padding: SIZES.sm, marginBottom: SIZES.sm,
  },
  cardImage: { width: 50, height: 70, borderRadius: 4 },
  cardInfo: { flex: 1, gap: 2 },
  cardName: { color: COLORS.white, fontSize: FONTS.body, fontWeight: '600' },
  cardId: { color: COLORS.gray, fontSize: FONTS.small },
  cardRight: { alignItems: 'flex-end', gap: SIZES.xs },
  price: { color: COLORS.white, fontSize: FONTS.body, fontWeight: 'bold' },
});

export default WatchlistScreen;
```

**Modifier `App.js`** — ajouter WatchlistScreen dans MarketStack :
```javascript
import WatchlistScreen from './src/screens/WatchlistScreen';
// Dans MarketStack :
<Stack.Screen name="Watchlist" component={WatchlistScreen} options={{ title: 'Ma Watchlist' }} />
```

**Modifier `MarketScreen.js`** — ajouter un bouton Watchlist dans le header ou près du filtre watchlist existant :
```javascript
// Dans useLayoutEffect, modifier headerRight pour avoir 2 icônes :
navigation.setOptions({
  headerRight: () => (
    <View style={{ flexDirection: 'row', gap: SIZES.md, marginRight: SIZES.md }}>
      <TouchableOpacity onPress={() => navigation.navigate('Watchlist')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <MaterialCommunityIcons name="star-outline" size={24} color={COLORS.white} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Settings')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <MaterialCommunityIcons name="cog-outline" size={24} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  ),
});
```

**Entourer WatchlistScreen avec PremiumGate dans la navigation :**

Dans MarketStack, wrappper le composant WatchlistScreen :
```javascript
// Créer un wrapper
const WatchlistScreenGated = (props) => {
  const { isPremium } = usePremium();
  if (!isPremium) {
    // Rediriger vers Settings si pas premium
    React.useEffect(() => {
      props.navigation.replace('Settings');
    }, []);
    return null;
  }
  return <WatchlistScreen {...props} />;
};
```

---

### Tâche 11 : P&L Tracker dans Collection

**Fichiers :**
- Modifier : `src/services/storage.js` (fonctions purchase prices)
- Modifier : `src/screens/CollectionScreen.js` (section P&L)

**Étape 1 : Ajouter fonctions dans `storage.js`**
```javascript
const PURCHASE_PRICES_KEY = 'cardcote_purchase_prices';

export const getPurchasePrices = async () => {
  try {
    const data = await AsyncStorage.getItem(PURCHASE_PRICES_KEY);
    return data ? JSON.parse(data) : {};
  } catch { return {}; }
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
  } catch { return {}; }
};
```

**Étape 2 : Ajouter la section P&L dans `CollectionScreen.js`**

Ajouter state :
```javascript
const [purchasePrices, setPurchasePrices] = useState({});
const [showPLPanel, setShowPLPanel] = useState(false);
```

Dans `loadCollectionData`, ajouter :
```javascript
import { ..., getPurchasePrices } from '../services/storage';
// ...
const prices = await getPurchasePrices();
setPurchasePrices(prices);
```

Calculer le P&L global (après avoir chargé les données) :
```javascript
const totalPurchaseValue = Object.entries(purchasePrices).reduce((sum, [cardId, buyPrice]) => {
  const qty = collection[cardId] || 0;
  return sum + buyPrice * qty;
}, 0);
const totalPL = totalValue - totalPurchaseValue;
const totalPLPct = totalPurchaseValue > 0 ? (totalPL / totalPurchaseValue) * 100 : 0;
```

Ajouter le composant P&L panel en haut de CollectionScreen (sous la valeur totale), protégé par PremiumGate :
```javascript
<PremiumGate feature="P&L Tracker — Prix d'achat + Profit">
  <TouchableOpacity style={styles.plCard} onPress={() => setShowPLPanel(!showPLPanel)}>
    <View style={styles.plHeader}>
      <MaterialCommunityIcons name="chart-line" size={18} color={COLORS.accent} />
      <Text style={styles.plTitle}>P&L Portfolio</Text>
      <MaterialCommunityIcons name={showPLPanel ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.gray} />
    </View>
    {totalPurchaseValue > 0 && (
      <View style={styles.plSummary}>
        <Text style={styles.plSummaryText}>
          Investi : ${totalPurchaseValue.toFixed(2)} → Vaut : ${totalValue.toFixed(2)}
        </Text>
        <Text style={[styles.plPct, { color: totalPL >= 0 ? COLORS.success : COLORS.danger }]}>
          {totalPL >= 0 ? '+' : ''}{totalPL.toFixed(2)} ({totalPLPct.toFixed(1)}%)
        </Text>
      </View>
    )}
    {totalPurchaseValue === 0 && (
      <Text style={styles.plEmpty}>Ajoute des prix d'achat sur chaque carte</Text>
    )}
  </TouchableOpacity>
</PremiumGate>
```

Dans chaque row de carte de la collection, ajouter un champ "prix d'achat" éditable (accessible via un tap sur la carte).

---

### Tâche 12 : Historique valeur collection (graphique)

**Fichiers :**
- Modifier : `src/screens/CollectionScreen.js`

**Note :** Le graphique est déjà partiellement codé (states `portfolioHistory` et `historyPeriod` existent). Cette tâche consiste à l'afficher derrière un `PremiumGate`.

Trouver la section du graphique d'historique dans CollectionScreen et l'entourer :
```javascript
<PremiumGate
  feature="Historique de valeur — 7j / 30j / All"
  overlay={true}  // affiche le contenu flou avec overlay
>
  {/* Graphique SVG existant de la valeur de collection dans le temps */}
  {/* ... */}
</PremiumGate>
```

En mode Free, le graphique est visible mais flou avec un overlay "Premium" par-dessus.

---

### Tâche 13 : Cartes similaires dans Card Detail

**Fichiers :**
- Modifier : `src/screens/CardDetailScreen.js`

**Étape 1 : Ajouter state et chargement**

Dans CardDetailScreen, ajouter :
```javascript
const [similarCards, setSimilarCards] = useState([]);
```

Dans `useEffect`, charger les cartes similaires :
```javascript
import { fetchAllCards } from '../services/api';
// ...
const allCards = await fetchAllCards();
// Même set, sans la carte actuelle, triées par prix desc
const sameSet = allCards
  .filter(c => c.set_name === card.set_name && c.id !== card.id)
  .sort((a, b) => parseFloat(b.price || 0) - parseFloat(a.price || 0))
  .slice(0, 10);
setSimilarCards(sameSet);
```

**Étape 2 : Ajouter la section UI avant la fin du ScrollView**
```javascript
{/* Cartes similaires */}
<View style={styles.section}>
  <Text style={styles.sectionTitle}>Cartes similaires</Text>
  <PremiumGate feature="Cartes similaires — Premium">
    <FlatList
      horizontal
      data={similarCards}
      keyExtractor={(item) => item.id}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.similarCard}
          onPress={() => navigation.push('CardDetail', { card: item })}
          activeOpacity={0.8}
        >
          <Image source={{ uri: item.image }} style={styles.similarImage} resizeMode="cover" />
          <Text style={styles.similarName} numberOfLines={2}>{item.name}</Text>
          <Text style={styles.similarPrice}>
            {currency === 'EUR' ? '€' : '$'}{parseFloat(item.price || 0).toFixed(2)}
          </Text>
        </TouchableOpacity>
      )}
      contentContainerStyle={{ paddingHorizontal: SIZES.md }}
    />
  </PremiumGate>
</View>
```

**Note :** CardDetailScreen utilise `ScrollView`, pas `FlatList`. La FlatList horizontale à l'intérieur d'un ScrollView est autorisée pour les listes horizontales.

---

## PHASE 3 — NOTIFICATIONS PUSH

---

### Tâche 14 : Setup expo-notifications

**Fichiers :**
- Aucun fichier à créer — juste l'installation

**Étape 1 : Installer le package**
```bash
cd CardCote
npx expo install expo-notifications expo-device
```

**Étape 2 : Configurer dans `app.json`**

Vérifier que `app.json` contient dans la section `expo` :
```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#E94560",
          "sounds": []
        }
      ]
    ]
  }
}
```

---

### Tâche 15 : Service de notifications

**Fichiers :**
- Créer : `src/services/notifications.js`

```javascript
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { getPriceAlerts } from './storage';
import { fetchAllCards } from './api';

// Configuration : les notifications s'affichent même quand l'app est ouverte
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Demande de permission + récupère le token
export const registerForPushNotifications = async () => {
  if (!Device.isDevice) return null; // Pas de simulateur
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });
  }
  return true;
};

// Vérifier les alertes de prix et envoyer des notifications
export const checkPriceAlerts = async () => {
  try {
    const [alerts, allCards] = await Promise.all([getPriceAlerts(), fetchAllCards()]);
    const alertEntries = Object.entries(alerts);
    if (alertEntries.length === 0) return;

    for (const [cardId, alert] of alertEntries) {
      const card = allCards.find(c => c.id === cardId);
      if (!card) continue;

      const price = alert.currency === 'EUR'
        ? parseFloat(card.cmPrice || 0)
        : parseFloat(card.price || 0);
      const symbol = alert.currency === 'EUR' ? '€' : '$';

      if (alert.low && price > 0 && price <= alert.low) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Alerte prix — ${card.name}`,
            body: `Le prix est descendu sous ${symbol}${alert.low} — actuellement ${symbol}${price.toFixed(2)}`,
            data: { cardId },
          },
          trigger: null, // envoi immédiat
        });
      }

      if (alert.high && price > 0 && price >= alert.high) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Alerte prix — ${card.name}`,
            body: `Le prix a dépassé ${symbol}${alert.high} — actuellement ${symbol}${price.toFixed(2)}`,
            data: { cardId },
          },
          trigger: null,
        });
      }
    }
  } catch (err) {
    console.error('Error checking price alerts:', err);
  }
};

// Digest quotidien planifié (matin)
export const scheduleDailyDigest = async (totalValue, topGainer) => {
  // Annuler les digests existants
  await Notifications.cancelAllScheduledNotificationsAsync();

  const now = new Date();
  const morning = new Date(now);
  morning.setHours(9, 0, 0, 0);
  if (morning <= now) morning.setDate(morning.getDate() + 1);

  const body = topGainer
    ? `Portfolio: $${totalValue.toFixed(0)} | ${topGainer.name} en hausse`
    : `Portfolio: $${totalValue.toFixed(0)} aujourd'hui`;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'CardCote — Résumé du jour',
      body,
    },
    trigger: { hour: 9, minute: 0, repeats: true },
  });
};
```

**Étape 3 : Appeler `registerForPushNotifications` et `checkPriceAlerts` au démarrage de l'app**

Dans `App.js`, dans un `useEffect` :
```javascript
import { registerForPushNotifications, checkPriceAlerts } from './src/services/notifications';
import { usePremium } from './src/contexts/PremiumContext';

// Dans le composant App (ou dans PremiumProvider après le chargement) :
useEffect(() => {
  if (isPremium) {
    registerForPushNotifications();
    checkPriceAlerts();
  }
}, [isPremium]);
```

**Vérification :** Sur un vrai téléphone (pas simulateur), activer Premium → définir une alerte sur une carte → l'app demande la permission de notification → si la condition est remplie, une notification apparaît.

---

## RÉCAPITULATIF — Ordre d'exécution + Skills/Agents recommandés

> **Règle ajoutée par Paul :** Avant chaque tâche, identifier le meilleur agent/skill et l'utiliser.

| # | Tâche | Fichiers créés / modifiés | Agent recommandé | Skill |
|---|---|---|---|---|
| 1 | PremiumContext | `src/contexts/PremiumContext.js`, `App.js` | — | verification-before-completion |
| 2 | CurrencyContext | `src/contexts/CurrencyContext.js`, `App.js` | — | verification-before-completion |
| 3 | PremiumScreen | `src/screens/PremiumScreen.js` | ui-designer | verification-before-completion |
| 4 | SettingsScreen + engrenage | `src/screens/SettingsScreen.js`, `App.js`, `MarketScreen.js` | ui-designer | verification-before-completion |
| 5 | PremiumGate | `src/components/PremiumGate.js` | react-specialist | verification-before-completion |
| 6 | Limites + toast | `CardDetailScreen.js`, `storage.js` | react-specialist | verification-before-completion |
| 7 | Gating graphique | `ExpandedPriceChart.js`, `CardDetailScreen.js` | react-specialist | verification-before-completion |
| 8 | Currency partout | `MarketScreen.js`, `CardDetailScreen.js`, `CardsScreen.js`, `CollectionScreen.js` | react-specialist | verification-before-completion |
| 9 | Alertes de prix UI | `CardDetailScreen.js`, `storage.js` | ui-designer + mobile-developer | verification-before-completion |
| 10 | WatchlistScreen | `src/screens/WatchlistScreen.js`, `App.js`, `MarketScreen.js` | ui-designer | verification-before-completion |
| 11 | P&L Tracker | `CollectionScreen.js`, `storage.js` | react-specialist + ui-designer | verification-before-completion |
| 12 | Historique collection | `CollectionScreen.js` | react-specialist | verification-before-completion |
| 13 | Cartes similaires | `CardDetailScreen.js` | ui-designer | verification-before-completion |
| 14 | expo-notifications setup | `app.json`, terminal | mobile-developer | verification-before-completion |
| 15 | Service notifications | `src/services/notifications.js`, `App.js` |
