import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES } from '../constants/theme';

/**
 * ExportModal — Displays export options (CSV, Text, Copy)
 * Props:
 *   visible (bool) — Shows/hides the modal
 *   onClose (func) — Called when user closes modal
 *   collectionCards (array) — Array of cards in collection
 *   totalValue (number) — Total value of collection
 *   onExport (func) — Called with format ('csv' | 'text' | 'copy') when user selects export type
 *   exportFeedback (string|null) — Success message to show, or null if no feedback
 */
const ExportModal = ({
  visible,
  onClose,
  collectionCards,
  totalValue,
  onExport,
  exportFeedback,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.exportModalOverlay}
        activeOpacity={1}
        onPress={onClose}
        accessibilityLabel="Close export modal"
        accessibilityRole="button"
      >
        <View style={styles.exportModalContent}>
          <Text style={styles.exportModalTitle}>Export Collection</Text>
          <Text style={styles.exportModalSub}>
            {collectionCards.length} cartes • ${totalValue.toFixed(2)}
          </Text>

          {exportFeedback ? (
            <View style={styles.exportFeedback}>
              <MaterialCommunityIcons name="check-circle" size={24} color={COLORS.success} />
              <Text style={styles.exportFeedbackText}>{exportFeedback}</Text>
            </View>
          ) : (
            <View style={styles.exportOptions}>
              <TouchableOpacity
                style={styles.exportOption}
                onPress={() => onExport('csv')}
                accessibilityLabel="Export as CSV"
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="file-delimited" size={24} color={COLORS.accent} />
                <Text style={styles.exportOptionText}>CSV</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.exportOption}
                onPress={() => onExport('text')}
                accessibilityLabel="Export as text"
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="text-box" size={24} color={COLORS.accent} />
                <Text style={styles.exportOptionText}>Text</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.exportOption}
                onPress={() => onExport('copy')}
                accessibilityLabel="Copy collection to clipboard"
                accessibilityRole="button"
              >
                <MaterialCommunityIcons name="content-copy" size={24} color={COLORS.accent} />
                <Text style={styles.exportOptionText}>Copy</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

/**
 * AddCardModal — Bottom sheet modal for selecting a card to add to collection
 * Props:
 *   visible (bool) — Shows/hides the modal
 *   onClose (func) — Called when user closes modal
 *   allCards (array) — Array of all available cards to display
 *   searchText (string) — Current search input value
 *   setSearchText (func) — Update search input
 *   onSelectCard (func) — Called with selected card when user taps a card
 */
const AddCardModal = ({ visible, onClose, allCards, searchText, setSearchText, onSelectCard }) => {
  if (!visible) return null;

  return (
    <View style={styles.modal}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Add Card to Collection</Text>
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close" accessibilityRole="button">
            <MaterialCommunityIcons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={allCards.filter(
            (card) => !searchText || card.name.toLowerCase().includes(searchText.toLowerCase())
          )}
          keyExtractor={(item) => item.id}
          scrollEnabled={true}
          style={styles.modalList}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={5}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.modalCard}
              onPress={() => {
                onClose();
                onSelectCard(item);
              }}
              accessibilityLabel={`Add ${item.name} to collection`}
              accessibilityRole="button"
            >
              <View style={{ flex: 1, marginRight: SIZES.md }}>
                <Text style={styles.modalCardName} numberOfLines={2}>
                  {item.name}
                </Text>
                <Text style={styles.modalCardDetails}>
                  {item.set_name} • {item.rarity}
                </Text>
              </View>
              <Text style={styles.modalCardPrice}>
                $
                {(() => {
                  const p = parseFloat(item.price || 0);
                  return (p > 0 ? p : parseFloat(item.foilPrice || 0)).toFixed(2);
                })()}
              </Text>
            </TouchableOpacity>
          )}
          ListHeaderComponent={
            <TextInput
              style={styles.modalSearch}
              placeholder="Search cards..."
              placeholderTextColor={COLORS.gray}
              value={searchText}
              onChangeText={setSearchText}
            />
          }
        />
      </View>
    </View>
  );
};

/**
 * QuantityModal — Cross-platform modal (replaces Alert.prompt on iOS) for entering quantity
 * Props:
 *   visible (bool) — Shows/hides the modal
 *   onClose (func) — Called when user cancels
 *   cardName (string) — Name of the card being added
 *   quantityInput (string) — Current quantity input value
 *   setQuantityInput (func) — Update quantity input
 *   onConfirm (func) — Called when user confirms the quantity
 */
const QuantityModal = ({
  visible,
  onClose,
  cardName,
  quantityInput,
  setQuantityInput,
  onConfirm,
}) => {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.addModalOverlay}>
        <View style={styles.addModalCard}>
          <Text style={styles.addModalTitle}>Add to Collection</Text>
          <Text style={styles.addModalCardName}>{cardName}</Text>
          <Text style={styles.addModalLabel}>How many copies?</Text>
          <TextInput
            style={styles.addModalInput}
            value={quantityInput}
            onChangeText={setQuantityInput}
            keyboardType="number-pad"
            placeholder="1"
            placeholderTextColor={COLORS.gray}
            selectTextOnFocus
            autoFocus
          />
          <View style={styles.addModalButtons}>
            <TouchableOpacity
              style={styles.addModalCancel}
              onPress={onClose}
              accessibilityLabel="Cancel"
              accessibilityRole="button"
            >
              <Text style={styles.addModalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.addModalConfirm}
              onPress={onConfirm}
              accessibilityLabel={`Add ${cardName ?? 'card'} to collection`}
              accessibilityRole="button"
            >
              <Text style={styles.addModalConfirmText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  /* ===== Export Modal ===== */
  exportModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exportModalContent: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.lg,
    borderCurve: 'continuous',
    padding: SIZES.xl,
    width: '80%',
    alignItems: 'center',
  },
  exportModalTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: '700',
    marginBottom: 4,
  },
  exportModalSub: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginBottom: SIZES.lg,
  },
  exportOptions: {
    flexDirection: 'row',
    gap: SIZES.lg,
  },
  exportOption: {
    alignItems: 'center',
    backgroundColor: COLORS.darkGray,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.lg,
    minWidth: 70,
  },
  exportOptionText: {
    color: COLORS.white,
    fontSize: FONTS.small,
    fontWeight: '600',
    marginTop: 6,
  },
  exportFeedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    padding: SIZES.lg,
  },
  exportFeedbackText: {
    color: COLORS.success,
    fontSize: FONTS.body,
    fontWeight: '700',
  },

  /* ===== Add Card Modal ===== */
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: SIZES.lg,
    borderTopRightRadius: SIZES.lg,
    flex: 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SIZES.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  modalTitle: {
    color: COLORS.white,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },
  modalList: {
    maxHeight: 400,
  },
  modalSearch: {
    backgroundColor: COLORS.background,
    color: COLORS.white,
    padding: SIZES.md,
    margin: SIZES.md,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.lightGray,
  },
  modalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.darkGray,
  },
  modalCardName: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: '600',
  },
  modalCardDetails: {
    color: COLORS.gray,
    fontSize: FONTS.small,
    marginTop: SIZES.xs,
  },
  modalCardPrice: {
    color: COLORS.accent,
    fontSize: FONTS.title,
    fontWeight: 'bold',
  },

  /* ===== Quantity Modal ===== */
  addModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.xl,
  },
  addModalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderCurve: 'continuous',
    padding: SIZES.xl,
    width: '100%',
  },
  addModalTitle: {
    color: COLORS.accent,
    fontSize: FONTS.small,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: SIZES.xs,
  },
  addModalCardName: {
    color: COLORS.white,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    marginBottom: SIZES.lg,
  },
  addModalLabel: {
    color: COLORS.gray,
    fontSize: FONTS.body,
    marginBottom: SIZES.sm,
  },
  addModalInput: {
    backgroundColor: COLORS.background,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    padding: SIZES.md,
    color: COLORS.white,
    fontSize: FONTS.heading,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent,
    marginBottom: SIZES.lg,
  },
  addModalButtons: {
    flexDirection: 'row',
    gap: SIZES.md,
  },
  addModalCancel: {
    flex: 1,
    padding: SIZES.md,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.gray,
    alignItems: 'center',
  },
  addModalCancelText: {
    color: COLORS.gray,
    fontSize: FONTS.body,
  },
  addModalConfirm: {
    flex: 1,
    padding: SIZES.md,
    borderRadius: SIZES.radius,
    borderCurve: 'continuous',
    backgroundColor: COLORS.accent,
    alignItems: 'center',
  },
  addModalConfirmText: {
    color: COLORS.white,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});

export { ExportModal, AddCardModal, QuantityModal };
export default { ExportModal, AddCardModal, QuantityModal };
