import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getPriceAlerts, getDigestSettings } from './storage';
import { fetchAllCards } from './api';
import { syncPushToken } from './firebaseSync';
import { log, error } from '../utils/logger';

// Show notifications even when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Request permission + verify it's a real device
export const registerForPushNotifications = async () => {
  if (!Device.isDevice) {
    log('Notifications', 'Simulator detected, skipping');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    log('Notifications', 'Permission denied');
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('cardcote-alerts', {
      name: 'CardCote Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#E94560',
    });
  }

  // Récupère le token push Expo et l'envoie à Firebase
  // Ce token permet au serveur d'envoyer des notifications à cet appareil
  // Le projectId doit être l'EAS Project ID (pas le Firebase project ID)
  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    if (projectId) {
      const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
      if (tokenData?.data) {
        await syncPushToken(tokenData.data);
      }
    } else {
      log('Notifications', 'No EAS projectId found — push token not registered (set up EAS first)');
    }
  } catch (err) {
    log('Notifications', 'Could not get push token', err);
  }

  return true;
};

// Check all price alerts and send triggered notifications
export const checkPriceAlerts = async () => {
  try {
    const [alerts, allCards] = await Promise.all([getPriceAlerts(), fetchAllCards()]);

    const alertEntries = Object.entries(alerts);
    if (alertEntries.length === 0) return;

    for (const [cardId, alert] of alertEntries) {
      const card = allCards.find((c) => c.id === cardId);
      if (!card) continue;

      const price =
        alert.currency === 'EUR' ? parseFloat(card.cmPrice || 0) : parseFloat(card.price || 0);

      if (price <= 0) continue;

      const symbol = alert.currency === 'EUR' ? '€' : '$';

      if (alert.low && price <= alert.low) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Price Alert — ${card.name}`,
            body: `Price dropped below ${symbol}${alert.low} — currently ${symbol}${price.toFixed(2)}`,
            data: { cardId, type: 'price_low' },
          },
          trigger: null, // envoi immédiat
        });
      }

      if (alert.high && price >= alert.high) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Price Alert — ${card.name}`,
            body: `Price exceeded ${symbol}${alert.high} — currently ${symbol}${price.toFixed(2)}`,
            data: { cardId, type: 'price_high' },
          },
          trigger: null,
        });
      }
    }
  } catch (err) {
    error('Notifications', 'Error checking price alerts', err);
  }
};

// Calculate the next trigger date
const getNextDigestTrigger = (hour, minute, mode) => {
  const now = new Date();
  const target = new Date();
  target.setHours(hour, minute, 0, 0);

  // If the time has already passed today, target tomorrow
  if (target <= now) {
    target.setDate(target.getDate() + 1);
  }

  // Weekly mode (free): advance to next Monday
  if (mode === 'weekly') {
    while (target.getDay() !== 1) {
      target.setDate(target.getDate() + 1);
    }
  }

  // Return the number of seconds until trigger
  return Math.max(1, Math.floor((target.getTime() - now.getTime()) / 1000));
};

// Schedule daily digest (morning summary)
export const scheduleDailyDigest = async (
  portfolioValue,
  previousValue,
  topGainerName,
  topGainerPct,
  mode
) => {
  try {
    const settings = await getDigestSettings();
    if (!settings.enabled) return;

    // Cancel old scheduled digests
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of scheduled) {
      if (notif.content.data?.type === 'daily_digest') {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }

    // Build the notification body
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
      trigger: { type: 'timeInterval', seconds, repeats: false },
    });
  } catch (err) {
    error('Notifications', 'Error scheduling digest', err);
  }
};

// Cancel all scheduled digests (when user disables)
export const cancelDailyDigest = async () => {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of scheduled) {
      if (notif.content.data?.type === 'daily_digest') {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }
  } catch (err) {
    error('Notifications', 'Error canceling digest', err);
  }
};
