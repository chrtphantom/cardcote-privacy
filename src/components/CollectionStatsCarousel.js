import { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import {
  RARITY_COLORS,
  RARITY_ICONS,
  COLOR_ICONS,
  COLOR_COLORS,
  CATEGORY_ICONS,
  RARITY_ORDER_NO_PROMO as RARITY_ORDER,
  COLOR_ORDER,
  CATEGORY_ORDER,
} from '../constants/cardConstants';
import SvgIcon from './SvgIcon';

const CollectionStatsCarousel = ({
  stats,
  activeSlide,
  setActiveSlide,
  selectedSet,
  setSelectedSet,
  selectedRarity,
  setSelectedRarity,
  selectedColor,
  setSelectedColor,
  selectedCategory,
  setSelectedCategory,
  fullSetMode,
  setFullSetMode,
}) => {
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  return (
    <View
      style={styles.sliderContainer}
      onTouchStart={(e) => {
        touchStartX.current = e.nativeEvent.pageX;
        touchStartY.current = e.nativeEvent.pageY;
      }}
      onTouchEnd={(e) => {
        const diffX = e.nativeEvent.pageX - touchStartX.current;
        const diffY = e.nativeEvent.pageY - touchStartY.current;
        // Only swipe if horizontal movement > 50px AND horizontal > vertical (real swipe, not a tap)
        if (Math.abs(diffX) > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
          if (diffX > 0) {
            setActiveSlide((prev) => Math.max(0, prev - 1));
          } else {
            setActiveSlide((prev) => Math.min(3, prev + 1));
          }
          setSelectedSet(null);
          setSelectedRarity(null);
          setSelectedColor(null);
          setSelectedCategory(null);
        }
      }}
    >
      <View style={styles.slide}>
        {/* Slide 1: By Set */}
        {activeSlide === 0 && (
          <>
            <View style={styles.slideTitleRow}>
              <Text style={styles.slideTitle}>By Set</Text>
              <View style={styles.modeToggle}>
                <TouchableOpacity
                  style={[styles.modeBtn, fullSetMode && styles.modeBtnActive]}
                  onPress={() => setFullSetMode(true)}
                  accessibilityLabel="Switch to full set mode"
                  accessibilityRole="button"
                >
                  <Text style={[styles.modeBtnText, fullSetMode && styles.modeBtnTextActive]}>
                    Full-set
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modeBtn, !fullSetMode && styles.modeBtnActive]}
                  onPress={() => setFullSetMode(false)}
                  accessibilityLabel="Switch to unique mode"
                  accessibilityRole="button"
                >
                  <Text style={[styles.modeBtnText, !fullSetMode && styles.modeBtnTextActive]}>
                    Unique
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {Object.entries(stats.bySet).map(([setName, { owned, total, code }]) => {
              const pct = total > 0 ? (owned / total) * 100 : 0;
              const isSelected = selectedSet === setName;
              return (
                <TouchableOpacity
                  key={setName}
                  onPress={() => setSelectedSet(isSelected ? null : setName)}
                  activeOpacity={0.7}
                  accessibilityLabel={`${setName}, ${owned} of ${total}`}
                  accessibilityRole="button"
                >
                  <View style={[styles.barRow, isSelected && styles.barRowSelected]}>
                    <Text
                      style={[
                        styles.barLabel,
                        { width: 110 },
                        isSelected && styles.barLabelSelected,
                      ]}
                      numberOfLines={1}
                    >
                      {code} - {setName}
                    </Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.max(pct, 1)}%`,
                            backgroundColor: isSelected ? COLORS.accent : 'rgba(233,69,96,0.6)',
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barPct, isSelected && styles.barPctSelected]}>
                      {owned}/{total}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {/* Slide 2: By Rarity */}
        {activeSlide === 1 && (
          <>
            <View style={styles.slideTitleRow}>
              <Text style={styles.slideTitle}>By Rarity</Text>
            </View>
            {RARITY_ORDER.filter((r) => stats.byRarity[r]).map((rarity) => {
              const data = stats.byRarity[rarity] || { owned: 0, total: 0 };
              const pct = data.total > 0 ? (data.owned / data.total) * 100 : 0;
              const isSelected = selectedRarity === rarity;
              return (
                <TouchableOpacity
                  key={rarity}
                  onPress={() => setSelectedRarity(isSelected ? null : rarity)}
                  activeOpacity={0.7}
                  accessibilityLabel={`${rarity}, ${data.owned} of ${data.total}`}
                  accessibilityRole="button"
                >
                  <View style={[styles.barRow, isSelected && styles.barRowSelected]}>
                    <View style={styles.barIcon}>
                      <SvgIcon uri={RARITY_ICONS[rarity]} width={20} height={20} />
                    </View>
                    <Text style={[styles.barLabel, isSelected && styles.barLabelSelected]}>
                      {rarity}
                    </Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.max(pct, 1)}%`,
                            backgroundColor: isSelected
                              ? RARITY_COLORS[rarity] || COLORS.accent
                              : `${RARITY_COLORS[rarity] || COLORS.accent}99`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barPct, isSelected && styles.barPctSelected]}>
                      {data.owned}/{data.total}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {/* Slide 3: By Color */}
        {activeSlide === 2 && (
          <>
            <View style={styles.slideTitleRow}>
              <Text style={styles.slideTitle}>By Color</Text>
            </View>
            {COLOR_ORDER.filter((c) => stats.byColor[c]).map((color) => {
              const data = stats.byColor[color] || { owned: 0, total: 0 };
              const pct = data.total > 0 ? (data.owned / data.total) * 100 : 0;
              const isSelected = selectedColor === color;
              return (
                <TouchableOpacity
                  key={color}
                  onPress={() => setSelectedColor(isSelected ? null : color)}
                  activeOpacity={0.7}
                  accessibilityLabel={`${color}, ${data.owned} of ${data.total}`}
                  accessibilityRole="button"
                >
                  <View style={[styles.barRow, isSelected && styles.barRowSelected]}>
                    <View style={styles.barIcon}>
                      <SvgIcon uri={COLOR_ICONS[color]} width={20} height={20} />
                    </View>
                    <Text style={[styles.barLabel, isSelected && styles.barLabelSelected]}>
                      {color}
                    </Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.max(pct, 1)}%`,
                            backgroundColor: isSelected
                              ? COLOR_COLORS[color] || COLORS.accent
                              : `${COLOR_COLORS[color] || COLORS.accent}99`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barPct, isSelected && styles.barPctSelected]}>
                      {data.owned}/{data.total}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {/* Slide 4: By Category */}
        {activeSlide === 3 && (
          <>
            <View style={styles.slideTitleRow}>
              <Text style={styles.slideTitle}>By Category</Text>
            </View>
            {CATEGORY_ORDER.filter((c) => stats.byCategory[c]).map((cat) => {
              const data = stats.byCategory[cat] || { owned: 0, total: 0 };
              const pct = data.total > 0 ? (data.owned / data.total) * 100 : 0;
              const isSelected = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setSelectedCategory(isSelected ? null : cat)}
                  activeOpacity={0.7}
                  accessibilityLabel={`${cat}, ${data.owned} of ${data.total}`}
                  accessibilityRole="button"
                >
                  <View style={[styles.barRow, isSelected && styles.barRowSelected]}>
                    <View style={styles.barIcon}>
                      <SvgIcon uri={CATEGORY_ICONS[cat]} width={20} height={20} />
                    </View>
                    <Text style={[styles.barLabel, isSelected && styles.barLabelSelected]}>
                      {cat}
                    </Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.max(pct, 1)}%`,
                            backgroundColor: isSelected ? COLORS.accent : 'rgba(233,69,96,0.5)',
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barPct, isSelected && styles.barPctSelected]}>
                      {data.owned}/{data.total}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}
      </View>

      {/* Dot indicators */}
      <View style={styles.dotsRow}>
        {[0, 1, 2, 3].map((i) => (
          <TouchableOpacity
            key={i}
            style={[styles.dot, activeSlide === i && styles.dotActive]}
            onPress={() => {
              setActiveSlide(i);
              setSelectedSet(null);
              setSelectedRarity(null);
              setSelectedColor(null);
              setSelectedCategory(null);
            }}
            accessibilityLabel={'Go to slide ' + (i + 1)}
            accessibilityRole="button"
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sliderContainer: {
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  slide: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.lg,
    borderCurve: 'continuous',
    padding: SIZES.lg,
    minHeight: 120,
  },
  slideTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.lg,
  },
  slideTitle: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '700',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
    gap: SIZES.sm,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderCurve: 'continuous',
  },
  barRowSelected: {
    backgroundColor: 'rgba(233,69,96,0.15)',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  barIcon: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barLabel: {
    fontSize: 11,
    color: COLORS.gray,
    width: 65,
  },
  barLabelSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.darkGray,
    borderRadius: 4,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
    borderCurve: 'continuous',
  },
  barPct: {
    fontSize: 11,
    color: COLORS.gray,
    width: 46,
    textAlign: 'right',
  },
  barPctSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: SIZES.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderCurve: 'continuous',
    backgroundColor: COLORS.lightGray,
  },
  dotActive: {
    backgroundColor: COLORS.accent,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.darkGray,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    marginBottom: SIZES.md,
    overflow: 'hidden',
  },
  modeBtn: {
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.lg,
  },
  modeBtnActive: {
    backgroundColor: COLORS.accent,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
  },
  modeBtnText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
  modeBtnTextActive: {
    color: COLORS.white,
  },
});

export default CollectionStatsCarousel;
