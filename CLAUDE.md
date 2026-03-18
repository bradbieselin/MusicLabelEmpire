# Music Label Empire

Idle/AFK mobile game where the player runs a record label. Sign artists, produce songs, earn passive streaming revenue, collect offline income, upgrade the label, prestige and repeat.

## Tech Stack

- **Platform**: iOS only (portrait, phone only for v1)
- **Framework**: React Native with Expo SDK 54
- **State Management**: Zustand with AsyncStorage persistence
- **Backend**: Supabase (PostgreSQL) — leaderboards, player profiles, cloud saves, events
- **Auth**: Supabase Auth (Google OAuth + Apple Sign-In)
- **Ads**: Google AdMob via `react-native-google-mobile-ads` (rewarded + interstitial)
- **IAP**: RevenueCat via `react-native-purchases`
- **Notifications**: `expo-notifications` (local)
- **Animations**: `react-native-reanimated`
- **Audio**: `expo-av`
- **Haptics**: `expo-haptics`
- **Analytics**: PostHog or Mixpanel

## Color Palette

| Token         | Hex       | Usage                                      |
|---------------|-----------|---------------------------------------------|
| Background    | `#0D0D1A` | Primary screen background                   |
| Card          | `#1A1A2E` | Card surfaces, modals                       |
| Gold          | `#C9A84C` | Premium elements, CTAs, Legend borders       |
| Coral Red     | `#E94560` | Urgency, hot releases, chart movements       |
| Text Primary  | `#FFFFFF` | Body text                                    |
| Text Secondary| `#A0A0B0` | Muted labels, descriptions                  |

## Typography

Inter or system sans-serif. Clean, modern, readable on dark backgrounds.

## Project Structure

```
/src
  /screens        — HomeScreen, RosterScreen, StudioScreen, ChartsScreen, EmpireScreen, AuthScreen
  /components     — ArtistCard, SongCard, CurrencyBar, UpgradeButton, RewardedAdButton, OfflineIncomeModal, IAPOfferModal
  /store          — gameStore.ts (Zustand, persisted), authStore.ts
  /types          — game.ts (Artist, Song, LabelUpgrades, Mission, GameState)
  /constants      — artists.ts, songs.ts, upgrades.ts, markets.ts, genres.ts
  /utils          — calculations.ts, formatting.ts, notifications.ts
  /hooks          — useStreamingEngine.ts, useRewardedAd.ts, useInterstitialAd.ts
  /lib            — supabase.ts, purchases.ts
  /navigation     — AppNavigator.tsx (5-tab bottom nav: Home, Roster, Studio, Charts, Empire)
```

## Navigation

5-tab bottom navigator with music-themed icons:
- **Home** — Label Dashboard (collect offline income, currency bar, chart ticker, daily missions preview)
- **Roster** — Artist Management (grid of artist cards, signing interface)
- **Studio** — Production Hub (active productions, song catalog, new song flow)
- **Charts** — Market Charts (chart positions, genre trends, chart rocket)
- **Empire** — Label HQ (upgrades, missions, events, leaderboards, prestige, settings)

## Core Game Mechanics

### Currency System
- **Cash** (soft) — earned passively from streaming, tours, events; spent on upgrades
- **Hype** (soft) — earned from daily tasks, events, milestones; spent on scouts, boosts, speed-ups
- **Diamonds** (hard) — earned from IAP + small milestone trickle; spent on superstar draft, instant production

### Key Formulas (implemented in calculations.ts)
- Revenue/min = `talent * genreMultiplier * chartBonus * studioTierMultiplier`
- Upgrade cost = `baseCost * Math.pow(2.5, currentLevel)`
- Production time = `2h base, -12% per studio level`
- Chart position = `(fanBase/100000) + (talent*0.3) + (marketingLevel*5) + (prestigeTier*10) - marketCompetition` (clamped 1-100)
- Prestige multiplier = `1 + (prestigeTier * 0.25)`
- Offline income = capped at `offlineCapHours` (default 8h), 80% efficiency vs active

### Song Phases
- Hot Release (0-24h): 3x multiplier
- Trending (days 2-7): 1.5x multiplier
- Catalog (week 2+): 1x, permanent
- Legacy (ever hit #1): 1.25x permanent bonus

### Progression Eras
1. **Indie Days** (Days 1-7): Basic studio, 3 artists, US market, Pop + Hip-Hop
2. **Rising Label** (Days 7-21): Marketing, UK + Latin markets, Scout Network, genre trends
3. **Major Player** (Days 21-45): Sync Licensing, Asia, collabs, weekly events, prestige available
4. **Empire Mode** (Day 45+): Global market, supergroups, label acquisition, festivals

### Prestige
- Unlocks at label value $500M
- Resets everything except Legend artists, diamonds, prestige tier
- Each tier: +25% permanent revenue multiplier
- Tier 1: Supergroups | Tier 2: Label Acquisition | Tier 3+: Festival Mode

## Ad Rules (Critical)

- Rewarded ads capped at **6 per player per day**
- Interstitials: **never within first 3 minutes** of session, **never more than 1 per 3 minutes**
- Interstitials only at natural break points (after collecting income, completing mission, song finishes production)
- First 3 minutes of every new player's session are **completely ad-free**
- Use TEST ad unit IDs during development

## IAP Products

| ID | Price | Type |
|----|-------|------|
| `music_label_adfree` | $4.99 | One-time, removes interstitials |
| `music_label_starter` | $1.99 | One-time, shown once at Day 3 |
| `music_label_diamonds_sm` | $4.99 | One-time |
| `music_label_diamonds_lg` | $19.99 | One-time |
| `music_label_gold_pass` | $9.99/mo | Subscription |

## Monetization Trigger Moments

Surface IAP offers only at: first #1 song, first upgrade wall, first Legend artist, prestige unlock, after weekly event ends. Never on first launch. Never more than once per 24h.

## Build Rules

- All game state is local-first (Zustand + AsyncStorage). Supabase is for leaderboards, cloud save backup, and events only.
- Never block gameplay on network requests.
- Clamp all calculated values to sane maximums to handle edge cases (long offline periods, time changes).
- Use environment variables for all API keys and ad unit IDs.
- Portrait orientation only, phone only (no tablet for v1).
- The PRD contains 15 sequential build prompts — follow them in order, one per session.

## Environment Variables

```
SUPABASE_URL
SUPABASE_ANON_KEY
REVENUECAT_API_KEY_IOS
ADMOB_APP_ID_IOS
ADMOB_REWARDED_AD_UNIT_ID
ADMOB_INTERSTITIAL_AD_UNIT_ID
```

## Reference

- Full PRD: `MusicLabelEmpire_PRD.docx` (in project root)
- Extracted PRD text: `PRD_extracted.txt` (in project root)
