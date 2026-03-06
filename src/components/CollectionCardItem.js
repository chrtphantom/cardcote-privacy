import { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES } from '../constants/theme';

/**
 * Shared P&L blur handler — saves or deletes purchase price
 */
const handlePLBlur = async (item, editingPLValue, onSavePurchasePrice, setEditingPLCardId) => {
  if (editingPLValue && parseFloat(editingPLValue) > 0) {
    await onSavePurchasePrice(item.cardId, parseFloat(editingPLValue));
  } else {
    await onSavePurchasePrice(item.cardId, null);
  }
  setEditingPLCardId(null);
};

/**
 * Grid view (2-col) card item with image overlay, price, ID, qty buttons, and P&L input
 */
export const CollectionCardGridItem = memo(
  ({
    item,
    onPress,
    onQuantityChange,
    getCardPrice,
    showPLPanel,
    editingPLCardId,
    setEditingPLCardId,
    editingPLValue,
    setEditingPLValue,
    purchasePrices,
    onSavePurchasePrice,
  }) => {
    return (
      <View style={styles.gridItem}>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          accessibilityLabel={`${item.card.name}, ${item.quantity} ${item.quantity === 1 ? 'copy' : 'copies'}`}
          accessibilityRole="button"
        >
          <View style={styles.cardTile}>
            <Image
              source={{ uri: item.card.image }}
              style={styles.cardImageGrid}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.cardOverlay}>
              <Text style={styles.cardOverlayName} numberOfLines={2}>
                {item.card.name}
              </Text>
            </LinearGradient>
          </View>
        </TouchableOpacity>

        {/* Price + Value Row */}
        <View style={styles.cardValueRow}>
          <Text style={styles.cardPriceGrid}>
            ${(getCardPrice(item.card) * item.quantity).toFixed(2)}
          </Text>
        </View>

        {/* ID + Qty Buttons Row */}
        <View style={styles.cardIdQtyRow}>
          <Text style={styles.cardId}>#{item.card.id}</Text>
          <View style={styles.qtyButtonsRight}>
            <TouchableOpacity
              onPress={() => onQuantityChange(item.cardId, item.quantity - 1)}
              style={styles.qtyButton}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityLabel={`Remove one ${item.card.name}`}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="minus" size={10} color={COLORS.gray} />
            </TouchableOpacity>
            <Text style={styles.quantity}>{item.quantity}</Text>
            <TouchableOpacity
              onPress={() => onQuantityChange(item.cardId, item.quantity + 1)}
              style={styles.qtyButton}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              accessibilityLabel={`Add one ${item.card.name}`}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="plus" size={10} color={COLORS.gray} />
            </TouchableOpacity>
          </View>
        </View>

        {/* P&L Input Row */}
        {showPLPanel && (
          <View style={[styles.plInputRow, { paddingHorizontal: 8, paddingBottom: 6 }]}>
            {editingPLCardId === item.cardId ? (
              <TextInput
                style={styles.plInput}
                value={editingPLValue}
                onChangeText={setEditingPLValue}
                placeholder="Purchase price..."
                placeholderTextColor={COLORS.gray}
                keyboardType="decimal-pad"
                onBlur={async () => {
                  await handlePLBlur(item, editingPLValue, onSavePurchasePrice, setEditingPLCardId);
                }}
                autoFocus
              />
            ) : (
              <TouchableOpacity
                style={styles.plInputTap}
                onPress={() => {
                  setEditingPLCardId(item.cardId);
                  setEditingPLValue(purchasePrices[item.cardId]?.toString() || '');
                }}
                accessibilityLabel={`Edit purchase price for ${item.card.name}`}
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="pencil-outline" size={12} color={COLORS.gray} />
                <Text style={styles.plInputTapText}>
                  {purchasePrices[item.cardId]
                    ? `$${purchasePrices[item.cardId].toFixed(2)}`
                    : 'Price'}
                </Text>
                {purchasePrices[item.cardId] && (
                  <Text
                    style={[
                      styles.plCardPL,
                      {
                        color:
                          getCardPrice(item.card) * item.quantity >
                          purchasePrices[item.cardId] * item.quantity
                            ? COLORS.success
                            : COLORS.danger,
                      },
                    ]}
                  >
                    {getCardPrice(item.card) - purchasePrices[item.cardId] >= 0 ? '+' : ''}$
                    {(
                      (getCardPrice(item.card) - purchasePrices[item.cardId]) *
                      item.quantity
                    ).toFixed(2)}
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  }
);

/**
 * Grid 4-col view card item — more compact with mini qty buttons and P&L row
 */
export const CollectionCardGrid4Item = memo(
  ({
    item,
    onPress,
    onQuantityChange,
    getCardPrice,
    showPLPanel,
    editingPLCardId,
    setEditingPLCardId,
    editingPLValue,
    setEditingPLValue,
    purchasePrices,
    onSavePurchasePrice,
  }) => {
    return (
      <View style={styles.grid4Item}>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          accessibilityLabel={`${item.card.name}, ${item.quantity} ${item.quantity === 1 ? 'copy' : 'copies'}`}
          accessibilityRole="button"
        >
          <Image
            source={{ uri: item.card.image }}
            style={styles.cardImageGrid4}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
        </TouchableOpacity>

        <Text style={styles.cardNameGrid4} numberOfLines={1}>
          {item.card.name}
        </Text>
        <Text style={styles.cardPriceGrid4}>
          ${(getCardPrice(item.card) * item.quantity).toFixed(2)}
        </Text>

        <View style={styles.quantityControlGrid4}>
          <TouchableOpacity
            onPress={() => onQuantityChange(item.cardId, item.quantity - 1)}
            style={styles.qtyButtonMini}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityLabel={`Remove one ${item.card.name}`}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="minus" size={9} color={COLORS.gray} />
          </TouchableOpacity>
          <Text style={styles.quantityMini}>{item.quantity}</Text>
          <TouchableOpacity
            onPress={() => onQuantityChange(item.cardId, item.quantity + 1)}
            style={styles.qtyButtonMini}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityLabel={`Add one ${item.card.name}`}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="plus" size={9} color={COLORS.gray} />
          </TouchableOpacity>
        </View>

        {/* P&L Row */}
        {showPLPanel && (
          <View style={styles.plRowGrid4}>
            {editingPLCardId === item.cardId ? (
              <TextInput
                style={styles.plInputGrid4}
                value={editingPLValue}
                onChangeText={setEditingPLValue}
                onBlur={async () => {
                  await handlePLBlur(item, editingPLValue, onSavePurchasePrice, setEditingPLCardId);
                }}
                keyboardType="decimal-pad"
                placeholder="$"
                placeholderTextColor={COLORS.gray}
                autoFocus
                accessibilityLabel={`Purchase price for ${item.card.name}`}
              />
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setEditingPLCardId(item.cardId);
                  setEditingPLValue(purchasePrices[item.cardId]?.toString() || '');
                }}
                accessibilityLabel={`Edit purchase price for ${item.card.name}`}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.plValueGrid4,
                    {
                      color: (() => {
                        const buy = purchasePrices[item.cardId];
                        if (!buy) return COLORS.gray;
                        const currentPrice = getCardPrice(item.card);
                        return currentPrice >= buy ? COLORS.success : COLORS.danger;
                      })(),
                    },
                  ]}
                >
                  {purchasePrices[item.cardId] ? `$${purchasePrices[item.cardId]}` : '$-'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  }
);

/**
 * List view card item — horizontal row with image, info, and qty controls on right
 */
export const CollectionCardListItem = memo(
  ({
    item,
    onPress,
    onQuantityChange,
    getCardPrice,
    showPLPanel,
    editingPLCardId,
    setEditingPLCardId,
    editingPLValue,
    setEditingPLValue,
    purchasePrices,
    onSavePurchasePrice,
  }) => {
    return (
      <TouchableOpacity
        style={styles.cardRowList}
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityLabel={`${item.card.name}, ${item.quantity} ${item.quantity === 1 ? 'copy' : 'copies'}`}
        accessibilityRole="button"
      >
        <Image
          source={{ uri: item.card.image }}
          style={styles.cardImageList}
          contentFit="cover"
          cachePolicy="memory-disk"
        />

        <View style={styles.cardInfoList}>
          <Text style={styles.cardName} numberOfLines={1}>
            {item.card.name}
          </Text>
          <Text style={styles.cardSetList}>
            {item.card.set_name} • {item.card.rarity}
          </Text>
          <View>
            <Text style={styles.cardPriceList}>
              ${(getCardPrice(item.card) * item.quantity).toFixed(2)}
            </Text>
            <Text style={styles.cardUnitPriceList}>
              ×{item.quantity} × ${getCardPrice(item.card).toFixed(2)}
            </Text>
          </View>

          {/* P&L Input Row */}
          {showPLPanel && (
            <View style={styles.plInputRow}>
              {editingPLCardId === item.cardId ? (
                <TextInput
                  style={styles.plInput}
                  value={editingPLValue}
                  onChangeText={setEditingPLValue}
                  placeholder="Purchase price..."
                  placeholderTextColor={COLORS.gray}
                  keyboardType="decimal-pad"
                  onBlur={async () => {
                    await handlePLBlur(
                      item,
                      editingPLValue,
                      onSavePurchasePrice,
                      setEditingPLCardId
                    );
                  }}
                  autoFocus
                />
              ) : (
                <TouchableOpacity
                  style={styles.plInputTap}
                  onPress={() => {
                    setEditingPLCardId(item.cardId);
                    setEditingPLValue(purchasePrices[item.cardId]?.toString() || '');
                  }}
                  accessibilityLabel={`Edit purchase price for ${item.card.name}`}
                  accessibilityRole="button"
                >
                  <MaterialCommunityIcons name="pencil-outline" size={12} color={COLORS.gray} />
                  <Text style={styles.plInputTapText}>
                    {purchasePrices[item.cardId]
                      ? `Bought $${purchasePrices[item.cardId].toFixed(2)}`
                      : 'Purchase price'}
                  </Text>
                  {purchasePrices[item.cardId] && (
                    <Text
                      style={[
                        styles.plCardPL,
                        {
                          color:
                            getCardPrice(item.card) * item.quantity >
                            purchasePrices[item.cardId] * item.quantity
                              ? COLORS.success
                              : COLORS.danger,
                        },
                      ]}
                    >
                      {getCardPrice(item.card) - purchasePrices[item.cardId] >= 0 ? '+' : ''}$
                      {(
                        (getCardPrice(item.card) - purchasePrices[item.cardId]) *
                        item.quantity
                      ).toFixed(2)}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        <View style={styles.quantityControlList}>
          <TouchableOpacity
            onPress={() => onQuantityChange(item.cardId, item.quantity - 1)}
            style={styles.qtyButtonSmall}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityLabel={`Remove one ${item.card.name}`}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="minus" size={10} color={COLORS.gray} />
          </TouchableOpacity>
          <Text style={styles.quantitySmall}>{item.quantity}</Text>
          <TouchableOpacity
            onPress={() => onQuantityChange(item.cardId, item.quantity + 1)}
            style={styles.qtyButtonSmall}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            accessibilityLabel={`Add one ${item.card.name}`}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="plus" size={10} color={COLORS.gray} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }
);

const styles = StyleSheet.create({
  /* ===== GRID VIEW STYLES (2-col) ===== */
  gridItem: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.darkGray,
    overflow: 'hidden',
    marginBottom: 4,
  },
  cardTile: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    overflow: 'hidden',
    position: 'relative',
  },
  cardImageGrid: {
    width: '100%',
    aspectRatio: 0.71,
    backgroundColor: COLORS.darkGray,
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 30,
    paddingBottom: 8,
    paddingHorizontal: 8,
    borderBottomLeftRadius: SIZES.radius,
    borderBottomRightRadius: SIZES.radius,
  },
  cardOverlayName: {
    color: '#f0f0f0',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 15,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 2,
  },
  cardPriceGrid: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 2,
  },
  cardIdQtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    paddingBottom: 6,
  },
  qtyButtonsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardId: {
    color: COLORS.gray,
    fontSize: 11,
    fontWeight: '500',
  },
  qtyButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderCurve: 'continuous',
    borderWidth: 0.8,
    borderColor: 'rgba(150,150,170,0.4)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
    minWidth: 14,
    textAlign: 'center',
  },

  /* ===== GRID 4 VIEW STYLES (4-col) ===== */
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
  quantityControlGrid4: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginBottom: 2,
  },
  qtyButtonMini: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderCurve: 'continuous',
    borderWidth: 0.8,
    borderColor: 'rgba(150,150,170,0.4)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityMini: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
    minWidth: 14,
    textAlign: 'center',
  },
  plRowGrid4: {
    alignItems: 'center',
    marginTop: 2,
  },
  plInputGrid4: {
    color: COLORS.white,
    fontSize: 11,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.accent,
    paddingVertical: 1,
    width: '80%',
  },
  plValueGrid4: {
    fontSize: 11,
    textAlign: 'center',
  },

  /* ===== LIST VIEW STYLES ===== */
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
  cardName: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
    marginBottom: 2,
  },
  cardSetList: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginBottom: 2,
  },
  cardPriceList: {
    color: COLORS.accent,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  cardUnitPriceList: {
    color: COLORS.gray,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 2,
  },
  quantityControlList: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  qtyButtonSmall: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderCurve: 'continuous',
    borderWidth: 0.8,
    borderColor: 'rgba(150,150,170,0.4)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantitySmall: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
    minWidth: 16,
    textAlign: 'center',
  },

  /* ===== SHARED P&L STYLES ===== */
  plInputRow: {
    marginTop: SIZES.xs,
  },
  plInputTap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  plInputTapText: {
    color: COLORS.gray,
    fontSize: FONTS.small,
  },
  plCardPL: {
    fontSize: FONTS.small,
    fontWeight: '600',
    marginLeft: 'auto',
  },
  plInput: {
    backgroundColor: COLORS.background,
    borderRadius: 6,
    borderCurve: 'continuous',
    paddingHorizontal: SIZES.sm,
    paddingVertical: 4,
    color: COLORS.white,
    fontSize: FONTS.small,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
});
