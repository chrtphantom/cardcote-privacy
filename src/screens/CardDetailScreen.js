import { ROUTES } from '../constants/routes';
import { error } from '../utils/logger';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Linking,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { RARITY_COLORS, COLOR_ICONS } from '../constants/cardConstants';
import { cleanCardText } from '../utils/stringUtils';
import {
  addCardToCollection,
  getCollection,
  getWatchlist,
  toggleWatchlistCard,
  getUniqueCardCount,
  getPriceAlerts,
  setPriceAlert,
} from '../services/storage';
import { fetchAllCards } from '../services/api';
import PriceChange from '../components/PriceChange';
import ExpandedPriceChart from '../components/ExpandedPriceChart';
import { usePremium } from '../contexts/PremiumContext';
import { useCurrency } from '../contexts/CurrencyContext';
import PremiumGate from '../components/PremiumGate';
import PremiumUpsellModal from '../components/PremiumUpsellModal';

const CardDetailScreen = ({ route, navigation }) => {
  const { card } = route.params;
  const { isPremium, limits } = usePremium();
  const { currency } = useCurrency();
  const [quantity, setQuantity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [isWatchlisted, setIsWatchlisted] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [priceAlert, setPriceAlertState] = useState(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertLow, setAlertLow] = useState('');
  const [alertHigh, setAlertHigh] = useState('');
  const [similarCards, setSimilarCards] = useState([]);
  const [showUpsell, setShowUpsell] = useState(false);
  const [upsellTrigger, setUpsellTrigger] = useState('collection');
  const toastTimerRef = useRef(null);

  // Helper centralisé pour afficher un toast (évite les fuites mémoire)
  const showToastMsg = (msg, duration = 2000) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    setShowToast(true);
    toastTimerRef.current = setTimeout(() => setShowToast(false), duration);
  };

  // Cleanup du timer au démontage du composant
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Currency symbol computed once
  const currencySymbol = currency === 'EUR' ? '€' : '$';

  const loadQuantity = useCallback(async () => {
    try {
      const collection = await getCollection();
      setQuantity(collection[card.id] || 0);
    } catch (err) {
      error('CardDetail', 'Error loading quantity', err);
    }
  }, [card.id]);

  // CD7 — Load watchlist status
  const loadWatchlistStatus = useCallback(async () => {
    try {
      const watchlist = await getWatchlist();
      setIsWatchlisted(watchlist.includes(card.id));
    } catch (err) {
      error('CardDetail', 'Error loading watchlist', err);
    }
  }, [card.id]);

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          loadQuantity(),
          loadWatchlistStatus(),
          (async () => {
            const alerts = await getPriceAlerts();
            if (alerts[card.id]) {
              setPriceAlertState(alerts[card.id]);
              setAlertLow(alerts[card.id].low?.toString() || '');
              setAlertHigh(alerts[card.id].high?.toString() || '');
            } else {
              setPriceAlertState(null);
              setAlertLow('');
              setAlertHigh('');
            }
          })(),
          (async () => {
            const allCards = await fetchAllCards();
            const similar = allCards
              .filter((c) => c.set_name === card.set_name && c.id !== card.id)
              .sort((a, b) => parseFloat(b.price || 0) - parseFloat(a.price || 0))
              .slice(0, 12);
            setSimilarCards(similar);
          })(),
        ]);
      } catch (err) {
        error('CardDetail', 'Error loading card detail data', err);
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, [card.id, card.set_name, loadQuantity, loadWatchlistStatus]);

  // CD7 — Toggle watchlist (with Free limit)
  const handleToggleWatchlist = async () => {
    try {
      if (!isWatchlisted) {
        const watchlist = await getWatchlist();
        if (watchlist.length >= limits.maxWatchlistCards) {
          setUpsellTrigger('watchlist');
          setShowUpsell((prev) => !prev);
          return;
        }
      }
      const result = await toggleWatchlistCard(card.id);
      setIsWatchlisted(result.includes(card.id));
      showToastMsg(
        result.includes(card.id)
          ? `${card.name} added to Watchlist`
          : `${card.name} removed from Watchlist`
      );
    } catch (err) {
      error('CardDetail', 'Error toggling watchlist', err);
    }
  };

  // CD4 — Direct quantity update with Free limit + confirmation toast
  const handleQuantityChange = async (qty) => {
    const newQuantity = quantity + qty;
    if (newQuantity < 0) return;

    if (qty > 0 && quantity === 0) {
      const currentCount = await getUniqueCardCount();
      if (currentCount >= limits.maxCollectionCards) {
        setUpsellTrigger('collection');
        setShowUpsell((prev) => !prev);
        return;
      }
    }

    try {
      setLoading(true);
      await addCardToCollection(card.id, qty);
      setQuantity(newQuantity);
      const msg =
        qty > 0
          ? newQuantity === 1
            ? `${card.name} added to collection`
            : `${card.name} — quantity: ${newQuantity}`
          : newQuantity === 0
            ? `${card.name} removed from collection`
            : `${card.name} — quantity: ${newQuantity}`;
      showToastMsg(msg);
    } catch (err) {
      error('CardDetail', 'Error updating collection', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAlert = async () => {
    const alertData = {
      low: alertLow ? parseFloat(alertLow) : null,
      high: alertHigh ? parseFloat(alertHigh) : null,
      currency,
      cardName: card.name,
    };
    await setPriceAlert(card.id, alertData);
    setPriceAlertState(alertData);
    setShowAlertModal((prev) => !prev);
    showToastMsg('Price alert saved');
  };

  const handleDeleteAlert = () => {
    Alert.alert('Delete Alert', 'Are you sure you want to delete this price alert?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await setPriceAlert(card.id, null);
          setPriceAlertState(null);
          setAlertLow('');
          setAlertHigh('');
          setShowAlertModal((prev) => !prev);
          showToastMsg('Alert deleted');
        },
      },
    ]);
  };

  const openCardmarket = () => {
    if (card.cmurl) {
      Linking.openURL(card.cmurl).catch(() => Alert.alert('Error', 'Unable to open Cardmarket'));
    }
  };

  const openTCGPlayer = () => {
    const tcgUrl = card.marketIds
      ? `https://www.tcgplayer.com/product/${card.marketIds}`
      : `https://www.tcgplayer.com/search/riftbound-league-of-legends-trading-card-game/product?q=${encodeURIComponent(card.name)}&productLineName=riftbound-league-of-legends-trading-card-game&view=grid`;
    Linking.openURL(tcgUrl).catch(() => Alert.alert('Error', 'Unable to open TCGPlayer'));
  };

  const rawPrice = parseFloat(card.price || 0);
  const normalPrice = rawPrice > 0 ? rawPrice : parseFloat(card.foilPrice || 0);
  const rawFoil = parseFloat(card.foilPrice || 0);
  const foilPrice = rawFoil > 0 ? rawFoil : parseFloat(card.price || 0);
  const rawDelta24h = parseFloat(card.deltaPrice || 0);
  const delta24h = rawDelta24h !== 0 ? rawDelta24h : parseFloat(card.deltaFoilPrice || 0);
  const rawDelta7d = parseFloat(card.delta7dPrice || 0);
  const delta7d = rawDelta7d !== 0 ? rawDelta7d : parseFloat(card.delta7dPriceFoil || 0);

  // CD4 — Total collection value
  const collectionValue = quantity * normalPrice;

  // CD3 — Rarity color
  const rarityColor = RARITY_COLORS[card.rarity] || RARITY_COLORS.Common;
  const cardColors = card.color && card.color.length > 0 ? card.color : [];

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Card Image — tap to zoom */}
      <TouchableOpacity
        style={styles.imageContainer}
        onPress={() => setShowFullscreen((prev) => !prev)}
        activeOpacity={0.9}
        accessibilityLabel={card.name + ' card image, tap to zoom'}
        accessibilityRole="imagebutton"
      >
        <Image
          source={{ uri: card.image }}
          style={styles.cardImage}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <View style={styles.zoomHint}>
          <MaterialCommunityIcons name="magnify-plus-outline" size={14} color={COLORS.gray} />
          <Text style={styles.zoomHintText}>Tap to zoom</Text>
        </View>
      </TouchableOpacity>

      {/* CD1 — Fullscreen Image Modal */}
      <Modal
        visible={showFullscreen}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFullscreen((prev) => !prev)}
      >
        <TouchableOpacity
          style={styles.fullscreenOverlay}
          activeOpacity={1}
          onPress={() => setShowFullscreen((prev) => !prev)}
        >
          <TouchableOpacity
            style={styles.fullscreenClose}
            onPress={() => setShowFullscreen((prev) => !prev)}
            accessibilityLabel="Close fullscreen"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="close" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <Image
            source={{ uri: card.image }}
            style={styles.fullscreenImage}
            contentFit="contain"
            cachePolicy="memory-disk"
          />
          <Text style={styles.fullscreenHintText}>Tap to close</Text>
        </TouchableOpacity>
      </Modal>

      {/* CD3 — Card Name + Subtitle + Badges */}
      <View style={styles.infoSection}>
        {/* Nom + icone watchlist sur la meme ligne */}
        <View style={styles.cardNameRow}>
          <Text style={styles.cardName}>{card.name}</Text>
          <TouchableOpacity
            onPress={handleToggleWatchlist}
            style={styles.watchlistIconBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
            accessibilityLabel={isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name={isWatchlisted ? 'star' : 'star-outline'}
              size={26}
              color={isWatchlisted ? '#ffd700' : COLORS.gray}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.cardSubtitle}>
          #{card.id} · {card.type || 'Unit'}
          {card.cost ? ` · Cost ${card.cost}` : ''}
          {card.might ? ` · Might ${card.might}` : ''}
        </Text>

        {/* CD3 — Badges */}
        <View style={styles.badgeRow}>
          {/* Rarity badge */}
          <View
            style={[
              styles.badge,
              { backgroundColor: rarityColor + '18', borderColor: rarityColor + '60' },
            ]}
            accessibilityLabel={card.rarity + ' rarity'}
            accessibilityRole="text"
          >
            <View style={[styles.badgeDot, { backgroundColor: rarityColor }]} />
            <Text style={[styles.badgeText, { color: rarityColor }]}>{card.rarity}</Text>
          </View>

          {/* Color badges */}
          {cardColors.map((color) => (
            <View
              key={color}
              style={styles.badgeColor}
              accessibilityLabel={color + ' color'}
              accessibilityRole="text"
            >
              {COLOR_ICONS[color] ? (
                <Image
                  source={{ uri: COLOR_ICONS[color] }}
                  style={styles.badgeColorIcon}
                  contentFit="contain"
                  cachePolicy="memory-disk"
                />
              ) : null}
              <Text style={styles.badgeColorText}>{color}</Text>
            </View>
          ))}

          {/* Set badge */}
          <View
            style={styles.badgeSet}
            accessibilityLabel={card.set_name + ' set'}
            accessibilityRole="text"
          >
            <Text style={styles.badgeSetText}>{card.set_name}</Text>
          </View>
        </View>

        {/* Effect */}
        {card.effect && (
          <View style={styles.effectContainer}>
            <Text style={styles.effectLabel}>EFFECT</Text>
            <Text style={styles.effectText}>{cleanCardText(card.effect)}</Text>
          </View>
        )}

        {/* Flavor */}
        {card.flavor && (
          <View style={styles.flavorContainer}>
            <Text style={styles.flavorText}>{cleanCardText(card.flavor)}</Text>
          </View>
        )}
      </View>

      {/* Price Section */}
      <View style={styles.priceSection}>
        <Text style={styles.sectionTitle}>Price Information</Text>

        <View style={styles.priceGrid}>
          <View style={styles.priceCard}>
            <Text style={styles.priceLabel}>Normal</Text>
            <Text style={styles.price}>${normalPrice.toFixed(2)}</Text>
          </View>

          <View style={styles.priceCard}>
            <Text style={styles.priceLabel}>Foil</Text>
            <Text style={styles.price}>${foilPrice.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.changeGrid}>
          <PriceChange value={delta24h} label="24h Change" />
          <PriceChange value={delta7d} label="7d Change" />
        </View>

        {/* CD2 — Inline price history chart */}
        <View style={styles.chartSection}>
          <View style={styles.chartDivider} />
          <Text style={styles.chartSectionTitle}>PRICE HISTORY</Text>
          <View style={styles.chartWrapper}>
            <ExpandedPriceChart
              cardId={card.id}
              currency={currency}
              isPremium={isPremium}
              embedded={true}
            />
          </View>
        </View>
      </View>

      {/* CD4 — Collection compacte */}
      <View style={styles.collectionCompact}>
        <View style={styles.collectionLeft}>
          <Text style={styles.collectionLabel}>
            {quantity > 0 ? 'In your collection' : 'Not in your collection'}
          </Text>
          {quantity > 0 ? (
            <Text style={styles.collectionMain}>
              <Text style={styles.collectionQty}>{quantity}</Text>
              <Text style={styles.collectionCopies}> {quantity === 1 ? 'copy' : 'copies'}</Text>
              <Text style={styles.collectionValue}> = ${collectionValue.toFixed(2)}</Text>
            </Text>
          ) : (
            <Text style={styles.collectionEmpty}>Add to start tracking</Text>
          )}
        </View>
        <View style={styles.collectionControls}>
          {quantity > 0 && (
            <TouchableOpacity
              style={styles.qtyBtnMinus}
              onPress={() => handleQuantityChange(-1)}
              disabled={loading}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Remove one copy"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="minus" size={18} color={COLORS.danger} />
            </TouchableOpacity>
          )}
          {quantity > 0 && <Text style={styles.qtyNum}>{quantity}</Text>}
          <TouchableOpacity
            style={[styles.qtyBtnPlus, quantity === 0 && styles.qtyBtnPlusBig]}
            onPress={() => handleQuantityChange(1)}
            disabled={loading}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Add one copy"
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator size="small" color={COLORS.success} />
            ) : (
              <MaterialCommunityIcons name="plus" size={18} color={COLORS.success} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Price Alerts section — placed before Buy for trader logic */}
      <View style={styles.alertSection}>
        <Text style={styles.sectionLabel}>PRICE ALERT</Text>
        <PremiumGate feature="Price Alerts — Premium">
          <TouchableOpacity
            style={styles.alertRow}
            onPress={() => setShowAlertModal((prev) => !prev)}
            activeOpacity={0.8}
            accessibilityLabel="Set price alert"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name={priceAlert ? 'bell-ring' : 'bell-outline'}
              size={20}
              color={priceAlert ? COLORS.accent : COLORS.gray}
            />
            <Text style={styles.alertText}>
              {priceAlert
                ? [
                    priceAlert.low ? `Below ${currencySymbol}${priceAlert.low}` : '',
                    priceAlert.high ? `Above ${currencySymbol}${priceAlert.high}` : '',
                  ]
                    .filter(Boolean)
                    .join(' \u00b7 ')
                : 'Set a price alert'}
            </Text>
            <MaterialCommunityIcons name="chevron-right" size={16} color={COLORS.gray} />
          </TouchableOpacity>
        </PremiumGate>
      </View>

      {/* Buy Buttons */}
      <View style={styles.buySection}>
        <TouchableOpacity
          style={styles.buyButton}
          onPress={openCardmarket}
          accessibilityLabel="Buy on Cardmarket"
          accessibilityRole="link"
        >
          <MaterialCommunityIcons name="shopping" size={20} color={COLORS.white} />
          <Text style={styles.buyButtonText}>Buy on Cardmarket</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.buyButton, styles.buyButtonSecondary]}
          onPress={openTCGPlayer}
          accessibilityLabel="Buy on TCGPlayer"
          accessibilityRole="link"
        >
          <MaterialCommunityIcons name="shopping" size={20} color={COLORS.accent} />
          <Text style={styles.buyButtonTextSecondary}>Buy on TCGPlayer</Text>
        </TouchableOpacity>
      </View>

      {/* Modal alerte de prix */}
      <Modal
        visible={showAlertModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAlertModal((prev) => !prev)}
      >
        <View style={styles.alertModalOverlay}>
          <View style={styles.alertModalCard}>
            <Text style={styles.alertModalTitle}>Price Alert</Text>
            <Text style={styles.alertModalCardName}>{card.name}</Text>

            <Text style={styles.alertModalLabel}>Notify if price drops below:</Text>
            <TextInput
              style={styles.alertInput}
              value={alertLow}
              onChangeText={setAlertLow}
              placeholder={`Ex: 5.00 ${currencySymbol}`}
              placeholderTextColor={COLORS.gray}
              keyboardType="decimal-pad"
              accessibilityLabel="Low price threshold"
            />

            <Text style={styles.alertModalLabel}>Notify if price rises above:</Text>
            <TextInput
              style={styles.alertInput}
              value={alertHigh}
              onChangeText={setAlertHigh}
              placeholder={`Ex: 50.00 ${currencySymbol}`}
              placeholderTextColor={COLORS.gray}
              keyboardType="decimal-pad"
              accessibilityLabel="High price threshold"
            />

            <View style={styles.alertModalButtons}>
              <TouchableOpacity
                style={styles.alertBtnSave}
                onPress={handleSaveAlert}
                accessibilityLabel="Save alert"
                accessibilityRole="button"
              >
                <Text style={styles.alertBtnSaveText}>Save</Text>
              </TouchableOpacity>
              {priceAlert && (
                <TouchableOpacity
                  style={styles.alertBtnDelete}
                  onPress={handleDeleteAlert}
                  accessibilityLabel="Delete price alert"
                  accessibilityRole="button"
                >
                  <Text style={styles.alertBtnDeleteText}>Delete Alert</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.alertBtnCancel}
                onPress={() => setShowAlertModal((prev) => !prev)}
                accessibilityLabel="Cancel"
                accessibilityRole="button"
              >
                <Text style={styles.alertBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Similar Cards */}
      {similarCards.length > 0 && (
        <View style={styles.similarSection}>
          <Text style={styles.similarTitle}>Similar Cards</Text>
          <PremiumGate feature="Similar Cards — same set, top value">
            <FlatList
              horizontal
              data={similarCards}
              keyExtractor={(item) => item.id}
              showsHorizontalScrollIndicator={false}
              initialNumToRender={5}
              maxToRenderPerBatch={3}
              windowSize={3}
              renderItem={({ item }) => {
                const itemPrice =
                  currency === 'EUR' ? parseFloat(item.cmPrice || 0) : parseFloat(item.price || 0);
                const sym = currency === 'EUR' ? '€' : '$';
                return (
                  <TouchableOpacity
                    style={styles.similarCard}
                    onPress={() => navigation.push('CardDetail', { card: item })}
                    activeOpacity={0.8}
                    accessibilityLabel={item.name}
                    accessibilityRole="button"
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={styles.similarImage}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                    <Text style={styles.similarCardName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.similarCardPrice}>
                      {sym}
                      {itemPrice.toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                );
              }}
              contentContainerStyle={styles.similarList}
            />
          </PremiumGate>
        </View>
      )}

      {/* CD7 — Toast */}
      {showToast && (
        <View style={styles.toast}>
          <MaterialCommunityIcons name="star" size={14} color="#ffd700" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      <PremiumUpsellModal
        visible={showUpsell}
        onClose={() => setShowUpsell((prev) => !prev)}
        onUpgrade={() => {
          setShowUpsell((prev) => !prev);
          navigation.navigate(ROUTES.SETTINGS);
        }}
        trigger={upsellTrigger}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingBottom: SIZES.xl,
  },
  imageContainer: {
    height: 400,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.lg,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
  },
  zoomHint: {
    position: 'absolute',
    bottom: SIZES.xl,
    right: SIZES.xl,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 6,
    borderCurve: 'continuous',
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  zoomHintText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  fullscreenOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  fullscreenImage: {
    width: '92%',
    height: '75%',
  },
  fullscreenHintText: {
    color: COLORS.gray,
    fontSize: 12,
    marginTop: SIZES.lg,
  },

  // CD3 — Info section with badges
  infoSection: {
    padding: SIZES.lg,
  },
  cardName: {
    color: COLORS.white,
    fontSize: FONTS.large,
    fontWeight: 'bold',
    flex: 1,
    marginRight: SIZES.sm,
  },
  cardSubtitle: {
    color: COLORS.gray,
    fontSize: 12,
    marginBottom: SIZES.md,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SIZES.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  badgeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderCurve: 'continuous',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeColor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingVertical: 5,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(90,90,122,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(90,90,122,0.35)',
  },
  badgeColorIcon: {
    width: 14,
    height: 14,
  },
  badgeColorText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  badgeSet: {
    borderRadius: 20,
    borderCurve: 'continuous',
    paddingVertical: 5,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(233,69,96,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(233,69,96,0.35)',
  },
  badgeSetText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '500',
  },

  // CD7 — Watchlist icone inline
  cardNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SIZES.xs,
  },
  watchlistIconBtn: {
    padding: SIZES.xs,
  },

  // Effect
  effectContainer: {
    marginTop: SIZES.md,
    paddingTop: SIZES.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.darkGray,
  },
  effectLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: SIZES.sm,
  },
  effectText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    lineHeight: 22,
  },
  flavorContainer: {
    marginTop: SIZES.md,
  },
  flavorText: {
    color: COLORS.lightGray,
    fontSize: FONTS.body,
    fontStyle: 'italic',
    lineHeight: 22,
  },

  // Price section
  priceSection: {
    padding: SIZES.lg,
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.lg,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    marginBottom: SIZES.lg,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginBottom: SIZES.lg,
  },
  priceGrid: {
    flexDirection: 'row',
    gap: SIZES.lg,
    marginBottom: SIZES.lg,
  },
  priceCard: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SIZES.md,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    alignItems: 'center',
  },
  priceLabel: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    marginBottom: SIZES.xs,
  },
  price: {
    color: COLORS.accent,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
  },
  changeGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  chartSection: {
    marginTop: SIZES.lg,
  },
  chartDivider: {
    height: 1,
    backgroundColor: COLORS.lightGray + '20',
    marginBottom: SIZES.md,
    marginHorizontal: -SIZES.lg,
  },
  chartSectionTitle: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: SIZES.sm,
  },
  chartWrapper: {
    marginHorizontal: -SIZES.lg,
    borderRadius: 0,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },

  // CD4 — Collection compacte
  collectionCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SIZES.lg,
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.lg,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    marginBottom: SIZES.lg,
  },
  collectionLeft: {
    flex: 1,
  },
  collectionLabel: {
    color: COLORS.gray,
    fontSize: 12,
  },
  collectionMain: {
    marginTop: 3,
  },
  collectionQty: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },
  collectionCopies: {
    color: COLORS.gray,
    fontSize: 12,
  },
  collectionValue: {
    color: COLORS.success,
    fontSize: 12,
    marginLeft: 8,
  },
  collectionEmpty: {
    color: COLORS.gray,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 3,
  },
  collectionControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtnMinus: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,68,68,0.4)',
  },
  qtyBtnPlus: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,208,132,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0,208,132,0.4)',
  },
  qtyBtnPlusBig: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
  },
  qtyNum: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
  },

  // Buy buttons
  buySection: {
    paddingHorizontal: SIZES.lg,
    gap: SIZES.md,
    marginBottom: SIZES.xl,
  },
  buyButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.accent,
    paddingVertical: SIZES.lg,
    paddingHorizontal: SIZES.lg,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SIZES.md,
  },
  buyButtonSecondary: {
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  buyButtonText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  buyButtonTextSecondary: {
    color: COLORS.accent,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },

  // Alertes de prix
  alertSection: {
    marginHorizontal: SIZES.lg,
    marginTop: SIZES.sm,
    marginBottom: SIZES.lg,
  },
  sectionLabel: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: SIZES.sm,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.lg,
    minHeight: 52,
  },
  alertText: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
  },
  alertModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  alertModalCard: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SIZES.xl,
    paddingBottom: 40,
  },
  alertModalTitle: {
    color: COLORS.accent,
    fontSize: FONTS.small,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: SIZES.xs,
  },
  alertModalCardName: {
    color: COLORS.white,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginBottom: SIZES.lg,
  },
  alertModalLabel: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    marginBottom: SIZES.sm,
    marginTop: SIZES.sm,
  },
  alertInput: {
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    color: COLORS.white,
    fontSize: FONTS.body,
    borderWidth: 1,
    borderColor: COLORS.gray + '40',
  },
  alertModalButtons: {
    gap: SIZES.sm,
    marginTop: SIZES.lg,
  },
  alertBtnSave: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    alignItems: 'center',
  },
  alertBtnSaveText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  alertBtnDelete: {
    backgroundColor: 'transparent',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF4444',
  },
  alertBtnDeleteText: {
    color: '#FF4444',
    fontSize: FONTS.body,
  },
  alertBtnCancel: {
    padding: SIZES.md,
    alignItems: 'center',
  },
  alertBtnCancelText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
  },

  // CD6 — Cartes similaires
  similarSection: {
    marginTop: SIZES.lg,
    paddingTop: SIZES.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(160,160,160,0.15)',
    paddingBottom: SIZES.lg,
  },
  similarTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
  },
  similarList: {
    paddingHorizontal: SIZES.lg,
    gap: SIZES.sm,
  },
  similarCard: {
    width: 100,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.xs,
    alignItems: 'center',
  },
  similarImage: {
    width: 88,
    height: 124,
    borderRadius: 4,
    borderCurve: 'continuous',
    marginBottom: SIZES.xs,
  },
  similarCardName: {
    color: COLORS.white,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 14,
    marginBottom: 2,
  },
  similarCardPrice: {
    color: COLORS.accent,
    fontSize: FONTS.small,
    fontWeight: 'bold',
  },

  // CD7 — Toast
  toast: {
    position: 'absolute',
    bottom: 52,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.4)',
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '500',
  },
});

export default CardDetailScreen;
