# Audit Accessibilité WCAG 2.1 AA — CardCote v2

> Date : 1 mars 2026
> Outil : Calcul programmatique des ratios de contraste + revue manuelle du code

---

## Résumé

- **16 problèmes** identifiés au total
- **3 critiques** (contrastes insuffisants)
- **6 importants** (tailles de texte, touch targets)
- **7 mineurs** (labels manquants, améliorations UX)

---

## 1. CONTRASTES DE COULEURS

### Résultats des ratios (WCAG 1.4.3 — minimum 4.5:1 pour texte normal)

| Texte | Fond | Ratio | Normal | Large | Verdict |
|-------|------|-------|--------|-------|---------|
| gray #A0A0A0 | background #1A1A2E | 6.52:1 | PASS | PASS | OK |
| gray #A0A0A0 | card #16213E | 6.08:1 | PASS | PASS | OK |
| **lightGray #5A5A7A** | **background #1A1A2E** | **2.58:1** | **FAIL** | **FAIL** | **CRITIQUE** |
| **lightGray #5A5A7A** | **card #16213E** | **2.41:1** | **FAIL** | **FAIL** | **CRITIQUE** |
| accent #E94560 | background #1A1A2E | 4.46:1 | FAIL | PASS | A SURVEILLER |
| accent #E94560 | card #16213E | 4.15:1 | FAIL | PASS | A SURVEILLER |
| white #FFFFFF | background #1A1A2E | 17.06:1 | PASS | PASS | OK |
| white #FFFFFF | card #16213E | 15.89:1 | PASS | PASS | OK |
| success #00D084 | card #16213E | 7.84:1 | PASS | PASS | OK |
| danger #FF4444 | card #16213E | 4.66:1 | PASS | PASS | OK |

### Problèmes critiques

**P1 — lightGray (#5A5A7A) inutilisable pour du texte**
- Ratio de 2.41-2.58:1 — bien en dessous du minimum de 4.5:1
- Utilisé pour : texte "flavor" (CardDetail), séparateurs
- **Correction** : Remplacer par #8888AA (ratio ~4.6:1) ou utiliser gray (#A0A0A0)

**P2 — accent (#E94560) insuffisant pour petit texte**
- Ratio de 4.15-4.46:1 — juste en dessous de 4.5:1
- Utilisé pour : prix dans CardsScreen (fontSize 10-16px), liens, badges
- **Correction** : Acceptable pour texte bold >= 14px (large text). Pour les petits textes de prix, utiliser une version plus claire #EF5A75

### Couleurs de raretés — TOUTES PASSENT
Common (#a8bac5), Uncommon (#6dc74e), Rare (#4dabf5), Epic (#c77dff), Showcase (#ffd700), Promo (#f97316) : tous >= 5.67:1

---

## 2. TAILLES DE TEXTE (minimum recommandé : 11px)

| Style | Taille | Fichier | Verdict |
|-------|--------|---------|---------|
| ownedBadgeText | 10px | CardsScreen | FAIL |
| cardNameGrid4 | 10px | CardsScreen | FAIL |
| cardPriceGrid4 | 10px | CardsScreen | FAIL |
| priceRangeHint | 10px | CardsScreen | FAIL |
| similarCardName | 10px | CardDetailScreen | FAIL |
| effectLabel | 10px | CardDetailScreen | FAIL |
| chartSectionTitle | 10px | CardDetailScreen | FAIL |

**Correction** : Passer tous les textes de 10px à 11px minimum

---

## 3. TOUCH TARGETS (WCAG 2.5.5 — minimum 44x44px)

| Élément | Taille visuelle | HitSlop | Taille effective | Verdict |
|---------|----------------|---------|-----------------|---------|
| quickAddBtn (grid2) | 36px | +10 | 56px | PASS |
| quickAddBtnMini (grid4) | 28px | +10 | 48px | PASS |
| quickAddBtnList | 32px | +8 | 48px | PASS |
| **priceResetBtn** | **~22px** | **aucun** | **~22px** | **FAIL** |
| **sortBtn (Watchlist)** | **~30px** | **aucun** | **~30px** | **FAIL** |
| **moreFiltersBtn** | **~28px** | **aucun** | **~28px** | **FAIL** |

**Correction** : Ajouter padding et/ou hitSlop pour atteindre 44px minimum

---

## 4. LABELS D'ACCESSIBILITÉ

### Ce qui est bien fait
- Tous les TouchableOpacity ont un accessibilityLabel et accessibilityRole
- Les badges ont accessibilityRole="text"
- Les champs de recherche ont accessibilityRole="search"
- ~80+ labels répartis sur 7 fichiers

### Ce qui manque
- **Images de cartes** : pas d'accessibilityLabel sur les composants Image (sauf dans CardTile)
- **CardTile** : pas d'accessibilityLabel sur le composant (nom + prix manquants)
- **TopMoversCarousel** : accessibilityLabel limité au nom, manque le prix et le delta
- **Graphique SVG** (ExpandedPriceChart) : pas d'alternative texte pour les données affichées

---

## 5. NAVIGATION ET FOCUS

- **Modals** : Le fullscreen modal dans CardDetail se ferme correctement avec onRequestClose (bouton back Android)
- **Modal alerte de prix** : idem, onRequestClose présent
- **Focus trap** : Non vérifié (nécessite test sur appareil)
- **Ordre de focus** : Semble logique (top-down)

---

## 6. PLAN DE CORRECTION (par priorité)

### Priorité 1 — Critique
1. Remplacer lightGray #5A5A7A par #8888AA dans theme.js
2. Passer les textes 10px à 11px minimum

### Priorité 2 — Important
3. Ajouter hitSlop/padding sur priceResetBtn, sortBtn, moreFiltersBtn
4. Ajouter accessibilityLabel sur CardTile
5. Enrichir les labels du TopMoversCarousel (nom + prix)

### Priorité 3 — Recommandé
6. Ajouter description texte alternative pour le graphique prix
7. Tester avec VoiceOver/TalkBack sur appareil réel
8. Vérifier focus trap dans les modals
