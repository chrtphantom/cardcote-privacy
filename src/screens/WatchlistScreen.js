import { ROUTES } from '../constants/routes';
import { error } from '../utils/logger';
import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { getWatchlist, toggleWatchlistCard, getPriceAlerts } from '../services/storage';
import { fetchAllCards } from '../services/api';
import PriceChange from '../components/PriceChange';
import PremiumGate from '../components/PremiumGate';
import { useCurrency } from '../contexts/CurrencyContext';
const SORT_OPTIONS = [
  { key: 'price_desc', label: 'Price ↓' },
  { key: 'price_asc', label: 'Price ↑' },
  { key: 'delta_desc', label: 'Change ↓' },
];
const WatchlistScreen = ({ navigation }) => {
  const [watchlistCards, setWatchlistCards] = useState([]);
  const [alerts, setAlerts] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortKey, setSortKey] = useState('price_desc');
  const { currency } = useCurrency();
  const load = useCallback(async () => {
    try {
      const [watchlistIds, allCards, priceAlerts] = await Promise.all([
        getWatchlist(),
        fetchAllCards(),
        getPriceAlerts(),
      ]);
      const cards = allCards.filter((c) => watchlistIds.includes(c.id));
      setWatchlistCards(cards);
      setAlerts(priceAlerts);
    } catch (err) {
      error('Watchlist', 'Error loading watchlist', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );
  const getPrice = (item) => {
    const raw = currency === 'EUR' ? parseFloat(item.cmPrice || 0) : parseFloat(item.price || 0);
    if (raw > 0) return raw;
    // Fallback: foil price if regular price is 0
    return currency === 'EUR' ? parseFloat(item.cmFoilPrice || 0) : parseFloat(item.foilPrice || 0);
  };
  const getDelta = (item) => {
    const raw =
      currency === 'EUR' ? parseFloat(item.cmDeltaPrice || 0) : parseFloat(item.deltaPrice || 0);
    if (raw !== 0) return raw;
    // Fallback: foil delta if regular delta is 0
    return parseFloat(item.deltaFoilPrice || 0);
  };
  const sorted = [...watchlistCards].sort((a, b) => {
    if (sortKey === 'price_desc') return getPrice(b) - getPrice(a);
    if (sortKey === 'price_asc') return getPrice(a) - getPrice(b);
    if (sortKey === 'delta_desc') return getDelta(b) - getDelta(a);
    return 0;
  });
  const handleRemove = async (cardId) => {
    await toggleWatchlistCard(cardId);
    setWatchlistCards((prev) => prev.filter((c) => c.id !== cardId));
  };
  const symbol = currency === 'EUR' ? '€' : '$';
  const renderCard = ({ item }) => {
    const price = getPrice(item);
    const delta = getDelta(item);
    const hasAlert = !!alerts[item.id];
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate(ROUTES.CARD_DETAIL, { card: item })}
        activeOpacity={0.8}
        accessibilityLabel={`${item.name}, ${symbol}${price.toFixed(2)}`}
        accessibilityRole="button"
      >
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <View style={styles.cardInfo}>
          <Text style={styles.cardName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.cardId}>
            {item.id} · {item.rarity}
          </Text>
          <PriceChange value={delta} label="24h" />
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.price}>
            {symbol}
            {price.toFixed(2)}
          </Text>
          {hasAlert && <MaterialCommunityIcons name="bell-ring" size={14} color={COLORS.accent} />}
          <TouchableOpacity
            onPress={() => handleRemove(item.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel={`Remove ${item.name} from watchlist`}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="star" size={22} color="#ffd700" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };
  const EmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="star-outline" size={56} color={COLORS.gray} />
      <Text style={styles.emptyTitle}>No cards in watchlist</Text>
      <Text style={styles.emptySubtext}>Add cards via the star in Card Details</Text>
    </View>
  );
  return (
    <View style={styles.container}>
      <PremiumGate
        feature="Dedicated Watchlist Screen — Premium"
        fallback={
          <View style={styles.teaserContainer}>
            <MaterialCommunityIcons
              name="star-outline"
              size={64}
              color="#ffd700"
              style={{ opacity: 0.6 }}
            />
            <Text style={styles.teaserTitle}>Premium Watchlist</Text>
            <Text style={styles.teaserSubtitle}>
              Track your most important cards with real-time prices, price alerts and advanced
              sorting.
            </Text>
            {/* Fake preview of what it looks like */}
            <View style={styles.teaserPreview}>
              {[
                {
                  name: 'Fiora – Grand Duelist',
                  price: '$150.68',
                  delta: '+$9.82',
                  positive: true,
                },
                {
                  name: 'Sivir – Battle Mistress',
                  price: '$90.51',
                  delta: '+$6.77',
                  positive: true,
                },
                { name: 'Teemo – Swift Scout', price: '$216.74', delta: '-$2.10', positive: false },
              ].map((card, i) => (
                <View key={i} style={styles.teaserRow}>
                  <View style={styles.teaserDot} />
                  <Text style={styles.teaserCardName} numberOfLines={1}>
                    {card.name}
                  </Text>
                  <Text style={styles.teaserPrice}>{card.price}</Text>
                  <Text
                    style={[styles.teaserDelta, { color: card.positive ? '#00D084' : '#FF4444' }]}
                  >
                    {card.delta}
                  </Text>
                </View>
              ))}
              {/* Blur overlay on preview */}
              <View style={styles.teaserOverlay} />
            </View>
            <TouchableOpacity
              style={styles.teaserCTA}
              onPress={() => navigation.navigate(ROUTES.SETTINGS)}
              activeOpacity={0.85}
              accessibilityLabel="Unlock Premium"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="crown" size={18} color={COLORS.white} />
              <Text style={styles.teaserCTAText}>Unlock Premium</Text>
            </TouchableOpacity>
          </View>
        }
      >
        <>
          {/* Sort buttons */}
          <View style={styles.sortRow}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.sortBtn, sortKey === opt.key && styles.sortBtnActive]}
                onPress={() => setSortKey(opt.key)}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                accessibilityLabel={`Sort by ${opt.label}`}
                accessibilityRole="button"
              >
                <Text style={[styles.sortBtnText, sortKey === opt.key && styles.sortBtnTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
            <Text style={styles.sortCount}>
              {sorted.length} card{sorted.length !== 1 ? 's' : ''}
            </Text>
          </View>
          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={COLORS.accent} />
            </View>
          ) : (
            <FlatList
              data={sorted}
              initialNumToRender={10}
              maxToRenderPerBatch={5}
              windowSize={5}
              removeClippedSubviews={true}
              keyExtractor={(item) => item.id}
              renderItem={renderCard}
              ListEmptyComponent={EmptyState}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={() => {
                    setRefreshing(true);
                    load();
                  }}
                  tintColor={COLORS.accent}
                />
              }
              contentContainerStyle={sorted.length === 0 ? styles.emptyFlex : styles.listContent}
            />
          )}
        </>
      </PremiumGate>
    </View>
  );
};
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.xs,
    padding: SIZES.md,
    paddingBottom: SIZES.sm,
  },
  sortBtn: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.md,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
  },
  sortBtnActive: { backgroundColor: COLORS.accent },
  sortBtnText: { color: COLORS.gray, fontSize: FONTS.small },
  sortBtnTextActive: { color: COLORS.white, fontWeight: 'bold' },
  sortCount: {
    marginLeft: 'auto',
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  listContent: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.xl },
  emptyFlex: { flex: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  cardImage: { width: 52, height: 72, borderRadius: 4 },
  borderCurve: 'continuous',
  cardInfo: { flex: 1, gap: 3 },
  cardName: { color: COLORS.white, fontSize: FONTS.body, fontWeight: '600' },
  cardId: { color: COLORS.gray, fontSize: FONTS.small },
  cardRight: { alignItems: 'flex-end', gap: SIZES.xs },
  price: { color: COLORS.white, fontSize: FONTS.body, fontWeight: 'bold' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.md,
    padding: SIZES.xxl,
  },
  emptyTitle: { color: COLORS.white, fontSize: FONTS.title, fontWeight: 'bold' },
  emptySubtext: { color: COLORS.gray, fontSize: FONTS.body, textAlign: 'center', lineHeight: 20 },
  teaserContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.xl,
    gap: SIZES.md,
  },
  teaserTitle: {
    color: COLORS.white,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  teaserSubtitle: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: SIZES.sm,
  },
  teaserPreview: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    gap: SIZES.sm,
    position: 'relative',
    overflow: 'hidden',
  },
  teaserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  teaserDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderCurve: 'continuous',
    backgroundColor: '#ffd700',
  },
  teaserCardName: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.small,
  },
  teaserPrice: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: 'bold',
  },
  teaserDelta: {
    fontSize: FONTS.small,
    fontWeight: '600',
    width: 48,
    textAlign: 'right',
  },
  teaserOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(26,26,46,0.7)',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
  },
  teaserCTA: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginTop: SIZES.sm,
    boxShadow: '0px 4px 8px rgba(233, 69, 96, 0.4)',
    elevation: 8,
  },
  teaserCTAText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});
export default WatchlistScreen;
