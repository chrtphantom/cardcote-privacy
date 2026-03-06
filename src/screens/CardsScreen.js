import { ROUTES } from '../constants/routes';
import { error } from '../utils/logger';
import { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Image } from 'expo-image';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import {
  RARITY_COLORS,
  RARITY_ICONS,
  COLOR_ICONS,
  SET_ORDER,
  SUPERTYPE_ICON_MAP,
} from '../constants/cardConstants';
import { fetchAllCards } from '../services/api';
import { addCardToCollection, getCollection } from '../services/storage';
import { usePremium } from '../contexts/PremiumContext';
import SvgIcon from '../components/SvgIcon';
import PremiumUpsellModal from '../components/PremiumUpsellModal';
const CardsScreen = ({ navigation }) => {
  const { limits } = usePremium();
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
  const [allCards, setAllCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedSet, setSelectedSet] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedRarity, setSelectedRarity] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedSuperType, setSelectedSuperType] = useState(null);
  const [sets, setSets] = useState([]);
  const [colors, setColors] = useState([]);
  const [rarities, setRarities] = useState([]);
  const [types, setTypes] = useState([]);
  const [superTypes, setSuperTypes] = useState([]);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid', 'grid4', 'list'
  const [collection, setCollection] = useState({});
  const [toastMessage, setToastMessage] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showUpsell, setShowUpsell] = useState(false);
  const [cardsError, setCardsError] = useState(null);
  // A5 — Ref pour stocker l'ID du timer toast (evite les fuites memoire)
  const toastTimerRef = useRef(null);
  const hasLoadedRef = useRef(false);
  // A5 — Cleanup du timer au demontage du composant
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);
  const loadCollection = useCallback(async () => {
    try {
      const col = await getCollection();
      setCollection(col);
    } catch (err) {
      error('Cards', 'Error loading collection', err);
    }
  }, []);
  const applyFilters = useCallback(
    (
      cards,
      search,
      setFilter,
      colorFilter,
      rarityFilter,
      typeFilter,
      superTypeFilter,
      pMin = '',
      pMax = ''
    ) => {
      let filtered = cards;
      // Search filter
      if (search.trim()) {
        const query = search.toLowerCase();
        filtered = filtered.filter(
          (card) => card.name.toLowerCase().includes(query) || card.id.toLowerCase().includes(query)
        );
      }
      // Set filter
      if (setFilter) {
        filtered = filtered.filter((card) => card.set_name === setFilter);
      }
      // Color filter
      if (colorFilter) {
        filtered = filtered.filter((card) => card.color && card.color.includes(colorFilter));
      }
      // Rarity filter
      if (rarityFilter) {
        filtered = filtered.filter((card) => card.rarity === rarityFilter);
      }
      // Type filter
      if (typeFilter) {
        filtered = filtered.filter((card) => card.type === typeFilter);
      }
      // Super Type filter
      if (superTypeFilter) {
        filtered = filtered.filter((card) => card.supertype === superTypeFilter);
      }
      // Price range filter
      const minVal = parseFloat(pMin);
      const maxVal = parseFloat(pMax);
      if (!isNaN(minVal)) {
        filtered = filtered.filter((card) => getCardPrice(card) >= minVal);
      }
      if (!isNaN(maxVal)) {
        filtered = filtered.filter((card) => getCardPrice(card) <= maxVal);
      }
      setFilteredCards(filtered);
    },
    []
  );
  const loadCards = useCallback(async () => {
    try {
      // Ne montrer le spinner que lors du tout premier chargement
      if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setCardsError(null);
      const data = await fetchAllCards();
      const cardsArray = Array.isArray(data) ? data : [];
      setAllCards(cardsArray);
      // Extract unique sets, colors, and rarities (filter out empty values)
      const uniqueSets = [
        ...new Set(cardsArray.map((c) => c.set_name).filter((v) => v && v.trim())),
      ].sort((a, b) => (SET_ORDER[a] ?? 99) - (SET_ORDER[b] ?? 99));
      const uniqueColors = [
        ...new Set(cardsArray.flatMap((c) => c.color || []).filter((v) => v && v.trim())),
      ].sort();
      const uniqueRarities = [
        ...new Set(cardsArray.map((c) => c.rarity).filter((v) => v && v.trim())),
      ].sort();
      const uniqueTypes = [
        ...new Set(cardsArray.map((c) => c.type).filter((v) => v && v.trim())),
      ].sort();
      const uniqueSuperTypes = [
        ...new Set(cardsArray.map((c) => c.supertype).filter((v) => v && v.trim())),
      ].sort();
      setSets(uniqueSets);
      setColors(uniqueColors);
      setRarities(uniqueRarities);
      setTypes(uniqueTypes);
      setSuperTypes(uniqueSuperTypes);
      applyFilters(cardsArray, '', null, null, null, null, null, '', '');
      hasLoadedRef.current = true;
    } catch (err) {
      error('Cards', 'Error loading cards', err);
      setCardsError('Unable to load cards. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, [applyFilters]);
  useFocusEffect(
    useCallback(() => {
      loadCards();
      loadCollection();
    }, [loadCards, loadCollection])
  );
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchAllCards(true);
      const cardsArray = Array.isArray(data) ? data : [];
      setAllCards(cardsArray);
      applyFilters(
        cardsArray,
        searchText,
        selectedSet,
        selectedColor,
        selectedRarity,
        selectedType,
        selectedSuperType,
        priceMin,
        priceMax
      );
      await loadCollection();
    } catch (err) {
      error('Cards', 'Error refreshing cards', err);
    } finally {
      setRefreshing(false);
    }
  }, [
    applyFilters,
    searchText,
    selectedSet,
    selectedColor,
    selectedRarity,
    selectedType,
    selectedSuperType,
    priceMin,
    priceMax,
    loadCollection,
  ]);
  const getCardPrice = (card) => {
    const p = parseFloat(card.price || 0);
    return p > 0 ? p : parseFloat(card.foilPrice || 0);
  };
  const handleSearch = (text) => {
    setSearchText(text);
    applyFilters(
      allCards,
      text,
      selectedSet,
      selectedColor,
      selectedRarity,
      selectedType,
      selectedSuperType,
      priceMin,
      priceMax
    );
  };
  const handleSetFilter = (set) => {
    const newSet = selectedSet === set ? null : set;
    setSelectedSet(newSet);
    applyFilters(
      allCards,
      searchText,
      newSet,
      selectedColor,
      selectedRarity,
      selectedType,
      selectedSuperType,
      priceMin,
      priceMax
    );
  };
  const handleColorFilter = (color) => {
    const newColor = selectedColor === color ? null : color;
    setSelectedColor(newColor);
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      newColor,
      selectedRarity,
      selectedType,
      selectedSuperType,
      priceMin,
      priceMax
    );
  };
  const handleRarityFilter = (rarity) => {
    const newRarity = selectedRarity === rarity ? null : rarity;
    setSelectedRarity(newRarity);
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      selectedColor,
      newRarity,
      selectedType,
      selectedSuperType,
      priceMin,
      priceMax
    );
  };
  const handleTypeFilter = (type) => {
    const newType = selectedType === type ? null : type;
    setSelectedType(newType);
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      selectedColor,
      selectedRarity,
      newType,
      selectedSuperType,
      priceMin,
      priceMax
    );
  };
  const handleSuperTypeFilter = (superType) => {
    const newSuperType = selectedSuperType === superType ? null : superType;
    setSelectedSuperType(newSuperType);
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      selectedColor,
      selectedRarity,
      selectedType,
      newSuperType,
      priceMin,
      priceMax
    );
  };
  const handlePriceMinChange = (text) => {
    setPriceMin(text);
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      selectedColor,
      selectedRarity,
      selectedType,
      selectedSuperType,
      text,
      priceMax
    );
  };
  const handlePriceMaxChange = (text) => {
    setPriceMax(text);
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      selectedColor,
      selectedRarity,
      selectedType,
      selectedSuperType,
      priceMin,
      text
    );
  };
  const handlePriceReset = () => {
    setPriceMin('');
    setPriceMax('');
    applyFilters(
      allCards,
      searchText,
      selectedSet,
      selectedColor,
      selectedRarity,
      selectedType,
      selectedSuperType,
      '',
      ''
    );
  };
  const handleCardPress = (card) => {
    navigation.navigate(ROUTES.CARD_DETAIL, { card });
  };
  const handleQuickAdd = async (card) => {
    try {
      // Check Free limit if it's a new card
      if (!collection[card.id]) {
        const currentCount = Object.keys(collection).length;
        if (currentCount >= limits.maxCollectionCards) {
          setShowUpsell(true);
          return;
        }
      }
      const newQty = await addCardToCollection(card.id, 1);
      setCollection((prev) => ({ ...prev, [card.id]: newQty }));
      setToastMessage(`${card.name} added (x${newQty})`);
      // A5 — Timer securise : annule le precedent avant d'en creer un nouveau
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToastMessage(null), 1800);
    } catch (err) {
      error('Cards', 'Error quick adding card', err);
    }
  };
  // Type SVG icon URLs from riftbound.gg (dynamic, no centralized map needed)
  const getTypeIconUrl = (name) =>
    `https://static.dotgg.gg/riftbound/type/${name.toLowerCase()}.svg`;
  // Super Type → icon URL using centralized SUPERTYPE_ICON_MAP
  const getSuperTypeIconUrl = (name) => {
    const mapped = SUPERTYPE_ICON_MAP[name] || name.toLowerCase();
    return `https://static.dotgg.gg/riftbound/type/${mapped}.svg`;
  };
  const FilterChip = ({ label, isActive, onPress }) => (
    <TouchableOpacity
      style={[styles.chip, isActive && styles.chipActive]}
      onPress={onPress}
      accessibilityLabel={`${label} filter`}
      accessibilityRole="button"
    >
      <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
  const ColorChip = ({ color, isActive, onPress }) => (
    <TouchableOpacity
      style={[styles.colorChip, isActive && styles.colorChipActive]}
      onPress={onPress}
      accessibilityLabel={`${color} filter`}
      accessibilityRole="button"
    >
      <Image source={{ uri: COLOR_ICONS[color] }} style={styles.colorIcon} resizeMode="contain" />
    </TouchableOpacity>
  );
  const RarityChip = ({ rarity, isActive, onPress }) => {
    const rc = RARITY_COLORS[rarity] || COLORS.accent;
    return (
      <TouchableOpacity
        style={[styles.rarityChip, isActive && { backgroundColor: rc + '30', borderColor: rc }]}
        onPress={onPress}
        accessibilityLabel={`${rarity} filter`}
        accessibilityRole="button"
      >
        <SvgIcon uri={RARITY_ICONS[rarity]} width={14} height={14} />
        <Text style={[styles.rarityChipText, isActive && { color: rc, fontWeight: '700' }]}>
          {rarity}
        </Text>
      </TouchableOpacity>
    );
  };
  const TypeChip = ({ type, isActive, onPress }) => (
    <TouchableOpacity
      style={[styles.rarityChip, isActive && styles.chipActive]}
      onPress={onPress}
      accessibilityLabel={`${type} filter`}
      accessibilityRole="button"
    >
      <SvgIcon uri={getTypeIconUrl(type)} width={18} height={18} />
      <Text style={[styles.rarityChipText, isActive && styles.chipTextActive]}>{type}</Text>
    </TouchableOpacity>
  );
  const SuperTypeChip = ({ superType, isActive, onPress }) => (
    <TouchableOpacity
      style={[styles.rarityChip, isActive && styles.chipActive]}
      onPress={onPress}
      accessibilityLabel={`${superType} filter`}
      accessibilityRole="button"
    >
      <SvgIcon uri={getSuperTypeIconUrl(superType)} width={18} height={18} />
      <Text style={[styles.rarityChipText, isActive && styles.chipTextActive]}>{superType}</Text>
    </TouchableOpacity>
  );
  if (loading && !allCards.length) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }
  if (error && !loading && !allCards.length) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <MaterialCommunityIcons name="wifi-off" size={48} color={COLORS.gray} />
        <Text style={styles.errorText}>{error}</Text>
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
  const ListHeader = () => (
    <View>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or ID..."
          placeholderTextColor={COLORS.gray}
          value={searchText}
          onChangeText={handleSearch}
          accessibilityLabel="Search cards by name or ID"
          accessibilityRole="search"
        />
        {searchText ? (
          <TouchableOpacity
            onPress={() => handleSearch('')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Clear search"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="close" size={20} color={COLORS.gray} />
          </TouchableOpacity>
        ) : null}
      </View>
      {/* Filters */}
      <View style={styles.filtersContainer}>
        {/* Set Filter */}
        {sets.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Set</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.singleRow}>
                {sets.map((set) => (
                  <FilterChip
                    key={`set-${set}`}
                    label={set}
                    isActive={selectedSet === set}
                    onPress={() => handleSetFilter(set)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        )}
        {/* Rarity Filter */}
        {rarities.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Rarity</Text>
            <View style={styles.filterRow}>
              {rarities.map((rarity) => (
                <RarityChip
                  key={`rarity-${rarity}`}
                  rarity={rarity}
                  isActive={selectedRarity === rarity}
                  onPress={() => handleRarityFilter(rarity)}
                />
              ))}
            </View>
          </View>
        )}
        {/* Color Filter */}
        {colors.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Color</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.colorRow}>
                {colors.map((color) => (
                  <ColorChip
                    key={`color-${color}`}
                    color={color}
                    isActive={selectedColor === color}
                    onPress={() => handleColorFilter(color)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        )}
        {/* More Filters Toggle */}
        <TouchableOpacity
          style={styles.moreFiltersBtn}
          onPress={() => setShowMoreFilters(!showMoreFilters)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Toggle filters"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons
            name={showMoreFilters ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={COLORS.accent}
          />
          <Text style={styles.moreFiltersText}>
            {showMoreFilters ? 'Fewer filters' : 'More filters'}
          </Text>
        </TouchableOpacity>
        {/* Type Filter (hidden by default) */}
        {showMoreFilters && types.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Type</Text>
            <View style={styles.filterRow}>
              {types.map((type) => (
                <TypeChip
                  key={`type-${type}`}
                  type={type}
                  isActive={selectedType === type}
                  onPress={() => handleTypeFilter(type)}
                />
              ))}
            </View>
          </View>
        )}
        {/* Super Type Filter (hidden by default) */}
        {showMoreFilters && superTypes.length > 0 && (
          <View style={styles.filterGroup}>
            <Text style={styles.filterLabel}>Super Type</Text>
            <View style={styles.filterRow}>
              {superTypes.map((superType) => (
                <SuperTypeChip
                  key={`supertype-${superType}`}
                  superType={superType}
                  isActive={selectedSuperType === superType}
                  onPress={() => handleSuperTypeFilter(superType)}
                />
              ))}
            </View>
          </View>
        )}
        {/* C6 — Price Range Filter (hidden by default) */}
        {showMoreFilters && (
          <View style={styles.priceRangeContainer}>
            <View style={styles.priceRangeHeader}>
              <Text style={styles.filterLabel}>Price ($)</Text>
              {(priceMin !== '' || priceMax !== '') && (
                <TouchableOpacity
                  onPress={handlePriceReset}
                  style={styles.priceResetBtn}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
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
                  onChangeText={handlePriceMinChange}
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
                  onChangeText={handlePriceMaxChange}
                  accessibilityLabel="Maximum price"
                />
              </View>
            </View>
            {(priceMin !== '' || priceMax !== '') && (
              <Text style={styles.priceRangeHint}>
                {priceMin && priceMax
                  ? `$${priceMin} — $${priceMax}`
                  : priceMin
                    ? `≥ $${priceMin}`
                    : `≤ $${priceMax}`}
                {' · '}
                {filteredCards.length} result{filteredCards.length !== 1 ? 's' : ''}
              </Text>
            )}
          </View>
        )}
      </View>
      {/* View Toggle + Count */}
      <View style={styles.viewBar}>
        <Text style={styles.viewCount}>{filteredCards.length} cards</Text>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('grid')}
            accessibilityLabel="Grid 2 columns view"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="view-grid"
              size={18}
              color={viewMode === 'grid' ? COLORS.white : COLORS.gray}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'grid4' && styles.viewToggleBtnActive]}
            onPress={() => setViewMode('grid4')}
            accessibilityLabel="Grid 4 columns view"
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="view-module"
              size={18}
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
              size={18}
              color={viewMode === 'list' ? COLORS.white : COLORS.gray}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
  const hasActiveFilters =
    searchText ||
    selectedSet ||
    selectedColor ||
    selectedRarity ||
    selectedType ||
    priceMin ||
    priceMax;
  const handleClearAllFilters = () => {
    setSearchText('');
    setSelectedSet(null);
    setSelectedColor(null);
    setSelectedRarity(null);
    setSelectedType(null);
    setSelectedSuperType(null);
    setPriceMin('');
    setPriceMax('');
  };
  const EmptyList = (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons name="card-search-outline" size={48} color={COLORS.gray} />
      <Text style={styles.emptyText}>No cards found</Text>
      {hasActiveFilters && (
        <TouchableOpacity
          style={styles.clearFiltersBtn}
          onPress={handleClearAllFilters}
          accessibilityLabel="Clear all filters"
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="filter-remove" size={16} color={COLORS.white} />
          <Text style={styles.clearFiltersBtnText}>Clear all filters</Text>
        </TouchableOpacity>
      )}
    </View>
  );
  return (
    <View style={styles.container}>
      {viewMode === 'grid' && (
        <FlatList
          key="grid2"
          data={filteredCards}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          ListHeaderComponent={ListHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
              progressBackgroundColor={COLORS.card}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <TouchableOpacity
                onPress={() => handleCardPress(item)}
                activeOpacity={0.7}
                accessibilityLabel={`${item.name}, $${getCardPrice(item).toFixed(2)}`}
                accessibilityRole="button"
              >
                <View style={styles.gridTileImageWrap}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.gridTileImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                  {/* Owned badge */}
                  {collection[item.id] > 0 && (
                    <View
                      style={styles.ownedBadge}
                      accessibilityLabel={`${collection[item.id]} copies owned`}
                      accessibilityRole="text"
                    >
                      <Text style={styles.ownedBadgeText}>×{collection[item.id]}</Text>
                    </View>
                  )}
                  {/* Quick add button */}
                  <TouchableOpacity
                    style={styles.quickAddBtn}
                    onPress={() => handleQuickAdd(item)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityLabel={`Add ${item.name} to collection`}
                    accessibilityRole="button"
                  >
                    <MaterialCommunityIcons name="plus" size={14} color="rgba(255,255,255,0.9)" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
              <View style={styles.gridTileInfo}>
                <Text style={styles.gridTileName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.gridTilePrice}>${getCardPrice(item).toFixed(2)}</Text>
              </View>
            </View>
          )}
          ListEmptyComponent={EmptyList}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
        />
      )}
      {viewMode === 'grid4' && (
        <FlatList
          key="grid4"
          data={filteredCards}
          keyExtractor={(item) => item.id}
          numColumns={4}
          columnWrapperStyle={styles.grid4Row}
          contentContainerStyle={styles.gridContent}
          ListHeaderComponent={ListHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
              progressBackgroundColor={COLORS.card}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.grid4Item}>
              <TouchableOpacity
                onPress={() => handleCardPress(item)}
                activeOpacity={0.7}
                accessibilityLabel={`${item.name}, $${getCardPrice(item).toFixed(2)}`}
                accessibilityRole="button"
              >
                <View style={{ position: 'relative' }}>
                  <Image
                    source={{ uri: item.image }}
                    style={styles.cardImageGrid4}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                  {collection[item.id] > 0 && (
                    <View
                      style={styles.ownedBadgeMini}
                      accessibilityLabel={`${collection[item.id]} copies owned`}
                      accessibilityRole="text"
                    >
                      <Text style={styles.ownedBadgeMiniText}>×{collection[item.id]}</Text>
                    </View>
                  )}
                  {/* Quick add button on image like grid2 */}
                  <TouchableOpacity
                    style={styles.quickAddBtnMini}
                    onPress={() => handleQuickAdd(item)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityLabel={`Add ${item.name} to collection`}
                    accessibilityRole="button"
                  >
                    <MaterialCommunityIcons name="plus" size={10} color="rgba(255,255,255,0.9)" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
              <Text style={styles.cardNameGrid4} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.cardPriceGrid4}>${getCardPrice(item).toFixed(2)}</Text>
            </View>
          )}
          ListEmptyComponent={EmptyList}
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={5}
          removeClippedSubviews={true}
        />
      )}
      {viewMode === 'list' && (
        <FlatList
          key="list"
          data={filteredCards}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.gridContent}
          ListHeaderComponent={ListHeader}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
              progressBackgroundColor={COLORS.card}
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.cardRowList}
              onPress={() => handleCardPress(item)}
              activeOpacity={0.7}
              accessibilityLabel={`${item.name}, $${getCardPrice(item).toFixed(2)}`}
              accessibilityRole="button"
            >
              <View style={{ position: 'relative' }}>
                <Image
                  source={{ uri: item.image }}
                  style={styles.cardImageList}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
                {collection[item.id] > 0 && (
                  <View
                    style={styles.ownedBadgeList}
                    accessibilityLabel={`${collection[item.id]} copies owned`}
                    accessibilityRole="text"
                  >
                    <Text style={styles.ownedBadgeListText}>×{collection[item.id]}</Text>
                  </View>
                )}
              </View>
              <View style={styles.cardInfoList}>
                <Text style={styles.cardNameList} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.cardSetList}>
                  {item.set_name} • {item.rarity}
                </Text>
              </View>
              <Text style={styles.cardPriceList}>${getCardPrice(item).toFixed(2)}</Text>
              <TouchableOpacity
                style={styles.quickAddBtnList}
                onPress={() => handleQuickAdd(item)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityLabel={`Add ${item.name} to collection`}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="plus" size={16} color={COLORS.white} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListEmptyComponent={EmptyList}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          removeClippedSubviews={true}
        />
      )}
      {/* Toast notification */}
      {toastMessage && (
        <View style={styles.toast}>
          <MaterialCommunityIcons name="check-circle" size={16} color={COLORS.success} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}
      <PremiumUpsellModal
        visible={showUpsell}
        onClose={() => setShowUpsell(false)}
        onUpgrade={() => {
          setShowUpsell(false);
          navigation.navigate(ROUTES.SETTINGS);
        }}
        trigger="collection"
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.lg,
    marginTop: SIZES.lg,
    marginBottom: SIZES.md,
    paddingHorizontal: SIZES.md,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: SIZES.md,
    color: COLORS.white,
    fontSize: FONTS.body,
  },
  /* ===== C6 — Price Range Filter ===== */
  priceRangeContainer: {
    marginTop: 4,
    marginBottom: 4,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    borderCurve: 'continuous',
    padding: 10,
  },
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
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 32,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  priceResetText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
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
  filtersContainer: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
    backgroundColor: COLORS.background,
  },
  filterGroup: {
    marginBottom: SIZES.sm,
  },
  filterLabel: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontWeight: '600',
    marginBottom: 4,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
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
  moreFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 10,
    minHeight: 44,
    gap: 4,
  },
  moreFiltersText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '600',
  },
  singleRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 12,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 12,
  },
  colorChip: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderCurve: 'continuous',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: COLORS.card,
  },
  colorChipActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.darkGray,
  },
  colorIcon: {
    width: 30,
    height: 30,
  },
  rarityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    gap: 5,
  },
  rarityChipText: {
    color: COLORS.white,
    fontSize: 12,
  },
  gridContent: {
    paddingBottom: SIZES.lg,
  },
  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    marginBottom: SIZES.lg,
  },
  gridItem: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  gridTileImageWrap: {
    position: 'relative',
  },
  gridTileImage: {
    width: '100%',
    aspectRatio: 0.71,
    backgroundColor: COLORS.darkGray,
  },
  gridTileInfo: {
    padding: SIZES.sm,
  },
  gridTileName: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginBottom: SIZES.xs,
  },
  gridTilePrice: {
    color: COLORS.accent,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  /* ===== C4 — Quick Add + Owned Badge ===== */
  quickAddBtn: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(233,69,96,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ownedBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: COLORS.success,
    borderRadius: 10,
    borderCurve: 'continuous',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  ownedBadgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  ownedBadgeMini: {
    position: 'absolute',
    top: 3,
    left: 3,
    backgroundColor: COLORS.success,
    borderRadius: 8,
    borderCurve: 'continuous',
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  ownedBadgeMiniText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  quickAddBtnMini: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(233,69,96,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid4BottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  ownedBadgeList: {
    position: 'absolute',
    top: 2,
    left: 2,
    backgroundColor: COLORS.success,
    borderRadius: 8,
    borderCurve: 'continuous',
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  ownedBadgeListText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  quickAddBtnList: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SIZES.sm,
  },
  toast: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderCurve: 'continuous',
    gap: 8,
    elevation: 6,
    boxShadow: '0px 3px 4px rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: COLORS.success + '40',
  },
  toastText: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  /* ===== VIEW BAR ===== */
  viewBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
  },
  viewCount: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkGray,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: 2,
  },
  viewToggleBtn: {
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radius - 2,
    borderCurve: 'continuous',
  },
  viewToggleBtnActive: {
    backgroundColor: COLORS.accent,
  },
  /* ===== GRID 4 VIEW ===== */
  grid4Row: {
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.sm,
    marginBottom: SIZES.sm,
  },
  grid4Item: {
    width: '23%',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderCurve: 'continuous',
    paddingBottom: 4,
    overflow: 'hidden',
  },
  cardImageGrid4: {
    width: '100%',
    aspectRatio: 0.71,
    backgroundColor: COLORS.darkGray,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  cardNameGrid4: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 2,
    marginTop: 3,
  },
  cardPriceGrid4: {
    color: COLORS.accent,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  /* ===== LIST VIEW ===== */
  cardRowList: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    marginBottom: SIZES.sm,
    marginHorizontal: SIZES.lg,
    padding: SIZES.sm,
  },
  cardImageList: {
    width: 50,
    height: 70,
    borderRadius: 4,
    borderCurve: 'continuous',
    backgroundColor: COLORS.darkGray,
    marginRight: SIZES.md,
  },
  cardInfoList: {
    flex: 1,
  },
  cardNameList: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardSetList: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  cardPriceList: {
    color: COLORS.accent,
    fontSize: FONTS.body,
    fontWeight: '700',
    marginLeft: SIZES.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
    gap: SIZES.md,
  },
  emptyText: {
    color: COLORS.gray,
    fontSize: FONTS.title,
  },
  clearFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    gap: SIZES.sm,
    marginTop: SIZES.sm,
  },
  clearFiltersBtnText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  /* ===== B1 — Error state ===== */
  errorContainer: {
    gap: SIZES.md,
    padding: SIZES.xl,
  },
  errorText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.sm,
  },
  retryBtnText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});
export default CardsScreen;
