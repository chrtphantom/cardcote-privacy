import { ROUTES } from '../constants/routes';
import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { usePremium } from '../contexts/PremiumContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { getDigestSettings, saveDigestSettings, getPortfolioHistory } from '../services/storage';
import {
  scheduleDailyDigest,
  cancelDailyDigest,
  registerForPushNotifications,
} from '../services/notifications';

const SettingsScreen = ({ navigation }) => {
  const { isPremium, limits } = usePremium();
  const { currency, toggleCurrency } = useCurrency();

  const [digestEnabled, setDigestEnabled] = useState(false);
  const [digestHour, setDigestHour] = useState(9);

  useEffect(() => {
    (async () => {
      const settings = await getDigestSettings();
      setDigestEnabled(settings.enabled);
      setDigestHour(settings.hour);
    })();
  }, []);

  const handleDigestToggle = useCallback(
    async (value) => {
      setDigestEnabled(value);
      const settings = { enabled: value, hour: digestHour, minute: 0 };
      await saveDigestSettings(settings);

      if (value) {
        await registerForPushNotifications();
        const history = await getPortfolioHistory();
        const lastTwo = history.slice(-2);
        const currentValue = lastTwo.length > 0 ? lastTwo[lastTwo.length - 1].value : 0;
        const previousValue = lastTwo.length > 1 ? lastTwo[lastTwo.length - 2].value : currentValue;
        const mode = limits.dailyDigest;
        await scheduleDailyDigest(currentValue, previousValue, null, null, mode);
      } else {
        await cancelDailyDigest();
      }
    },
    [digestHour, limits.dailyDigest]
  );

  const handleHourChange = useCallback(
    async (delta) => {
      const newHour = (digestHour + delta + 24) % 24;
      setDigestHour(newHour);
      const settings = { enabled: digestEnabled, hour: newHour, minute: 0 };
      await saveDigestSettings(settings);

      if (digestEnabled) {
        const history = await getPortfolioHistory();
        const lastTwo = history.slice(-2);
        const currentValue = lastTwo.length > 0 ? lastTwo[lastTwo.length - 1].value : 0;
        const previousValue = lastTwo.length > 1 ? lastTwo[lastTwo.length - 2].value : currentValue;
        await scheduleDailyDigest(currentValue, previousValue, null, null, limits.dailyDigest);
      }
    },
    [digestHour, digestEnabled, limits.dailyDigest]
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Section Premium */}
      <Text style={styles.sectionTitle}>SUBSCRIPTION</Text>
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate(ROUTES.PREMIUM)}
        activeOpacity={0.7}
      >
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="crown" size={22} color="#ffd700" />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Premium Status</Text>
            <Text style={[styles.rowValue, { color: isPremium ? COLORS.success : COLORS.gray }]}>
              {isPremium ? 'Active' : 'Inactive — Upgrade to Premium'}
            </Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.gray} />
      </TouchableOpacity>

      {/* Currency Section */}
      <Text style={styles.sectionTitle}>CURRENCY</Text>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="currency-usd" size={22} color={COLORS.accent} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Display Currency</Text>
            <Text style={styles.rowValue}>
              {currency === 'USD' ? 'USD — TCGPlayer' : 'EUR — Cardmarket'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.toggleButton} onPress={toggleCurrency}>
          <Text style={styles.toggleText}>{currency === 'USD' ? 'USD' : 'EUR'}</Text>
          <MaterialCommunityIcons name="swap-horizontal" size={16} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Section Notifications */}
      <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="bell-outline" size={22} color={COLORS.accent} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Daily Digest</Text>
            <Text style={styles.rowValue}>
              {isPremium ? 'Portfolio summary every morning' : 'Mondays only — Upgrade for daily'}
            </Text>
          </View>
        </View>
        <Switch
          value={digestEnabled}
          onValueChange={handleDigestToggle}
          trackColor={{ false: COLORS.lightGray, true: COLORS.accent }}
          thumbColor={COLORS.white}
        />
      </View>

      {digestEnabled && (
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <MaterialCommunityIcons name="clock-outline" size={22} color={COLORS.gray} />
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Notification Time</Text>
              <Text style={styles.rowValue}>Every day at the selected hour</Text>
            </View>
          </View>
          <View style={styles.hourPicker}>
            <TouchableOpacity
              style={styles.hourBtn}
              onPress={() => handleHourChange(-1)}
              accessibilityLabel="Decrease hour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="minus" size={16} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.hourText}>{String(digestHour).padStart(2, '0')}:00</Text>
            <TouchableOpacity
              style={styles.hourBtn}
              onPress={() => handleHourChange(1)}
              accessibilityLabel="Increase hour"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="plus" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Section App */}
      <Text style={styles.sectionTitle}>APP</Text>
      <View style={styles.row}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="information-outline" size={22} color={COLORS.gray} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Version</Text>
            <Text style={styles.rowValue}>CardCote 1.0.0</Text>
          </View>
        </View>
      </View>

      {/* Section Liens utiles */}
      <Text style={styles.sectionTitle}>LINKS</Text>
      <TouchableOpacity style={styles.row} activeOpacity={0.7}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="heart-outline" size={22} color={COLORS.accent} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Support CardCote</Text>
            <Text style={styles.rowValue}>Ko-fi / Patreon</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="open-in-new" size={18} color={COLORS.gray} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.row} activeOpacity={0.7}>
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="bug-outline" size={22} color={COLORS.gray} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Report an Issue</Text>
            <Text style={styles.rowValue}>Help improve the app</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.gray} />
      </TouchableOpacity>

      {/* Legal Section */}
      <Text style={styles.sectionTitle}>LEGAL</Text>
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        onPress={() => Linking.openURL('https://cardcote.app/privacy')}
        accessibilityLabel="Open privacy policy"
        accessibilityRole="link"
      >
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="shield-check-outline" size={22} color={COLORS.gray} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Privacy Policy</Text>
            <Text style={styles.rowValue}>How we handle your data</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="open-in-new" size={18} color={COLORS.gray} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        onPress={() => Linking.openURL('https://cardcote.app/terms')}
        accessibilityLabel="Open terms of service"
        accessibilityRole="link"
      >
        <View style={styles.rowLeft}>
          <MaterialCommunityIcons name="file-document-outline" size={22} color={COLORS.gray} />
          <View style={styles.rowText}>
            <Text style={styles.rowLabel}>Terms of Service</Text>
            <Text style={styles.rowValue}>Usage conditions</Text>
          </View>
        </View>
        <MaterialCommunityIcons name="open-in-new" size={18} color={COLORS.gray} />
      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer}>
        CardCote is not affiliated with Riot Games or Riftbound.{'\n'}
        Data via DotGG API.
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
  sectionTitle: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontWeight: '600',
    letterSpacing: 1,
    marginTop: SIZES.lg,
    marginBottom: SIZES.sm,
    marginLeft: SIZES.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    marginBottom: SIZES.xs,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.md,
    flex: 1,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    color: COLORS.white,
    fontSize: FONTS.body,
  },
  rowValue: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginTop: 2,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    gap: 4,
  },
  toggleText: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: 'bold',
  },
  hourPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  hourBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: COLORS.lightGray + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hourText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    minWidth: 50,
    textAlign: 'center',
  },
  footer: {
    color: COLORS.gray,
    fontSize: 11,
    textAlign: 'center',
    marginTop: SIZES.xl,
    lineHeight: 17,
    opacity: 0.7,
  },
});

export default SettingsScreen;
