/**
 * app.config.js — Configuration Expo avec injection des variables d'environnement
 *
 * Ce fichier charge les variables d'environnement depuis .env
 * et les injecte dans Constants.expoConfig.extra
 * pour les rendre disponibles à l'app via Constants.
 *
 * Expo SDK 54+ lit automatiquement les fichiers .env
 */

export default ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    firebaseApiKey: process.env.FIREBASE_API_KEY,
    firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN,
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
    firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    firebaseAppId: process.env.FIREBASE_APP_ID,
    revenueCatApiKey: process.env.REVENUECAT_API_KEY,
    sentryDsn: process.env.SENTRY_DSN,
  },
});
