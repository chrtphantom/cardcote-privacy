/**
 * logger.js — Système de logging avec gardes __DEV__ + Sentry en production
 *
 * En développement : affiche les logs dans la console (pratique pour débugger).
 * En production : les erreurs sont envoyées à Sentry automatiquement
 * (les logs info/warn sont ignorés pour ne pas surcharger).
 *
 * Utilisation :
 *   import { log, warn, error } from './utils/logger';
 *   log('MyComponent', 'User logged in', { userId: 123 });
 *   warn('API', 'Slow response', { duration: 2500 });
 *   error('Network', 'Failed to fetch', { error: err });
 */

import { captureError, addBreadcrumb } from '../services/sentry';

/**
 * Log info avec tag et données optionnelles
 * En production : ajoute un breadcrumb Sentry (fil d'Ariane pour le debug)
 * @param {string} tag - Identifiant du composant/module
 * @param {string} msg - Message
 * @param {*} data - Données optionnelles à afficher
 */
export const log = (tag, msg, data) => {
  if (__DEV__) {
    console.log(`[${tag}] ${msg}`, data || '');
  } else {
    addBreadcrumb(tag, msg, data ? { detail: data } : {});
  }
};

/**
 * Log warning avec tag et données optionnelles
 * En production : ajoute un breadcrumb Sentry
 * @param {string} tag - Identifiant du composant/module
 * @param {string} msg - Message
 * @param {*} data - Données optionnelles à afficher
 */
export const warn = (tag, msg, data) => {
  if (__DEV__) {
    console.warn(`[${tag}] ${msg}`, data || '');
  } else {
    addBreadcrumb(tag, `⚠ ${msg}`, data ? { detail: data } : {});
  }
};

/**
 * Log erreur avec tag et données optionnelles
 * En production : envoie l'erreur à Sentry pour le monitoring
 * @param {string} tag - Identifiant du composant/module
 * @param {string} msg - Message
 * @param {*} data - Données optionnelles à afficher
 */
export const error = (tag, msg, data) => {
  if (__DEV__) {
    console.error(`[${tag}] ${msg}`, data || '');
  }
  // Envoie l'erreur à Sentry en production
  captureError(data instanceof Error ? data : new Error(`[${tag}] ${msg}`), {
    tag,
    message: msg,
    detail: data,
  });
};
