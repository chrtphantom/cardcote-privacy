/**
 * RevenueCat Service — Gere les achats in-app (abonnements)
 *
 * Ce fichier fait le pont entre l'app et RevenueCat.
 * RevenueCat communique avec Apple/Google pour gerer les paiements.
 *
 * IMPORTANT : Ne fonctionne PAS dans Expo Go (besoin de code natif).
 * Necessite un "development build" via EAS Build.
 * En mode Expo Go, tout bascule automatiquement en mode simulation.
 *
 * Entitlement : "cardcote Pro"
 * Produits : Monthly, Yearly
 */

import { Platform } from 'react-native';

// On charge RevenueCat dynamiquement pour eviter un crash dans Expo Go
let Purchases = null;
let RevenueCatUI = null;
let PAYWALL_RESULT = null;
let isRevenueCatAvailable = false;

// Le nom de l'entitlement configure dans le dashboard RevenueCat
const ENTITLEMENT_ID = 'cardcote Pro';

// Cle API RevenueCat (meme cle pour iOS et Android pour l'instant)
const API_KEY = 'test_EPMasfVaSuBxjnDfjjYijnQEMKp';

/**
 * Charge les modules RevenueCat.
 * Si on est dans Expo Go, le require() echoue silencieusement
 * et l'app continue en mode simulation.
 */
const loadModules = () => {
  try {
    Purchases = require('react-native-purchases').default;
    const uiModule = require('react-native-purchases-ui');
    RevenueCatUI = uiModule.default || uiModule;
    PAYWALL_RESULT = uiModule.PAYWALL_RESULT;
    isRevenueCatAvailable = true;
    return true;
  } catch (error) {
    console.log('[RevenueCat] Modules non disponibles (Expo Go?) — mode simulation actif');
    isRevenueCatAvailable = false;
    return false;
  }
};

// ================================================================
// INITIALISATION
// ================================================================

/**
 * Initialise RevenueCat. A appeler UNE SEULE FOIS au demarrage de l'app.
 * Configure le SDK avec la cle API et active les logs en mode dev.
 */
export const initRevenueCat = async () => {
  const loaded = loadModules();
  if (!loaded) return false;

  try {
    // Active les logs detailles en mode developpement
    if (__DEV__) {
      Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    }

    // Configure RevenueCat
    // appUserID: null = RevenueCat cree un identifiant anonyme automatiquement
    Purchases.configure({
      apiKey: API_KEY,
      appUserID: null,
    });

    console.log('[RevenueCat] Initialise avec succes');
    return true;
  } catch (error) {
    console.error('[RevenueCat] Erreur initialisation:', error);
    return false;
  }
};

// ================================================================
// VERIFICATION DU STATUT PREMIUM
// ================================================================

/**
 * Verifie si l'utilisateur a un abonnement actif.
 * Interroge RevenueCat qui verifie aupres d'Apple/Google.
 *
 * @returns {boolean|null} true = premium, false = gratuit, null = erreur
 */
export const checkPremiumStatus = async () => {
  if (!isRevenueCatAvailable || !Purchases) return null;

  try {
    const customerInfo = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

    if (entitlement) {
      console.log('[RevenueCat] Premium actif');
      console.log('  Expire le :', entitlement.expirationDate);
      console.log('  Renouvellement auto :', entitlement.willRenew);
      console.log('  Produit :', entitlement.productIdentifier);
      return true;
    }

    console.log('[RevenueCat] Pas d\'abonnement actif');
    return false;
  } catch (error) {
    console.error('[RevenueCat] Erreur verification statut:', error);
    return null;
  }
};

/**
 * Recupere les infos completes du client (abonnements, achats, etc.)
 * Utile pour afficher des details dans les reglages.
 */
export const getCustomerInfo = async () => {
  if (!isRevenueCatAvailable || !Purchases) return null;

  try {
    return await Purchases.getCustomerInfo();
  } catch (error) {
    console.error('[RevenueCat] Erreur customer info:', error);
    return null;
  }
};

// ================================================================
// PAYWALL — Ecran d'achat pre-fait par RevenueCat
// ================================================================

/**
 * Affiche le Paywall RevenueCat (ecran d'achat design par RevenueCat).
 * C'est la methode recommandee : pas besoin de creer notre propre ecran d'achat.
 *
 * @returns {object} { purchased, restored, cancelled }
 */
export const presentPaywall = async () => {
  if (!isRevenueCatAvailable || !RevenueCatUI || !PAYWALL_RESULT) {
    return { purchased: false, restored: false, cancelled: false, error: 'RevenueCat non disponible' };
  }

  try {
    const result = await RevenueCatUI.presentPaywall({
      displayCloseButton: true,
    });

    switch (result) {
      case PAYWALL_RESULT.PURCHASED:
        console.log('[RevenueCat] Achat effectue via paywall');
        return { purchased: true, restored: false, cancelled: false, error: null };

      case PAYWALL_RESULT.RESTORED:
        console.log('[RevenueCat] Achats restaures via paywall');
        return { purchased: false, restored: true, cancelled: false, error: null };

      case PAYWALL_RESULT.CANCELLED:
        console.log('[RevenueCat] Paywall ferme par l\'utilisateur');
        return { purchased: false, restored: false, cancelled: true, error: null };

      case PAYWALL_RESULT.NOT_PRESENTED:
        console.log('[RevenueCat] Paywall non affiche');
        return { purchased: false, restored: false, cancelled: false, error: 'Paywall non affiche' };

      case PAYWALL_RESULT.ERROR:
        console.log('[RevenueCat] Erreur paywall');
        return { purchased: false, restored: false, cancelled: false, error: 'Erreur paywall' };

      default:
        return { purchased: false, restored: false, cancelled: false, error: null };
    }
  } catch (error) {
    console.error('[RevenueCat] Erreur presentation paywall:', error);
    return { purchased: false, restored: false, cancelled: false, error: error.message };
  }
};

/**
 * Affiche le Paywall UNIQUEMENT si l'utilisateur n'est pas deja premium.
 * Si il est deja premium, ne fait rien.
 */
export const presentPaywallIfNeeded = async () => {
  if (!isRevenueCatAvailable || !RevenueCatUI || !PAYWALL_RESULT) {
    return { purchased: false, restored: false, alreadyPremium: false, error: 'RevenueCat non disponible' };
  }

  try {
    const result = await RevenueCatUI.presentPaywallIfNeeded({
      requiredEntitlementIdentifier: ENTITLEMENT_ID,
    });

    if (result === PAYWALL_RESULT.NOT_PRESENTED) {
      console.log('[RevenueCat] Utilisateur deja premium, paywall non affiche');
      return { purchased: false, restored: false, alreadyPremium: true, error: null };
    }

    if (result === PAYWALL_RESULT.PURCHASED) {
      return { purchased: true, restored: false, alreadyPremium: false, error: null };
    }

    if (result === PAYWALL_RESULT.RESTORED) {
      return { purchased: false, restored: true, alreadyPremium: false, error: null };
    }

    return { purchased: false, restored: false, alreadyPremium: false, error: null };
  } catch (error) {
    console.error('[RevenueCat] Erreur presentPaywallIfNeeded:', error);
    return { purchased: false, restored: false, alreadyPremium: false, error: error.message };
  }
};

// ================================================================
// ACHAT MANUEL (si on n'utilise pas le Paywall pre-fait)
// ================================================================

/**
 * Recupere les offres disponibles (les abonnements configurés dans RevenueCat).
 */
export const getOfferings = async () => {
  if (!isRevenueCatAvailable || !Purchases) return null;

  try {
    const offerings = await Purchases.getOfferings();

    if (offerings.current && offerings.current.availablePackages.length > 0) {
      return offerings.current.availablePackages;
    }

    console.log('[RevenueCat] Aucune offre disponible');
    return [];
  } catch (error) {
    console.error('[RevenueCat] Erreur chargement offres:', error);
    return null;
  }
};

/**
 * Lance l'achat d'un package specifique.
 * Apple/Google affiche leur popup de paiement natif.
 */
export const purchasePackage = async (pkg) => {
  if (!isRevenueCatAvailable || !Purchases) {
    return { success: false, error: 'RevenueCat non disponible' };
  }

  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const hasAccess = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';

    return { success: hasAccess, customerInfo, cancelled: false, error: null };
  } catch (error) {
    if (error.userCancelled) {
      return { success: false, cancelled: true, error: null };
    }

    return { success: false, cancelled: false, error: error.message };
  }
};

// ================================================================
// RESTAURATION DES ACHATS
// ================================================================

/**
 * Restaure les achats (apres reinstallation ou changement d'appareil).
 * Demande a Apple/Google si ce compte a deja un abonnement actif.
 */
export const restorePurchases = async () => {
  if (!isRevenueCatAvailable || !Purchases) {
    return { success: false, error: 'RevenueCat non disponible' };
  }

  try {
    const customerInfo = await Purchases.restorePurchases();
    const hasAccess = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';

    return { success: hasAccess, customerInfo, error: null };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ================================================================
// CUSTOMER CENTER — Ecran de gestion d'abonnement
// ================================================================

/**
 * Affiche le Customer Center de RevenueCat.
 * Permet a l'utilisateur de :
 * - Voir son abonnement actif
 * - Annuler / modifier son abonnement
 * - Contacter le support
 */
export const presentCustomerCenter = async () => {
  if (!isRevenueCatAvailable || !RevenueCatUI) {
    console.log('[RevenueCat] Customer Center non disponible');
    return false;
  }

  try {
    await RevenueCatUI.presentCustomerCenter();
    return true;
  } catch (error) {
    console.error('[RevenueCat] Erreur Customer Center:', error);
    return false;
  }
};

// ================================================================
// LISTENER — Ecoute les changements en temps reel
// ================================================================

/**
 * Ecoute les changements de statut premium en temps reel.
 * Par exemple si l'abonnement expire pendant que l'app est ouverte.
 *
 * @param {function} callback - Appelee avec (isPremium: boolean, customerInfo)
 * @returns {function} Fonction pour arreter l'ecoute
 */
export const addPremiumListener = (callback) => {
  if (!isRevenueCatAvailable || !Purchases) return () => {};

  const listener = (customerInfo) => {
    const hasAccess = typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    callback(hasAccess, customerInfo);
  };

  Purchases.addCustomerInfoUpdateListener(listener);

  return () => {
    Purchases.removeCustomerInfoUpdateListener(listener);
  };
};

// ================================================================
// UTILITAIRES
// ================================================================

/**
 * Verifie si RevenueCat est charge et pret.
 */
export const isAvailable = () => isRevenueCatAvailable;

/**
 * Retourne l'ID de l'entitlement utilise.
 */
export const getEntitlementId = () => ENTITLEMENT_ID;
