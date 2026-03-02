# Portfolio Insights — Design Document

> Date: 2026-03-01
> Status: Approved
> Feature: Premium advanced portfolio statistics

## Overview

Collapsable "Portfolio Insights" section in CollectionScreen showing: most valuable card, top gainers/losers (P&L), and value distribution by set and rarity (horizontal bars). Gated behind PremiumGate with blurred overlay for free users.

## Location

Between P&L Tracker and "Your Cards" header in CollectionScreen ListHeader.

## Content (when expanded)

1. **Most Valuable Card** — highest total value (price x qty) in collection
2. **Top 5 Gainers / Top 5 Losers** — based on P&L (current value - purchase price). Requires purchase prices. Fallback message if none set.
3. **Value by Set** — horizontal bars showing $ distribution across sets
4. **Value by Rarity** — horizontal bars with rarity colors showing $ distribution

## Data

All calculated via useMemo from existing state: allCards, collection, purchasePrices. No new API calls or storage.

## Gating

- PremiumGate overlay=true (blurred) for free users
- Flag: `portfolioInsights: false` (FREE) / `true` (PREMIUM) in PremiumContext

## Files Modified

- CollectionScreen.js — state showInsights, useMemo calculations, JSX section, styles
- PremiumContext.js — add portfolioInsights flag
