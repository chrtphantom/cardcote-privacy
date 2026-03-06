import { memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const TopMoversCarousel = memo(
  ({ title, cards, onCardPress, isLoading = false, showPrice = false, currency = 'USD' }) => {
    const symbol = currency === 'EUR' ? '\u20ac' : '$';

    const getDisplayValue = (card) => {
      if (showPrice) {
        if (currency === 'EUR') {
          const p = parseFloat(card.cmPrice || 0);
          return p > 0 ? p : parseFloat(card.cmFoilPrice || 0);
        }
        const p = parseFloat(card.price || 0);
        return p > 0 ? p : parseFloat(card.foilPrice || 0);
      }
      // Delta mode
      if (currency === 'EUR') {
        const d = parseFloat(card.cmDelta7dPrice || 0);
        return d !== 0 ? d : parseFloat(card.cmDelta7dPriceFoil || 0);
      }
      const d = parseFloat(card.delta7dPrice || 0);
      return d !== 0 ? d : parseFloat(card.delta7dPriceFoil || 0);
    };
    if (isLoading) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
          </View>
        </View>
      );
    }

    if (!cards || cards.length === 0) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.emptyText}>No cards available</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
        >
          {cards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={styles.card}
              onPress={() => onCardPress(card)}
              activeOpacity={0.8}
              accessibilityLabel={`${card.name}, ${showPrice ? 'price' : '7-day change'}: ${symbol}${getDisplayValue(card).toFixed(2)}`}
              accessibilityRole="button"
            >
              <Image
                source={{ uri: card.image }}
                style={styles.image}
                contentFit="cover"
                cachePolicy="memory-disk"
              />
              <Text style={styles.cardName} numberOfLines={1}>
                {card.name}
              </Text>
              <Text style={[styles.change, showPrice && styles.changePrice]}>
                {`${symbol}${getDisplayValue(card).toFixed(2)}`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    marginVertical: SIZES.lg,
  },
  title: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginBottom: SIZES.md,
    marginHorizontal: SIZES.lg,
  },
  scrollContent: {
    paddingHorizontal: SIZES.lg,
    paddingRight: SIZES.lg,
  },
  card: {
    marginRight: SIZES.lg,
    alignItems: 'center',
  },
  image: {
    width: 100,
    height: 140,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    backgroundColor: COLORS.darkGray,
    marginBottom: SIZES.md,
  },
  cardName: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    width: 100,
    textAlign: 'center',
    marginBottom: SIZES.xs,
  },
  change: {
    fontSize: FONTS.small,
    fontWeight: '600',
    color: COLORS.success,
  },
  changePrice: {
    color: COLORS.success,
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.gray,
    textAlign: 'center',
    marginVertical: SIZES.xl,
  },
});

export default TopMoversCarousel;
