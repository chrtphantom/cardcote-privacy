# Daily Digest — Design Document

> Date: 2026-03-01
> Status: Approved
> Feature: Premium daily digest notification

## Overview

Push notification locale envoyee chaque matin avec un resume du portfolio : valeur totale, variation vs veille, carte qui a le plus bouge. Approche 100% locale (pas de backend), basee sur expo-notifications.

## Notification Content

**Title:** `CardCote — Daily Digest`
**Body:** `Your portfolio: $247 (+$12 yesterday). Fiora is up 8%.`

- Portfolio total value (current)
- Variation vs previous day ($ amount)
- Top gainer card name + percentage
- Empty portfolio fallback: `Start adding cards to track your portfolio!`

## Gating (Free vs Premium)

| Tier | Frequency |
|------|-----------|
| Free | 1x per week (Monday morning only) |
| Premium | Every day |

Free users see the toggle in Settings but with a note: "Mondays only — Upgrade for daily".

## Settings UI (SettingsScreen)

New section **"NOTIFICATIONS"** between CURRENCY and APP sections:

- **Daily Digest** — Switch toggle (default OFF)
- **Time picker** — Hour selector, visible only when toggle is ON (default 09:00)
- **Free badge** — Gray subtitle "Mondays only — Upgrade for daily" for free users

## Storage

AsyncStorage key: `cardcote_digest_settings`

```json
{ "enabled": true, "hour": 9, "minute": 0 }
```

## Data Flow

1. App opens -> calculate portfolio value + delta vs yesterday + top gainer
2. Schedule next notification via expo-notifications:
   - Premium: tomorrow at chosen hour
   - Free: next Monday at 09:00
3. User taps notification -> opens app -> back to step 1

## Files Modified

| File | Change |
|------|--------|
| `src/services/notifications.js` | Enhance `scheduleDailyDigest()`: add $ variation, free/premium gating, configurable hour |
| `src/services/storage.js` | Add `getDigestSettings()` / `saveDigestSettings()` |
| `src/screens/SettingsScreen.js` | Add NOTIFICATIONS section with toggle + time picker |
| `src/contexts/PremiumContext.js` | Add `dailyDigest` to FREE_LIMITS / PREMIUM_LIMITS |
| App.js or main screen | Call digest scheduling on app startup |

No new files created.

## Approach

Local scheduled notifications (Approach A). Data is calculated on last app open, not real-time. This is acceptable because:
- TCG card prices dont move dramatically overnight
- The digest creates a habit loop: receive notification -> open app -> data refreshes -> next digest is accurate
