import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const PLTrackerPanel = ({
  totalPurchaseValue,
  totalValue,
  totalPL,
  totalPLPct,
  showPLPanel,
  setShowPLPanel,
}) => {
  return (
    <TouchableOpacity
      style={styles.plCard}
      onPress={() => setShowPLPanel(!showPLPanel)}
      activeOpacity={0.8}
      accessibilityLabel={showPLPanel ? 'Collapse P&L Portfolio' : 'Expand P&L Portfolio'}
      accessibilityRole="button"
    >
      <View style={styles.plHeader}>
        <MaterialCommunityIcons name="chart-line" size={18} color={COLORS.accent} />
        <Text style={styles.plTitle}>P&L Portfolio</Text>
        <MaterialCommunityIcons
          name={showPLPanel ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={COLORS.gray}
        />
      </View>
      {totalPurchaseValue > 0 ? (
        <View style={styles.plStatsRow}>
          <View style={styles.plTeaserStat}>
            <Text style={styles.plTeaserStatLabel}>Invested</Text>
            <Text style={styles.plTeaserStatValue}>${totalPurchaseValue.toFixed(2)}</Text>
          </View>
          <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.gray} />
          <View style={styles.plTeaserStat}>
            <Text style={styles.plTeaserStatLabel}>Worth</Text>
            <Text style={styles.plTeaserStatValue}>${totalValue.toFixed(2)}</Text>
          </View>
          <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.gray} />
          <View style={styles.plTeaserStat}>
            <Text style={styles.plTeaserStatLabel}>P&L</Text>
            <Text
              style={[
                styles.plTeaserStatValue,
                { color: totalPL >= 0 ? COLORS.success : COLORS.danger },
              ]}
            >
              {totalPL >= 0 ? '+' : ''}
              {totalPL.toFixed(2)}
            </Text>
            <Text
              style={[styles.plPLPct, { color: totalPL >= 0 ? COLORS.success : COLORS.danger }]}
            >
              {totalPLPct >= 0 ? '+' : ''}
              {totalPLPct.toFixed(1)}%
            </Text>
          </View>
        </View>
      ) : (
        <Text style={styles.plEmpty}>Add purchase prices to track your P&L</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  plCard: {
    marginHorizontal: SIZES.lg,
    marginBottom: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  plHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
  },
  plTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  plEmpty: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginTop: SIZES.xs,
  },
  plStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.sm,
    marginTop: SIZES.sm,
  },
  plPLPct: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  plTeaserStat: {
    alignItems: 'center',
    gap: 2,
  },
  plTeaserStatLabel: {
    color: COLORS.gray,
    fontSize: 11,
  },
  plTeaserStatValue: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});

export default PLTrackerPanel;
