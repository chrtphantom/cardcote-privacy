// firebase.js — Initialisation de Firebase pour CardCote
// Ce fichier configure la connexion entre l'app et le projet Firebase.

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra || {};

const firebaseConfig = {
  apiKey: extra.firebaseApiKey || process.env.FIREBASE_API_KEY,
  authDomain: extra.firebaseAuthDomain || process.env.FIREBASE_AUTH_DOMAIN,
  projectId: extra.firebaseProjectId || process.env.FIREBASE_PROJECT_ID,
  storageBucket: extra.firebaseStorageBucket || process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: extra.firebaseMessagingSenderId || process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: extra.firebaseAppId || process.env.FIREBASE_APP_ID,
};

// Initialise Firebase (une seule fois au démarrage)
const app = initializeApp(firebaseConfig);

// Firestore = la base de données en ligne
// C'est là qu'on stocke les alertes, watchlist, tokens de notification, etc.
export const db = getFirestore(app);

export default app;
