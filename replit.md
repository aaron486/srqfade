# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform designed to test the hypothesis that users will share bet cards within their group chats. The platform, currently at v0.0 ("The Core Loop"), focuses exclusively on proving user engagement through sharing and interaction with friends' betting picks.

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
- **Sharing**: `ShareableBetCard` with enhanced features:
  - **User Identity**: Avatar and username display with profile picture support (from AuthContext)
  - **User Stats Badge**: FADE Score ranking (0-100) showing tier and score (e.g., "Sharp • 72")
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
- **Bet Management**: `BetsPage` for upload, creation, and tracking.
- **Profile**: `ProfileView` shows username, total_bets, wins, losses, Latest 10 Picks (W-L-P), and FADE Score. The FADE Score is a recency-weighted blend of edge, execution, discipline, and consistency, calculated from betting performance.
- **Navigation**: Three-tab `BottomNav` (Feed, Bets, Profile).

### System Design Choices
- **Core Hypothesis Testing**: The platform is deliberately lean to focus on validating the core sharing and engagement loop.
- **Mobile-First Development**: Optimized for mobile UX, touch interactions, and PWA installation on iOS.
- **OCR Implementation**: Uses OpenAI Vision API (GPT-4o) via Replit AI Integrations to extract bet details from screenshots. Falls back to manual entry if OCR fails.

## FADE Score System
The FADE Score is a 0-100 ranking system that measures betting performance:
- **Components**: ROI (35%), CLV (25%), Sizing Discipline (15%), Consistency (10%), Win Probability Calibration (10%), Parlay Penalty (5%)
- **Tiers**:
  - 80-100: "Heater" - Beating the books consistently
  - 65-79: "Sharp" - Sharp bettor
  - 50-64: "Solid" - Solid performance
  - 35-49: "Volatile" - High variance
  - 0-34: "Fade Fuel" - Opposite picks outperforming
- **Display**: Shows on shareable bet cards and user profiles as social proof
- **Default**: New users start at 50 (typical bettor baseline)

## External Dependencies
- **Backend**: Supabase (PostgreSQL, Real-time, Authentication, Storage).
- **OAuth Providers**: Apple and Google for social login (optional for v0.0).
- **AI/ML**: OpenAI Vision API (GPT-4o) via Replit AI Integrations for bet slip OCR.
- **Third-Party Integrations**: iMessage, Discord (for sharing functionality).

## Planned Integrations (Post-v0.0)
- **Kalshi API**: Prediction market integration (v1.0+) - https://docs.kalshi.com/welcome
- **Sportsbook API Sync**: Auto-import bets from major sportsbooks (v1.0+)
- **Email Bet Slip Parsing**: Manual forward-to-email import (v0.75)