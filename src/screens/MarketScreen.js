import { ROUTES } from '../constants/routes';
import { error } from '../utils/logger';
import { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  FlatList,
  SectionList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import {
  RARITY_COLORS,
  RARITY_ICONS,
  COLOR_ICONS,
  COLOR_ORDER,
  RARITY_ORDER,
  SET_ORDER,
} from '../constants/cardConstants';
import { fetchAllCards } from '../services/api';
import { getCollection, getWatchlist, toggleWatchlistCard } from '../services/storage';
import TopMoversCarousel from '../components/TopMoversCarousel';
import ExpandedPriceChart from '../components/ExpandedPriceChart';
import SvgIcon from '../components/SvgIcon';
import { useCurrency } from '../contexts/CurrencyContext';
import { usePremium } from '../contexts/PremiumContext';

const getRarityColor = (rarity) => {
  return (RARITY_COLORS[rarity] || RARITY_COLORS.Common) + '30';
};

const getRarityTextColor = (rarity) => {
  return RARITY_COLORS[rarity] || RARITY_COLORS.Common;
};

const MarketScreen = ({ navigation }) => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [marketError, setMarketError] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);
  const hasLoadedRef = useRef(false);
  const { currency } = useCurrency();
  const { isPremium } = usePremium();

  // Cleanup timer on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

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
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('desc');
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const searchInputRef = useRef(null);

  // Filters
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSet, setSelectedSet] = useState(null);
  const [selectedRarity, setSelectedRarity] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [collection, setCollection] = useState({});

  // F23 — Group by Set
  const [groupBySet, setGroupBySet] = useState(false);
  const [collapsedSets, setCollapsedSets] = useState({});

  // F24 — Delta mode ($ or %)
  const [deltaMode, setDeltaMode] = useState('$'); // '$' or '%'

  // F25 — Watchlist
  const [watchlist, setWatchlist] = useState([]);
  const [onlyWatchlist, setOnlyWatchlist] = useState(false);

  // Memoized Set for O(1) watchlist lookups (instead of array.includes which is O(n))
  const watchlistSet = useMemo(() => new Set(watchlist), [watchlist]);

  // Extracted unique sets from data
  const [availableSets, setAvailableSets] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadCards();
      loadCollection();
      loadWatchlist();
    }, [])
  );

  const loadCollection = async () => {
    const col = await getCollection();
    setCollection(col);
  };

  const loadWatchlist = async () => {
    const wl = await getWatchlist();
    setWatchlist(wl);
  };

  const handleToggleWatchlist = async (cardId) => {
    const updated = await toggleWatchlistCard(cardId);
    setWatchlist(updated);
    const isNowWatchlisted = updated.includes(cardId);
    setToastMessage(isNowWatchlisted ? 'Added to Watchlist' : 'Removed from Watchlist');
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2000);
  };

  const loadCards = async (showSpinner = true) => {
    try {
      // Ne montrer le spinner que lors du tout premier chargement
      if (showSpinner && !hasLoadedRef.current) {
        setLoading(true);
      }
      setMarketError(null);
      const data = await fetchAllCards();
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => {
            const setA = SET_ORDER[a.set_name] ?? 99;
            const setB = SET_ORDER[b.set_name] ?? 99;
            if (setA !== setB) return setA - setB;
            const numA = parseInt((a.id || '').replace(/[^0-9]/g, '')) || 0;
            const numB = parseInt((b.id || '').replace(/[^0-9]/g, '')) || 0;
            return numB - numA;
          })
        : [];
      setCards(sorted);

      // Extract unique sets
      const sets = [...new Set(sorted.map((c) => c.set_name).filter(Boolean))];
      sets.sort((a, b) => (SET_ORDER[a] ?? 99) - (SET_ORDER[b] ?? 99));
      setAvailableSets(sets);
      hasLoadedRef.current = true;
    } catch (err) {
      error('Market', 'Error loading cards', err);
      setMarketError('Unable to load market data. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      const data = await fetchAllCards(true);
      const sorted = Array.isArray(data)
        ? [...data].sort((a, b) => {
            const setA = SET_ORDER[a.set_name] ?? 99;
            const setB = SET_ORDER[b.set_name] ?? 99;
            if (setA !== setB) return setA - setB;
            const numA = parseInt((a.id || '').replace(/[^0-9]/g, '')) || 0;
            const numB = parseInt((b.id || '').replace(/[^0-9]/g, '')) || 0;
            return numB - numA;
          })
        : [];
      setCards(sorted);
      await loadCollection();
      await loadWatchlist();
    } catch (err) {
      error('Market', 'Error refreshing cards', err);
    } finally {
      setRefreshing(false);
    }
  };

  const topMovers = useMemo(() => {
    if (!cards.length) return [];
    const sorted = [...cards]
      .filter((card) => card.delta7dPrice || card.delta7dPriceFoil)
      .sort((a, b) => {
        const aDelta = parseFloat(a.delta7dPrice || 0) || parseFloat(a.delta7dPriceFoil || 0);
        const bDelta = parseFloat(b.delta7dPrice || 0) || parseFloat(b.delta7dPriceFoil || 0);
        return bDelta - aDelta;
      });
    return sorted.slice(0, 10);
  }, [cards]);

  const latestCards = useMemo(() => {
    if (!cards.length) return [];
    return cards.slice(0, 10);
  }, [cards]);

  const handleCardPress = (card) => {
    navigation.navigate(ROUTES.CARD_DETAIL, { card });
  };

  const handleRowPress = (cardId) => {
    setExpandedCardId((prev) => (prev === cardId ? null : cardId));
  };

  const priceField = currency === 'EUR' ? 'cmPrice' : 'price';
  const deltaField = currency === 'EUR' ? 'cmDelta7dPrice' : 'delta7dPrice';

  const tableData = useMemo(
    () =>
      cards.map((card) => {
        const rawPrice = parseFloat(card[priceField] || 0);
        const foilPrice =
          currency === 'EUR' ? parseFloat(card.cmFoilPrice || 0) : parseFloat(card.foilPrice || 0);
        const displayPrice = rawPrice > 0 ? rawPrice : foilPrice;

        const rawDelta24h =
          currency === 'EUR'
            ? parseFloat(card.cmDeltaPrice || 0)
            : parseFloat(card.deltaPrice || 0);
        const delta24h = rawDelta24h !== 0 ? rawDelta24h : parseFloat(card.deltaFoilPrice || 0);

        const rawDelta7d = parseFloat(card[deltaField] || 0);
        const delta7d = rawDelta7d !== 0 ? rawDelta7d : parseFloat(card.delta7dPriceFoil || 0);

        // Compute percent deltas
        const prevPrice24h = displayPrice - delta24h;
        const prevPrice7d = displayPrice - delta7d;
        const delta24hPct = prevPrice24h !== 0 ? (delta24h / prevPrice24h) * 100 : 0;
        const delta7dPct = prevPrice7d !== 0 ? (delta7d / prevPrice7d) * 100 : 0;

        return {
          id: card.id,
          name: card.name,
          rarity: card.rarity,
          set_name: card.set_name,
          color: card.color,
          price: displayPrice,
          delta24h,
          delta7d,
          delta24hPct,
          delta7dPct,
          owned: collection[card.id] || 0,
          isWatchlisted: watchlistSet.has(card.id),
          card,
        };
      }),
    [cards, currency, priceField, deltaField, collection, watchlistSet]
  );

  // Tri cliquable sur colonnes
  const sortedData = useMemo(() => {
    if (sortColumn === null) return tableData;
    return [...tableData].sort((a, b) => {
      const dir = sortDirection === 'asc' ? 1 : -1;
      if (sortColumn === 'name') return dir * a.name.localeCompare(b.name);
      if (sortColumn === 'rarity') {
        const rarityOrd = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Showcase: 4, Promo: 5 };
        return dir * ((rarityOrd[a.rarity] || 0) - (rarityOrd[b.rarity] || 0));
      }
      return dir * ((a[sortColumn] || 0) - (b[sortColumn] || 0));
    });
  }, [tableData, sortColumn, sortDirection]);

  // Filtrage : recherche + set + rarity + color + onlyOwned + watchlist
  const filteredData = useMemo(() => {
    let result = sortedData;
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      result = result.filter(
        (item) => item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)
      );
    }
    if (selectedSet) {
      result = result.filter((item) => item.set_name === selectedSet);
    }
    if (selectedRarity) {
      result = result.filter((item) => item.rarity === selectedRarity);
    }
    if (selectedColor) {
      result = result.filter((item) => {
        const colors = item.color;
        if (!colors) return false;
        if (Array.isArray(colors)) return colors.includes(selectedColor);
        return colors === selectedColor;
      });
    }
    // C6 — Price range filter
    const minVal = parseFloat(priceMin);
    const maxVal = parseFloat(priceMax);
    if (!isNaN(minVal)) {
      result = result.filter((item) => item.price >= minVal);
    }
    if (!isNaN(maxVal)) {
      result = result.filter((item) => item.price <= maxVal);
    }
    if (onlyOwned) {
      result = result.filter((item) => item.owned > 0);
    }
    if (onlyWatchlist) {
      result = result.filter((item) => item.isWatchlisted);
    }
    return result;
  }, [
    sortedData,
    searchText,
    selectedSet,
    selectedRarity,
    selectedColor,
    priceMin,
    priceMax,
    onlyOwned,
    onlyWatchlist,
  ]);

  // Portfolio value (only owned cards in current filtered view)
  const portfolioValue = onlyOwned
    ? filteredData.reduce((sum, item) => sum + item.price * item.owned, 0)
    : 0;
  const portfolioCards = onlyOwned ? filteredData.reduce((sum, item) => sum + item.owned, 0) : 0;

  // F23 — Build sections for group by set
  const buildSections = () => {
    const setMap = {};
    filteredData.forEach((item) => {
      const setName = item.set_name || 'Unknown';
      if (!setMap[setName]) setMap[setName] = [];
      setMap[setName].push(item);
    });

    const sections = Object.keys(setMap)
      .sort((a, b) => (SET_ORDER[a] ?? 99) - (SET_ORDER[b] ?? 99))
      .map((setName) => {
        const items = setMap[setName];
        const totalValue = items.reduce((s, i) => s + i.price, 0);
        const totalDelta = items.reduce((s, i) => s + i.delta7d, 0);
        return {
          title: setName,
          cardCount: items.length,
          totalValue,
          totalDelta,
          data: collapsedSets[setName] ? [] : items,
          isCollapsed: !!collapsedSets[setName],
        };
      });
    return sections;
  };

  const toggleSetCollapse = (setName) => {
    setCollapsedSets((prev) => ({ ...prev, [setName]: !prev[setName] }));
  };

  const handleSort = (column) => {
    if (sortColumn === column) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortColumn(null);
        setSortDirection('desc');
      }
    } else {
      setSortColumn(column);
      setSortDirection(column === 'name' || column === 'rarity' ? 'asc' : 'desc');
    }
  };

  const handleSearchChange = useCallback((text) => {
    setSearchText(text);
  }, []);

  const hasPriceFilter = priceMin !== '' || priceMax !== '';
  const activeFiltersCount = [
    selectedSet,
    selectedRarity,
    selectedColor,
    onlyOwned,
    onlyWatchlist,
    hasPriceFilter,
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSelectedSet(null);
    setSelectedRarity(null);
    setSelectedColor(null);
    setPriceMin('');
    setPriceMax('');
    setOnlyOwned(false);
    setOnlyWatchlist(false);
    setSearchText('');
  };

  if (loading && !cards.length) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (marketError && !loading && !cards.length) {
    return (
      <View style={styles.container}>
        <MaterialCommunityIcons name="wifi-off" size={48} color={COLORS.gray} />
        <Text style={styles.errorText}>{marketError}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={loadCards}
          accessibilityLabel="Retry loading cards"
          accessibilityRole="button"
        >
          <Text style={styles.retryBtnText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currencySymbol = currency === 'EUR' ? '€' : '$';

  // Format delta display based on mode ($ or %)
  const formatDelta = (deltaValue, deltaPct) => {
    if (deltaMode === '%') {
      const sign = deltaPct >= 0 ? '+' : '';
      return `${sign}${deltaPct.toFixed(1)}%`;
    }
    const sign = deltaValue >= 0 ? '+' : '';
    return `${sign}${currencySymbol}${Math.abs(deltaValue).toFixed(2)}`;
  };

  const ListHeader = () => (
    <View style={styles.header}>
      <TopMoversCarousel
        title="Latest Releases"
        cards={latestCards}
        onCardPress={handleCardPress}
        isLoading={loading}
        showPrice
        currency={currency}
      />
      <TopMoversCarousel
        title="Trending Up"
        cards={topMovers}
        onCardPress={handleCardPress}
        isLoading={loading}
        currency={currency}
      />
    </View>
  );

  const SortIcon = ({ column }) => {
    if (sortColumn !== column) return null;
    return (
      <MaterialCommunityIcons
        name={sortDirection === 'asc' ? 'chevron-up' : 'chevron-down'}
        size={12}
        color={COLORS.accent}
        style={{ marginLeft: 2 }}
      />
    );
  };

  // Render a table row (shared between flat and grouped views)
  const renderTableRow = (item, index) => {
    const isExpanded = expandedCardId === item.id;
    return (
      <View key={item.id}>
        <TouchableOpacity
          style={[
            styles.tableRow,
            index % 2 === 0 && styles.tableRowEven,
            isExpanded && styles.tableRowExpanded,
          ]}
          onPress={() => handleRowPress(item.id)}
          activeOpacity={0.6}
          accessibilityLabel={`${item.name}, ${currencySymbol}${item.price.toFixed(2)}`}
          accessibilityRole="button"
        >
          {/* F25 — Watchlist star */}
          <TouchableOpacity
            style={styles.starBtn}
            onPress={() => handleToggleWatchlist(item.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel={item.isWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name={item.isWatchlisted ? 'star' : 'star-outline'}
              size={16}
              color={item.isWatchlisted ? '#FFD700' : COLORS.lightGray}
            />
          </TouchableOpacity>
          <Text style={[styles.cell, styles.cellName]} numberOfLines={1}>
            {onlyOwned && <Text style={styles.ownedQty}>×{item.owned} </Text>}
            {item.name}
          </Text>
          <View style={styles.cellRarity}>
            <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(item.rarity) }]}>
              <Text style={[styles.rarityBadgeText, { color: getRarityTextColor(item.rarity) }]}>
                {item.rarity}
              </Text>
            </View>
          </View>
          <Text style={[styles.cell, styles.cellPrice]}>
            {currencySymbol}
            {item.price.toFixed(2)}
          </Text>
          <Text
            style={[
              styles.cell,
              styles.cellDelta,
              item.delta24h >= 0 ? styles.positive : styles.negative,
            ]}
          >
            {formatDelta(item.delta24h, item.delta24hPct)}
          </Text>
          <Text
            style={[
              styles.cell,
              styles.cellDelta,
              item.delta7d >= 0 ? styles.positive : styles.negative,
            ]}
          >
            {formatDelta(item.delta7d, item.delta7dPct)}
          </Text>
        </TouchableOpacity>
        {isExpanded && (
          <ExpandedPriceChart
            cardId={item.id}
            currency={currency}
            onDetailsPress={() => handleCardPress(item.card)}
            isPremium={isPremium}
          />
        )}
      </View>
    );
  };

  // Common header content (search, filters, table header, etc.)
  const renderListHeaderContent = () => (
    <View>
      <ListHeader />

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons
          name="magnify"
          size={18}
          color={COLORS.gray}
          style={styles.searchIcon}
        />
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Search by name or ID..."
          placeholderTextColor={COLORS.lightGray}
          value={searchText}
          onChangeText={handleSearchChange}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel="Search cards by name or ID"
          accessibilityRole="search"
        />
        {searchText.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchText('')}
            style={styles.searchClear}
            accessibilityLabel="Clear search"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="close-circle" size={16} color={COLORS.gray} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter bar: toggle + Only Owned + Watchlist + Group by Set + Delta mode + Clear */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          style={[styles.filterToggleBtn, showFilters && styles.filterToggleBtnActive]}
          onPress={() => setShowFilters(!showFilters)}
          accessibilityLabel="Toggle filters"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name="tune-variant"
            size={14}
            color={showFilters ? COLORS.accent : COLORS.white}
          />
          <Text style={[styles.filterToggleText, showFilters && styles.filterToggleTextActive]}>
            Filters
          </Text>
          {activeFiltersCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.onlyOwnedBtn, onlyOwned && styles.onlyOwnedBtnActive]}
          onPress={() => setOnlyOwned(!onlyOwned)}
          accessibilityLabel={onlyOwned ? 'Show all cards' : 'Show only owned cards'}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name="cards"
            size={14}
            color={onlyOwned ? COLORS.success : COLORS.white}
          />
          <Text style={[styles.onlyOwnedText, onlyOwned && styles.onlyOwnedTextActive]}>Owned</Text>
        </TouchableOpacity>

        {/* F25 — Watchlist filter */}
        <TouchableOpacity
          style={[styles.onlyOwnedBtn, onlyWatchlist && styles.watchlistBtnActive]}
          onPress={() => setOnlyWatchlist(!onlyWatchlist)}
          accessibilityLabel={onlyWatchlist ? 'Show all cards' : 'Show only watchlist'}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name="star"
            size={14}
            color={onlyWatchlist ? '#FFD700' : COLORS.white}
          />
          <Text style={[styles.onlyOwnedText, onlyWatchlist && { color: '#FFD700' }]}>
            Watchlist
          </Text>
        </TouchableOpacity>

        <View style={{ flex: 1 }} />

        {activeFiltersCount > 0 && (
          <TouchableOpacity
            onPress={clearAllFilters}
            accessibilityLabel="Clear all filters"
            accessibilityRole="button"
          >
            <Text style={styles.clearAllText}>Clear all</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Second row: Group by Set toggle + Delta $ / % toggle */}
      <View style={styles.filterBar}>
        {/* F23 — Group by Set toggle */}
        <TouchableOpacity
          style={[styles.filterToggleBtn, groupBySet && styles.groupBySetBtnActive]}
          onPress={() => setGroupBySet(!groupBySet)}
          accessibilityLabel={groupBySet ? 'Disable group by set' : 'Group by set'}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name="format-list-group"
            size={14}
            color={groupBySet ? '#3b82f6' : COLORS.white}
          />
          <Text style={[styles.filterToggleText, groupBySet && { color: '#3b82f6' }]}>By Set</Text>
        </TouchableOpacity>

        {/* F24 — Delta mode toggle */}
        <View style={styles.deltaModeToggle}>
          <TouchableOpacity
            style={[styles.deltaModeBtn, deltaMode === '$' && styles.deltaModeBtnActive]}
            onPress={() => setDeltaMode('$')}
            accessibilityLabel="Show delta in dollars"
            accessibilityRole="button"
          >
            <Text style={[styles.deltaModeText, deltaMode === '$' && styles.deltaModeTextActive]}>
              $
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.deltaModeBtn, deltaMode === '%' && styles.deltaModeBtnActive]}
            onPress={() => setDeltaMode('%')}
            accessibilityLabel="Show delta in percent"
            accessibilityRole="button"
          >
            <Text style={[styles.deltaModeText, deltaMode === '%' && styles.deltaModeTextActive]}>
              %
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1 }} />
      </View>

      {/* Portfolio bar (when Only Owned is active) */}
      {onlyOwned && (
        <View style={styles.portfolioBar}>
          <View style={styles.portfolioLeft}>
            <MaterialCommunityIcons name="wallet" size={16} color={COLORS.success} />
            <Text style={styles.portfolioLabel}>Portfolio</Text>
          </View>
          <View style={styles.portfolioRight}>
            <Text style={styles.portfolioCards}>
              {portfolioCards} card{portfolioCards !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.portfolioValue}>
              {currencySymbol}
              {portfolioValue.toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      {/* Collapsible filter panel */}
      {showFilters && (
        <View style={styles.filterPanel}>
          {/* Set filter */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterGroupLabel}>SET</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {availableSets.map((set) => (
                  <TouchableOpacity
                    key={set}
                    style={[styles.chip, selectedSet === set && styles.chipActive]}
                    onPress={() => setSelectedSet(selectedSet === set ? null : set)}
                    accessibilityLabel={`${set} filter`}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.chipText, selectedSet === set && styles.chipTextActive]}>
                      {set}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Rarity filter with icons */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterGroupLabel}>RARITY</Text>
            <View style={styles.chipRowWrap}>
              {RARITY_ORDER.map((r) => {
                const rc = RARITY_COLORS[r] || COLORS.accent;
                return (
                  <TouchableOpacity
                    key={r}
                    style={[
                      styles.rarityChip,
                      selectedRarity === r && { backgroundColor: rc + '30', borderColor: rc },
                    ]}
                    onPress={() => setSelectedRarity(selectedRarity === r ? null : r)}
                    accessibilityLabel={`${r} filter`}
                    accessibilityRole="button"
                  >
                    <SvgIcon uri={RARITY_ICONS[r]} width={14} height={14} />
                    <Text
                      style={[
                        styles.rarityChipText,
                        selectedRarity === r && { color: rc, fontWeight: '700' },
                      ]}
                    >
                      {r}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Color filter with icons */}
          <View style={styles.filterGroup}>
            <Text style={styles.filterGroupLabel}>COLOR</Text>
            <View style={styles.colorRow}>
              {COLOR_ORDER.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorChip, selectedColor === c && styles.colorChipActive]}
                  onPress={() => setSelectedColor(selectedColor === c ? null : c)}
                  accessibilityLabel={`${c} filter`}
                  accessibilityRole="button"
                >
                  <Image
                    source={{ uri: COLOR_ICONS[c] }}
                    style={styles.colorIcon}
                    contentFit="contain"
                    cachePolicy="memory-disk"
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* C6 — Price Range Filter */}
          <View style={[styles.filterGroup, { marginBottom: 0 }]}>
            <View style={styles.priceRangeHeader}>
              <Text style={styles.filterGroupLabel}>PRICE ($)</Text>
              {hasPriceFilter && (
                <TouchableOpacity
                  onPress={() => {
                    setPriceMin('');
                    setPriceMax('');
                  }}
                  style={styles.priceResetBtn}
                  accessibilityLabel="Reset price filter"
                  accessibilityRole="button"
                >
                  <MaterialCommunityIcons name="close" size={12} color={COLORS.gray} />
                  <Text style={styles.priceResetText}>Reset</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.priceRangeRow}>
              <View style={[styles.priceInputWrap, priceMin !== '' && styles.priceInputWrapActive]}>
                <Text style={styles.priceInputPrefix}>$</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Min"
                  placeholderTextColor={COLORS.gray}
                  keyboardType="numeric"
                  value={priceMin}
                  onChangeText={setPriceMin}
                  accessibilityLabel="Minimum price"
                />
              </View>
              <Text style={styles.priceRangeSep}>—</Text>
              <View style={[styles.priceInputWrap, priceMax !== '' && styles.priceInputWrapActive]}>
                <Text style={styles.priceInputPrefix}>$</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Max"
                  placeholderTextColor={COLORS.gray}
                  keyboardType="numeric"
                  value={priceMax}
                  onChangeText={setPriceMax}
                  accessibilityLabel="Maximum price"
                />
              </View>
            </View>
            {hasPriceFilter && (
              <Text style={styles.priceRangeHint}>
                {priceMin && priceMax
                  ? `$${priceMin} — $${priceMax}`
                  : priceMin
                    ? `≥ $${priceMin}`
                    : `≤ $${priceMax}`}
                {' · '}
                {filteredData.length} result{filteredData.length !== 1 ? 's' : ''}
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Active filter chips (when panel is collapsed but filters are active) */}
      {!showFilters && activeFiltersCount > 0 && (
        <View style={styles.activeChipsRow}>
          {selectedSet && (
            <TouchableOpacity
              style={styles.activeChip}
              onPress={() => setSelectedSet(null)}
              accessibilityLabel={`Remove ${selectedSet} filter`}
              accessibilityRole="button"
            >
              <Text style={styles.activeChipText}>{selectedSet}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {selectedRarity && (
            <TouchableOpacity
              style={styles.activeChip}
              onPress={() => setSelectedRarity(null)}
              accessibilityLabel={`Remove ${selectedRarity} filter`}
              accessibilityRole="button"
            >
              <SvgIcon uri={RARITY_ICONS[selectedRarity]} width={12} height={12} />
              <Text style={styles.activeChipText}>{selectedRarity}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {selectedColor && (
            <TouchableOpacity
              style={styles.activeChip}
              onPress={() => setSelectedColor(null)}
              accessibilityLabel={`Remove ${selectedColor} filter`}
              accessibilityRole="button"
            >
              <Image
                source={{ uri: COLOR_ICONS[selectedColor] }}
                style={{ width: 14, height: 14 }}
                contentFit="contain"
                cachePolicy="memory-disk"
              />
              <Text style={styles.activeChipText}>{selectedColor}</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.accent} />
            </TouchableOpacity>
          )}
          {onlyOwned && (
            <TouchableOpacity
              style={[styles.activeChip, styles.activeChipOwned]}
              onPress={() => setOnlyOwned(false)}
              accessibilityLabel="Remove owned filter"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="cards" size={12} color={COLORS.success} />
              <Text style={[styles.activeChipText, { color: COLORS.success }]}>Owned</Text>
              <MaterialCommunityIcons name="close" size={12} color={COLORS.success} />
            </TouchableOpacity>
          )}
          {onlyWatchlist && (
            <TouchableOpacity
              style={[styles.activeChip, styles.activeChipWatchlist]}
              onPress={() => setOnlyWatchlist(false)}
              accessibilityLabel="Remove watchlist filter"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="star" size={12} color="#FFD700" />
              <Text style={[styles.activeChipText, { color: '#FFD700' }]}>Watchlist</Text>
              <MaterialCommunityIcons name="close" size={12} color="#FFD700" />
            </TouchableOpacity>
          )}
          {hasPriceFilter && (
            <TouchableOpacity
              style={styles.activeChip}
              onPress={() => {
                setPriceMin('');
                setPriceMax('');
              }}
              accessibilityLabel="Remove price filter"
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="currency-usd" size={12} color={COLORS.accent} />
              <Text style={styles.activeChipText}>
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

      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>
          {filteredData.length} card{filteredData.length !== 1 ? 's' : ''}
          {onlyWatchlist ? ' ★' : ''}
        </Text>
      </View>

      {/* Table header */}
      <View style={styles.tableHeader}>
        <View style={styles.starHeaderSpace} />
        <TouchableOpacity
          style={[styles.headerCellBtn, styles.cellName]}
          onPress={() => handleSort('name')}
          accessibilityLabel="Sort by name"
          accessibilityRole="button"
        >
          <Text style={[styles.headerCell, sortColumn === 'name' && styles.headerCellActive]}>
            Name
          </Text>
          <SortIcon column="name" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerCellBtn, styles.cellRarity]}
          onPress={() => handleSort('rarity')}
          accessibilityLabel="Sort by rarity"
          accessibilityRole="button"
        >
          <Text style={[styles.headerCell, sortColumn === 'rarity' && styles.headerCellActive]}>
            Rarity
          </Text>
          <SortIcon column="rarity" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerCellBtn, styles.cellPrice]}
          onPress={() => handleSort('price')}
          accessibilityLabel="Sort by price"
          accessibilityRole="button"
        >
          <Text style={[styles.headerCell, sortColumn === 'price' && styles.headerCellActive]}>
            Price
          </Text>
          <SortIcon column="price" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerCellBtn, styles.cellDelta]}
          onPress={() => handleSort('delta24h')}
          accessibilityLabel="Sort by 24h change"
          accessibilityRole="button"
        >
          <Text style={[styles.headerCell, sortColumn === 'delta24h' && styles.headerCellActive]}>
            24h
          </Text>
          <SortIcon column="delta24h" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerCellBtn, styles.cellDelta]}
          onPress={() => handleSort('delta7d')}
          accessibilityLabel="Sort by 7 day change"
          accessibilityRole="button"
        >
          <Text style={[styles.headerCell, sortColumn === 'delta7d' && styles.headerCellActive]}>
            7d
          </Text>
          <SortIcon column="delta7d" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // ============ GROUPED VIEW (SectionList) ============
  if (groupBySet) {
    const sections = buildSections();
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background }}>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={renderListHeaderContent()}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
            />
          }
          renderSectionHeader={({ section }) => (
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => toggleSetCollapse(section.title)}
              activeOpacity={0.7}
              accessibilityLabel={`${section.title}, ${section.cardCount} cards`}
              accessibilityRole="button"
            >
              <View style={styles.sectionLeft}>
                <MaterialCommunityIcons
                  name={section.isCollapsed ? 'chevron-right' : 'chevron-down'}
                  size={18}
                  color={COLORS.gray}
                />
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <View style={styles.sectionCountBadge}>
                  <Text style={styles.sectionCountText}>{section.cardCount}</Text>
                </View>
              </View>
              <View style={styles.sectionRight}>
                <Text style={styles.sectionValue}>
                  {currencySymbol}
                  {section.totalValue.toFixed(2)}
                </Text>
                <Text
                  style={[
                    styles.sectionDelta,
                    section.totalDelta >= 0 ? styles.positive : styles.negative,
                  ]}
                >
                  {section.totalDelta >= 0 ? '+' : ''}
                  {currencySymbol}
                  {Math.abs(section.totalDelta).toFixed(2)}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          renderItem={({ item, index }) => renderTableRow(item, index)}
          renderSectionFooter={({ section }) =>
            section.isCollapsed ? null : <View style={styles.sectionFooter} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No cards match your filters</Text>
            </View>
          }
        />
        {toastMessage && (
          <View style={styles.toast}>
            <MaterialCommunityIcons name="star" size={14} color="#ffd700" />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}
      </View>
    );
  }

  // ============ FLAT VIEW (FlatList) ============
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={renderListHeaderContent()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
        }
        renderItem={({ item, index }) => renderTableRow(item, index)}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No cards match your filters</Text>
          </View>
        }
        initialNumToRender={15}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
      />
      {toastMessage && (
        <View style={styles.toast}>
          <MaterialCommunityIcons name="star" size={14} color="#ffd700" />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    backgroundColor: COLORS.background,
    paddingBottom: SIZES.xl,
  },
  header: {
    backgroundColor: COLORS.background,
  },
  /* ===== SEARCH ===== */
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.sm,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.md,
    height: 40,
  },
  searchIcon: {
    marginRight: SIZES.sm,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
    paddingVertical: 0,
  },
  searchClear: {
    padding: SIZES.xs,
    marginLeft: SIZES.xs,
  },
  /* ===== FILTER BAR ===== */
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.sm,
    gap: 8,
  },
  filterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  filterToggleBtnActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent + '25',
  },
  filterToggleText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  filterToggleTextActive: {
    color: COLORS.accent,
  },
  filterBadge: {
    backgroundColor: COLORS.accent,
    borderRadius: 10,
    borderCurve: 'continuous',
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  onlyOwnedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  onlyOwnedBtnActive: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.success + '25',
  },
  onlyOwnedText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  onlyOwnedTextActive: {
    color: COLORS.success,
  },
  clearAllText: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: '600',
  },
  /* ===== F25 — WATCHLIST BTN ===== */
  watchlistBtnActive: {
    borderColor: '#FFD700',
    backgroundColor: '#FFD70025',
  },
  /* ===== F23 — GROUP BY SET BTN ===== */
  groupBySetBtnActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#3b82f625',
  },
  /* ===== F24 — DELTA MODE TOGGLE ===== */
  deltaModeToggle: {
    flexDirection: 'row',
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    overflow: 'hidden',
  },
  deltaModeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  deltaModeBtnActive: {
    backgroundColor: COLORS.accent,
  },
  deltaModeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  deltaModeTextActive: {
    color: COLORS.white,
  },
  /* ===== PORTFOLIO BAR ===== */
  portfolioBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.sm,
    backgroundColor: COLORS.success + '15',
    borderWidth: 1,
    borderColor: COLORS.success + '40',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  portfolioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  portfolioLabel: {
    color: COLORS.gray,
    fontSize: 12,
  },
  portfolioRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  portfolioCards: {
    color: COLORS.white,
    fontSize: 11,
  },
  portfolioValue: {
    color: COLORS.success,
    fontSize: 16,
    fontWeight: '700',
  },
  /* ===== FILTER PANEL ===== */
  filterPanel: {
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.sm,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.lightGray + '20',
  },
  filterGroup: {
    marginBottom: 10,
  },
  filterGroupLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 12,
  },
  chipRowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    backgroundColor: 'transparent',
  },
  chipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  chipText: {
    color: COLORS.white,
    fontSize: 12,
  },
  chipTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  rarityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    backgroundColor: 'transparent',
  },
  rarityChipText: {
    color: COLORS.white,
    fontSize: 11,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  colorChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: COLORS.background,
  },
  colorChipActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.darkGray,
  },
  colorIcon: {
    width: 28,
    height: 28,
  },
  /* ===== C6 — Price Range Filter ===== */
  priceRangeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priceResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.darkGray,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  priceResetText: {
    color: COLORS.gray,
    fontSize: 11,
  },
  priceRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkGray,
    borderRadius: 8,
    borderCurve: 'continuous',
    paddingHorizontal: 10,
    height: 34,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  priceInputWrapActive: {
    borderColor: COLORS.accent + '50',
  },
  priceInputPrefix: {
    color: COLORS.gray,
    fontSize: 13,
    marginRight: 4,
  },
  priceInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 13,
    padding: 0,
  },
  priceRangeSep: {
    color: COLORS.gray,
    fontSize: 14,
  },
  priceRangeHint: {
    color: COLORS.gray,
    fontSize: 11,
    marginTop: 6,
  },
  /* ===== ACTIVE CHIPS (collapsed) ===== */
  activeChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.sm,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: COLORS.accent + '30',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  activeChipOwned: {
    backgroundColor: COLORS.success + '30',
    borderColor: COLORS.success,
  },
  activeChipWatchlist: {
    backgroundColor: '#FFD70030',
    borderColor: '#FFD700',
  },
  activeChipText: {
    color: COLORS.white,
    fontSize: 11,
  },
  /* ===== RESULTS ===== */
  resultsRow: {
    marginHorizontal: SIZES.md + 4,
    marginBottom: 6,
  },
  resultsText: {
    color: COLORS.gray,
    fontSize: 11,
  },
  /* ===== TABLE ===== */
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.md,
    borderTopLeftRadius: SIZES.radius,
    borderTopRightRadius: SIZES.radius,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray + '40',
  },
  starHeaderSpace: {
    width: 24,
  },
  headerCellBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerCell: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerCellActive: {
    color: COLORS.accent,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIZES.md,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkGray + '80',
    marginHorizontal: SIZES.md,
  },
  tableRowEven: {
    backgroundColor: COLORS.background,
  },
  tableRowExpanded: {
    borderBottomWidth: 0,
    backgroundColor: COLORS.darkGray,
  },
  /* ===== F25 — STAR BUTTON ===== */
  starBtn: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cell: {
    color: COLORS.white,
    fontSize: 12,
  },
  cellName: {
    flex: 3,
    paddingRight: 6,
  },
  cellRarity: {
    flex: 2,
    paddingRight: 6,
  },
  rarityBadge: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    borderCurve: 'continuous',
    alignSelf: 'flex-start',
  },
  rarityBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cellPrice: {
    flex: 1.5,
    textAlign: 'right',
    fontWeight: '600',
    paddingRight: 8,
    justifyContent: 'flex-end',
  },
  cellDelta: {
    flex: 1.5,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '600',
    justifyContent: 'flex-end',
  },
  ownedQty: {
    color: COLORS.success,
    fontSize: 11,
  },
  positive: {
    color: COLORS.success,
  },
  negative: {
    color: COLORS.danger,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
  },
  /* ===== F23 — SECTION HEADERS ===== */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: SIZES.md,
    paddingHorizontal: SIZES.md,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray + '30',
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionCountBadge: {
    backgroundColor: COLORS.lightGray + '40',
    borderRadius: 10,
    borderCurve: 'continuous',
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  sectionCountText: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '600',
  },
  sectionRight: {
    alignItems: 'flex-end',
  },
  sectionValue: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionDelta: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionFooter: {
    height: 4,
  },
  /* ===== B1 — Error state ===== */
  errorText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textAlign: 'center',
    marginTop: SIZES.md,
  },
  retryBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.sm,
    marginTop: SIZES.md,
  },
  retryBtnText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
  /* ===== B4 — Toast watchlist ===== */
  toast: {
    position: 'absolute',
    bottom: 52,
    left: SIZES.xl,
    right: SIZES.xl,
    backgroundColor: 'rgba(30,30,60,0.95)',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    zIndex: 100,
  },
  toastText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    flex: 1,
  },
});

export default MarketScreen;
