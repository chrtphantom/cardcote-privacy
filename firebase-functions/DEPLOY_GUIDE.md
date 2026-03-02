# Guide de déploiement des Cloud Functions — CardCote

## Prérequis
1. Passer au plan **Blaze** sur console.firebase.google.com (gratuit sous les quotas)
2. Installer Firebase CLI : `npm install -g firebase-tools`
3. Se connecter : `firebase login`

## Étapes de déploiement

### 1. Initialiser Firebase dans le projet
```bash
cd Cardcote-v3
firebase init functions
```
- Sélectionner le projet `tcgtrading-28242`
- Langage : JavaScript
- Installer les dépendances : Oui

### 2. Copier les fichiers
Copier le contenu de `firebase-functions/index.js` dans le dossier `functions/` créé par Firebase CLI.

### 3. Déployer
```bash
firebase deploy --only functions
```

### 4. Vérifier
- Aller sur console.firebase.google.com → Functions
- Les 3 fonctions doivent apparaître :
  - `checkPriceAlerts` (toutes les 15 min)
  - `sendDailyDigest` (tous les jours à 9h)
  - `onUserUpdate` (déclenchement automatique)

## Coûts estimés (plan Blaze)
- Cloud Functions : 2M invocations/mois gratuites
- Firestore : 50K lectures/jour gratuites
- Cloud Messaging : gratuit et illimité
- **Pour CardCote** : 96 exécutions/jour (15 min × 24h) + 1 digest = probablement 0€/mois
