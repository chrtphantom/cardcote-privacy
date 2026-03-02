import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const { width } = Dimensions.get('window');

const UPSELL_PERKS = [
  { icon: 'infinity', label: 'Unlimited Collection', color: '#00D084' },
  { icon: 'bell-ring', label: 'Push Price Alerts', color: '#E94560' },
  { icon: 'chart-line', label: '30d / All Chart', color: '#4dabf5' },
  { icon: 'cash-multiple', label: 'P&L Tracker', color: '#ffd700' },
];

const PremiumUpsellModal = ({ visible, onClose, onUpgrade, trigger = 'collection' }) => {
  const triggerMessages = {
    collection: {
      title: 'Collection Full!',
      subtitle: 'You have reached the 20-card limit in free mode.',
    },
    watchlist: {
      title: 'Watchlist Full!',
      subtitle: 'You are already tracking 5 cards. Go Premium to track more.',
    },
  };

  const msg = triggerMessages[trigger] || triggerMessages.collection;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={styles.sheet} activeOpacity={1}>
          {/* Header gradient */}
          <LinearGradient
            colors={['#E94560', '#1A1A2E']}
            style={styles.gradientHeader}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="crown" size={40} color="#ffd700" />
          </LinearGradient>

          <View style={styles.content}>
            <Text style={styles.title}>{msg.title}</Text>
            <Text style={styles.subtitle}>{msg.subtitle}</Text>

            {/* Perks list */}
            <View style={styles.perks}>
              {UPSELL_PERKS.map((perk) => (
                <View key={perk.label} style={styles.perkRow}>
                  <View style={[styles.perkIcon, { backgroundColor: perk.color + '22' }]}>
                    <MaterialCommunityIcons name={perk.icon} size={18} color={perk.color} />
                  </View>
                  <Text style={styles.perkLabel}>{perk.label}</Text>
                  <MaterialCommunityIcons name="check" size={16} color={COLORS.success} />
                </View>
              ))}
            </View>

            {/* CTA Button */}
            <TouchableOpacity style={styles.ctaButton} onPress={onUpgrade} activeOpacity={0.85}>
              <MaterialCommunityIcons name="crown" size={20} color={COLORS.white} />
              <Text style={styles.ctaText}>Activate Premium</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color={COLORS.white} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.dismissBtn} onPress={onClose}>
              <Text style={styles.dismissText}>Not Now</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  gradientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.md,
    paddingVertical: SIZES.xl,
  },
  content: {
    padding: SIZES.xl,
    paddingTop: SIZES.lg,
  },
  title: {
    color: COLORS.white,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SIZES.xs,
  },
  subtitle: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textAlign: 'center',
    marginBottom: SIZES.lg,
    lineHeight: 20,
  },
  perks: {
    gap: SIZES.sm,
    marginBottom: SIZES.xl,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.md,
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    padding: SIZES.sm,
  },
  perkIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  perkLabel: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
  },
  ctaButton: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    padding: SIZES.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.sm,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  ctaText: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  dismissBtn: {
    padding: SIZES.md,
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  dismissText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
  },
});

export default PremiumUpsellModal;
