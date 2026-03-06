/**
 * PremiumContext — Gere le statut premium de l'utilisateur
 *
 * Fonctionne en 2 modes (detecte automatiquement) :
 * 1. Mode RevenueCat (production/dev build) : vrais achats via Apple/Google
 * 2. Mode simulation (Expo Go) : toggle local pour tester
 *
 * Entitlement RevenueCat : "cardcote Pro"
 * Produits : Monthly, Yearly
 */

import { log, warn, error } from '../utils/logger';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  initRevenueCat,
  checkPremiumStatus,
  addPremiumListener,
  isAvailable as isRCAvailable,
} from '../services/revenueCatService';
import { syncPremiumStatus } from '../services/firebaseSync';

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
  dailyDigest: 'weekly',
  portfolioInsights: false,
};

const PREMIUM_LIMITS = {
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
  dailyDigest: 'daily',
  portfolioInsights: true,
};

const PremiumContext = createContext(null);

export const PremiumProvider = ({ children }) => {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  // "revenuecat" = vrais achats, "simulation" = mode test Expo Go
  const [mode, setMode] = useState('simulation');

  useEffect(() => {
    let removeListener = null;

    const init = async () => {
      try {
        // Essaie d'initialiser RevenueCat (echoue silencieusement dans Expo Go)
        const rcReady = await initRevenueCat();

        if (rcReady && isRCAvailable()) {
          setMode('revenuecat');

          // Verifie le statut premium aupres d'Apple/Google
          const rcPremium = await checkPremiumStatus();
          if (rcPremium !== null) {
            setIsPremium(rcPremium);
            await AsyncStorage.setItem(PREMIUM_KEY, rcPremium ? 'true' : 'false');
            syncPremiumStatus(rcPremium);
            setLoading(false);

            // Ecoute les changements en temps reel
            // (ex: abonnement qui expire, renouvellement, etc.)
            removeListener = addPremiumListener((newStatus) => {
              setIsPremium(newStatus);
              AsyncStorage.setItem(PREMIUM_KEY, newStatus ? 'true' : 'false');
              syncPremiumStatus(newStatus);
            });

            return;
          }
        }

        // RevenueCat non disponible → mode simulation
        setMode('simulation');
        const val = await AsyncStorage.getItem(PREMIUM_KEY);
        setIsPremium(val === 'true');
      } catch (err) {
        error('PremiumContext', 'Erreur initialisation', err);
        try {
          const val = await AsyncStorage.getItem(PREMIUM_KEY);
          setIsPremium(val === 'true');
        } catch (_err) {
          // On reste en mode gratuit par defaut
        }
      } finally {
        setLoading(false);
      }
    };

    init();

    return () => {
      if (removeListener) removeListener();
    };
  }, []);

  // === Simulation (Expo Go) ===
  const activatePremium = useCallback(async () => {
    await AsyncStorage.setItem(PREMIUM_KEY, 'true');
    setIsPremium(true);
    syncPremiumStatus(true);
  }, []);

  const deactivatePremium = useCallback(async () => {
    await AsyncStorage.setItem(PREMIUM_KEY, 'false');
    setIsPremium(false);
    syncPremiumStatus(false);
  }, []);

  // === Callbacks apres achat/restauration RevenueCat ===
  const onPurchaseSuccess = useCallback(async () => {
    await AsyncStorage.setItem(PREMIUM_KEY, 'true');
    setIsPremium(true);
    syncPremiumStatus(true);
  }, []);

  const onRestoreSuccess = useCallback(async () => {
    await AsyncStorage.setItem(PREMIUM_KEY, 'true');
    setIsPremium(true);
    syncPremiumStatus(true);
  }, []);

  // Rafraichit le statut depuis RevenueCat (utile apres un paywall)
  const refreshPremiumStatus = useCallback(async () => {
    if (mode !== 'revenuecat') return;
    const status = await checkPremiumStatus();
    if (status !== null) {
      setIsPremium(status);
      await AsyncStorage.setItem(PREMIUM_KEY, status ? 'true' : 'false');
      syncPremiumStatus(status);
    }
  }, [mode]);

  const limits = isPremium ? PREMIUM_LIMITS : FREE_LIMITS;

  if (loading) return null;

  return (
    <PremiumContext.Provider
      value={{
        isPremium,
        activatePremium,
        deactivatePremium,
        onPurchaseSuccess,
        onRestoreSuccess,
        refreshPremiumStatus,
        limits,
        mode,
      }}
    >
      {children}
    </PremiumContext.Provider>
  );
};

export const usePremium = () => {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium must be used inside PremiumProvider');
  return ctx;
};
