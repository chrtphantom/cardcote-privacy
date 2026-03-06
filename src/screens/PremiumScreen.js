/**
 * PremiumScreen — Ecran Premium de CardCote
 *
 * 2 modes automatiques :
 *
 * MODE REVENUECAT (dev build / production) :
 * - Si pas premium : affiche le Paywall RevenueCat (ecran d'achat design)
 * - Si premium : affiche les features + Customer Center (gestion abonnement)
 *
 * MODE SIMULATION (Expo Go) :
 * - Bouton toggle pour activer/desactiver le premium (pour tester)
 */
import { log, error } from '../utils/logger';
import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { usePremium } from '../contexts/PremiumContext';
import {
  presentPaywall,
  presentCustomerCenter,
  restorePurchases,
} from '../services/revenueCatService';
const FEATURES = [
  {
    icon: 'bell-ring',
    label: 'Price Alerts',
    desc: 'Get notified when a card drops below your threshold',
  },
  { icon: 'star-outline', label: 'Unlimited Watchlist', desc: '5 cards max free \u2192 unlimited' },
  { icon: 'wallet', label: 'Unlimited Collection', desc: '20 cards max free \u2192 unlimited' },
  {
    icon: 'trending-up',
    label: '30d / All Chart',
    desc: 'Full history access + interactive crosshair',
  },
  { icon: 'cash-multiple', label: 'P&L Tracker', desc: 'Purchase price + real profit per card' },
  { icon: 'chart-line', label: 'Collection History', desc: 'Portfolio value graph over time' },
  {
    icon: 'currency-usd',
    label: 'Toggle USD / EUR',
    desc: 'Switch between Cardmarket and TCGPlayer',
  },
  { icon: 'cards', label: 'Similar Cards', desc: 'Discovery based on set and value' },
];
const PremiumScreen = ({ navigation }) => {
  const {
    isPremium,
    activatePremium,
    deactivatePremium,
    onPurchaseSuccess,
    onRestoreSuccess,
    refreshPremiumStatus,
    mode,
  } = usePremium();
  const [restoring, setRestoring] = useState(false);
  const [showingPaywall, setShowingPaywall] = useState(false);
  // Le paywall RevenueCat ne marche pas dans Expo Go (Preview Mode).
  // Si ca echoue, on bascule automatiquement en mode simulation.
  const [paywallFailed, setPaywallFailed] = useState(false);
  // === Ouvre le Paywall RevenueCat (ecran d'achat) ===
  const handleShowPaywall = useCallback(async () => {
    setShowingPaywall(true);
    try {
      const result = await presentPaywall();
      if (result.purchased) {
        await onPurchaseSuccess();
        Alert.alert('Welcome to Premium!', 'Thank you! All features are now unlocked.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else if (result.restored) {
        await onRestoreSuccess();
        Alert.alert('Restored!', 'Your Premium subscription has been restored.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else if (result.error) {
        // Le paywall ne peut pas s'afficher (Expo Go / Preview Mode)
        // On bascule en mode simulation
        log('Premium', 'Paywall indisponible, basculement en simulation');
        setPaywallFailed(true);
      }
    } catch (err) {
      error('Premium', 'Erreur paywall', err);
      setPaywallFailed(true);
    } finally {
      setShowingPaywall(false);
      refreshPremiumStatus();
    }
  }, [navigation, onPurchaseSuccess, onRestoreSuccess, refreshPremiumStatus]);
  // === Ouvre le Customer Center (gestion abonnement) ===
  const handleCustomerCenter = useCallback(async () => {
    const success = await presentCustomerCenter();
    if (!success) {
      Alert.alert('Not Available', 'Subscription management is not available in simulation mode.');
    }
    // Rafraichit apres fermeture (au cas ou l'utilisateur a annule)
    refreshPremiumStatus();
  }, [refreshPremiumStatus]);
  // === Restauration manuelle des achats ===
  const handleRestore = useCallback(async () => {
    setRestoring(true);
    try {
      const result = await restorePurchases();
      if (result.success) {
        await onRestoreSuccess();
        Alert.alert('Restored!', 'Your Premium subscription has been restored.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else if (result.error) {
        Alert.alert('Error', result.error);
      } else {
        Alert.alert('No Subscription Found', 'No active subscription was found for this account.');
      }
    } catch (_err) {
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setRestoring(false);
    }
  }, [onRestoreSuccess, navigation]);
  // === Toggle simulation (Expo Go) ===
  const handleSimulationToggle = useCallback(async () => {
    if (isPremium) {
      await deactivatePremium();
    } else {
      await activatePremium();
    }
    navigation.goBack();
  }, [isPremium, activatePremium, deactivatePremium, navigation]);
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* En-tete */}
      <View style={styles.header}>
        <MaterialCommunityIcons name="crown" size={48} color="#ffd700" />
        <Text style={styles.title}>CardCote Pro</Text>
        <Text style={styles.subtitle}>
          {isPremium ? 'You are a Pro member' : 'Unlock all features'}
        </Text>
        {(mode === 'simulation' || paywallFailed) && (
          <View style={styles.simBadge}>
            <Text style={styles.simBadgeText}>Simulation Mode</Text>
          </View>
        )}
      </View>
      {/* Liste des fonctionnalites */}
      <View style={styles.featuresList}>
        {FEATURES.map((f) => (
          <View key={f.label} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <MaterialCommunityIcons name={f.icon} size={22} color={COLORS.accent} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureLabel}>{f.label}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
            <MaterialCommunityIcons
              name={isPremium ? 'check-circle' : 'lock'}
              size={18}
              color={isPremium ? COLORS.success : COLORS.lightGray}
            />
          </View>
        ))}
      </View>
      {/* === Boutons d'action === */}
      {isPremium ? (
        // --- DEJA PREMIUM ---
        <View>
          {/* Badge "actif" */}
          <View style={styles.premiumActive}>
            <MaterialCommunityIcons name="check-decagram" size={24} color={COLORS.success} />
            <Text style={styles.premiumActiveText}>Pro Active</Text>
          </View>
          {/* Customer Center — gerer son abonnement */}
          {mode === 'revenuecat' && (
            <TouchableOpacity
              style={styles.manageButton}
              onPress={handleCustomerCenter}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="cog" size={20} color={COLORS.white} />
              <Text style={styles.manageText}>Manage Subscription</Text>
            </TouchableOpacity>
          )}
          {/* Desactiver en mode simulation */}
          {(mode === 'simulation' || paywallFailed) && (
            <TouchableOpacity
              style={[styles.ctaButton, styles.ctaButtonDeactivate]}
              onPress={handleSimulationToggle}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="lock-open" size={20} color={COLORS.white} />
              <Text style={styles.ctaText}>Deactivate (simulation)</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : mode === 'revenuecat' && !paywallFailed ? (
        // --- MODE REVENUECAT : Bouton pour ouvrir le Paywall ---
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={handleShowPaywall}
          activeOpacity={0.8}
          disabled={showingPaywall}
        >
          {showingPaywall ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              <MaterialCommunityIcons name="crown" size={20} color={COLORS.white} />
              <Text style={styles.ctaText}>Subscribe to Pro</Text>
            </>
          )}
        </TouchableOpacity>
      ) : (
        // --- MODE SIMULATION (ou paywall indisponible dans Expo Go) ---
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={handleSimulationToggle}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="crown" size={20} color={COLORS.white} />
          <Text style={styles.ctaText}>Activate Pro (simulation)</Text>
        </TouchableOpacity>
      )}
      {/* Bouton "Restore Purchases" — obligatoire pour Apple */}
      {!isPremium && (
        <TouchableOpacity
          style={styles.restoreButton}
          onPress={mode === 'revenuecat' && !paywallFailed ? handleRestore : null}
          disabled={restoring || mode === 'simulation' || paywallFailed}
          activeOpacity={0.7}
        >
          {restoring ? (
            <ActivityIndicator size="small" color={COLORS.gray} />
          ) : (
            <Text
              style={[
                styles.restoreText,
                (mode === 'simulation' || paywallFailed) && styles.restoreTextDisabled,
              ]}
            >
              Restore Purchases
            </Text>
          )}
        </TouchableOpacity>
      )}
      {/* Mentions legales */}
      <Text style={styles.disclaimer}>
        {mode === 'simulation' || paywallFailed
          ? 'Simulation mode \u2014 no real payment. In-app purchases enabled in production build.'
          : 'Payment will be charged to your Apple ID or Google account. Subscription auto-renews unless cancelled at least 24 hours before end of current period.'}
      </Text>
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SIZES.lg,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: SIZES.xl,
    paddingTop: SIZES.lg,
  },
  title: {
    color: COLORS.white,
    fontSize: FONTS.large,
    fontWeight: 'bold',
    marginTop: SIZES.md,
  },
  subtitle: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    marginTop: SIZES.xs,
    textAlign: 'center',
  },
  simBadge: {
    marginTop: SIZES.sm,
    backgroundColor: COLORS.lightGray + '44',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xs,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  simBadgeText: {
    color: COLORS.lightGray,
    fontSize: FONTS.small,
  },
  featuresList: {
    marginBottom: SIZES.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    gap: SIZES.md,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureLabel: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  featureDesc: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginTop: 2,
  },
  // Badge premium actif
  premiumActive: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.success + '22',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.lg,
    marginBottom: SIZES.md,
  },
  premiumActiveText: {
    color: COLORS.success,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  // Bouton "Manage Subscription" (Customer Center)
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    padding: SIZES.lg,
    marginBottom: SIZES.md,
  },
  manageText: {
    color: COLORS.white,
    fontSize: FONTS.body,
  },
  // Bouton principal (Subscribe / Activate)
  ctaButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
    boxShadow: '0px 4px 8px rgba(233, 69, 96, 0.4)',
    elevation: 8,
  },
  ctaButtonDeactivate: {
    backgroundColor: COLORS.gray,
    elevation: 0,
  },
  ctaText: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  // Restaurer
  restoreButton: {
    padding: SIZES.md,
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  restoreText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textDecorationLine: 'underline',
  },
  restoreTextDisabled: {
    opacity: 0.4,
  },
  disclaimer: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    textAlign: 'center',
    lineHeight: 18,
  },
});
export default PremiumScreen;
