/**
 * sentry.js — Service de monitoring d'erreurs en production
 *
 * Sentry capture automatiquement les crashes et erreurs de l'app
 * quand elle est utilisée par de vrais utilisateurs.
 * En mode développement, Sentry ne fait rien (pas de bruit inutile).
 *
 * Utilisation :
 *   - Appelé une seule fois dans App.js au démarrage
 *   - Le logger.js l'utilise automatiquement pour envoyer les erreurs
 */

import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

const SENTRY_DSN = Constants.expoConfig?.extra?.sentryDsn || process.env.SENTRY_DSN || '';

/**
 * Initialise Sentry — à appeler une seule fois au lancement de l'app
 */
export const initSentry = () => {
  if (!SENTRY_DSN) {
    if (__DEV__) {
      console.log('[Sentry] No DSN configured, skipping initialization');
    }
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    debug: __DEV__,
    enabled: !__DEV__,
    environment: __DEV__ ? 'development' : 'production',
    tracesSampleRate: 0.2,
    enableAutoSessionTracking: true,
    sessionTrackingIntervalMillis: 30000,
    attachStacktrace: true,
    beforeSend(event) {
      // Ne pas envoyer en dev
      if (__DEV__) return null;
      return event;
    },
  });
};

/**
 * Capture une erreur et l'envoie à Sentry
 * @param {Error|string} err - L'erreur à reporter
 * @param {object} context - Contexte additionnel (tag, screen, etc.)
 */
export const captureError = (err, context = {}) => {
  if (__DEV__ || !SENTRY_DSN) return;

  if (typeof err === 'string') {
    Sentry.captureMessage(err, {
      level: 'error',
      extra: context,
    });
  } else {
    Sentry.captureException(err, {
      extra: context,
    });
  }
};

/**
 * Capture un message informatif (pas une erreur)
 * @param {string} message - Le message
 * @param {object} context - Contexte additionnel
 */
export const captureMessage = (message, context = {}) => {
  if (__DEV__ || !SENTRY_DSN) return;

  Sentry.captureMessage(message, {
    level: 'info',
    extra: context,
  });
};

/**
 * Définit l'identifiant de l'utilisateur pour le suivi
 * @param {string} userId - ID unique de l'utilisateur
 * @param {object} extras - Données supplémentaires (isPremium, etc.)
 */
export const setUser = (userId, extras = {}) => {
  if (__DEV__ || !SENTRY_DSN) return;

  Sentry.setUser({
    id: userId,
    ...extras,
  });
};

/**
 * Ajoute un breadcrumb (fil d'Ariane) pour aider au debug
 * @param {string} category - Catégorie (navigation, api, user, etc.)
 * @param {string} message - Description de l'action
 * @param {object} data - Données additionnelles
 */
export const addBreadcrumb = (category, message, data = {}) => {
  if (__DEV__ || !SENTRY_DSN) return;

  Sentry.addBreadcrumb({
    category,
    message,
    data,
    level: 'info',
  });
};

// Export Sentry pour wrapping dans App.js
export { Sentry };
