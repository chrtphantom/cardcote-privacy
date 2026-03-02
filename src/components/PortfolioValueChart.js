import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Polyline, Polygon, Circle, Line, Text as SvgText } from 'react-native-svg';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const PortfolioValueChart = ({ portfolioHistory, historyPeriod, setHistoryPeriod }) => {
  // Early return if insufficient data
  if (!portfolioHistory || portfolioHistory.length < 2) {
    return null;
  }

  // Define period mappings
  const PERIODS = { '7d': 7, '30d': 30, '90d': 90, 'All': 9999 };
  const days = PERIODS[historyPeriod] || 30;
  const filtered = portfolioHistory.slice(-days);

  // Require at least 2 points for chart
  if (filtered.length < 2) {
    return null;
  }

  // Extract prices and calculate min/max with 2% padding
  const prices = filtered.map(h => h.value);
  const minP = Math.min(...prices) * 0.98;
  const maxP = Math.max(...prices) * 1.02;
  const range = maxP - minP || 1;

  /* Chart dimensions — left padding holds Y-axis labels, bottom holds X-axis dates */
  const W = 360;
  const H = 130;
  const PAD = { t: 10, b: 24, l: 44, r: 8 };
  const cW = W - PAD.l - PAD.r;
  const cH = H - PAD.t - PAD.b;

  /* Precompute all point coordinates once */
  const ptCoords = filtered.map((h, i) => ({
    x: PAD.l + (i / (filtered.length - 1)) * cW,
    y: PAD.t + (1 - (h.value - minP) / range) * cH,
  }));
  const points = ptCoords.map(p => `${p.x},${p.y}`).join(' ');
  const areaPoints =
    points +
    ` ${PAD.l + cW},${PAD.t + cH} ${PAD.l},${PAD.t + cH}`;

  // Calculate change and trend color
  const change = filtered[filtered.length - 1].value - filtered[0].value;
  const changePct = ((change / (filtered[0].value || 1)) * 100).toFixed(1);
  const trendColor = change >= 0 ? COLORS.success : COLORS.danger;

  /* End-point dot coordinates */
  const lx = ptCoords[ptCoords.length - 1].x;
  const ly = ptCoords[ptCoords.length - 1].y;

  /* 4 horizontal grid levels evenly distributed between minP and maxP */
  const GRID_COUNT = 4;
  const gridLevels = Array.from({ length: GRID_COUNT }, (_, i) => {
    const frac = i / (GRID_COUNT - 1); /* 0, 0.33, 0.67, 1 */
    const value = minP + frac * range;
    const y = PAD.t + (1 - frac) * cH;
    const label =
      value >= 1000
        ? '$' + (value / 1000).toFixed(1) + 'k'
        : '$' + value.toFixed(0);
    return { y, label };
  });

  /* Format date helper: converts ISO string to "Jan 15" format */
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  /* X-axis: first, middle, last date formatted as "Jan 15" */
  const midIdx = Math.floor((filtered.length - 1) / 2);
  const xLabels = [
    { idx: 0, date: filtered[0].date },
    { idx: midIdx, date: filtered[midIdx].date },
    { idx: filtered.length - 1, date: filtered[filtered.length - 1].date },
  ];

  /* Calculate statistics */
  const highPrice = Math.max(...prices);
  const lowPrice = Math.min(...prices);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

  return (
    <View style={styles.portfolioChartContainer}>
      {/* Header with title and period selector */}
      <View style={styles.portfolioChartHeader}>
        <View>
          <Text style={styles.portfolioChartLabel}>Portfolio History</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <Text style={[styles.portfolioChartDelta, { color: trendColor }]}>
              {change >= 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)} ({change >= 0 ? '+' : ''}{changePct}%)
            </Text>
          </View>
        </View>

        {/* Period selector buttons */}
        <View style={styles.periodSelector}>
          {Object.keys(PERIODS).map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.periodBtn, historyPeriod === p && styles.periodBtnActive]}
              onPress={() => setHistoryPeriod(p)}
              accessibilityLabel={`View ${p} history`}
              accessibilityRole="button"
            >
              <Text style={[styles.periodBtnText, historyPeriod === p && styles.periodBtnTextActive]}>
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* SVG Chart */}
      <Svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 148 }}>
        {/* Dashed horizontal grid lines + Y-axis price labels */}
        {gridLevels.map((gl, i) => (
          <React.Fragment key={'grid-' + i}>
            <Line
              x1={PAD.l}
              y1={gl.y}
              x2={PAD.l + cW}
              y2={gl.y}
              stroke="#2A2A4A"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <SvgText
              x={PAD.l - 4}
              y={gl.y + 4}
              textAnchor="end"
              fontSize="8"
              fill="#606080"
            >
              {gl.label}
            </SvgText>
          </React.Fragment>
        ))}

        {/* Gradient area fill */}
        <Polygon points={areaPoints} fill={trendColor} opacity="0.08" />

        {/* Price line */}
        <Polyline
          points={points}
          fill="none"
          stroke={trendColor}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* End-point dot */}
        <Circle
          cx={lx}
          cy={ly}
          r="4"
          fill={trendColor}
          stroke={COLORS.white}
          strokeWidth="1.5"
        />

        {/* X-axis date labels */}
        {xLabels.map((xl, i) => {
          const x = PAD.l + (xl.idx / (filtered.length - 1)) * cW;
          const anchor = i === 0 ? 'start' : i === xLabels.length - 1 ? 'end' : 'middle';
          return (
            <SvgText
              key={'xl-' + i}
              x={x}
              y={H - 4}
              textAnchor={anchor}
              fontSize="8"
              fill="#606080"
            >
              {formatDate(xl.date)}
            </SvgText>
          );
        })}
      </Svg>

      {/* Portfolio statistics: High, Low, Average */}
      <View style={styles.portfolioStats}>
        <View style={styles.portfolioStatItem}>
          <Text style={styles.portfolioStatValue}>${highPrice.toFixed(2)}</Text>
          <Text style={styles.portfolioStatLabel}>High</Text>
        </View>
        <View style={styles.portfolioStatDivider} />
        <View style={styles.portfolioStatItem}>
          <Text style={styles.portfolioStatValue}>${lowPrice.toFixed(2)}</Text>
          <Text style={styles.portfolioStatLabel}>Low</Text>
        </View>
        <View style={styles.portfolioStatDivider} />
        <View style={styles.portfolioStatItem}>
          <Text style={styles.portfolioStatValue}>${avgPrice.toFixed(2)}</Text>
          <Text style={styles.portfolioStatLabel}>Avg</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  portfolioChartContainer: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.lg,
    padding: SIZES.lg,
  },
  portfolioChartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.sm,
  },
  portfolioChartLabel: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '700',
  },
  portfolioChartDelta: {
    fontSize: FONTS.small,
    fontWeight: '700',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 4,
  },
  periodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: COLORS.darkGray,
  },
  periodBtnActive: {
    backgroundColor: COLORS.accent,
  },
  periodBtnText: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '600',
  },
  periodBtnTextActive: {
    color: COLORS.white,
  },
  portfolioStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SIZES.sm,
    paddingTop: SIZES.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.darkGray,
  },
  portfolioStatItem: {
    alignItems: 'center',
  },
  portfolioStatValue: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '700',
  },
  portfolioStatLabel: {
    color: COLORS.gray,
    fontSize: 9,
    marginTop: 2,
  },
  portfolioStatDivider: {
    width: 1,
    backgroundColor: COLORS.darkGray,
    height: '100%',
  },
});

export default PortfolioValueChart;
