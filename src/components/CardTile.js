import { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { COLORS, FONTS, SIZES } from '../constants/theme';

const CardTile = memo(({ card, onPress, loading = false }) => {
  const rawPrice = parseFloat(card.price || 0);
  const price = rawPrice > 0 ? rawPrice : parseFloat(card.foilPrice || 0);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityLabel={`${card.name}, $${price.toFixed(2)}`}
      accessibilityRole="button"
    >
      <View style={styles.imageContainer}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.accent} />
        ) : (
          <Image
            source={{ uri: card.image }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {card.name}
        </Text>
        <Text style={styles.price}>${price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    overflow: 'hidden',
    marginBottom: SIZES.lg,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 0.71,
    backgroundColor: COLORS.darkGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    padding: SIZES.md,
  },
  name: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginBottom: SIZES.xs,
  },
  price: {
    color: COLORS.accent,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
});

export default CardTile;
