import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

const PriceChange = ({ value, label = '24h', type = 'price' }) => {
  const numValue = parseFloat(value) || 0;
  const isPositive = numValue >= 0;
  const color = isPositive ? COLORS.success : COLORS.danger;
  const sign = isPositive ? '+' : '';

  const formatValue = () => {
    if (type === 'percentage') {
      return `${sign}${numValue.toFixed(2)}%`;
    }
    return `${sign}$${numValue.toFixed(2)}`;
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Text style={[styles.value, { color }]}>
        {formatValue()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  label: {
    fontSize: FONTS.small,
    color: COLORS.gray,
    marginBottom: 4,
  },
  value: {
    fontSize: FONTS.title,
    fontWeight: '600',
  },
});

export default PriceChange;
