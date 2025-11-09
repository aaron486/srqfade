# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform designed to validate the hypothesis that users will share bet cards within group chats. Its core loop focuses on proving user engagement through sharing and interaction with friends' betting picks. The platform aims to tap into the social aspect of sports betting, offering a unique user experience centered around shared betting experiences rather than just individual wagers.

## User Preferences
I prefer simple language and clear, concise explanations.
I want iterative development, focusing on one feature at a time.
Ask before making major changes to the project structure or core functionalities.
I prefer detailed explanations when new concepts or complex solutions are introduced.
Do not make changes to the existing `client/public/manifest.json` file.
Do not make changes to the existing `client/public/sw.js` file.

## System Architecture
FADE is a Progressive Web App (PWA) built with a fullstack JavaScript architecture, emphasizing mobile-first development and a lean core.

### UI/UX Decisions
The platform adheres to official FADE brand guidelines, featuring a pure black (#000000) background and a "Fire to Ice" gradient color scheme (Fire Red #FF0C00 for losses, Ice Blue #0060FF for wins). Typography uses Proxima Nova and Proxima Nova Condensed. UI elements incorporate Glassmorphism, live-pulse animations, story-ring-active gradients, and neon glows. The FADE logo is prominent, and all Call-to-Action elements meet WCAG AA contrast standards. Shareable bet cards are full-screen with a swipeable carousel. The Premium Social Trophy Bet Card has been redesigned with fluid entrance animations, live momentum indicators, haptic feedback, spring physics interactions, bold typography, dramatic gradient overlays, glassmorphic layers, and an achievement-focused layout optimized for Instagram Stories and iPhone sharing (375-428px viewports). ShareableBetCard features mobile-first responsive design with max-width 428px constraint, optimized padding (px-3/py-4), single-column layouts, and reduced text sizes for better mobile readability while maintaining premium glassmorphic aesthetic. Immersive TAIL/FADE flash animations provide dopamine-driven UX for bet placement. AI Bet Analysis is strategically placed above-the-fold with premium preview states and auto-loading. Bet display is centered with clear badging and visual hierarchy. AI Bet Outcome Analysis provides post-game insights. The Premium Betting Intelligence Report features an animated circular confidence meter, staggered animations, glassmorphic design, visual value assessment, and a comprehensive intelligence dashboard. Personalized Betting Profile Share Pages act as identity cards with quick stats, editable bios, and achievement badges. The My Bets tab offers a summary dashboard, clickable filters, and visual status indicators for enhanced clarity.

### Technical Implementations
- **Frontend**: React 18 + TypeScript.
- **Routing**: Wouter.
- **State Management**: TanStack Query (React Query).
- **Styling**: Tailwind CSS with Shadcn UI components (Radix UI).
- **Form Handling**: React Hook Form with Zod.
- **Notifications**: Sonner for toast, browser Notification API for push.
- **Date Utilities**: `date-fns`.
- **Icons**: Lucide React.
- **PWA**: Configured with `manifest.json`, `sw.js`, and iOS-specific meta tags.
- **Analytics Architecture**: Shared analytics infrastructure using `client/src/lib/analytics.ts` for all calculations and `client/src/hooks/useUserAnalytics.ts` for data fetching. Single source of truth for all betting analytics across ShareableBetCard and AnalyticsPage, eliminating duplicate Supabase queries. Hook returns both calculated metrics and raw bets array for specialized visualizations. All analytics display 100% real data from Supabase with 5-minute cache window.

### Feature Specifications
- **Authentication**: Apple/Google OAuth via Supabase Auth, with a 21+ age gate. Admin access control is email-based with backend middleware and frontend route guards.
- **Bet Upload**: Screenshot OCR using OpenAI Vision API, with manual entry fallback.
- **Bet Stories**: Instagram-style `BetStoryViewer` for friends' bets.
- **Interaction**: "Tail" (copy) and "Fade" (counter) buttons with quick betting in the Games tab.
- **Sharing**: `ShareableBetCard` with user identity, FADE Score, dynamic sport icons, win percentage graph, payout calculator, and multiple sharing options (link, SMS, Discord, Instagram, X). Card images are generated as PNGs.
- **Analytics Dashboard**: Displays FADE Score, ROI, win/loss, net profit/loss, average bet size, and sport breakdown, using Apple Watch-inspired circular progress rings. Includes AI-generated bettor profiles.
- **Games Tab**: Unified bet card design displaying one game at a time with live scores, custom TAIL/FADE buttons, stake controls, and AI-powered bet analytics (likelihood to cash, recommendations). Includes sport filtering, game status filter (Live/Upcoming), and skip navigation. Live scores auto-refresh every 30 seconds for live games. **Completed Games Filtering**: Games that started more than 240 minutes ago are automatically filtered out from both the Games tab and LiveOddsBar to maintain a clean, focused feed showing only active (live + upcoming) games. Bounds checking prevents navigation errors when games transition from live to completed status.
- **My Bets Tab**: Redesigned to show summary dashboard, clickable filters for wins/losses/pending, visual status indicators, organized layout, and manual "Check Results" button for on-demand bet settlement.
- **Bet Settlement**: Optimized automatic settlement system with 2-minute polling (down from 15 minutes) for faster win/loss notifications. Single-instance polling architecture (Dashboard only) prevents duplicate API calls. Smart pending bets check dramatically reduces unnecessary polling—only polls when user has pending bets. Manual settlement via "Check Results" button provides proper error handling with specific feedback (bet count settled, no updates, or error message). Scales efficiently at high user counts with 5-10x reduction in API calls compared to naive polling. Direct Odds API integration (`/v4/sports/{sport}/scores/`) retrieves completed game scores from the last 3 days (Odds API maximum) for NFL, NBA, and NCAAF. Fuzzy team name matching handles variations in team naming conventions. Settlement logic determines win/loss outcomes for moneyline, spread, and totals markets by parsing scores as integers and using flexible market type matching (e.g., `market.includes('spread')` instead of exact equality) to handle bet market formats like "Spread -12.5". **Parlay Support (MVP)**: Basic parlay detection and settlement is implemented but with significant limitations - assumes all parlay legs are moneyline bets and infers selections from event strings, which produces incorrect results for spread/total parlays and when the selected team isn't the first mentioned. **Recommended Enhancement**: Extend the bet schema to store per-leg data (market, selection, line, odds) for accurate parlay settlement across all bet types.
- **Bet Deletion**: Users can delete individual bets from the My Bets tab with confirmation dialog. Backend enforces ownership validation to ensure users can only delete their own bets.

### System Design Choices
- **Core Hypothesis Testing**: Lean platform focused on validating social sharing and engagement.
- **Mobile-First Development**: Optimized for mobile UX and PWA installation.
- **OCR Implementation**: Utilizes OpenAI Vision API (GPT-4o) via Replit AI Integrations.
- **FADE Score System v2.0**: A 1.0-10.0 ranking system measuring betting performance across four pillars: Performance (40%), Market Efficiency (25%), Momentum & Recency (20%), and Social & Predictive Influence (15%), differentiating between "Real Bets" and "Tail/Fade Actions".

## External Dependencies
- **Backend**: Supabase (PostgreSQL, Real-time, Authentication, Storage).
- **OAuth Providers**: Apple and Google.
- **AI/ML**: OpenAI Vision API (GPT-4o) via Replit AI Integrations (for OCR and Bet Outcome Analysis).
- **Third-Party Integrations**: iMessage, Discord (for sharing).
- **Sports Data**: Odds API (for game schedules, live scores, and completed game scores for bet settlement).