import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Svg, { Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { fetchCardPriceHistory } from '../services/api';

const FREE_PERIODS = [{ label: '7d', days: 7 }];

const ALL_PERIODS = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: 'All', days: null },
];

const CHART_HEIGHT = 140;
const CHART_PADDING = { top: 16, bottom: 28, left: 44, right: 12 };

const ExpandedPriceChart = ({
  cardId,
  currency,
  onDetailsPress,
  embedded = false,
  isPremium = false,
}) => {
  const PERIODS = isPremium ? ALL_PERIODS : FREE_PERIODS;

  const [priceData, setPriceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [touchIndex, setTouchIndex] = useState(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchCardPriceHistory(cardId);
        if (!cancelled) setPriceData(data);
      } catch (_err) {
        if (!cancelled) setError('Unable to load price data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [cardId]);

  // Select the right data source based on currency
  const rawLines = useMemo(() => {
    if (!priceData) return [];
    const lines = currency === 'EUR' ? priceData.lines_cm : priceData.lines;
    if (!Array.isArray(lines)) return [];
    return lines;
  }, [priceData, currency]);

  // Filter by period and extract price points
  const chartPoints = useMemo(() => {
    if (!rawLines.length) return [];

    const now = Date.now() / 1000;
    const period = PERIODS.find((p) => p.label === selectedPeriod);
    const cutoff = period.days ? now - period.days * 86400 : 0;

    const filtered = rawLines
      .filter((point) => {
        const ts = parseFloat(point.date);
        return ts >= cutoff;
      })
      .map((point) => {
        const ts = parseFloat(point.date);
        // Use Normal price first, fallback to Foil, then closePrice
        const price =
          parseFloat(point.Normal) || parseFloat(point.Foil) || parseFloat(point.closePrice) || 0;
        return { ts, price };
      })
      .filter((p) => p.price > 0)
      .sort((a, b) => a.ts - b.ts);

    return filtered;
  }, [rawLines, selectedPeriod, PERIODS]);

  // Use measured container width if available, fallback to screen-based calc
  const effectiveWidth =
    containerWidth > 0 ? containerWidth : Dimensions.get('window').width - SIZES.md * 4;
  const chartWidth = effectiveWidth - CHART_PADDING.left - CHART_PADDING.right;
  const chartH = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;

  const handleLayout = useCallback(
    (e) => {
      const { width } = e.nativeEvent.layout;
      if (width > 0 && Math.abs(width - containerWidth) > 2) {
        setContainerWidth(width);
      }
    },
    [containerWidth]
  );

  // Compute min/max for Y axis
  const { minPrice, maxPrice } = useMemo(() => {
    if (!chartPoints.length) return { minPrice: 0, maxPrice: 1 };
    const prices = chartPoints.map((p) => p.price);
    let min = Math.min(...prices);
    let max = Math.max(...prices);
    // Add 10% padding
    const range = max - min || max * 0.1 || 0.1;
    min = Math.max(0, min - range * 0.1);
    max = max + range * 0.1;
    return { minPrice: min, maxPrice: max };
  }, [chartPoints]);

  // Map points to SVG coordinates
  const svgPoints = useMemo(() => {
    if (!chartPoints.length) return [];
    const minTs = chartPoints[0].ts;
    const maxTs = chartPoints[chartPoints.length - 1].ts;
    const tsRange = maxTs - minTs || 1;
    const priceRange = maxPrice - minPrice || 1;

    return chartPoints.map((p) => ({
      x: CHART_PADDING.left + ((p.ts - minTs) / tsRange) * chartWidth,
      y: CHART_PADDING.top + (1 - (p.price - minPrice) / priceRange) * chartH,
      price: p.price,
      ts: p.ts,
    }));
  }, [chartPoints, chartWidth, chartH, minPrice, maxPrice]);

  // Build SVG path
  const pathD = useMemo(() => {
    if (svgPoints.length < 2) return '';
    return svgPoints
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  }, [svgPoints]);

  // Area fill path (for gradient effect)
  const areaD = useMemo(() => {
    if (svgPoints.length < 2) return '';
    const bottom = CHART_PADDING.top + chartH;
    const first = svgPoints[0];
    const last = svgPoints[svgPoints.length - 1];
    return `${pathD} L${last.x.toFixed(1)},${bottom} L${first.x.toFixed(1)},${bottom} Z`;
  }, [pathD, svgPoints, chartH]);

  // Y-axis labels
  const yLabels = useMemo(() => {
    const count = 4;
    const labels = [];
    const priceRange = maxPrice - minPrice;
    for (let i = 0; i < count; i++) {
      const price = minPrice + (priceRange * i) / (count - 1);
      const y = CHART_PADDING.top + (1 - i / (count - 1)) * chartH;
      labels.push({ price, y });
    }
    return labels;
  }, [minPrice, maxPrice, chartH]);

  // X-axis labels (dates)
  const xLabels = useMemo(() => {
    if (!svgPoints.length) return [];
    const count = 4;
    const labels = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.round((i / (count - 1)) * (svgPoints.length - 1));
      const p = svgPoints[idx];
      const d = new Date(p.ts * 1000);
      const label = `${d.getDate()}/${d.getMonth() + 1}`;
      labels.push({ x: p.x, label });
    }
    return labels;
  }, [svgPoints]);

  // Price trend (first vs last)
  const trendColor = useMemo(() => {
    if (chartPoints.length < 2) return COLORS.gray;
    return chartPoints[chartPoints.length - 1].price >= chartPoints[0].price
      ? COLORS.success
      : COLORS.danger;
  }, [chartPoints]);

  const currencySymbol = currency === 'EUR' ? '€' : '$';

  // Handle touch on chart to show crosshair
  // Using onTouchStart/onTouchMove instead of responder system
  // to avoid conflict with FlatList scroll and respond to simple taps
  // Clear any pending hide timer on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const findClosestPoint = useCallback(
    (touchX) => {
      if (!svgPoints.length) return;
      let closest = 0;
      let minDist = Infinity;
      svgPoints.forEach((p, i) => {
        const dist = Math.abs(p.x - touchX);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });
      setTouchIndex(closest);
    },
    [svgPoints]
  );

  const handleTouchStart = useCallback(
    (evt) => {
      if (!isPremium) return;
      // Cancel any pending hide timer when user touches again
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      findClosestPoint(evt.nativeEvent.locationX);
    },
    [isPremium, findClosestPoint]
  );

  const handleTouchMove = useCallback(
    (evt) => {
      if (!isPremium) return;
      findClosestPoint(evt.nativeEvent.locationX);
    },
    [isPremium, findClosestPoint]
  );

  const handleTouchEnd = useCallback(() => {
    // Keep the value displayed for 2.5 seconds after release
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setTouchIndex(null);
      hideTimerRef.current = null;
    }, 2500);
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading chart...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!chartPoints.length) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No price data available</Text>
        {onDetailsPress && (
          <TouchableOpacity style={styles.detailsButton} onPress={onDetailsPress}>
            <Text style={styles.detailsButtonText}>View Details</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const touchedPoint = touchIndex !== null ? svgPoints[touchIndex] : null;

  return (
    <View style={[styles.container, embedded && styles.containerEmbedded]} onLayout={handleLayout}>
      {/* Period selector */}
      <View style={styles.topRow}>
        <View style={styles.periodSelector}>
          {ALL_PERIODS.map((p) => {
            const isLocked = !isPremium && p.label !== '7d';
            const isActive = selectedPeriod === p.label;
            return (
              <TouchableOpacity
                key={p.label}
                style={[
                  styles.periodButton,
                  isActive && styles.periodButtonActive,
                  isLocked && styles.periodButtonLocked,
                ]}
                onPress={() => {
                  if (!isLocked) setSelectedPeriod(p.label);
                }}
                activeOpacity={isLocked ? 1 : 0.7}
                accessibilityLabel={
                  isLocked ? `${p.label} price history (premium)` : `Show ${p.label} price history`
                }
                accessibilityRole="button"
              >
                <View style={styles.periodButtonInner}>
                  <Text
                    style={[
                      styles.periodText,
                      isActive && styles.periodTextActive,
                      isLocked && styles.periodTextLocked,
                    ]}
                  >
                    {p.label}
                  </Text>
                  {isLocked && (
                    <MaterialCommunityIcons
                      name="lock"
                      size={12}
                      color={COLORS.accent}
                      style={styles.lockIcon}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Current price display */}
        {touchedPoint ? (
          <Text style={[styles.currentPrice, { color: trendColor }]}>
            {currencySymbol}
            {touchedPoint.price.toFixed(2)}
          </Text>
        ) : (
          <Text style={[styles.currentPrice, { color: trendColor }]}>
            {currencySymbol}
            {chartPoints[chartPoints.length - 1].price.toFixed(2)}
          </Text>
        )}
      </View>

      {/* SVG Chart */}
      <View
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <Svg width={effectiveWidth} height={CHART_HEIGHT}>
          {/* Grid lines */}
          {yLabels.map((yl, i) => (
            <Line
              key={`grid-${i}`}
              x1={CHART_PADDING.left}
              y1={yl.y}
              x2={effectiveWidth - CHART_PADDING.right}
              y2={yl.y}
              stroke={COLORS.lightGray + '30'}
              strokeWidth={1}
            />
          ))}

          {/* Y-axis labels */}
          {yLabels.map((yl, i) => (
            <SvgText
              key={`ylabel-${i}`}
              x={CHART_PADDING.left - 6}
              y={yl.y + 3}
              fill={COLORS.gray}
              fontSize={9}
              textAnchor="end"
            >
              {`${currencySymbol}${yl.price.toFixed(2)}`}
            </SvgText>
          ))}

          {/* X-axis labels */}
          {xLabels.map((xl, i) => (
            <SvgText
              key={`xlabel-${i}`}
              x={xl.x}
              y={CHART_HEIGHT - 4}
              fill={COLORS.gray}
              fontSize={9}
              textAnchor="middle"
            >
              {xl.label}
            </SvgText>
          ))}

          {/* Area fill */}
          {areaD ? <Path d={areaD} fill={trendColor + '15'} /> : null}

          {/* Line */}
          {pathD ? (
            <Path
              d={pathD}
              fill="none"
              stroke={trendColor}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ) : null}

          {/* Touch crosshair */}
          {touchedPoint && (
            <>
              <Line
                x1={touchedPoint.x}
                y1={CHART_PADDING.top}
                x2={touchedPoint.x}
                y2={CHART_PADDING.top + chartH}
                stroke={COLORS.white + '50'}
                strokeWidth={1}
                strokeDasharray="4,3"
              />
              <Circle
                cx={touchedPoint.x}
                cy={touchedPoint.y}
                r={4}
                fill={trendColor}
                stroke={COLORS.white}
                strokeWidth={1.5}
              />
              {/* Date tooltip */}
              <SvgText
                x={touchedPoint.x}
                y={CHART_HEIGHT - 4}
                fill={COLORS.white}
                fontSize={9}
                textAnchor="middle"
                fontWeight="bold"
              >
                {new Date(touchedPoint.ts * 1000).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                })}
              </SvgText>
            </>
          )}
        </Svg>
      </View>

      {/* Details button */}
      {onDetailsPress && (
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={onDetailsPress}
          accessibilityLabel="View card details"
          accessibilityRole="button"
        >
          <Text style={styles.detailsButtonText}>View Details</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.darkGray,
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray + '20',
    marginHorizontal: SIZES.md,
  },
  containerEmbedded: {
    marginHorizontal: 0,
    paddingHorizontal: SIZES.xs,
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
  },
  loadingText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    textAlign: 'center',
    marginTop: SIZES.sm,
  },
  errorText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    textAlign: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
    paddingHorizontal: SIZES.xs,
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 4,
  },
  periodButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: COLORS.card,
  },
  periodButtonActive: {
    backgroundColor: COLORS.accent,
  },
  periodButtonLocked: {
    opacity: 0.55,
    borderWidth: 1,
    borderColor: COLORS.accent + '50',
  },
  periodButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  periodText: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '600',
  },
  periodTextActive: {
    color: COLORS.white,
  },
  periodTextLocked: {
    color: COLORS.accent,
  },
  lockIcon: {
    marginTop: 1,
  },
  currentPrice: {
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  detailsButton: {
    alignSelf: 'center',
    marginTop: SIZES.sm,
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.sm,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  detailsButtonText: {
    color: COLORS.accent,
    fontSize: FONTS.small,
    fontWeight: '600',
  },
});

export default ExpandedPriceChart;
