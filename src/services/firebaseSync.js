// firebaseSync.js — Synchronisation des données locales vers Firebase
// Ce service envoie les données importantes (alertes, watchlist, token push)
// vers Firestore pour que le serveur puisse envoyer des notifications push
// même quand l'app est fermée.

import { db } from './firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getPriceAlerts, getWatchlist, getDigestSettings } from './storage';
import { log, error } from '../utils/logger';

// Clé pour stocker l'identifiant unique de l'utilisateur
const USER_ID_KEY = 'cardcote_user_id';

// Génère un ID unique pour cet appareil (pas de compte utilisateur nécessaire)
const generateUserId = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 20; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
};

// Récupère ou crée l'ID utilisateur (stocké localement)
export const getUserId = async () => {
  try {
    let userId = await AsyncStorage.getItem(USER_ID_KEY);
    if (!userId) {
      userId = generateUserId();
      await AsyncStorage.setItem(USER_ID_KEY, userId);
    }
    return userId;
  } catch (err) {
    error('FirebaseSync', 'Error getting user ID', err);
    return null;
  }
};

// Enregistre le token de notification push dans Firestore
// Le serveur (Cloud Functions) utilisera ce token pour envoyer les notifs
export const syncPushToken = async (pushToken) => {
  try {
    const userId = await getUserId();
    if (!userId || !pushToken) return;

    const userRef = doc(db, 'users', userId);
    await setDoc(
      userRef,
      {
        fcmToken: pushToken,
        platform: require('react-native').Platform.OS,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    log('FirebaseSync', 'Push token synced to Firebase');
  } catch (err) {
    error('FirebaseSync', 'Error syncing push token', err);
  }
};

// Synchronise les alertes de prix vers Firestore
// Le serveur vérifie ces alertes toutes les 15 min et envoie les notifs
export const syncPriceAlerts = async () => {
  try {
    const userId = await getUserId();
    if (!userId) return;

    const alerts = await getPriceAlerts();
    const userRef = doc(db, 'users', userId);
    await setDoc(
      userRef,
      {
        alerts: alerts,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    log('FirebaseSync', 'Price alerts synced to Firebase');
  } catch (err) {
    error('FirebaseSync', 'Error syncing price alerts', err);
  }
};

// Synchronise la watchlist vers Firestore
export const syncWatchlist = async () => {
  try {
    const userId = await getUserId();
    if (!userId) return;

    const watchlist = await getWatchlist();
    const userRef = doc(db, 'users', userId);
    await setDoc(
      userRef,
      {
        watchlist: watchlist,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    log('FirebaseSync', 'Watchlist synced to Firebase');
  } catch (err) {
    error('FirebaseSync', 'Error syncing watchlist', err);
  }
};

// Synchronise les paramètres du digest quotidien
export const syncDigestSettings = async () => {
  try {
    const userId = await getUserId();
    if (!userId) return;

    const settings = await getDigestSettings();
    const userRef = doc(db, 'users', userId);
    await setDoc(
      userRef,
      {
        digestSettings: settings,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    log('FirebaseSync', 'Digest settings synced to Firebase');
  } catch (err) {
    error('FirebaseSync', 'Error syncing digest settings', err);
  }
};

// Synchronise le statut premium (pour que le serveur sache qui peut recevoir les notifs)
export const syncPremiumStatus = async (isPremium) => {
  try {
    const userId = await getUserId();
    if (!userId) return;

    const userRef = doc(db, 'users', userId);
    await setDoc(
      userRef,
      {
        isPremium: isPremium,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    log('FirebaseSync', 'Premium status synced to Firebase');
  } catch (err) {
    error('FirebaseSync', 'Error syncing premium status', err);
  }
};

// Synchronise TOUT d'un coup (appelé au démarrage de l'app)
export const syncAllToFirebase = async () => {
  try {
    const userId = await getUserId();
    if (!userId) return;

    const [alerts, watchlist, digestSettings] = await Promise.all([
      getPriceAlerts(),
      getWatchlist(),
      getDigestSettings(),
    ]);

    const userRef = doc(db, 'users', userId);
    await setDoc(
      userRef,
      {
        alerts,
        watchlist,
        digestSettings,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    log('FirebaseSync', 'All data synced to Firebase');
  } catch (err) {
    error('FirebaseSync', 'Error syncing all data to Firebase', err);
  }
};
