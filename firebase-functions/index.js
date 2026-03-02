// Cloud Functions pour CardCote
// Ces fonctions tournent sur le serveur Firebase et envoient
// les notifications push même quand l'app est fermée.
//
// IMPORTANT : Ces fonctions ne fonctionnent qu'avec le plan Blaze.
// Pour les déployer : `firebase deploy --only functions`

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const fetch = require('node-fetch');

admin.initializeApp();
const db = admin.firestore();

// ============================================================
// API DotGG — récupère les prix de toutes les cartes Riftbound
// ============================================================
const DOTGG_API = 'https://api.dotgg.gg/cgfw/getcards?game=riftbound';

const fetchAllCardPrices = async () => {
  try {
    const response = await fetch(DOTGG_API);
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    return await response.json();
  } catch (err) {
    console.error('Error fetching card prices:', err);
    return [];
  }
};

// ============================================================
// FONCTION 1 : checkPriceAlerts
// S'exécute toutes les 15 minutes
// Vérifie les alertes de prix de chaque utilisateur premium
// et envoie une notification push si un seuil est dépassé
// ============================================================
exports.checkPriceAlerts = functions.pubsub
  .schedule('every 15 minutes')
  .onRun(async () => {
    console.log('Starting price alerts check...');

    // 1. Récupère tous les prix actuels
    const allCards = await fetchAllCardPrices();
    if (allCards.length === 0) {
      console.log('No cards fetched, skipping');
      return null;
    }

    // Crée un index par ID pour chercher rapidement
    const cardIndex = {};
    for (const card of allCards) {
      cardIndex[card.id] = card;
    }

    // 2. Récupère tous les utilisateurs qui ont des alertes
    const usersSnapshot = await db.collection('users')
      .where('isPremium', '==', true)
      .get();

    let notificationsSent = 0;

    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const { alerts, fcmToken } = userData;

      // Pas de token push ou pas d'alertes = on passe
      if (!fcmToken || !alerts || Object.keys(alerts).length === 0) continue;

      for (const [cardId, alert] of Object.entries(alerts)) {
        const card = cardIndex[cardId];
        if (!card) continue;

        // Récupère le prix selon la devise configurée
        const currency = alert.currency || 'USD';
        const price = currency === 'EUR'
          ? parseFloat(card.cmPrice || 0)
          : parseFloat(card.price || 0);

        if (price <= 0) continue;

        const symbol = currency === 'EUR' ? '€' : '$';
        let shouldNotify = false;
        let title = '';
        let body = '';

        // Vérif seuil bas (la carte a baissé sous le prix voulu)
        if (alert.low && price <= alert.low) {
          shouldNotify = true;
          title = `Price Alert — ${card.name}`;
          body = `Price dropped below ${symbol}${alert.low} — currently ${symbol}${price.toFixed(2)}`;
        }

        // Vérif seuil haut (la carte a monté au-dessus du prix voulu)
        if (alert.high && price >= alert.high) {
          shouldNotify = true;
          title = `Price Alert — ${card.name}`;
          body = `Price exceeded ${symbol}${alert.high} — currently ${symbol}${price.toFixed(2)}`;
        }

        if (shouldNotify) {
          try {
            await admin.messaging().send({
              token: fcmToken,
              notification: { title, body },
              data: { cardId, type: 'price_alert' },
              android: {
                notification: {
                  channelId: 'cardcote-alerts',
                  color: '#E94560',
                },
              },
            });
            notificationsSent++;
          } catch (err) {
            console.error(`Error sending notification to ${userDoc.id}:`, err.message);
            // Si le token est invalide, on le supprime
            if (err.code === 'messaging/invalid-registration-token' ||
                err.code === 'messaging/registration-token-not-registered') {
              await userDoc.ref.update({ fcmToken: admin.firestore.FieldValue.delete() });
            }
          }
        }
      }
    }

    console.log(`Price alerts check done. ${notificationsSent} notifications sent.`);
    return null;
  });

// ============================================================
// FONCTION 2 : sendDailyDigest
// S'exécute tous les jours à 9h du matin (UTC)
// Envoie un résumé du portfolio à chaque utilisateur premium
// ============================================================
exports.sendDailyDigest = functions.pubsub
  .schedule('every day 09:00')
  .timeZone('Europe/Paris')
  .onRun(async () => {
    console.log('Starting daily digest...');

    // Récupère les prix
    const allCards = await fetchAllCardPrices();
    if (allCards.length === 0) {
      console.log('No cards fetched, skipping digest');
      return null;
    }

    const cardIndex = {};
    for (const card of allCards) {
      cardIndex[card.id] = card;
    }

    // Récupère les utilisateurs premium avec le digest activé
    const usersSnapshot = await db.collection('users')
      .where('isPremium', '==', true)
      .get();

    let digestsSent = 0;

    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const { fcmToken, digestSettings, watchlist } = userData;

      // Vérifie que le digest est activé et qu'on a un token
      if (!fcmToken || !digestSettings || !digestSettings.enabled) continue;

      // Calcule le résumé de la watchlist
      let totalValue = 0;
      let topGainerName = null;
      let topGainerPct = 0;

      const cards = watchlist || [];
      for (const cardId of cards) {
        const card = cardIndex[cardId];
        if (!card) continue;

        const price = parseFloat(card.price || 0) || parseFloat(card.foilPrice || 0);
        totalValue += price;

        const delta = parseFloat(card.deltaPrice || 0);
        if (price > 0 && delta > 0) {
          const pct = (delta / (price - delta)) * 100;
          if (pct > topGainerPct) {
            topGainerPct = pct;
            topGainerName = card.name;
          }
        }
      }

      // Construit le message
      let body = cards.length === 0
        ? 'Add cards to your watchlist to get daily updates!'
        : `Your watchlist: $${totalValue.toFixed(0)} across ${cards.length} card${cards.length > 1 ? 's' : ''}.`;

      if (topGainerName) {
        body += ` ${topGainerName} is up ${topGainerPct.toFixed(1)}%.`;
      }

      try {
        await admin.messaging().send({
          token: fcmToken,
          notification: {
            title: 'CardCote — Daily Digest',
            body,
          },
          data: { type: 'daily_digest' },
          android: {
            notification: {
              channelId: 'cardcote-alerts',
              color: '#E94560',
            },
          },
        });
        digestsSent++;
      } catch (err) {
        console.error(`Error sending digest to ${userDoc.id}:`, err.message);
        if (err.code === 'messaging/invalid-registration-token' ||
            err.code === 'messaging/registration-token-not-registered') {
          await userDoc.ref.update({ fcmToken: admin.firestore.FieldValue.delete() });
        }
      }
    }

    console.log(`Daily digest done. ${digestsSent} digests sent.`);
    return null;
  });

// ============================================================
// FONCTION 3 : onUserUpdate (optionnel)
// Déclenché quand un utilisateur modifie ses données
// Utile pour le logging et le monitoring
// ============================================================
exports.onUserUpdate = functions.firestore
  .document('users/{userId}')
  .onWrite((change, context) => {
    const userId = context.params.userId;
    const data = change.after.exists ? change.after.data() : null;

    if (!data) {
      console.log(`User ${userId} deleted`);
      return null;
    }

    const alertCount = data.alerts ? Object.keys(data.alerts).length : 0;
    const watchlistCount = data.watchlist ? data.watchlist.length : 0;
    console.log(`User ${userId} updated: ${alertCount} alerts, ${watchlistCount} watchlist, premium=${data.isPremium}`);

    return null;
  });
