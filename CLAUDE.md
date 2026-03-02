# CardCote — Contexte pour Claude Code

## À propos de l'utilisateur
Paul est un **vibecoder débutant** sans compétences techniques en programmation. Il construit cette app avec l'aide de l'IA uniquement.

**Règles de communication OBLIGATOIRES :**
- Parler en **français**, avec un langage **simple et accessible**
- **Toujours expliquer** ce que tu fais et pourquoi, comme si tu parlais à quelqu'un qui n'a jamais codé
- Éviter le jargon technique sans l'expliquer. Si tu utilises un terme technique, ajoute une explication courte entre parenthèses
- Avant de modifier du code, dire en 1-2 phrases ce que tu vas changer et l'effet que ça aura dans l'app
- Si quelque chose plante, expliquer l'erreur en termes simples et rassurer
- Ne jamais supposer que Paul connaît les commandes terminal, Git, ou les concepts de dev
- Proposer les choses étape par étape, pas tout d'un coup

## Documents importants à lire
Avant de commencer à travailler, lis ces fichiers pour bien comprendre le projet :
- `ARCHITECTURE.md` — structure complète du projet, navigation, API, data flow
- `../PREMIUM.md` — plan de monétisation premium (features free vs pro, gating, roadmap)
- `../FONCTIONNALITES.md` — liste de toutes les fonctionnalités implémentées
- `../ERREURS_ET_REGLES_DEV.md` — erreurs passées et règles à respecter pour ne pas les refaire
- `../PROJET_APP_RIFTBOUND.md` — vision globale du projet

## Le Projet
CardCote est une app React Native + Expo (~54.0.33) pour tracker les prix des cartes **Riftbound TCG**. Elle récupère les prix en temps réel via l'API DotGG (riftbound.gg).

## Stack technique
- React Native 0.81.5 + React 19.1.0 + Expo
- Navigation : @react-navigation (bottom-tabs + native-stack)
- Persistance : AsyncStorage
- Charts SVG : react-native-svg
- Icônes : @expo/vector-icons (MaterialCommunityIcons) + expo-image pour les SVG
- Clipboard : expo-clipboard

## Structure du projet
```
src/
  constants/theme.js       — COLORS, SIZES, FONTS
  services/api.js          — API DotGG avec cache 1h + throttle 1req/s
  services/storage.js      — AsyncStorage (collection, watchlist, portfolio)
  screens/
    MarketScreen.js        — Tab Marché (top movers, liste prix, filtres)
    CardsScreen.js         — Tab Cartes (recherche, filtres, grille/liste)
    CollectionScreen.js    — Tab Collection (valeur totale, stats, cartes)
    CardDetailScreen.js    — Détail carte (prix, graphique, badges, watchlist)
  components/
    ExpandedPriceChart.js  — Graphique SVG des prix (7j/30j/All + crosshair)
    TopMoversCarousel.js   — Carousel horizontal top gains/drops
    CardTile.js            — Tuile carte pour grilles
    PriceChange.js         — Indicateur delta prix
    SvgIcon.js             — Wrapper expo-image pour SVG distants
```

## Design System
```javascript
COLORS = {
  background: '#1A1A2E',  // fond principal
  card: '#16213E',         // fond cartes/sections
  accent: '#E94560',       // boutons, highlights
  success: '#00D084',      // gains, positif
  danger: '#FF4444',       // pertes, négatif
  white: '#FFFFFF',
  gray: '#A0A0A0',
  lightGray: '#5A5A7A',
  darkGray: '#0F0F1E',
};
SIZES = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, radius: 8 };
FONTS = { small: 12, body: 14, title: 16, heading: 20, large: 24 };
```

## Conventions d'icônes
- **Rareté** : SVG depuis `https://static.dotgg.gg/riftbound/rarity/{name}.svg`
  - Common, Uncommon, Rare, Epic → `{name}.svg`
  - Showcase et Promo → `overnumbered.svg` (promo.svg n'existe pas)
- **Couleurs** : WebP depuis `https://static.dotgg.gg/riftbound/colors/{name}.webp`
  - Fury, Body, Mind, Calm, Chaos, Order, Colorless
- **Couleurs des raretés** : Common #a8bac5, Uncommon #6dc74e, Rare #4dabf5, Epic #c77dff, Showcase #ffd700, Promo #f97316
- Utiliser `SvgIcon` (expo-image) pour les SVG, PAS MaterialCommunityIcons pour les raretés

## AsyncStorage Keys
- `cardcote_collection` — { cardId: quantity }
- `cardcote_watchlist` — [cardId, cardId, ...]
- `cardcote_portfolio_history` — [{ date, value }, ...]
- `cardcote_premium_status` — (à implémenter)

## Features implémentées (42+)
- Market : top movers, filtres (set/rareté/couleur), recherche, tri, pull-to-refresh
- Cartes : recherche, filtres chaînés, 3 vues (grid 2col, grid 4col, liste), quick add, pull-to-refresh
- Collection : valeur totale, stats par set/rareté/couleur, 3 vues, export (CSV/texte/copie), import, tri, filtres, pull-to-refresh
- Card Detail : image plein écran, badges (rareté/couleur/type/coût/puissance), graphique prix (7j/30j/All + crosshair), watchlist (étoile), liens achat (TCGPlayer/CardMarket), ajout collection compact
- Watchlist : toggle étoile, filtre dans Market

## Plan Premium (voir ../PREMIUM.md)
### Features Pro à développer :
1. **CD5 — Double prix USD/EUR** : toggle dans Card Detail pour basculer entre dollars et euros
2. **CD6 — Cartes similaires** : carousel même set + top value dans Card Detail
3. **Alertes de prix** : notification quand carte watchlistée descend sous un seuil
4. **Écran Watchlist dédié** : vue séparée avec sparklines, tri, badge notification
5. **Historique de valeur collection** : graphique évolution valeur totale dans le temps

### Gating Premium (après les features) :
- PremiumContext + hook usePremium()
- Free : 20 cartes collection max, 5 watchlist max, graphique 7j statique, pas d'export/import
- Premium : tout illimité, graphique interactif 7j/30j/All, export, double prix, alertes, etc.
- Composant PremiumGate pour wrapper les features verrouillées
- Overlays "Premium" sur les fonctionnalités limitées

## Règles de développement
- Toujours utiliser les COLORS/SIZES/FONTS du theme.js
- Pas d'emojis dans le code (sauf dans les données affichées)
- FlatList pour les listes (jamais ScrollView avec map)
- RefreshControl avec tintColor={COLORS.accent} sur toutes les FlatList principales
- Tester que les imports existent avant d'utiliser un composant
- Le backup du projet est dans ../CardCote-backup/
