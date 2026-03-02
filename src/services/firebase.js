// firebase.js — Initialisation de Firebase pour CardCote
// Ce fichier configure la connexion entre l'app et le projet Firebase.

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDydeA5fPX0Ki4nnt6Vv51raVlIM0ef7hE",
  authDomain: "tcgtrading-28242.firebaseapp.com",
  projectId: "tcgtrading-28242",
  storageBucket: "tcgtrading-28242.firebasestorage.app",
  messagingSenderId: "303778055387",
  appId: "1:303778055387:web:2f7d16f9e86ef73b8078fe",
};

// Initialise Firebase (une seule fois au démarrage)
const app = initializeApp(firebaseConfig);

// Firestore = la base de données en ligne
// C'est là qu'on stocke les alertes, watchlist, tokens de notification, etc.
export const db = getFirestore(app);

export default app;
