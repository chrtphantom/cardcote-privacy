# Daily Digest — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a premium daily push notification summarizing portfolio value, variation vs yesterday, and top gainer card.

**Architecture:** Local scheduled notifications via expo-notifications. Data calculated on app open, notification scheduled for next morning. Free users get Monday-only digest, premium users get daily. Settings (toggle + hour) stored in AsyncStorage, UI in SettingsScreen.

**Tech Stack:** React Native, Expo, expo-notifications, AsyncStorage, PremiumContext

---

## Task 1: Add digest storage helpers (storage.js)

**Files:**
- Modify: `src/services/storage.js` (end of file, after setPurchasePrice)

**Step 1: Add the two functions at the end of storage.js**

Add this code after the last function (`setPurchasePrice`):

```javascript
// ===== DAILY DIGEST SETTINGS =====
const DIGEST_KEY = 'cardcote_digest_settings';

export const getDigestSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(DIGEST_KEY);
    return data ? JSON.parse(data) : { enabled: false, hour: 9, minute: 0 };
  } catch { return { enabled: false, hour: 9, minute: 0 }; }
};

export const saveDigestSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(DIGEST_KEY, JSON.stringify(settings));
    return true;
  } catch { return false; }
};
```

**Step 2: Verify syntax**

Run: `node --check src/services/storage.js`
Expected: no output (= no syntax errors)

---

## Task 2: Add dailyDigest flag to PremiumContext

**Files:**
- Modify: `src/contexts/PremiumContext.js` (lines 6-18 and 22-34)

**Step 1: Add `dailyDigest` to both limits objects**

In `FREE_LIMITS`, add after `plTracker: false`:
```javascript
  dailyDigest: 'weekly',  // 'weekly' = Monday only
```

In `PREMIUM_LIMITS` (the const block below), add after `plTracker: true`:
```javascript
  dailyDigest: 'daily',
```

**Step 2: Verify syntax**

Run: `node --check src/contexts/PremiumContext.js`
Expected: no output

---

## Task 3: Rewrite scheduleDailyDigest in notifications.js

**Files:**
- Modify: `src/services/notifications.js` (replace lines 98-128 — the entire `scheduleDailyDigest` function)

**Step 1: Add import for getDigestSettings at the top**

Add to existing imports from `./storage` (line 4):
```javascript
import { getPriceAlerts, getDigestSettings } from './storage';
```

**Step 2: Replace the entire `scheduleDailyDigest` function with this:**

```javascript
// Calculer la date du prochain trigger
const getNextDigestTrigger = (hour, minute, mode) => {
  const now = new Date();
  const target = new Date();
  target.setHours(hour, minute, 0, 0);

  // Si l'heure est deja passee aujourd'hui, on vise demain
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  // Mode weekly (free) : avancer jusqu'au prochain lundi
  if (mode === 'weekly') {
    while (target.getDay() !== 1) {
      target.setDate(target.getDate() + 1);
    }
  }

  // Retourner le nombre de secondes jusqu'au trigger
  return Math.max(1, Math.floor((target.getTime() - now.getTime()) / 1000));
};

// Planifier le digest quotidien (resume du matin)
export const scheduleDailyDigest = async (portfolioValue, previousValue, topGainerName, topGainerPct, mode) => {
  try {
    const settings = await getDigestSettings();
    if (!settings.enabled) return;

    // Annuler les anciens digests planifies
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of scheduled) {
      if (notif.content.data?.type === 'daily_digest') {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }

    // Construire le corps de la notification
    let body;
    if (portfolioValue <= 0) {
      body = 'Start adding cards to track your portfolio!';
    } else {
      const delta = portfolioValue - previousValue;
      const sign = delta >= 0 ? '+' : '';
      body = `Your portfolio: $${portfolioValue.toFixed(0)} (${sign}$${delta.toFixed(0)} yesterday).`;
      if (topGainerName && topGainerPct) {
        body += ` ${topGainerName} is up ${topGainerPct.toFixed(1)}%.`;
      }
    }

    const seconds = getNextDigestTrigger(settings.hour, settings.minute, mode);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'CardCote — Daily Digest',
        body,
        data: { type: 'daily_digest' },
      },
      trigger: { seconds, repeats: false },
    });
  } catch (err) {
    console.error('Error scheduling digest:', err);
  }
};

// Annuler tous les digests planifies (quand l'utilisateur desactive)
export const cancelDailyDigest = async () => {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of scheduled) {
      if (notif.content.data?.type === 'daily_digest') {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }
  } catch (err) {
    console.error('Error canceling digest:', err);
  }
};
```

**Step 3: Verify syntax**

Run: `node --check src/services/notifications.js`
Expected: no output

---

## Task 4: Add NOTIFICATIONS section to SettingsScreen

**Files:**
- Modify: `src/screens/SettingsScreen.js`

**Step 1: Add imports**

Add `Switch` to the react-native import (line 5):
```javascript
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
} from 'react-native';
```

Add at the top (after existing imports):
```javascript
import { useState, useEffect, useCallback } from 'react';
import { getDigestSettings, saveDigestSettings } from '../services/storage';
import { scheduleDailyDigest, cancelDailyDigest, registerForPushNotifications } from '../services/notifications';
import { getPortfolioHistory } from '../services/storage';
```

**Step 2: Update the component — add state and handlers**

Replace `const SettingsScreen = ({ navigation }) => {` and the first two hooks with:

```javascript
const SettingsScreen = ({ navigation }) => {
  const { isPremium, limits } = usePremium();
  const { currency, toggleCurrency } = useCurrency();

  const [digestEnabled, setDigestEnabled] = useState(false);
  const [digestHour, setDigestHour] = useState(9);

  useEffect(() => {
    (async () => {
      const settings = await getDigestSettings();
      setDigestEnabled(settings.enabled);
      setDigestHour(settings.hour);
    })();
  }, []);

  const handleDigestToggle = useCallback(async (value) => {
    setDigestEnabled(value);
    const settings = { enabled: value, hour: digestHour, minute: 0 };
    await saveDigestSettings(settings);

    if (value) {
      await registerForPushNotifications();
      const history = await getPortfolioHistory();
      const lastTwo = history.slice(-2);
      const currentValue = lastTwo.length > 0 ? lastTwo[lastTwo.length - 1].value : 0;
      const previousValue = lastTwo.length > 1 ? lastTwo[lastTwo.length - 2].value : currentValue;
      const mode = limits.dailyDigest;
      await scheduleDailyDigest(currentValue, previousValue, null, null, mode);
    } else {
      await cancelDailyDigest();
    }
  }, [digestHour, limits.dailyDigest]);

  const handleHourChange = useCallback(async (delta) => {
    const newHour = (digestHour + delta + 24) % 24;
    setDigestHour(newHour);
    const settings = { enabled: digestEnabled, hour: newHour, minute: 0 };
    await saveDigestSettings(settings);

    if (digestEnabled) {
      const history = await getPortfolioHistory();
      const lastTwo = history.slice(-2);
      const currentValue = lastTwo.length > 0 ? lastTwo[lastTwo.length - 1].value : 0;
      const previousValue = lastTwo.length > 1 ? lastTwo[lastTwo.length - 2].value : currentValue;
      await scheduleDailyDigest(currentValue, previousValue, null, null, limits.dailyDigest);
    }
  }, [digestHour, digestEnabled, limits.dailyDigest]);
```

**Step 3: Add the NOTIFICATIONS section JSX**

Insert this block between the `{/* Section Devise */}` closing `</View>` and the `{/* Section App */}` comment:

```jsx
      {/* Section Notifications */}
      <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="bell-outline" size={22} color={COLORS.accent} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Daily Digest</Text>
            <Text style={styles.rowValue}>
              {isPremium
                ? 'Portfolio summary every morning'
                : 'Mondays only — Upgrade for daily'}
            </Text>
          </View>
        </View>
        <Switch
          value={digestEnabled}
          onValueChange={handleDigestToggle}
          trackColor={{ false: COLORS.lightGray, true: COLORS.accent }}
          thumbColor={COLORS.white}
        />
      </View>

      {digestEnabled && (
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <MaterialCommunityIcons name="clock-outline" size={22} color={COLORS.gray} />
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Notification Time</Text>
              <Text style={styles.rowValue}>Every day at the selected hour</Text>
            </View>
          </View>
          <View style={styles.hourPicker}>
            <TouchableOpacity
              style={styles.hourBtn}
              onPress={() => handleHourChange(-1)}
              accessibilityLabel="Decrease hour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="minus" size={16} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.hourText}>
              {String(digestHour).padStart(2, '0')}:00
            </Text>
            <TouchableOpacity
              style={styles.hourBtn}
              onPress={() => handleHourChange(1)}
              accessibilityLabel="Increase hour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="plus" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>
      )}
```

**Step 4: Add new styles**

Add these to the `StyleSheet.create({})` block (before the closing `});`):

```javascript
  hourPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  hourBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.lightGray + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hourText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    minWidth: 50,
    textAlign: 'center',
  },
```

**Step 5: Verify syntax**

Run: `node --check src/screens/SettingsScreen.js`
Expected: no output

---

## Task 5: Hook digest scheduling into App.js startup

**Files:**
- Modify: `App.js` (the AppContent component, lines 150-161)

**Step 1: Add imports**

Add to existing notification imports (line 14):
```javascript
import { registerForPushNotifications, checkPriceAlerts, scheduleDailyDigest } from './src/services/notifications';
import { getDigestSettings, getPortfolioHistory, getCollection, getTotalCollectionValue } from './src/services/storage';
import { fetchAllCards } from './src/services/api';
```

**Step 2: Replace the AppContent component with:**

```javascript
const AppContent = () => {
  const { isPremium, limits } = usePremium();

  useEffect(() => {
    if (isPremium) {
      registerForPushNotifications();
      checkPriceAlerts();
    }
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
          const delta7d = parseFloat(card.delta7dPrice || 0) || parseFloat(card.delta7dPriceFoil || 0);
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
```

**Step 3: Verify syntax**

Run: `node --check App.js`
Expected: no output

---

## Task 6: Final verification

**Step 1: Verify all modified files**

Run each:
```
node --check src/services/storage.js
node --check src/contexts/PremiumContext.js
node --check src/services/notifications.js
node --check src/screens/SettingsScreen.js
node --check App.js
```

All should produce no output (= clean syntax).

**Step 2: Update ROADMAP_STATUS.md**

Add to the "Systeme Premium" table:
```
| Termine | Daily Digest | notifications.js, storage.js, SettingsScreen.js, PremiumContext.js, App.js | Notification locale planifiee chaque matin (free=lundi, premium=quotidien), toggle+heure dans Settings | node --check OK sur 5 fichiers |
```

Add to the "HISTORIQUE DES MODIFICATIONS v2" table:
```
| 2026-03-01 | Daily Digest — notification resume portfolio | notifications.js, storage.js, SettingsScreen.js, PremiumContext.js, App.js | node --check OK sur 5 fichiers |
```
