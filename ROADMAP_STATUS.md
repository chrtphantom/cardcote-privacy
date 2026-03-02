# CardCote v2 — Rapport d'avancement (ROADMAP STATUS)

> Derniere mise a jour : 1 mars 2026 (Phase C + bugfixes)
> Legende : Termine | En cours | Non commence | Bloque

---

## FONCTIONNALITES IMPLEMENTEES (v1 - heritees dans v2)

### Ecran Market (MarketScreen.js)

| Statut | Feature | Fichier | Description | Preuve |
|--------|---------|---------|-------------|--------|
| Termine | F18 — Carousels Marche | MarketScreen.js, TopMoversCarousel.js | 2 carousels : Dernieres sorties + Trending Up | Visible sur ecran Market |
| Termine | F19 — Tableau Marche ameliore | MarketScreen.js | Headers majuscules, alternance couleurs, badges rarete, fallback foil | Visible sur ecran Market |
| Termine | F20 — Graphique expandable | ExpandedPriceChart.js, MarketScreen.js | Tap ligne = graphique prix sous la ligne, seleteur 7d/30d/All | Tap sur une ligne du tableau |
| Termine | F21 — Recherche tableau | MarketScreen.js | Barre recherche par nom ou ID dans le tableau | Champ visible sous toggle EUR/USD |
| Termine | F22 — Filtres avances + Only Owned | MarketScreen.js | Set/Rarity/Color + toggle Only Owned + barre portfolio | Bouton Filtres visible |
| Termine | F23 — Grouper par Set | MarketScreen.js | Toggle "Par Set" = SectionList collapsable | Bouton dans barre filtres |
| Termine | F24 — Toggle Delta $/% | MarketScreen.js | Basculer 24h/7d entre $ et % | Boutons $/% dans filtres |
| Termine | F25 — Watchlist/Favoris | MarketScreen.js, storage.js | Etoile par carte + filtre favoris + persistance | Etoile doree dans tableau |
| Termine | F33 — Filtre prix min/max | MarketScreen.js | Fourchette min/max dans panneau filtres | Champs dans panneau filtres |
| Termine | F35 — Prix persistant au toucher | ExpandedPriceChart.js | Crosshair reste 2.5s apres relachement | Touch sur graphique |

### Ecran Cards (CardsScreen.js)

| Statut | Feature | Fichier | Description | Preuve |
|--------|---------|---------|-------------|--------|
| Termine | F26 — 3 modes d'affichage | CardsScreen.js | Grid 2, Grid 4, Liste | Boutons toggle visibles |
| Termine | F32 — Quick Add + badge Owned | CardsScreen.js | Bouton "+" pour ajouter +1, badge vert xN | Visible sur chaque tuile |
| Termine | F33 — Filtre prix min/max | CardsScreen.js | Fourchette min/max dans "Plus de filtres" | Section prix dans filtres |
| Termine | F38 — Correction padding | CardsScreen.js | Double padding supprime (32px -> 16px) | Alignement visuel correct |

### Ecran Collection (CollectionScreen.js)

| Statut | Feature | Fichier | Description | Preuve |
|--------|---------|---------|-------------|--------|
| Termine | F1 — Stats globales | CollectionScreen.js | Estimated Value, Total Cards, Unique Cards | Header ecran collection |
| Termine | F2 — Carrousel 4 slides | CollectionScreen.js | By Set, By Rarity, By Color, By Category (swipe) | Swipe horizontal |
| Termine | F3 — Slide By Set (Full-set/Unique) | CollectionScreen.js | Progression par set avec toggle | Slide 1 du carrousel |
| Termine | F4 — Filtre par set (clic) | CollectionScreen.js | Tap sur set = filtre les cartes | Tap sur barre de set |
| Termine | F5 — Slide By Rarity | CollectionScreen.js | Progression par rarete + filtre cliquable | Slide 2 |
| Termine | F6 — Slide By Color | CollectionScreen.js | Progression par couleur + filtre cliquable | Slide 3 |
| Termine | F7 — Slide By Category | CollectionScreen.js | Regular/Promo/Rune + filtre cliquable | Slide 4 |
| Termine | F8 — 3 modes d'affichage | CollectionScreen.js | Grid 2, Grid 4, Liste | Boutons toggle |
| Termine | F9 — Gestion quantite +/- | CollectionScreen.js | Boutons + et - par carte | Sur chaque carte |
| Termine | F10 — Recherche | CollectionScreen.js | Filtre par nom ou ID | Barre de recherche |
| Termine | F11 — Modal ajout carte | CollectionScreen.js | Bouton "+" = modal toutes cartes | Bouton + en header |
| Termine | F27 — Export CSV/Texte/Copier | CollectionScreen.js | 3 formats d'export | Bouton export en header |
| Termine | F28 — Valeur par carte | CollectionScreen.js | qty x prix = total affiche | Sur chaque carte |
| Termine | F29 — Tri dropdown | CollectionScreen.js | 6 options de tri | Dropdown au-dessus de la liste |
| Termine | F30 — Historique portfolio | CollectionScreen.js, storage.js | Graphique SVG evolution valeur | Section graphique |
| Termine | F34 — Panneau filtres complet | CollectionScreen.js | Set/Rarity/Color/Category/Price | Bouton Filtres |
| Termine | F36 — Boutons +/- raffines | CollectionScreen.js | Taille reduite, style discret | Sur chaque carte |
| Termine | F37 — Toggle vue dans filtres | CollectionScreen.js | Boutons grid2/grid4/list dans barre filtres | Barre de filtres |

### Ecran Card Detail (CardDetailScreen.js)

| Statut | Feature | Fichier | Description | Preuve |
|--------|---------|---------|-------------|--------|
| Termine | F31 — Image full-size zoom | CardDetailScreen.js | Tap image = modal plein ecran | Tap sur image carte |
| Termine | F39 — Graphique inline | CardDetailScreen.js, ExpandedPriceChart.js | Historique prix directement visible | Section PRICE HISTORY |
| Termine | F40 — Badges rarete/couleur/set | CardDetailScreen.js | Chips colores sous le nom | Badges visibles |
| Termine | F41 — Collection compacte | CardDetailScreen.js | Ligne compacte au lieu de gros bloc | Section collection |
| Termine | F42 — Bouton Watchlist | CardDetailScreen.js | Etoile toggle sous badges | Bouton visible |

### Services et Composants

| Statut | Feature | Fichier | Description | Preuve |
|--------|---------|---------|-------------|--------|
| Termine | F12 — SvgIcon | SvgIcon.js | Composant expo-image pour SVG/WebP | Utilise partout |
| Termine | F13 — API cache 1h | api.js | Cache + throttle 1req/s | Pas de requetes excessives |
| Termine | F14 — Historique prix API | api.js | fetchCardPriceHistory() | Graphiques fonctionnels |
| Termine | F15 — Nettoyage cache | api.js | clearCache() | Fonction disponible |
| Termine | F16 — Persistance collection | storage.js | AsyncStorage CRUD collection | Donnees conservees apres restart |
| Termine | F17 — Theme centralise | theme.js | COLORS, SIZES, FONTS | Utilise dans tous les ecrans |

### Systeme Premium

| Statut | Feature | Fichier | Description | Preuve |
|--------|---------|---------|-------------|--------|
| Termine | PremiumContext | PremiumContext.js | FREE_LIMITS / PREMIUM_LIMITS / usePremium() | Import dans les ecrans |
| Termine | CurrencyContext | CurrencyContext.js | useCurrency() / toggleCurrency() USD/EUR | Toggle visible sur Market |
| Termine | PremiumScreen | PremiumScreen.js | Ecran paywall simulation | Accessible depuis Settings |
| Termine | SettingsScreen | SettingsScreen.js | Engrenage dans Market header, liens + legal | Icone engrenage |
| Termine | WatchlistScreen | WatchlistScreen.js | Ecran watchlist dedie + teaser free | Tab ou navigation |
| Termine | PremiumGate | PremiumGate.js | Overlay + prompt modes | Gate sur features premium |
| Termine | PremiumUpsellModal | PremiumUpsellModal.js | Modal conversion quand limite | Modal sur limite atteinte |
| Termine | Notifications service | notifications.js | expo-notifications + service | Service initialise dans App.js |
| Termine | Limites Free | CardsScreen, CollectionScreen, CardDetailScreen | 20 cartes, 5 watchlist | Enforced dans les ecrans |
| Termine | Alertes de prix | CardDetailScreen, storage.js | Modal alerte + storage | Modal dans CardDetail |
| Termine | P&L Tracker | CollectionScreen | Teaser avec valeur reelle | Section dans collection |
| Termine | Daily Digest | notifications.js, storage.js, SettingsScreen.js, PremiumContext.js, App.js | Notification locale planifiee chaque matin (free=lundi, premium=quotidien), toggle+heure dans Settings | node --check OK sur 5 fichiers |
| Termine | Portfolio Insights | CollectionScreen.js, PremiumContext.js | Section collapsable : most valuable card, top gainers/losers, value by set/rarity (barres) — PremiumGate overlay | node --check OK sur 2 fichiers |

### Corrections UX deja appliquees

| Statut | Fix | Fichier | Description | Preuve |
|--------|-----|---------|-------------|--------|
| Termine | Y-axis graphique | ExpandedPriceChart.js | Template literal (plus de `0.$2`) | Axe Y affiche correctement |
| Termine | Codes :rb_might: | CardDetailScreen.js | Symboles via cleanCardText() | Texte propre dans effets |
| Termine | Etoile watchlist | CardDetailScreen.js | Integree a cote du nom | Visible dans card detail |
| Termine | Toast centralise | CardDetailScreen.js | toastTimerRef + cleanup | Pas de fuite memoire |
| Termine | Touch targets +/- | CardDetailScreen.js | 32px -> 44px | Boutons plus faciles a toucher |
| Termine | Toast position | CardDetailScreen.js | 52px du bas | Pas cache par barre systeme |
| Termine | Ordre Card Detail | CardDetailScreen.js | Alerte -> Buy -> Similaires | Ordre correct |
| Termine | WatchlistScreen teaser | WatchlistScreen.js | Teaser pour Free | Visible pour utilisateurs free |
| Termine | Settings liens + legal | SettingsScreen.js | Sections completes | Visible dans settings |
| Termine | P&L Tracker teaser | CollectionScreen.js | Valeur reelle visible | Section dans collection |

---

## AMELIORATIONS A FAIRE (depuis AMELIORATIONS.md)

### CATEGORIE 1 — Localisation EN -> FR

| Statut | Fichier | Elements | Priorite |
|--------|---------|----------|----------|
| Non commence | App.js | Noms de tabs et routes (3 occurrences) | Haute |
| Non commence | CardDetailScreen.js | ~12 textes EN (Tap to zoom, Cost, Effect, etc.) | Haute |
| Non commence | CardsScreen.js | ~10 textes EN (Search, Set, Rarity, etc.) | Haute |
| Non commence | CollectionScreen.js | ~4 textes EN (Add Card, Cancel, etc.) | Haute |
| Non commence | MarketScreen.js | ~2 textes EN (Trending Up, Owned) | Haute |

### CATEGORIE 2 — Bugs et erreurs critiques

| Statut | Fichier | Description | Priorite |
|--------|---------|-------------|----------|
| Non commence | CollectionScreen.js | Alert.prompt ne fonctionne pas sur Android — TextInput modal | Critique |
| Non commence | CardDetailScreen.js | Chargement initial sans indicator (race condition) | Haute |
| Non commence | WatchlistScreen.js | goBack() ne rafraichit pas apres activation Premium | Moyenne |
| Non commence | Market + Cards + Collection | Aucun message d'erreur si API down | Haute |

### CATEGORIE 3 — UX et accessibilite

| Statut | Element | Description | Priorite |
|--------|---------|-------------|----------|
| Non commence | CardsScreen QuickAdd | Touch target 24px -> 36px min | Haute |
| Non commence | CardsScreen QuickAdd mini | Touch target 18px -> 30px min | Haute |
| Non commence | WatchlistScreen sortBtn | Touch target ~20px -> padding | Moyenne |
| Non commence | CardsScreen bouton X | Pas de hitSlop | Moyenne |
| Non commence | CardsScreen ownedBadge | Texte 8px -> 11px min | Moyenne |
| Non commence | CardsScreen priceReset | Texte 10px -> 12px | Faible |
| Non commence | CardDetailScreen zoomHint | Texte 10px -> 12px | Faible |
| Non commence | CollectionScreen | Empty state pour nouvel utilisateur | Haute |
| Non commence | MarketScreen | Etat d'erreur si API echoue | Haute |
| Non commence | CardsScreen | Empty state avec CTA effacer filtres | Moyenne |
| Non commence | MarketScreen | Toast/feedback ajout/retrait watchlist | Moyenne |
| Non commence | CardDetailScreen | Confirmation suppression alerte | Moyenne |
| Non commence | PremiumScreen | Couleur #555 -> COLORS.gray | Faible |

### CATEGORIE 4 — Qualite du code

| Statut | Description | Fichiers | Priorite |
|--------|-------------|----------|----------|
| Termine | RARITY_COLORS duplique 4x | cardConstants.js (centralise) | node --check OK, 4 fichiers mis a jour |
| Termine | COLOR_ICONS duplique 3x | cardConstants.js (centralise) | node --check OK, 3 fichiers mis a jour |
| Termine | RARITY_ORDER, COLOR_ORDER dupliques | cardConstants.js (centralise) | node --check OK |
| Termine | stripHtml() a centraliser | src/utils/stringUtils.js (cree) | node --check OK, importe dans CardDetail |
| Non commence | Noms de routes hardcodes | Tous les ecrans | Moyenne |
| Termine | fetchAllCards() appele 2x | CardsScreen, CollectionScreen, MarketScreen (useEffect supprime, forceRefresh corrige) | node --check OK sur 3 fichiers |
| Non commence | setTimeout sans cleanup | CardsScreen (~254), CollectionScreen (~411) | Moyenne |
| Non commence | Import Dimensions inutilise | CardDetailScreen | Faible |
| Non commence | CollectionScreen trop gros | ~2473 lignes -> splitter | Long terme |

### CATEGORIE 5 — Accessibilite (App Store)

| Statut | Description | Priorite |
|--------|-------------|----------|
| Termine | accessibilityLabel sur boutons d'action | node --check OK, 7 fichiers (4 ecrans + 3 composants) |
| Termine | accessibilityRole sur elements interactifs | Ajoute sur tous les TouchableOpacity/TextInput |
| Non commence | Contraste gris #A0A0A0 insuffisant pour texte < 14px | Moyenne |

---

## PRIORISATION

### Phase A — Quick Wins (< 1h chacun)
1. [ ] Localisation textes EN -> FR (35 occurrences)
2. [ ] Touch targets QuickAdd + WatchlistScreen
3. [ ] Textes 8px -> 11px
4. [ ] Alert.prompt -> modal TextInput (Android)
5. [ ] Couleur #555 -> COLORS.gray

### Phase B — Moyen terme (1-3h chacun)
6. [ ] Etat erreur API (message + bouton Reessayer) x3 ecrans
7. [ ] Empty state Collection nouvel utilisateur
8. [x] Centraliser constantes (cardConstants.js) — TERMINE
9. [ ] Toast feedback watchlist MarketScreen
10. [ ] Cleanup setTimeout CardsScreen + CollectionScreen

### Phase C — Long terme (> 3h)
11. [x] Refactoring double fetch API (useEffect supprime) — TERMINE
12. [ ] Split CollectionScreen en sous-composants
13. [x] Accessibilite complete (labels + roles) — TERMINE
14. [ ] Fix WatchlistScreen refresh apres Premium

---

## HISTORIQUE DES MODIFICATIONS v2

| Date | Tache | Fichier(s) | Preuve |
|------|-------|-----------|--------|
| 2026-03-01 | Creation du ROADMAP_STATUS.md | ROADMAP_STATUS.md | Ce fichier |
| 2026-03-01 | C1 — Centraliser constantes | cardConstants.js, stringUtils.js (crees) + MarketScreen, CardsScreen, CollectionScreen, CardDetailScreen (modifies) | node --check OK sur 6 fichiers, ~130 lignes dupliquees supprimees |
| 2026-03-01 | C2 — Supprimer double fetch API | MarketScreen, CardsScreen, CollectionScreen (useEffect supprime + forceRefresh corrige) | node --check OK sur 3 fichiers |
| 2026-03-01 | C3 — Accessibilite complete | MarketScreen, CardsScreen, CollectionScreen, CardDetailScreen, WatchlistScreen, ExpandedPriceChart, TopMoversCarousel | node --check OK, ~80+ labels ajoutes |
| 2026-03-01 | Fix — Market filtres lents | MarketScreen.js (useMemo sur tableData/sortedData/filteredData + watchlistSet + FlatList perf props) | node --check OK |
| 2026-03-01 | Fix — P&L Tracker grid4 manquant + suppression prix | CollectionScreen.js (P&L ajoute en grid4, onBlur gere champ vide) | node --check OK |
| 2026-03-01 | Fix — P&L bouton ne reagit pas (extraData manquant) | CollectionScreen.js (extraData ajoute sur 3 FlatList) | node --check OK |
| 2026-03-01 | Daily Digest — notification resume portfolio | notifications.js, storage.js, SettingsScreen.js, PremiumContext.js, App.js | node --check OK sur 5 fichiers |
| 2026-03-01 | Portfolio Insights — stats avancees premium | CollectionScreen.js, PremiumContext.js | node --check OK sur 2 fichiers |

---

> Ce fichier est mis a jour automatiquement apres chaque tache terminee.
> Pour voir l'etat actuel : `Montre-moi le ROADMAP_STATUS.md`
