# Design — Système Premium CardCote
**Date** : 2026-02-28
**Statut** : Approuvé par Paul

---

## Décisions validées

| Décision | Choix |
|---|---|
| Paiement | Simulation — bouton "Activer Premium" dans Settings (pas de vrai achat) |
| Alertes de prix | Notifications push complètes (expo-notifications) |
| Accès Settings | Icône engrenage dans le header de l'écran Marché |

---

## Architecture

### Nouveaux fichiers à créer
```
src/
  contexts/
    PremiumContext.js       ← cerveau du système (usePremium hook)
  screens/
    SettingsScreen.js       ← engrenage → cet écran
    WatchlistScreen.js      ← écran Watchlist dédié (premium)
    PremiumScreen.js        ← paywall "Passe en Premium"
  components/
    PremiumGate.js          ← wrapper qui verrouille les features
```

### AsyncStorage keys ajoutées
- `cardcote_premium_status` — boolean (true/false)
- `cardcote_purchase_prices` — { cardId: purchasePrice } pour P&L Tracker
- `cardcote_price_alerts` — { cardId: { low: X, high: Y } }
- `cardcote_watchlist_alerts_history` — [{ cardId, price, date, type }]

### Flux de données
```
App.js (PremiumProvider)
  └── MarketScreen (header: engrenage → SettingsScreen)
  └── CardsScreen
  └── CollectionScreen
  └── CardDetailScreen
       └── PremiumGate → PremiumScreen si non-premium
```

---

## Phase 1 — Fondations (priorité absolue)

### PremiumContext
```javascript
const PremiumContext = createContext();
export const usePremium = () => useContext(PremiumContext);
export const PremiumProvider = ({ children }) => {
  const [isPremium, setIsPremium] = useState(false);
  // Lecture/écriture AsyncStorage 'cardcote_premium_status'
  const activatePremium = async () => { ... };
  const deactivatePremium = async () => { ... };
  return <PremiumContext.Provider value={{ isPremium, activatePremium, deactivatePremium }}>
    {children}
  </PremiumContext.Provider>;
};
```

### PremiumGate
```javascript
const PremiumGate = ({ feature, children, fallback }) => {
  const { isPremium } = usePremium();
  if (isPremium) return children;
  return fallback || <PremiumUpgradePrompt feature={feature} />;
};
```

### Limites Free (à coder dans les écrans)
| Feature | Free | Premium |
|---|---|---|
| Collection | 20 cartes max | Illimitée |
| Watchlist | 5 cartes max | Illimitée |
| Graphique | 7j statique | 7j / 30j / All + crosshair |
| Export/Import | Non | Oui |
| Toggle USD/EUR | Non | Oui |
| Cartes similaires | Non | Oui |
| Alertes de prix | Non | Oui |
| Écran Watchlist | Non | Oui |
| P&L Tracker | Non | Oui |
| Historique collection | Non | Oui |

### SettingsScreen
- Accès : icône engrenage `(⚙)` dans le header de MarketScreen
- Contenu :
  - Section "Statut Premium" : badge vert/gris + bouton "Activer" ou "Désactiver" (simulation)
  - Section "Devise" : toggle USD ↔ EUR (stocké dans AsyncStorage `cardcote_currency`)
  - Section "Alertes" : liste des alertes actives (lien vers gestion dans Card Detail)
  - Section "À propos" : version de l'app

### PremiumScreen (paywall)
- Titre : "CardCote Premium"
- Liste des avantages avec icônes
- Bouton principal "Activer Premium (Simulation)" en accent rouge
- Sous-texte : "Essai — pas de vrai paiement pour l'instant"

---

## Phase 2 — Features Premium (ordre trader-first)

### 1. Toggle USD/EUR dans Card Detail (CD5)
- Context `CurrencyContext` ou inclus dans PremiumContext
- Toggle dans SettingsScreen
- Card Detail affiche prix selon la devise choisie
- Market et Cards aussi selon la devise

### 2. Alertes de prix
- Dans Card Detail (si premium) : section "Alerte de prix"
- Champs : seuil bas (notifier si prix descend sous X) et seuil haut (si prix monte au-dessus de Y)
- Stocké dans `cardcote_price_alerts` : { cardId: { low, high, currency } }
- Vérification au démarrage de l'app + toutes les heures (Background Fetch)
- Notification push via expo-notifications

### 3. Écran Watchlist dédié
- Accessible depuis l'onglet Marché (bouton "Watchlist" ou section dans Market)
- Liste des cartes watchlistées avec :
  - Image de la carte
  - Prix actuel + delta 24h
  - Mini-sparkline (graphique 7j miniature)
  - Icône cloche si alerte active
- Tri : par prix, par variation, par date d'ajout
- Badge rouge sur l'icône si une alerte a été déclenchée

### 4. P&L Tracker (Profit & Loss)
- Dans Collection Screen : section "Mon P&L"
- Par carte : champ "Prix d'achat" éditable
- Calcul : valeur actuelle - prix d'achat = profit/perte
- Affichage : "Acheté $80 → Vaut $150 → +$70 (+87%)" en vert ou rouge
- Vue globale : profit total du portfolio
- Stocké dans `cardcote_purchase_prices` : { cardId: purchasePrice }

### 5. Historique valeur collection
- Dans Collection Screen : graphique (déjà partiellement codé avec savePortfolioSnapshot)
- Périodes : 7j, 30j, All
- Comparaison : valeur d'achat estimée vs valeur actuelle
- Utilise les données déjà dans `cardcote_portfolio_history`

### 6. Cartes similaires (CD6)
- Dans Card Detail : section "Cartes similaires" en bas
- 2 listes horizontales (carousels) :
  - "Même set" : cartes du même set triées par prix desc
  - "Top valeur" : les 10 cartes les plus chères du jeu
- Tap sur une carte → navigue vers son Card Detail

---

## Phase 3 — Notifications Push

### Setup expo-notifications
```bash
npx expo install expo-notifications expo-device
```

### Flux
1. Au premier lancement (premium) : demander la permission de notification
2. Stocker le token Expo Push dans AsyncStorage
3. Vérification locale des alertes à chaque ouverture de l'app
4. Notification si `prixActuel < alerte.low` ou `prixActuel > alerte.high`
5. Historique des alertes déclenchées dans `cardcote_watchlist_alerts_history`

### Digest quotidien (bonus)
- Notification chaque matin (heure configurable dans Settings)
- "Ton portfolio vaut $X aujourd'hui. [Carte] a gagné Y%."
- Utilise expo-notifications avec `scheduleNotificationAsync`

---

## Ordre d'implémentation recommandé

1. `PremiumContext` + `PremiumProvider` + `usePremium()`
2. `PremiumGate` + `PremiumScreen`
3. `SettingsScreen` + engrenage dans header MarketScreen
4. Modifier `App.js` pour envelopper avec `PremiumProvider`
5. Limites collection (20) et watchlist (5) dans les écrans
6. Gating graphique (7j statique si free) dans `ExpandedPriceChart`
7. Toggle USD/EUR (CurrencyContext + SettingsScreen + tous les écrans)
8. Toast de confirmation ajout carte (bug mineur en attente)
9. Alertes de prix dans Card Detail + stockage
10. Écran Watchlist dédié
11. P&L Tracker dans Collection
12. Historique valeur collection (graphique)
13. Cartes similaires dans Card Detail
14. expo-notifications : setup + permissions + vérification au lancement
15. Notifications push pour alertes de prix
16. Digest quotidien planifié
