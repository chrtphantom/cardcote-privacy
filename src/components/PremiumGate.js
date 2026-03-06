import { ROUTES } from '../constants/routes';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { usePremium } from '../contexts/PremiumContext';
import { useNavigation } from '@react-navigation/native';

const PremiumGate = ({ feature, children, fallback, overlay = false }) => {
  const { isPremium } = usePremium();
  const navigation = useNavigation();

  if (isPremium) return children;

  // Overlay mode: display content blurred with lock icon on top
  if (overlay) {
    return (
      <View style={styles.overlayContainer}>
        <View style={styles.blurred} pointerEvents="none">
          {children}
        </View>
        <TouchableOpacity
          style={styles.overlay}
          onPress={() => navigation.navigate(ROUTES.SETTINGS)}
          activeOpacity={0.9}
        >
          <MaterialCommunityIcons name="lock" size={28} color={COLORS.white} />
          <Text style={styles.overlayTitle}>Premium</Text>
          {feature ? <Text style={styles.overlayDesc}>{feature}</Text> : null}
        </TouchableOpacity>
      </View>
    );
  }

  // Replacement mode: custom fallback or default prompt
  if (fallback) return fallback;

  return (
    <TouchableOpacity
      style={styles.prompt}
      onPress={() => navigation.navigate(ROUTES.SETTINGS)}
      activeOpacity={0.8}
    >
      <MaterialCommunityIcons name="lock-outline" size={20} color={COLORS.accent} />
      <Text style={styles.promptText}>{feature || 'Premium Feature'}</Text>
      <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.gray} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'relative',
  },
  blurred: {
    opacity: 0.25,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(26,26,46,0.88)',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.xs,
    padding: SIZES.md,
  },
  overlayTitle: {
    color: '#ffd700',
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  overlayDesc: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    textAlign: 'center',
  },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  promptText: {
    flex: 1,
    color: COLORS.gray,
    fontSize: FONTS.body,
  },
});

export default PremiumGate;
