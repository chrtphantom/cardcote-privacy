# CardCote v2 — Rapport d'avancement (ROADMAP STATUS)

> Derniere mise a jour : 5 mars 2026 (Infrastructure + Sentry + Accessibilite fontSize/touch)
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
| Termine | CollectionScreen.js | Alert.prompt remplace par QuantityModal (cross-platform) | Critique |
| Termine | CardDetailScreen.js | Loading indicator + Promise.all au chargement initial | Haute |
| Termine | WatchlistScreen.js | useFocusEffect rafraichit automatiquement au retour | Moyenne |
| Termine | Market + Cards + Collection | Etat erreur avec icone wifi-off + bouton Retry | Haute |

### CATEGORIE 3 — UX et accessibilite

| Statut | Element | Description | Priorite |
|--------|---------|-------------|----------|
| Termine | CardsScreen QuickAdd | quickAddBtn 36px OK, hitSlop ajoute | Haute |
| Termine | CardsScreen QuickAdd mini | quickAddBtnMini 28px -> 32px + hitSlop | Haute |
| Termine | WatchlistScreen sortBtn | hitSlop ajoute + minHeight: 44 | Moyenne |
| Termine | CardsScreen bouton X | hitSlop ajoute | Moyenne |
| Termine | Tous les fontSize 9-10 | 9->11 (6 occurrences) et 10->11 (19 occurrences) dans 8 fichiers | Moyenne |
| Termine | CollectionScreen | Empty state avec icone + CTA "Explore Cards" | Haute |
| Termine | MarketScreen | Etat d'erreur avec icone + Retry | Haute |
| Termine | CardsScreen | Empty state avec icone + CTA "Clear all filters" | Moyenne |
| Termine | MarketScreen | Toast "Added/Removed from Watchlist" | Moyenne |
| Termine | CardDetailScreen | Confirmation suppression alerte (Alert.alert avant delete) | Moyenne |
| Termine | PremiumScreen | Couleur #555 -> COLORS.gray corrigee | Faible |

### CATEGORIE 4 — Qualite du code

| Statut | Description | Fichiers | Priorite |
|--------|-------------|----------|----------|
| Termine | RARITY_COLORS duplique 4x | cardConstants.js (centralise) | node --check OK, 4 fichiers mis a jour |
| Termine | COLOR_ICONS duplique 3x | cardConstants.js (centralise) | node --check OK, 3 fichiers mis a jour |
| Termine | RARITY_ORDER, COLOR_ORDER dupliques | cardConstants.js (centralise) | node --check OK |
| Termine | stripHtml() a centraliser | src/utils/stringUtils.js (cree) | node --check OK, importe dans CardDetail |
| Termine | Noms de routes centralises | routes.js cree + importe dans App.js + 7 ecrans/composants | node --check OK sur 8 fichiers |
| Termine | fetchAllCards() appele 2x | CardsScreen, CollectionScreen, MarketScreen (useEffect supprime, forceRefresh corrige) | node --check OK sur 3 fichiers |
| Termine | setTimeout avec cleanup | Tous les setTimeout ont useRef + clearTimeout + useEffect cleanup au unmount | Moyenne |
| Termine | Import Dimensions inutilise supprime | CardDetailScreen | Deja supprime |
| Non commence | CollectionScreen trop gros | ~2473 lignes -> splitter | Long terme |

### CATEGORIE 5 — Accessibilite (App Store)

| Statut | Description | Priorite |
|--------|-------------|----------|
| Termine | accessibilityLabel sur boutons d'action | node --check OK, 7 fichiers (4 ecrans + 3 composants) |
| Termine | accessibilityRole sur elements interactifs | Ajoute sur tous les TouchableOpacity/TextInput |
| Termine | fontSize minimum 11px partout | 25 occurrences fontSize 9-10 corrigees dans 8 fichiers |
| Termine | Contraste gris #A0A0A0 verifie : 6.52:1 sur fond #1A1A2E (passe WCAG AA) | Verifie par calcul |

### CATEGORIE 6 — Infrastructure et qualite (ajoutee session 5 mars)

| Statut | Description | Fichiers | Priorite |
|--------|-------------|----------|----------|
| Termine | ESLint flat config (0 erreurs, 0 warnings) | eslint.config.js | node --check OK, npx eslint src/ clean |
| Termine | Jest 155 tests passent (9 suites) | jest.config.js, babel.config.js, 18 mocks, 9 test files | npx jest --ci OK |
| Termine | Prettier + Husky + lint-staged | .prettierrc, .husky/pre-commit, package.json | pre-commit hook actif |
| Termine | GitHub Actions CI/CD | .github/workflows/ci.yml | lint + test + build check |
| Termine | Securite : cles API dans .env | .env, app.config.js, firebase.js, revenueCatService.js | Plus de cles hardcodees |
| Termine | Logger avec gardes __DEV__ | src/utils/logger.js | Logs dev-only + Sentry en prod |
| Termine | Sentry monitoring erreurs | src/services/sentry.js, App.js, ErrorBoundary.js, logger.js | DSN configure, Sentry.wrap(App) |
| Termine | ErrorBoundary envoie a Sentry | src/components/ErrorBoundary.js | captureError() en production |
| Termine | .gitignore securise | .gitignore | .env, .key, .pem, .jks exclus |
| Termine | .easignore pour builds EAS | .easignore (cree) | .env, tests, mocks exclus des builds |
| Termine | Console.log -> logger centralise | 12 fichiers services+ecrans (~60 remplacements) | node --check OK, 155 tests OK |
| Termine | Routes centralisees (routes.js) | routes.js (cree) + App.js + 7 ecrans | 34+ navigate() mis a jour |
| Termine | Privacy Policy + Terms of Service | SettingsScreen.js | Liens Linking.openURL dans section LEGAL |
| Termine | Imports logger nettoyes | 6 ecrans | Seuls imports utilises gardes |

### CATEGORIE 7 — Optimisations Vercel Phase 4 (ajoutee 5 mars)

| Statut | Description | Fichiers | Priorite |
|--------|-------------|----------|----------|
| Termine | borderCurve: 'continuous' sur 137 borderRadius | 19 fichiers (12 composants + 7 ecrans) | iOS coins superellipse |
| Termine | setState(prev =>) pour eviter stale closures | CurrencyContext, CardDetailScreen, SettingsScreen | 3 fichiers |
| Termine | boxShadow moderne remplace shadow legacy | PremiumUpsellModal, CardsScreen, WatchlistScreen, PremiumScreen | 4 fichiers |
| Termine | FlatList perf props | CollectionScreen (3 FlatList), WatchlistScreen (1 FlatList) | initialNumToRender + windowSize + maxToRenderPerBatch |

---

## PRIORISATION

### Phase A — Quick Wins (< 1h chacun)
1. [ ] Localisation textes EN -> FR (35 occurrences)
2. [x] Touch targets QuickAdd + WatchlistScreen — TERMINE (hitSlop + tailles augmentees)
3. [x] Textes 8-10px -> 11px — TERMINE (25 occurrences dans 8 fichiers)
4. [x] Alert.prompt -> QuantityModal (Android) — TERMINE (deja en place)
5. [x] Couleur #555 -> COLORS.gray — TERMINE (deja corrige)

### Phase B — Moyen terme (1-3h chacun)
6. [x] Etat erreur API (message + bouton Reessayer) x3 ecrans — TERMINE
7. [x] Empty state Collection nouvel utilisateur — TERMINE (EmptyCollection composant)
8. [x] Centraliser constantes (cardConstants.js) — TERMINE
9. [x] Toast feedback watchlist MarketScreen — TERMINE
10. [x] Cleanup setTimeout CardsScreen + CollectionScreen — TERMINE (useRef + cleanup unmount)

### Phase C — Long terme (> 3h)
11. [x] Refactoring double fetch API (useEffect supprime) — TERMINE
12. [ ] Split CollectionScreen en sous-composants
13. [x] Accessibilite complete (labels + roles) — TERMINE
14. [x] Fix WatchlistScreen refresh apres Premium — TERMINE (useFocusEffect)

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
| 2026-03-05 | ESLint flat config recree | eslint.config.js (0 erreurs, 0 warnings) | npx eslint src/ clean |
| 2026-03-05 | Jest 155 tests (9 suites) | jest.config.js, babel.config.js, 18 mocks, 9 fichiers test | npx jest --ci OK |
| 2026-03-05 | Prettier + Husky + lint-staged | .prettierrc, .husky/pre-commit | Formatage automatique au commit |
| 2026-03-05 | GitHub Actions CI/CD | .github/workflows/ci.yml | lint + test + build check |
| 2026-03-05 | Securite cles API | .env, app.config.js, firebase.js, revenueCatService.js | Plus de cles hardcodees |
| 2026-03-05 | Logger __DEV__ + Sentry | logger.js, sentry.js | Logs dev-only, erreurs -> Sentry en prod |
| 2026-03-05 | Sentry integration complete | sentry.js, App.js, ErrorBoundary.js | DSN configure, Sentry.wrap(App) |
| 2026-03-05 | fontSize 9-10 -> 11px minimum | 8 fichiers (25 occurrences) | Accessibilite WCAG |
| 2026-03-05 | Touch targets augmentes | quickAddBtnMini 28->32, quickAddBtnList 32->36 | Apple HIG 44px min |
| 2026-03-05 | Mise a jour ROADMAP avec tous les statuts | ROADMAP_STATUS.md | Tous les items termines marques |
| 2026-03-05 | Fix CardDetail loading (race condition) | CardDetailScreen.js | loading=true + Promise.all + ActivityIndicator |
| 2026-03-05 | Empty state CardsScreen avec CTA | CardsScreen.js | Icone + "Clear all filters" button |
| 2026-03-05 | Console.log -> logger centralise | 12 fichiers (storage, api, notifications, firebaseSync, revenueCat, 6 ecrans, PremiumContext) | ~60 remplacements, catch(error)->catch(err) |
| 2026-03-05 | .easignore cree | .easignore | .env, tests, mocks exclus des builds EAS |
| 2026-03-05 | Privacy Policy + Terms of Service | SettingsScreen.js | Liens dans section LEGAL |
| 2026-03-05 | Routes centralisees | routes.js + App.js + 7 ecrans | 34+ navigate() utilisant ROUTES.* |
| 2026-03-05 | Imports logger nettoyes | 6 ecrans | Seuls imports utilises gardes |
| 2026-03-05 | borderCurve: 'continuous' | 19 fichiers (137 occurrences) | Coins iOS superellipse |
| 2026-03-05 | setState(prev =>) stale closures | CurrencyContext, CardDetailScreen, SettingsScreen | Anti-stale-closure |
| 2026-03-05 | boxShadow moderne | 4 fichiers | Remplace shadow legacy iOS |
| 2026-03-05 | FlatList perf props | CollectionScreen, WatchlistScreen | initialNumToRender, windowSize, etc. |

---

> Ce fichier est mis a jour automatiquement apres chaque tache terminee.
> Pour voir l'etat actuel : `Montre-moi le ROADMAP_STATUS.md`
