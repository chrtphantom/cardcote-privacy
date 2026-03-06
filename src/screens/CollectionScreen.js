import { ROUTES } from '../constants/routes';
import { error } from '../utils/logger';
import { useState, useEffect, useCallback, useRef, useMemo, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Share,
  ScrollView,
  RefreshControl,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import {
  RARITY_COLORS,
  RARITY_ICONS,
  COLOR_ICONS,
  RARITY_ORDER_NO_PROMO as RARITY_ORDER,
  RARITY_SORT_ORDER,
  COLOR_ORDER,
  CATEGORY_ORDER,
} from '../constants/cardConstants';
import {
  getCollection,
  getTotalCollectionValue,
  getCollectionStats,
  addCardToCollection,
  getPortfolioHistory,
  savePortfolioSnapshot,
  getPurchasePrices,
  setPurchasePrice,
} from '../services/storage';
import { fetchAllCards } from '../services/api';
import SvgIcon from '../components/SvgIcon';
import { usePremium } from '../contexts/PremiumContext';
import PremiumGate from '../components/PremiumGate';
import PremiumUpsellModal from '../components/PremiumUpsellModal';
import CollectionStatsCarousel from '../components/CollectionStatsCarousel';
import PortfolioValueChart from '../components/PortfolioValueChart';
import PLTrackerPanel from '../components/PLTrackerPanel';
import PortfolioInsights from '../components/PortfolioInsights';
import { ExportModal, AddCardModal, QuantityModal } from '../components/CollectionModals';
import {
  CollectionCardGridItem,
  CollectionCardGrid4Item,
  CollectionCardListItem,
} from '../components/CollectionCardItem';

const SORT_OPTIONS = [
  { key: 'value_desc', label: 'Total value ↓' },
  { key: 'value_asc', label: 'Total value ↑' },
  { key: 'qty_desc', label: 'Quantity ↓' },
  { key: 'price_desc', label: 'Unit price ↓' },
  { key: 'name_asc', label: 'Name A-Z' },
  { key: 'rarity_desc', label: 'Rarity ↓' },
];

const CollectionScreen = ({ navigation }) => {
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', gap: 16, marginRight: 16 }}>
          <TouchableOpacity
            onPress={() => navigation.navigate(ROUTES.WATCHLIST)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Open watchlist"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="star-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate(ROUTES.SETTINGS)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Settings"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="cog-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation]);

  const { limits } = usePremium();

  const [allCards, setAllCards] = useState([]);
  const [collection, setCollection] = useState({});
  const [totalValue, setTotalValue] = useState(0);
  const [stats, setStats] = useState({
    totalCards: 0,
    uniqueCards: 0,
    bySet: {},
    byRarity: {},
    byColor: {},
    byCategory: {},
  });
  const [activeSlide, setActiveSlide] = useState(0);
  const exportTimerRef = useRef(null);
  const hasLoadedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [selectedSet, setSelectedSet] = useState(null);
  const [selectedRarity, setSelectedRarity] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [fullSetMode, setFullSetMode] = useState(true);
  const [sortKey, setSortKey] = useState('value_desc');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFeedback, setExportFeedback] = useState(null);
  const [portfolioHistory, setPortfolioHistory] = useState([]);
  const [historyPeriod, setHistoryPeriod] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);
  const [purchasePrices, setPurchasePrices] = useState({});
  const [showPLPanel, setShowPLPanel] = useState(false);
  const [editingPLCardId, setEditingPLCardId] = useState(null);
  const [editingPLValue, setEditingPLValue] = useState('');
  const [showUpsell, setShowUpsell] = useState(false);
  const [collectionError, setCollectionError] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const [addCardTarget, setAddCardTarget] = useState(null);
  const [addQuantityInput, setAddQuantityInput] = useState('1');
  const [showQuantityModal, setShowQuantityModal] = useState(false);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
    };
  }, []);

  const loadCollectionData = useCallback(async () => {
    try {
      // Ne montrer le spinner que lors du tout premier chargement
      if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setCollectionError(null);
      const cards = await fetchAllCards();
      const cardsArray = Array.isArray(cards) ? cards : [];
      setAllCards(cardsArray);

      const col = await getCollection();
      setCollection(col);

      const value = await getTotalCollectionValue(cardsArray);
      setTotalValue(value);

      const collectionStats = await getCollectionStats(cardsArray, fullSetMode);
      setStats(collectionStats);

      if (value > 0) {
        await savePortfolioSnapshot(value);
      }
      const history = await getPortfolioHistory();
      setPortfolioHistory(history);

      const prices = await getPurchasePrices();
      setPurchasePrices(prices);
      hasLoadedRef.current = true;
    } catch (err) {
      error('Collection', 'Error loading collection', err);
      setCollectionError('Unable to load collection data.');
    } finally {
      setLoading(false);
    }
  }, [fullSetMode]);

  useFocusEffect(
    useCallback(() => {
      loadCollectionData();
    }, [loadCollectionData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const cards = await fetchAllCards(true);
      const cardsArray = Array.isArray(cards) ? cards : [];
      setAllCards(cardsArray);

      const col = await getCollection();
      setCollection(col);

      const value = await getTotalCollectionValue(cardsArray);
      setTotalValue(value);

      const collectionStats = await getCollectionStats(cardsArray, fullSetMode);
      setStats(collectionStats);

      if (value > 0) {
        await savePortfolioSnapshot(value);
      }
      const history = await getPortfolioHistory();
      setPortfolioHistory(history);

      const prices = await getPurchasePrices();
      setPurchasePrices(prices);
    } catch (err) {
      error('Collection', 'Error refreshing collection', err);
    } finally {
      setRefreshing(false);
    }
  }, [fullSetMode]);

  const handleAddCard = (card) => {
    const isNewCard = !collection[card.id];
    if (isNewCard) {
      const currentCount = Object.keys(collection).length;
      if (currentCount >= limits.maxCollectionCards) {
        setShowUpsell(true);
        return;
      }
    }
    setAddCardTarget(card);
    setAddQuantityInput('1');
    setShowQuantityModal(true);
  };

  const handleConfirmAdd = async () => {
    if (!addCardTarget) return;
    const qty = parseInt(addQuantityInput) || 1;
    if (qty > 0) {
      await addCardToCollection(addCardTarget.id, qty);
      await loadCollectionData();
    }
    setShowQuantityModal(false);
    setAddCardTarget(null);
  };

  const handleQuantityChange = useCallback(
    async (cardId, newQuantity) => {
      if (newQuantity < 0) return;
      const isNewCard = !collection[cardId] && newQuantity > 0;
      if (isNewCard) {
        const currentCount = Object.keys(collection).length;
        if (currentCount >= limits.maxCollectionCards) {
          setShowUpsell(true);
          return;
        }
      }
      const delta = newQuantity - (collection[cardId] || 0);
      await addCardToCollection(cardId, delta);

      const updatedCollection = { ...collection };
      if (newQuantity === 0) {
        delete updatedCollection[cardId];
      } else {
        updatedCollection[cardId] = newQuantity;
      }
      setCollection(updatedCollection);

      let newTotal = 0;
      Object.entries(updatedCollection).forEach(([id, qty]) => {
        const card = allCards.find((c) => c.id === id);
        if (card) {
          const p = parseFloat(card.price || 0);
          newTotal += (p > 0 ? p : parseFloat(card.foilPrice || 0)) * qty;
        }
      });
      setTotalValue(newTotal);

      const allCardIds = new Set(allCards.map((c) => c.id));
      let uniqueCards = 0;
      let totalCards = 0;
      Object.entries(updatedCollection).forEach(([id, qty]) => {
        if (allCardIds.has(id)) {
          uniqueCards++;
          totalCards += qty;
        }
      });
      const bySet = {};
      allCards.forEach((card) => {
        const type = card.type || '';
        const isPromo = card.promo === '1' || card.promo === 1;
        if (type === 'Rune' || isPromo) return;

        let setName = card.set_name || 'Unknown';
        if (setName === 'Origins Proving Grounds') setName = 'Origins';
        if (setName === 'Arcane Box Set') return;

        const code = card.id ? card.id.split('-')[0] : '???';
        if (!bySet[setName]) bySet[setName] = { owned: 0, total: 0, code };
        const hasTokenId = card.id && card.id.includes('-T');
        if (fullSetMode) {
          let copies = 3;
          if (type === 'Legend') copies = 1;
          else if (type === 'Battlefield') copies = 1;
          else if (hasTokenId) copies = 1;
          bySet[setName].total += copies;
          if (updatedCollection[card.id])
            bySet[setName].owned += Math.min(updatedCollection[card.id], copies);
        } else {
          bySet[setName].total++;
          if (updatedCollection[card.id])
            bySet[setName].owned += Math.min(updatedCollection[card.id], 1);
        }
      });
      const byRarity = {};
      const byColor = {};
      const byCategory = {};
      allCards.forEach((card) => {
        const rarity = card.rarity || 'Unknown';
        if (!byRarity[rarity]) byRarity[rarity] = { owned: 0, total: 0 };
        byRarity[rarity].total += 1;
        if (updatedCollection[card.id])
          byRarity[rarity].owned += Math.min(updatedCollection[card.id], 1);

        const colors = card.color ? (Array.isArray(card.color) ? card.color : [card.color]) : [];
        const colorList = colors.length > 0 ? colors : ['Colorless'];
        colorList.forEach((c) => {
          const cn = c || 'Colorless';
          if (!byColor[cn]) byColor[cn] = { owned: 0, total: 0 };
          byColor[cn].total += 1;
          if (updatedCollection[card.id])
            byColor[cn].owned += Math.min(updatedCollection[card.id], 1);
        });

        const isPromo = card.promo === '1' || card.promo === 1;
        const cat = isPromo ? 'Promo' : (card.type || '') === 'Rune' ? 'Rune' : 'Regular';
        if (!byCategory[cat]) byCategory[cat] = { owned: 0, total: 0 };
        byCategory[cat].total += 1;
        if (updatedCollection[card.id])
          byCategory[cat].owned += Math.min(updatedCollection[card.id], 1);
      });
      setStats({ totalCards, uniqueCards, bySet, byRarity, byColor, byCategory });
    },
    [collection, allCards, fullSetMode, limits.maxCollectionCards]
  );

  const getCollectionCards = () => {
    return Object.entries(collection)
      .map(([cardId, quantity]) => {
        const card = allCards.find((c) => c.id === cardId);
        return { cardId, card, quantity };
      })
      .filter((item) => item.card)
      .filter((item) => !selectedSet || item.card.set_name === selectedSet)
      .filter((item) => !selectedRarity || item.card.rarity === selectedRarity)
      .filter((item) => {
        if (!selectedColor) return true;
        const colors = item.card.color
          ? Array.isArray(item.card.color)
            ? item.card.color
            : [item.card.color]
          : [];
        if (selectedColor === 'Colorless') return colors.length === 0;
        return colors.includes(selectedColor);
      })
      .filter((item) => {
        if (!selectedCategory) return true;
        const isPromo = item.card.promo === '1' || item.card.promo === 1;
        const cat = isPromo ? 'Promo' : (item.card.type || '') === 'Rune' ? 'Rune' : 'Regular';
        return cat === selectedCategory;
      })
      .filter(
        (item) =>
          !searchText ||
          item.card.name.toLowerCase().includes(searchText.toLowerCase()) ||
          item.card.id.toLowerCase().includes(searchText.toLowerCase())
      )
      .filter((item) => {
        const price = getCardPrice(item.card);
        const min = parseFloat(priceMin);
        const max = parseFloat(priceMax);
        if (!isNaN(min) && price < min) return false;
        if (!isNaN(max) && price > max) return false;
        return true;
      })
      .sort((a, b) => {
        const priceA = getCardPrice(a.card);
        const priceB = getCardPrice(b.card);
        const totalA = priceA * a.quantity;
        const totalB = priceB * b.quantity;
        if (sortKey === 'value_desc') return totalB - totalA;
        if (sortKey === 'value_asc') return totalA - totalB;
        if (sortKey === 'qty_desc') return b.quantity - a.quantity;
        if (sortKey === 'price_desc') return priceB - priceA;
        if (sortKey === 'name_asc') return a.card.name.localeCompare(b.card.name);
        if (sortKey === 'rarity_desc')
          return (RARITY_SORT_ORDER[b.card.rarity] || 0) - (RARITY_SORT_ORDER[a.card.rarity] || 0);
        return 0;
      });
  };

  const getCardPrice = useCallback((card) => {
    const p = parseFloat(card.price || 0);
    return p > 0 ? p : parseFloat(card.foilPrice || 0);
  }, []);

  const buildExportCSV = (cards) => {
    const header = 'ID,Name,Set,Rarity,Quantity,Unit Price,Total Value';
    const rows = cards.map((item) => {
      const price = getCardPrice(item.card);
      return `${item.card.id},"${item.card.name}",${item.card.set_name},${item.card.rarity},${item.quantity},${price.toFixed(2)},${(price * item.quantity).toFixed(2)}`;
    });
    return [header, ...rows].join('\n');
  };

  const buildExportText = (cards) => {
    const lines = cards.map((item) => {
      const price = getCardPrice(item.card);
      return `${item.quantity}× ${item.card.name} (${item.card.set_name} - ${item.card.rarity}) — $${(price * item.quantity).toFixed(2)}`;
    });
    const totalVal = cards.reduce((sum, item) => sum + getCardPrice(item.card) * item.quantity, 0);
    return `CardCote Collection\n${cards.length} unique cards • $${totalVal.toFixed(2)}\n\n${lines.join('\n')}`;
  };

  const handleExport = async (format) => {
    const cards = getCollectionCards();
    const content = format === 'csv' ? buildExportCSV(cards) : buildExportText(cards);

    if (format === 'copy') {
      try {
        await Clipboard.setStringAsync(content);
        setExportFeedback('Copied!');
        if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
        exportTimerRef.current = setTimeout(() => {
          setExportFeedback(null);
          setShowExportModal(false);
        }, 1000);
      } catch {
        await Share.share({ message: content });
        setShowExportModal(false);
      }
    } else {
      try {
        await Share.share({
          message: content,
          title: `CardCote Collection (${format.toUpperCase()})`,
        });
        setShowExportModal(false);
      } catch {
        // User cancelled share
      }
    }
  };

  const handleSavePurchasePrice = useCallback(async (cardId, value) => {
    if (value !== null) {
      await setPurchasePrice(cardId, value);
      setPurchasePrices((prev) => ({ ...prev, [cardId]: value }));
    } else {
      await setPurchasePrice(cardId, null);
      setPurchasePrices((prev) => {
        const updated = { ...prev };
        delete updated[cardId];
        return updated;
      });
    }
  }, []);

  const totalPurchaseValue = Object.entries(purchasePrices).reduce((sum, [cardId, buyPrice]) => {
    const qty = collection[cardId] || 0;
    return sum + buyPrice * qty;
  }, 0);
  const totalPL = totalValue - totalPurchaseValue;
  const totalPLPct = totalPurchaseValue > 0 ? (totalPL / totalPurchaseValue) * 100 : 0;

  const insightsData = useMemo(() => {
    const collectionIds = Object.keys(collection);
    if (collectionIds.length === 0 || allCards.length === 0) {
      return { mostValuable: null, gainers: [], losers: [], valueBySet: [], valueByRarity: [] };
    }

    const cardValues = [];
    const setValues = {};
    const rarityValues = {};

    for (const card of allCards) {
      const qty = collection[card.id];
      if (!qty) continue;
      const rawP = parseFloat(card.price || 0);
      const unitPrice = rawP > 0 ? rawP : parseFloat(card.foilPrice || 0);
      const totalVal = unitPrice * qty;

      cardValues.push({ id: card.id, name: card.name, qty, unitPrice, totalVal });

      const setName = card.set_name || 'Unknown';
      setValues[setName] = (setValues[setName] || 0) + totalVal;

      const rarity = card.rarity || 'Unknown';
      rarityValues[rarity] = (rarityValues[rarity] || 0) + totalVal;
    }

    const sorted = [...cardValues].sort((a, b) => b.totalVal - a.totalVal);
    const mostValuable = sorted[0] || null;

    const withPL = cardValues
      .filter((cv) => purchasePrices[cv.id] != null)
      .map((cv) => {
        const buyPrice = purchasePrices[cv.id] * cv.qty;
        const profit = cv.totalVal - buyPrice;
        return { ...cv, profit };
      });
    const gainers = [...withPL]
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 5)
      .filter((g) => g.profit > 0);
    const losers = [...withPL]
      .sort((a, b) => a.profit - b.profit)
      .slice(0, 5)
      .filter((l) => l.profit < 0);

    const totalPortfolio = Object.values(setValues).reduce((s, v) => s + v, 0) || 1;
    const valueBySet = Object.entries(setValues)
      .map(([name, val]) => ({ name, value: val, pct: (val / totalPortfolio) * 100 }))
      .sort((a, b) => b.value - a.value);

    const valueByRarity = Object.entries(rarityValues)
      .map(([name, val]) => ({ name, value: val, pct: (val / totalPortfolio) * 100 }))
      .sort((a, b) => b.value - a.value);

    return { mostValuable, gainers, losers, valueBySet, valueByRarity };
  }, [allCards, collection, purchasePrices]);

  // --- renderItem callbacks (useCallback = évite de recréer la fonction à chaque rendu) ---
  // IMPORTANT : placés AVANT les early returns pour respecter les règles des hooks React
  const renderGridItem = useCallback(
    ({ item }) => (
      <CollectionCardGridItem
        item={item}
        onPress={() => navigation.navigate(ROUTES.CARD_DETAIL, { card: item.card })}
        onQuantityChange={handleQuantityChange}
        getCardPrice={getCardPrice}
        showPLPanel={showPLPanel}
        editingPLCardId={editingPLCardId}
        setEditingPLCardId={setEditingPLCardId}
        editingPLValue={editingPLValue}
        setEditingPLValue={setEditingPLValue}
        purchasePrices={purchasePrices}
        onSavePurchasePrice={handleSavePurchasePrice}
      />
    ),
    [
      navigation,
      handleQuantityChange,
      getCardPrice,
      showPLPanel,
      editingPLCardId,
      editingPLValue,
      purchasePrices,
      handleSavePurchasePrice,
    ]
  );

  const renderGrid4Item = useCallback(
    ({ item }) => (
      <CollectionCardGrid4Item
        item={item}
        onPress={() => navigation.navigate(ROUTES.CARD_DETAIL, { card: item.card })}
        onQuantityChange={handleQuantityChange}
        getCardPrice={getCardPrice}
        showPLPanel={showPLPanel}
        editingPLCardId={editingPLCardId}
        setEditingPLCardId={setEditingPLCardId}
        editingPLValue={editingPLValue}
        setEditingPLValue={setEditingPLValue}
        purchasePrices={purchasePrices}
        onSavePurchasePrice={handleSavePurchasePrice}
      />
    ),
    [
      navigation,
      handleQuantityChange,
      getCardPrice,
      showPLPanel,
      editingPLCardId,
      editingPLValue,
      purchasePrices,
      handleSavePurchasePrice,
    ]
  );

  const renderListItem = useCallback(
    ({ item }) => (
      <CollectionCardListItem
        item={item}
        onPress={() => navigation.navigate(ROUTES.CARD_DETAIL, { card: item.card })}
        onQuantityChange={handleQuantityChange}
        getCardPrice={getCardPrice}
        showPLPanel={showPLPanel}
        editingPLCardId={editingPLCardId}
        setEditingPLCardId={setEditingPLCardId}
        editingPLValue={editingPLValue}
        setEditingPLValue={setEditingPLValue}
        purchasePrices={purchasePrices}
        onSavePurchasePrice={handleSavePurchasePrice}
      />
    ),
    [
      navigation,
      handleQuantityChange,
      getCardPrice,
      showPLPanel,
      editingPLCardId,
      editingPLValue,
      purchasePrices,
      handleSavePurchasePrice,
    ]
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (collectionError && !loading) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <MaterialCommunityIcons name="wifi-off" size={48} color={COLORS.gray} />
        <Text style={styles.errorText}>{collectionError}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={loadCollectionData}
          accessibilityLabel="Retry loading collection"
          accessibilityRole="button"
        >
          <Text style={styles.retryBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hasPriceFilter = priceMin !== '' || priceMax !== '';
  const activeFiltersCount = [
    selectedSet,
    selectedRarity,
    selectedColor,
    selectedCategory,
    hasPriceFilter,
  ].filter(Boolean).length;
  const availableSets = [
    ...new Set(allCards.map((c) => c.set_name).filter((v) => v && v.trim())),
  ].sort();

  const clearAllFilters = () => {
    setSelectedSet(null);
    setSelectedRarity(null);
    setSelectedColor(null);
    setSelectedCategory(null);
    setPriceMin('');
    setPriceMax('');
  };

  const collectionCards = getCollectionCards();

  const EmptyCollection = () => (
    <View style={styles.emptyCollectionContainer}>
      <MaterialCommunityIcons
        name="cards-outline"
        size={64}
        color={COLORS.gray}
        style={{ opacity: 0.6 }}
      />
      <Text style={styles.emptyCollectionTitle}>Your collection is empty</Text>
      <Text style={styles.emptyCollectionSubtitle}>
        Start by exploring cards and adding them to your collection.
      </Text>
      <TouchableOpacity
        style={styles.emptyExploreBtn}
        onPress={() => navigation.getParent()?.navigate(ROUTES.CARDS)}
        activeOpacity={0.8}
        accessibilityLabel="Explore Cards"
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="magnify" size={18} color={COLORS.white} />
        <Text style={styles.emptyExploreBtnText}>Explore Cards</Text>
      </TouchableOpacity>
    </View>
  );

  const ListHeader = () => (
    <View>
      <View style={styles.header}>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Estimated Value</Text>
            <Text style={styles.statValueAccent}>${totalValue.toFixed(2)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Total Cards</Text>
            <Text style={styles.statValue}>{stats.totalCards}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Unique Cards</Text>
            <Text style={styles.statValue}>{stats.uniqueCards}</Text>
          </View>
        </View>
      </View>

      <CollectionStatsCarousel
        stats={stats}
        activeSlide={activeSlide}
        setActiveSlide={setActiveSlide}
        selectedSet={selectedSet}
        setSelectedSet={setSelectedSet}
        selectedRarity={selectedRarity}
        setSelectedRarity={setSelectedRarity}
        selectedColor={selectedColor}
        setSelectedColor={setSelectedColor}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        fullSetMode={fullSetMode}
        setFullSetMode={setFullSetMode}
      />

      {portfolioHistory.length >= 2 && (
        <PremiumGate feature="Value History — 7d / 30d / All" overlay={true}>
          <PortfolioValueChart
            portfolioHistory={portfolioHistory}
            historyPeriod={historyPeriod}
            setHistoryPeriod={setHistoryPeriod}
          />
        </PremiumGate>
      )}

      <PremiumGate
        feature="P&L Tracker — Purchase price and real profit"
        fallback={
          <View style={styles.plTeaser}>
            <View style={styles.plTeaserHeader}>
              <MaterialCommunityIcons name="chart-line" size={20} color={COLORS.accent} />
              <Text style={styles.plTeaserTitle}>P&L Tracker</Text>
              <View style={styles.plTeaserBadge}>
                <MaterialCommunityIcons name="crown" size={12} color="#ffd700" />
                <Text style={styles.plTeaserBadgeText}>Premium</Text>
              </View>
            </View>
            <View style={styles.plTeaserStats}>
              <View style={styles.plTeaserStat}>
                <Text style={styles.plTeaserStatLabel}>Invested</Text>
                <Text style={styles.plTeaserStatValue}>$—</Text>
              </View>
              <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.gray} />
              <View style={styles.plTeaserStat}>
                <Text style={styles.plTeaserStatLabel}>Worth</Text>
                <Text style={styles.plTeaserStatValue}>${totalValue.toFixed(0)}</Text>
              </View>
              <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.gray} />
              <View style={styles.plTeaserStat}>
                <Text style={styles.plTeaserStatLabel}>Profit</Text>
                <Text style={[styles.plTeaserStatValue, { color: COLORS.success }]}>+$?</Text>
              </View>
            </View>
            <Text style={styles.plTeaserHint}>Unlock Premium to track your real profits</Text>
          </View>
        }
      >
        <PLTrackerPanel
          totalPurchaseValue={totalPurchaseValue}
          totalValue={totalValue}
          totalPL={totalPL}
          totalPLPct={totalPLPct}
          showPLPanel={showPLPanel}
          setShowPLPanel={setShowPLPanel}
        />
      </PremiumGate>

      <PremiumGate feature="Portfolio Insights — Advanced analytics" overlay={true}>
        <PortfolioInsights
          insightsData={insightsData}
          showInsights={showInsights}
          setShowInsights={setShowInsights}
        />
      </PremiumGate>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Your Cards</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.exportBtn}
            onPress={() => setShowExportModal(true)}
            accessibilityLabel="Export collection"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="export-variant" size={18} color={COLORS.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
            accessibilityLabel="Add card to collection"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="plus" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sortContainer}>
        <TouchableOpacity
          style={styles.sortSelector}
          onPress={() => setShowSortDropdown(!showSortDropdown)}
          accessibilityLabel="Sort by"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="swap-vertical" size={16} color={COLORS.accent} />
          <Text style={styles.sortLabel}>Sort by: </Text>
          <Text style={styles.sortValue}>{SORT_OPTIONS.find((o) => o.key === sortKey)?.label}</Text>
          <MaterialCommunityIcons
            name={showSortDropdown ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={COLORS.gray}
          />
        </TouchableOpacity>
        {showSortDropdown && (
          <View style={styles.sortDropdown}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.sortOption, sortKey === opt.key && styles.sortOptionActive]}
                onPress={() => {
                  setSortKey(opt.key);
                  setShowSortDropdown(false);
                }}
                accessibilityLabel={opt.label}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.sortOptionText,
                    sortKey === opt.key && styles.sortOptionTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search cards..."
          placeholderTextColor={COLORS.gray}
          value={searchText}
          onChangeText={setSearchText}
          accessibilityLabel="Search collection"
          accessibilityRole="search"
        />
      </View>

      <View style={styles.colFilterBar}>
        <TouchableOpacity
          style={[styles.colFilterToggleBtn, showFilters && styles.colFilterToggleBtnActive]}
          onPress={() => setShowFilters(!showFilters)}
          accessibilityLabel="Toggle filters"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name="tune-variant"
            size={14}
            color={showFilters ? COLORS.accent : COLORS.white}
          />
          <Text style={[styles.colFilterToggleText, showFilters && { color: COLORS.accent }]}>
            Filters
          </Text>
          {activeFiltersCount > 0 && (
            <View style={styles.colFilterBadge}>
              <Text style={styles.colFilterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        {activeFiltersCount > 0 && (
          <TouchableOpacity
            onPress={clearAllFilters}
            style={{ marginRight: 10 }}
            accessibilityLabel="Clear all filters"
            accessibilityRole="button"
          >
            <Text style={styles.colClearAllText}>Clear all</Text>
          </TouchableOpacity>
        )}
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('grid')}
            accessibilityLabel="Grid 2 columns"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="view-grid"
              size={16}
              color={viewMode === 'grid' ? COLORS.white : COLORS.gray}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'grid4' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('grid4')}
            accessibilityLabel="Grid 4 columns"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="view-module"
              size={16}
              color={viewMode === 'grid4' ? COLORS.white : COLORS.gray}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'list' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('list')}
            accessibilityLabel="List view"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="view-list"
              size={16}
              color={viewMode === 'list' ? COLORS.white : COLORS.gray}
            />
          </TouchableOpacity>
        </View>
      </View>

      {showFilters && (
        <View style={styles.colFilterPanel}>
          <View style={styles.colFilterGroup}>
            <Text style={styles.colFilterGroupLabel}>SET</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.colChipRow}>
                {availableSets.map((set) => (
                  <TouchableOpacity
                    key={set}
                    style={[styles.colChip, selectedSet === set && styles.colChipActive]}
                    onPress={() => setSelectedSet(selectedSet === set ? null : set)}
                    accessibilityLabel={`Filter by set ${set}`}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[styles.colChipText, selectedSet === set && styles.colChipTextActive]}
                    >
                      {set}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.colFilterGroup}>
            <Text style={styles.colFilterGroupLabel}>RARITY</Text>
            <View style={styles.colChipRowWrap}>
              {RARITY_ORDER.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.colChip,
                    selectedRarity === r && {
                      backgroundColor: (RARITY_COLORS[r] || COLORS.accent) + '30',
                      borderColor: RARITY_COLORS[r] || COLORS.accent,
                    },
                  ]}
                  onPress={() => setSelectedRarity(selectedRarity === r ? null : r)}
                  accessibilityLabel={`Filter by rarity ${r}`}
                  accessibilityRole="button"
                >
                  <SvgIcon uri={RARITY_ICONS[r]} width={14} height={14} />
                  <Text
                    style={[
                      styles.colChipText,
                      selectedRarity === r && {
                        color: RARITY_COLORS[r] || COLORS.accent,
                        fontWeight: '700',
                      },
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.colFilterGroup}>
            <Text style={styles.colFilterGroupLabel}>COLOR</Text>
            <View style={styles.colColorRow}>
              {COLOR_ORDER.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colColorChip, selectedColor === c && styles.colColorChipActive]}
                  onPress={() => setSelectedColor(selectedColor === c ? null : c)}
                  accessibilityLabel={`Filter by color ${c}`}
                  accessibilityRole="button"
                >
                  <Image
                    source={{ uri: COLOR_ICONS[c] }}
                    style={{ width: 28, height: 28 }}
                    contentFit="contain"
                    cachePolicy="memory-disk"
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.colFilterGroup}>
            <Text style={styles.colFilterGroupLabel}>CATEGORY</Text>
            <View style={styles.colChipRowWrap}>
              {CATEGORY_ORDER.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.colChip, selectedCategory === cat && styles.colChipActive]}
                  onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                  accessibilityLabel={`Filter by category ${cat}`}
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.colChipText,
                      selectedCategory === cat && styles.colChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.colFilterGroup, { marginBottom: 0 }]}>
            <View style={styles.colPriceRangeHeader}>
              <Text style={styles.colFilterGroupLabel}>PRICE ($)</Text>
              {hasPriceFilter && (
                <TouchableOpacity
                  onPress={() => {
                    setPriceMin('');
                    setPriceMax('');
                  }}
                  style={styles.colPriceResetBtn}
                  accessibilityLabel="Reset price filter"
                  accessibilityRole="button"
                >
                  <MaterialCommunityIcons name="close" size={12} color={COLORS.gray} />
                  <Text style={styles.colPriceResetText}>Reset</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.colPriceRangeRow}>
              <View
                style={[
                  styles.colPriceInputWrap,
                  priceMin !== '' && styles.colPriceInputWrapActive,
                ]}
              >
                <Text style={styles.colPriceInputPrefix}>$</Text>
                <TextInput
                  style={styles.colPriceInput}
                  placeholder="Min"
                  placeholderTextColor={COLORS.gray}
                  keyboardType="numeric"
                  value={priceMin}
                  onChangeText={setPriceMin}
                />
              </View>
              <Text style={styles.colPriceRangeSep}>—</Text>
              <View
                style={[
                  styles.colPriceInputWrap,
                  priceMax !== '' && styles.colPriceInputWrapActive,
                ]}
              >
                <Text style={styles.colPriceInputPrefix}>$</Text>
                <TextInput
                  style={styles.colPriceInput}
                  placeholder="Max"
                  placeholderTextColor={COLORS.gray}
                  keyboardType="numeric"
                  value={priceMax}
                  onChangeText={setPriceMax}
                />
              </View>
            </View>
            {hasPriceFilter && (
              <Text style={styles.colPriceRangeHint}>
                {priceMin && priceMax
                  ? `$${priceMin} — $${priceMax}`
                  : priceMin
                    ? `≥ $${priceMin}`
                    : `≤ $${priceMax}`}
                {' · '}
                {collectionCards.length} result{collectionCards.length !== 1 ? 's' : ''}
              </Text>
            )}
          </View>
        </View>
      )}

      {!showFilters && activeFiltersCount > 0 && (
        <View style={styles.colActiveChipsRow}>
          {selectedSet && (
            <TouchableOpacity
              style={styles.colActiveChip}
              onPress={() => setSelectedSet(null)}
              accessibilityLabel={`Remove set filter ${selectedSet}`}
              accessibilityRole="button"
            >
              <Text style={styles.colActiveChipText}>{selectedSet}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {selectedRarity && (
            <TouchableOpacity
              style={styles.colActiveChip}
              onPress={() => setSelectedRarity(null)}
              accessibilityLabel={`Remove rarity filter ${selectedRarity}`}
              accessibilityRole="button"
            >
              <SvgIcon uri={RARITY_ICONS[selectedRarity]} width={12} height={12} />
              <Text style={styles.colActiveChipText}>{selectedRarity}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {selectedColor && (
            <TouchableOpacity
              style={styles.colActiveChip}
              onPress={() => setSelectedColor(null)}
              accessibilityLabel={`Remove color filter ${selectedColor}`}
              accessibilityRole="button"
            >
              <Image
                source={{ uri: COLOR_ICONS[selectedColor] }}
                style={{ width: 14, height: 14 }}
                contentFit="contain"
                cachePolicy="memory-disk"
              />
              <Text style={styles.colActiveChipText}>{selectedColor}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {selectedCategory && (
            <TouchableOpacity
              style={styles.colActiveChip}
              onPress={() => setSelectedCategory(null)}
              accessibilityLabel={`Remove category filter ${selectedCategory}`}
              accessibilityRole="button"
            >
              <Text style={styles.colActiveChipText}>{selectedCategory}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {hasPriceFilter && (
            <TouchableOpacity
              style={styles.colActiveChip}
              onPress={() => {
                setPriceMin('');
                setPriceMax('');
              }}
              accessibilityLabel="Remove price filter"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="currency-usd" size={12} color={COLORS.accent} />
              <Text style={styles.colActiveChipText}>
                {priceMin && priceMax
                  ? `$${priceMin}-$${priceMax}`
                  : priceMin
                    ? `≥$${priceMin}`
                    : `≤$${priceMax}`}
              </Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {viewMode === 'grid' && (
        <FlatList
          key="grid2"
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
          data={collectionCards}
          extraData={[showPLPanel, purchasePrices, editingPLCardId, collection]}
          keyExtractor={(item) => item.cardId}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          ListHeaderComponent={ListHeader()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
              progressBackgroundColor={COLORS.card}
            />
          }
          renderItem={renderGridItem}
          ListEmptyComponent={<EmptyCollection />}
        />
      )}

      {viewMode === 'grid4' && (
        <FlatList
          key="grid4"
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
          data={collectionCards}
          extraData={[showPLPanel, purchasePrices, editingPLCardId, collection]}
          keyExtractor={(item) => item.cardId}
          numColumns={4}
          columnWrapperStyle={styles.grid4Row}
          ListHeaderComponent={ListHeader()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
              progressBackgroundColor={COLORS.card}
            />
          }
          renderItem={renderGrid4Item}
          ListEmptyComponent={<EmptyCollection />}
        />
      )}

      {viewMode === 'list' && (
        <FlatList
          key="list"
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
          data={collectionCards}
          extraData={[showPLPanel, purchasePrices, editingPLCardId, collection]}
          keyExtractor={(item) => item.cardId}
          ListHeaderComponent={ListHeader()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
              progressBackgroundColor={COLORS.card}
            />
          }
          renderItem={renderListItem}
          ListEmptyComponent={<EmptyCollection />}
        />
      )}

      <ExportModal
        visible={showExportModal}
        onClose={() => setShowExportModal(false)}
        collectionCards={collectionCards}
        totalValue={totalValue}
        onExport={handleExport}
        exportFeedback={exportFeedback}
      />

      <AddCardModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        allCards={allCards}
        searchText={searchText}
        setSearchText={setSearchText}
        onSelectCard={handleAddCard}
      />

      <QuantityModal
        visible={showQuantityModal}
        onClose={() => setShowQuantityModal(false)}
        cardName={addCardTarget?.name}
        quantityInput={addQuantityInput}
        setQuantityInput={setAddQuantityInput}
        onConfirm={handleConfirmAdd}
      />

      <PremiumUpsellModal visible={showUpsell} onClose={() => setShowUpsell(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: SIZES.xl,
  },
  header: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: SIZES.sm,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValueAccent: {
    color: COLORS.accent,
    fontSize: FONTS.title,
    fontWeight: '700',
  },
  statLabel: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginBottom: SIZES.xs,
  },
  statValue: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: '700',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SIZES.sm,
  },
  exportBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    paddingHorizontal: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    gap: SIZES.sm,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
    paddingVertical: SIZES.md,
  },
  sortContainer: {
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
  },
  sortSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    gap: SIZES.sm,
  },
  sortLabel: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  sortValue: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  sortDropdown: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    marginTop: SIZES.sm,
    overflow: 'hidden',
  },
  sortOption: {
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkGray,
  },
  sortOptionActive: {
    backgroundColor: 'rgba(233,69,96,0.1)',
  },
  sortOptionText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
  },
  sortOptionTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  colFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.sm,
    gap: SIZES.sm,
  },
  colFilterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    gap: SIZES.xs,
  },
  colFilterToggleBtnActive: {
    backgroundColor: 'rgba(233,69,96,0.1)',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  colFilterToggleText: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  colFilterBadge: {
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.sm,
    paddingVertical: 1,
    minWidth: 24,
    alignItems: 'center',
  },
  colFilterBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  colClearAllText: {
    color: COLORS.accent,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  colFilterPanel: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.lg,
    borderCurve: 'continuous',
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    padding: SIZES.lg,
  },
  colFilterGroup: {
    marginBottom: SIZES.lg,
  },
  colFilterGroupLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: SIZES.sm,
  },
  colChipRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
    paddingVertical: SIZES.sm,
  },
  colChipRowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
  },
  colChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    backgroundColor: COLORS.darkGray,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.darkGray,
    gap: SIZES.xs,
  },
  colChipActive: {
    backgroundColor: 'rgba(233,69,96,0.2)',
    borderColor: COLORS.accent,
  },
  colChipText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  colChipTextActive: {
    color: COLORS.accent,
    fontWeight: '700',
  },
  colColorRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
    flexWrap: 'wrap',
  },
  colColorChip: {
    width: 42,
    height: 42,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: COLORS.darkGray,
    overflow: 'hidden',
    backgroundColor: COLORS.darkGray,
  },
  colColorChipActive: {
    borderColor: COLORS.accent,
    borderWidth: 3,
  },
  colPriceRangeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  colPriceResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.xs,
  },
  colPriceResetText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  colPriceRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  colPriceInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.sm,
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.darkGray,
  },
  colPriceInputWrapActive: {
    borderColor: COLORS.accent,
  },
  colPriceInputPrefix: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginRight: 2,
  },
  colPriceInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.small,
    paddingVertical: SIZES.sm,
  },
  colPriceRangeSep: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  colPriceRangeHint: {
    color: COLORS.gray,
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: SIZES.xs,
  },
  colActiveChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
  },
  colActiveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xs,
    backgroundColor: 'rgba(233,69,96,0.2)',
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.accent,
    gap: SIZES.xs,
  },
  colActiveChipText: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  viewToggle: {
    flexDirection: 'row',
    gap: SIZES.xs,
  },
  viewToggleBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: COLORS.darkGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewToggleBtnActive: {
    backgroundColor: COLORS.accent,
  },
  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    gap: SIZES.sm,
  },
  grid4Row: {
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    gap: SIZES.sm,
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    marginVertical: SIZES.md,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    marginTop: SIZES.md,
  },
  retryBtnText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  emptyCollectionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    minHeight: 400,
  },
  emptyCollectionTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: '700',
    marginTop: SIZES.lg,
    marginBottom: SIZES.sm,
  },
  emptyCollectionSubtitle: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textAlign: 'center',
    marginBottom: SIZES.lg,
  },
  emptyExploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    gap: SIZES.sm,
  },
  emptyExploreBtnText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  plTeaser: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  plTeaserHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  plTeaserTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '700',
  },
  plTeaserBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    gap: 2,
  },
  plTeaserBadgeText: {
    color: '#ffd700',
    fontSize: 11,
    fontWeight: '700',
  },
  plTeaserStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingVertical: SIZES.sm,
  },
  plTeaserStat: {
    alignItems: 'center',
    gap: SIZES.xs,
  },
  plTeaserStatLabel: {
    color: COLORS.gray,
    fontSize: 11,
  },
  plTeaserStatValue: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '700',
  },
  plTeaserHint: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginTop: SIZES.md,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default CollectionScreen;
