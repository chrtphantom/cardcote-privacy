import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import { RARITY_COLORS } from '../constants/cardConstants';

const PortfolioInsights = ({ insightsData, showInsights, setShowInsights }) => {
  return (
    <View style={styles.insightsCard}>
      <TouchableOpacity
        style={styles.insightsHeader}
        onPress={() => setShowInsights(!showInsights)}
        activeOpacity={0.8}
        accessibilityLabel={
          showInsights ? 'Collapse Portfolio Insights' : 'Expand Portfolio Insights'
        }
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="chart-box-outline" size={18} color={COLORS.accent} />
        <Text style={styles.insightsTitle}>Portfolio Insights</Text>
        <MaterialCommunityIcons
          name={showInsights ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={COLORS.gray}
        />
      </TouchableOpacity>

      {showInsights && (
        <View style={styles.insightsBody}>
          {/* Most Valuable Card */}
          {insightsData.mostValuable && (
            <View style={styles.insightBlock}>
              <Text style={styles.insightLabel}>MOST VALUABLE</Text>
              <View style={styles.insightHighlight}>
                <MaterialCommunityIcons name="trophy" size={16} color="#ffd700" />
                <Text style={styles.insightHighlightName} numberOfLines={1}>
                  {insightsData.mostValuable.name}
                </Text>
                <Text style={styles.insightHighlightValue}>
                  ${insightsData.mostValuable.totalVal.toFixed(2)}
                </Text>
              </View>
              {insightsData.mostValuable.qty > 1 && (
                <Text style={styles.insightSubtext}>
                  {insightsData.mostValuable.qty} copies x $
                  {insightsData.mostValuable.unitPrice.toFixed(2)}
                </Text>
              )}
            </View>
          )}

          {/* Top Gainers / Top Losers */}
          {insightsData.gainers.length > 0 || insightsData.losers.length > 0 ? (
            <View style={styles.insightBlock}>
              <View style={styles.insightColumns}>
                <View style={styles.insightCol}>
                  <Text style={[styles.insightLabel, { color: COLORS.success }]}>TOP GAINERS</Text>
                  {insightsData.gainers.map((g, i) => (
                    <View key={g.id} style={styles.insightRow}>
                      <Text style={styles.insightRank}>{i + 1}.</Text>
                      <Text style={styles.insightCardName} numberOfLines={1}>
                        {g.name}
                      </Text>
                      <Text style={[styles.insightProfit, { color: COLORS.success }]}>
                        +${g.profit.toFixed(0)}
                      </Text>
                    </View>
                  ))}
                  {insightsData.gainers.length === 0 && (
                    <Text style={styles.insightEmpty}>No gains yet</Text>
                  )}
                </View>
                <View style={styles.insightColDivider} />
                <View style={styles.insightCol}>
                  <Text style={[styles.insightLabel, { color: COLORS.danger }]}>TOP LOSERS</Text>
                  {insightsData.losers.map((l, i) => (
                    <View key={l.id} style={styles.insightRow}>
                      <Text style={styles.insightRank}>{i + 1}.</Text>
                      <Text style={styles.insightCardName} numberOfLines={1}>
                        {l.name}
                      </Text>
                      <Text style={[styles.insightProfit, { color: COLORS.danger }]}>
                        -${Math.abs(l.profit).toFixed(0)}
                      </Text>
                    </View>
                  ))}
                  {insightsData.losers.length === 0 && (
                    <Text style={styles.insightEmpty}>No losses</Text>
                  )}
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.insightBlock}>
              <Text style={styles.insightEmpty}>
                Add purchase prices in P&L Tracker to see gainers/losers
              </Text>
            </View>
          )}

          {/* Value by Set */}
          {insightsData.valueBySet.length > 0 && (
            <View style={styles.insightBlock}>
              <Text style={styles.insightLabel}>VALUE BY SET</Text>
              {insightsData.valueBySet.map((s) => (
                <View key={s.name} style={styles.insightBarRow}>
                  <Text style={styles.insightBarLabel} numberOfLines={1}>
                    {s.name}
                  </Text>
                  <View style={styles.insightBarTrack}>
                    <View
                      style={[
                        styles.insightBarFill,
                        { width: `${Math.max(2, s.pct)}%`, backgroundColor: COLORS.accent },
                      ]}
                    />
                  </View>
                  <Text style={styles.insightBarValue}>${s.value.toFixed(0)}</Text>
                  <Text style={styles.insightBarPct}>{s.pct.toFixed(0)}%</Text>
                </View>
              ))}
            </View>
          )}

          {/* Value by Rarity */}
          {insightsData.valueByRarity.length > 0 && (
            <View style={styles.insightBlock}>
              <Text style={styles.insightLabel}>VALUE BY RARITY</Text>
              {insightsData.valueByRarity.map((r) => (
                <View key={r.name} style={styles.insightBarRow}>
                  <Text style={styles.insightBarLabel} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <View style={styles.insightBarTrack}>
                    <View
                      style={[
                        styles.insightBarFill,
                        {
                          width: `${Math.max(2, r.pct)}%`,
                          backgroundColor: RARITY_COLORS[r.name] || COLORS.gray,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.insightBarValue}>${r.value.toFixed(0)}</Text>
                  <Text style={styles.insightBarPct}>{r.pct.toFixed(0)}%</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  insightsCard: {
    marginHorizontal: SIZES.lg,
    marginTop: SIZES.md,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SIZES.md,
    gap: SIZES.sm,
  },
  insightsTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  insightsBody: {
    paddingHorizontal: SIZES.md,
    paddingBottom: SIZES.md,
  },
  insightBlock: {
    marginBottom: SIZES.md,
  },
  insightLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: SIZES.xs,
  },
  insightHighlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    backgroundColor: 'rgba(255,215,0,0.08)',
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.20)',
  },
  insightHighlightName: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  insightHighlightValue: {
    color: '#ffd700',
    fontSize: FONTS.body,
    fontWeight: '700',
  },
  insightSubtext: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginTop: 2,
    marginLeft: 32,
  },
  insightColumns: {
    flexDirection: 'row',
  },
  insightCol: {
    flex: 1,
  },
  insightColDivider: {
    width: 1,
    backgroundColor: COLORS.lightGray + '20',
    marginHorizontal: SIZES.sm,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  insightRank: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    width: 16,
  },
  insightCardName: {
    flex: 1,
    color: COLORS.white,
    fontSize: FONTS.small,
  },
  insightProfit: {
    fontSize: FONTS.small,
    fontWeight: '600',
    marginLeft: SIZES.xs,
  },
  insightEmpty: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    fontStyle: 'italic',
    marginTop: SIZES.xs,
  },
  insightBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
    gap: SIZES.xs,
  },
  insightBarLabel: {
    color: COLORS.white,
    fontSize: FONTS.small,
    width: 90,
  },
  insightBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: 4,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  insightBarFill: {
    height: '100%',
    borderRadius: 4,
    borderCurve: 'continuous',
  },
  insightBarValue: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
    width: 42,
    textAlign: 'right',
  },
  insightBarPct: {
    color: COLORS.gray,
    fontSize: 11,
    width: 30,
    textAlign: 'right',
  },
});

export default PortfolioInsights;
