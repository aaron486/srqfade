# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform designed to test the hypothesis that users will share bet cards within their group chats. The platform, currently at v0.0 ("The Core Loop"), focuses exclusively on proving user engagement through sharing and interaction with friends' betting picks.

## Recent Changes (November 2025)
- **Swipeable Bet Carousel (Live Betting Resume)**: Shareable bet cards now display a user's last 10 bets in an interactive carousel
  - Shared bet appears first, followed by 9 most recent bets (DESC by created_at)
  - Swipe left/right or use navigation arrows to browse through all bets
  - Dynamic "Bet X of Y" counter shows current position in carousel
  - **"View Next Bet" CTA Button**: Prominent fire-to-ice gradient button below FADE/TAIL actions for easy navigation to next bet (only visible when next bet exists)
  - Each bet card displays its own data: odds, stake, payout, event details
  - All share handlers (copy, SMS, Instagram, X, Discord) generate correct URLs for the currently displayed bet
  - Payout calculations update dynamically based on carousel position
  - TAIL/FADE buttons pass the current bet data to handlers
  - Backend `/api/bets/public/:betId` endpoint fetches and returns user's last 10 bets
  - Carousel pages: Individual bets (0 to N-1), Analytics page (N), Share page (N+1, if real bet)
  - Acts as a "live betting resume" showcasing recent activity and performance
- **Interactive Shareable Web Links**: Transformed `/c/:betId` from static server-rendered HTML into a fully interactive experience
  - Server route now uses meta refresh to redirect browsers to the React app at `/bet/:betId` for full interactivity
  - Bots/crawlers still see server-rendered HTML with Open Graph tags for rich link unfurling in iMessage, Slack, Discord, X
  - Both `/bet/:betId` and `/c/:betId` routes now render the interactive PublicBet component
  - Users can TAIL or FADE bets directly from shareable links (redirects to auth if not logged in)
  - Full ShareableBetCard display with bet details, user stats, FADE Score, and social actions
- **iMessage Share Fix**: Corrected iOS SMS URL format from `sms:&body=` to `sms://&body=` to properly open Messages app with pre-filled text but no pre-selected contact
- **Mobile Responsive Optimization**: All bet types (Moneyline, Spread, Totals) in Games tab fully optimized for mobile with responsive text sizing, spacing, and touch targets
- **FADE Branding Documentation**: Created comprehensive branding guidelines including Fire-to-Ice gradient system, color palette, logo specifications, and mobile responsive patterns

## User Preferences
I prefer simple language and clear, concise explanations.
I want iterative development, focusing on one feature at a time.
Ask before making major changes to the project structure or core functionalities.
I prefer detailed explanations when new concepts or complex solutions are introduced.
Do not make changes to the existing `client/public/manifest.json` file.
Do not make changes to the existing `client/public/sw.js` file.

## System Architecture
FADE is a Progressive Web App (PWA) with a fullstack JavaScript architecture.

### UI/UX Decisions
The platform utilizes a DraftKings Dark theme with a "Fire to Ice" color scheme.
- **Primary**: Freezing Blue (for wins, positive actions).
- **Accent**: Fire Red (for losses, fade actions, alerts).
- **Background**: Near black in dark mode, near white in light mode.
- **Gradients**: Fire-to-ice gradient for branding and highlights.
- **Logo**: FADE logo (Fade Black_1761882235365.png) displayed prominently across all pages including landing page hero, auth page header, dashboard header, shareable bet cards, public bet pages, and all loading states.
Glassmorphism is used for UI elements like cards and modals.
Animations include live-pulse for betting indicators and story-ring-active for animated gradients.
Neon glows (red, blue, gold) are used for interactive elements.
All Call-to-Action (CTA) elements meet WCAG AA contrast standards.

### Technical Implementations
- **Frontend**: React 18 + TypeScript.
- **Routing**: Wouter for client-side routing.
- **State Management**: TanStack Query (React Query) for data fetching and caching.
- **Styling**: Tailwind CSS with Shadcn UI components (built on Radix UI primitives).
- **Form Handling**: React Hook Form with Zod for validation.
- **Notifications**: Sonner for toast notifications and browser Notification API for push notifications.
- **Date Utilities**: `date-fns`.
- **Icons**: Lucide React.
- **PWA**: Configured with `manifest.json`, `sw.js`, and iOS-specific meta tags for home screen installation.

### Feature Specifications (v0.0 - "The Core Loop")
- **Authentication**: Apple/Google OAuth with Supabase Auth, including a 21+ age gate.
- **Bet Upload**: Screenshot upload with OCR auto-fill via `BetImageUpload` component (powered by OpenAI Vision API).
- **Bet Stories**: Instagram-style `BetStoryViewer` for displaying bet cards.
- **Interaction**: "Tail" and "Fade" buttons to copy or counter friends' picks.
- **Quick Betting in Games Tab**: Instant bet creation via TAIL/FADE buttons on live games without confirmation dialog. Creates real bets directly in Supabase with bet_type='real' and stake_units=1.0.
- **Sharing**: `ShareableBetCard` with enhanced features:
  - **User Identity**: Avatar and username display with profile picture support (from AuthContext)
  - **User Stats Badge**: FADE Score ranking (1.0-10.0) showing tier and score (e.g., "Sharp • 8.7")
  - **Dynamic Sport Icons**: Emoji automatically matches bet sport (🏈 NFL, 🏀 NBA, ⚾ MLB, 🏒 NHL, ⚽ Soccer, etc.)
  - **Real Last 10 Record**: Calculated from user's 10 most recent resolved bets with circular progress indicator
  - **Win Percentage Graph**: Area chart showing actual win % over time (grouped by month) instead of mock EV data
  - **Payout Calculator**: "To Win" and "Total Return" calculations based on American odds
  - **TAIL Action**: Pre-fills bet confirmation with same selection, odds, and stake
  - **FADE Action**: Pre-fills opposite bet for manual adjustment and placement
  - **Share Options**: Copy link, SMS, Discord, Instagram, X (Twitter)
  - **Card Image Generation**: "Generate Preview Image" button converts bet card to PNG using html2canvas, uploads to Supabase Storage (cards bucket), and updates `bets.card_image_url` for link unfurling
  - **Public URL**: Live shareable links at `/c/:betId` route with Open Graph/Twitter Card support for unfurling in iMessage, Slack, Discord, X
  - **Link Unfurling**: Server-side rendered HTML with Open Graph meta tags for rich previews in messaging apps
    - `og:image` points to bet card PNG in Supabase Storage (cards/<uuid>.png) stored in `bets.card_image_url`
    - Falls back to default FADE logo if no card image exists
    - Cache headers: `Cache-Control: public, max-age=300, s-maxage=300` for 5-minute cache
    - Displays bet details, user info, FADE Score, and "Open FADE" CTA button
    - Returns 404 with noindex meta for non-existent bets
    - PNG generation utility in `client/src/lib/cardImageGenerator.ts` handles capture, upload, and database updates
- **Feed**: `FeedContent` displays friends' bets in a story format.
- **Bet Management**: `BetsPage` for upload, creation, and tracking. Games tab is now the first/default tab with live game indicators, ordered as: Games, My Bets, Friends.
  - **Live Game Detection**: Games that started within the last 4 hours are marked as LIVE with:
    - Red pulsing "🔴 LIVE" badge
    - Red ring border and shadow effect
    - Gradient header background
    - "LIVE NOW" time display in red text
    - Pulsing TAIL/FADE buttons for urgency
    - Live games automatically sorted to the top
    - Live game count displayed in Games tab trigger
- **Analytics Dashboard**: Dedicated `AnalyticsPage` displaying comprehensive betting statistics:
  - FADE Score hero card with fire/ice theme and tier ranking
  - ROI calculator with circular progress visualization (resolved bets only)
  - Win/Loss/Push record with win rate percentage
  - Net profit/loss tracking
  - Average bet size and average win amount
  - Win rate progression chart (last 30 bets)
  - Performance breakdown by sport with win rates
  - Mobile-optimized with ScrollArea for full analytics view
- **Profile**: `ProfileView` shows username, total_bets, wins, losses, Latest 10 Picks (W-L-P), and FADE Score. The FADE Score is a recency-weighted blend of edge, execution, discipline, and consistency, calculated from betting performance.
  - **Add Friend Feature**: Button directly below "Edit Profile" that opens a dialog for adding friends by username search. Validates usernames, prevents self-friending, and checks for existing friend requests.
- **Navigation**: Three-tab `BottomNav` (Bets, Analytics, Profile).
- **Editable Stake Amounts**: All bet cards in the Games tab now have editable stake amounts with +/- buttons:
  - Independent stake tracking for each game's bet types (Moneyline, Spread, Totals)
  - Minimum stake of $1
  - Return value automatically recalculates based on odds and stake
  - Persistent across accordion expansions/collapses
- **FADE Logo Branding**: All FADE action buttons display the FADE logo image (Fade Black_1761882235365.png) instead of text, maintaining consistent branding across all bet types.

### System Design Choices
- **Core Hypothesis Testing**: The platform is deliberately lean to focus on validating the core sharing and engagement loop.
- **Mobile-First Development**: Optimized for mobile UX, touch interactions, and PWA installation on iOS.
- **OCR Implementation**: Uses OpenAI Vision API (GPT-4o) via Replit AI Integrations to extract bet details from screenshots. Falls back to manual entry if OCR fails.

## FADE Score System v2.0
The FADE Score is a 1.0-10.0 ranking system that measures betting performance through four comprehensive pillars:

### Four Pillars
1. **Performance (40%)** - Win rate, ROI, and bet difficulty
2. **Market Efficiency (25%)** - CLV (Closing Line Value), EV (Expected Value), line timing
3. **Momentum & Recency (20%)** - Streaks, recent form, recency decay
4. **Social & Predictive Influence (15%)** - Tail/fade accuracy, engagement score

### Tier System (1.0-10.0 Scale)
- **Elite (9.6-10.0)**: Top 1% - Exceptional accuracy and influence
- **Sharp (8.6-9.5)**: Consistently beating the market
- **Hot (7.0-8.5)**: Positive ROI and strong performance
- **Active (4.0-6.9)**: Average performance, mixed results
- **Cold (1.0-3.9)**: Below average, losing streaks

### Implementation Details
- **Display**: Shows on shareable bet cards and user profiles with tier badge and decimal score (e.g., "Sharp • 8.7")
- **Default**: New users start at 5.0 (middle of Active tier)
- **Calculation Engine**: `client/src/lib/fadeScoreEngine.ts` contains full 4-pillar implementation
- **Database Migration**: `FADE_SCORE_V2_MIGRATION.sql` adds required tracking fields for all metrics
- **Real-time Updates**: Score recalculates on bet resolution via Supabase triggers

### Two Types of Betting Actions

**A. Real Bets (Verified Wagers)**
- Screenshot or manual uploads only — confirmed wagers that users have actually placed
- Treated as the most credible signals of betting ability
- Each win or loss has a **heavier impact** on the FADE Score
- Form the foundation of a user's verified track record
- Represent real betting performance, not hypothetical picks
- **Database Field**: `bet_type: 'real'`
- **Business Rules**:
  - ✅ ONLY Real Bets count toward total $ profit/loss calculations
  - ✅ ONLY Real Bets can be exported as shareable bet cards with PNG generation

**B. Tail/Fade Actions (Social Predictions)**
- Represent a user's social engagement and predictive instinct
- When users tail (agree) or fade (oppose) a friend's pick, they're making a call without necessarily placing money
- Tracked within FADE as part of a user's prediction history
- Over time, consistent accuracy in these decisions builds a user's credibility and standing
- **Lighter weight** in FADE Score calculation compared to real bets
- **Database Field**: `bet_type: 'tail' | 'fade'`
- **Business Rules**:
  - ❌ Do NOT count toward total $ profit/loss
  - ❌ Cannot be exported as shareable bet cards
  - ✅ Tracked via `parent_bet_id` linking to the original bet

### Required Database Fields
To support full FADE Score calculation, the following fields are tracked:
- **Profiles**: `total_units_wagered`, `total_units_won`, `pushes`, `last_score_update`
- **Bets**: `bet_type` (real/tail/fade), `placed_odds`, `closing_odds`, `clv_value`, `expected_value`, `bet_timing`, `line_movement`, `parent_bet_id` (for tail/fade tracking)
- **Bet Interactions**: New table tracking tails, fades, shares, and their outcomes for social influence pillar

## External Dependencies
- **Backend**: Supabase (PostgreSQL, Real-time, Authentication, Storage).
- **OAuth Providers**: Apple and Google for social login (optional for v0.0).
- **AI/ML**: OpenAI Vision API (GPT-4o) via Replit AI Integrations for bet slip OCR.
- **Third-Party Integrations**: iMessage, Discord (for sharing functionality).

## Planned Integrations (Post-v0.0)
- **Kalshi API**: Prediction market integration (v1.0+) - https://docs.kalshi.com/welcome
- **Sportsbook API Sync**: Auto-import bets from major sportsbooks (v1.0+)
- **Email Bet Slip Parsing**: Manual forward-to-email import (v0.75)