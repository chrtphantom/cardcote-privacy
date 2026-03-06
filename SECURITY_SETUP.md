# Configuration de sécurité - CardCote v3

## Qu'est-ce qui a changé ?

Avant, les clés API Firebase et RevenueCat étaient **écrites directement dans le code**. C'est dangereux car :
- Elles sont visibles dans le code source
- Si quelqu'un copie le projet, il a accès à tes clés
- Si le repo devient public, tout le monde peut utiliser tes clés

Maintenant, les clés sont dans un fichier `.env` qui est **ignoré par Git** (jamais uploadé sur GitHub).

## Structure

### .env (local, JAMAIS committé)
```
FIREBASE_API_KEY=AIzaSyDydeA5fPX0Ki4nnt6Vv51raVlIM0ef7hE
FIREBASE_AUTH_DOMAIN=tcgtrading-28242.firebaseapp.com
...
REVENUECAT_API_KEY=test_EPMasfVaSuBxjnDfjjYijnQEMKp
```

### .env.example (partagé avec le repo)
```
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
...
REVENUECAT_API_KEY=
```

Les contributeurs copient `.env.example` → `.env` et remplissent leurs propres clés.

## Flux d'injection des variables

```
.env (local)
    ↓
Expo SDK 54+ (lit automatiquement)
    ↓
app.config.js (expose dans Constants.expoConfig.extra)
    ↓
firebase.js et revenueCatService.js (lisent depuis Constants)
    ↓
L'app utilise les clés
```

## Comment utiliser le logger

Le logger s'utilise comme `console.log`, mais avec un "tag" pour identifier d'où vient le message.

### Exemple dans un composant

```javascript
import { log, warn, error } from '../utils/logger';

export function MyComponent() {
  useEffect(() => {
    // Log info
    log('MyComponent', 'Component mounted', { userId: 123 });
    
    // Log warning
    warn('MyComponent', 'API response slow', { duration: 2500 });
    
    // Log error
    try {
      // code...
    } catch (err) {
      error('MyComponent', 'Failed to fetch', err);
    }
  }, []);
  
  return <View>...</View>;
}
```

### Ce qui se passe

En **développement** (`__DEV__` = true) :
- Logs s'affichent dans la console
- Tag en couleur pour identifier la source

En **production** (`__DEV__` = false) :
- AUCUN log ne s'affiche
- 0 overhead de performance
- Futur : les erreurs iraient vers Sentry

## Configuration pour EAS (déploiement)

Quand tu builderas pour l'app store avec EAS, voici comment passer les secrets :

### 1. Définir les secrets dans EAS
```bash
eas secret:create --scope project --name FIREBASE_API_KEY
# Entrer la clé
```

### 2. app.config.js les charge automatiquement
```javascript
firebaseApiKey: process.env.FIREBASE_API_KEY
```

### 3. app.json référence app.config.js
```json
{
  "expo": {
    // ... ton config
  }
}
```

C'est tout ! EAS injecte → app.config.js expose → app utilise.

## Checklist de sécurité

- ✅ Clés removed du code source
- ✅ .env ignored by git
- ✅ .env.example comme template
- ✅ Logger avec __DEV__ guards
- ✅ app.config.js pour l'injection
- ✅ .gitignore mis à jour
- ✅ Tous les fichiers de secrets ignorés (.key, .pem, .jks, etc.)

## Améliorations futures

1. **Sentry Integration** : Les erreurs en production iraient vers Sentry
2. **Firebase App Check** : Vérifier que les requêtes viennent vraiment de l'app
3. **Rate limiting** : Protéger les API contre l'abus
4. **Request signing** : Signer les requêtes avec une clé secrète

## Questions ?

Si tu veux utiliser le logger quelque part, importe-le comme ceci :
```javascript
import { log, warn, error } from '../utils/logger';
```

Si tu veux ajouter une nouvelle clé secrète :
1. Ajouter dans .env
2. Ajouter dans .env.example
3. Ajouter dans app.config.js
4. Importer dans le fichier qui en a besoin
