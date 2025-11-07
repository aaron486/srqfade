# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform designed to validate the hypothesis that users will share bet cards within group chats. The platform's core loop (v0.0) focuses on proving user engagement through sharing and interaction with friends' betting picks. Its business vision is to tap into the social aspect of sports betting, offering a unique user experience centered around shared betting experiences rather than just individual wagers.

## Recent Changes (November 2025)
- **Live Score Auto-Refresh** (November 7, 2025): Automatic polling for live game scores
  - **30-Second Refresh**: Scores update every 30 seconds during live games
  - **Smart Polling**: Only polls when live games are detected
  - **Auto-Cleanup**: Stops polling when no live games or user leaves page
  - **Always Visible**: Score box shows "Updating..." when scores aren't available yet
  - **Resource Efficient**: No unnecessary API calls for non-live games
- **Games Tab Sport Filter** (November 7, 2025): Added ability to filter games by sport
  - **Sport Selector**: Dropdown to filter by specific sport or view all sports
  - **Dynamic Game Count**: Shows number of games for selected sport filter
  - **Auto-Reset Navigation**: Game index resets to 0 when changing sport filter
  - **Smart Empty States**: Different messages for no games vs. no games in selected sport
  - **All Sports Default**: Shows all available games by default
- **Games Tab Skip Navigation** (November 7, 2025): Added prominent skip button for quick game navigation
  - **Skip to Next Button**: Large branded button with Fire-to-Ice gradient at top of navigation
  - **SkipForward Icon**: Clear visual indicator for skipping to next game
  - **Compact Controls**: Shortened "Previous Game" and "Next Game" to "Previous" and "Next"
  - **Two-Tier Navigation**: Prominent skip button above compact previous/next controls
  - **Mobile-Optimized**: Full-width skip button makes it easy to quickly browse games
- **Bet Story Viewer TAIL/FADE Actions** (November 7, 2025): Added branded action buttons to bet story viewer
  - **Custom Branded Buttons**: Uses official FADE (blue/ice) and TAIL (red/fire) button images
  - **Proper Button Order**: FADE on left (bet opposite), TAIL on right (copy bet)
  - **Interactive Design**: Buttons feature hover brightness and press-down scale effects
  - **Consistent Branding**: Matches the same branded buttons used throughout FADE platform
  - **Social Engagement**: Allows users to easily tail or fade friends' bets directly from story viewer
- **Bet Stories Bar UI Enhancement** (November 6, 2025): Combined upload and manual entry into a single "Add Bet" button
  - **Unified Add Bet Button**: Single circle button with popover menu offering two options
  - **Upload Bet Slip**: Screenshot OCR using OpenAI Vision API
  - **Manual Entry**: Type bet details directly into form
  - **Cleaner Layout**: Reduced visual clutter by consolidating two buttons into one
  - **Share Pick Button**: Repositioned to fixed position on right side of screen (outside scrollable area)
- **Likelihood to Cash** (November 6, 2025): Shareable bet cards now display dynamic probability metrics with personalized AI synopsis
  - **Smart Probability Calculator**: Blends sportsbook odds (market probability) with user's historical win rate
  - **Adaptive Weighting**: System learns to trust user skill more as sample size grows (0-10 bets: 80-90% market weight, 50+ bets: 30-50% market weight)
  - **Confidence Score**: 0-100 rating based on sample size and edge clarity (distance from 50%)
  - **FADE Brand Colors**: Fire-to-Ice gradient (from-fade-fire to-fade-ice) with fire red border and glow
  - **User-Specific Synopsis**: Personalized narrative mentioning @username and their sport-specific performance
    - Example: "@kingaaron is hitting CBB at 56% rate. That being said, this one's a toss up. Early season college basketball games on the road can go either way."
    - Includes sport-specific contextual insights (NBA injuries, CBB home court, NFL weather, etc.)
    - Conversational tone matching social betting culture
  - **Target Icon**: Uses Lucide React Target icon (no emoji) matching FADE brand guidelines
  - **Gradient Percentage**: Large percentage display with Fire-to-Ice gradient text effect
  - **Same Layout**: Maintains animated border, gradient overlay, and pulsing effect from original FADE Score box
  - **Real-Time Calculation**: Updates dynamically for each bet based on current odds and user performance
- **Analytics Page Ring Design** (November 6, 2025): Completely redesigned with Apple Watch-inspired circular progress rings
  - **Three-Ring Hero Card**: Shows FADE Score (center/largest), Real Bets (left), and Social Predictions (right)
  - **FADE Score Ring**: 192px diameter with fire-to-ice gradient (Red → Gold → Blue), displays score out of 10.0
  - **Real Bets Ring**: 128px green ring showing Real Money Bets win rate percentage
  - **Social Predictions Ring**: 128px fire red ring showing combined TAIL/FADE average win rate
  - **Bet Type Performance**: Three-column breakdown (Real, TAIL, FADE) with detailed stats for each
  - **Performance by Sport**: Grid of circular rings for each sport with color-coded win rates (Green 55%+, Fire Red 45-55%, Red <45%)
  - **Sport Cards**: Each sport shows circular progress ring, total bets, W/L breakdown, and performance badge
  - **Visual Hierarchy**: Circular rings provide at-a-glance insights matching modern fitness tracker aesthetics
  - **Profile Simplification**: Removed redundant "Overall Stats" and "Average EV" cards, keeping essential FADE Score and friend features
- **Games Tab Redesign** (November 6, 2025): Simplified layout with unified bet card design
  - **Unified Bet Card**: All game info, spread, and totals consolidated into one cohesive card
  - **Card Structure**: Game header + LIVE score → Spread section → Totals section → Bookmaker info
  - **One Game at a Time**: Shows one game per view with Previous/Next navigation
  - **Visual Separation**: Border-top dividers separate each betting market within the card
  - **TAIL/FADE Buttons**: Each market has custom branded button images - FADE (blue/left - bet opposite) and TAIL (red/right - bet for)
  - **Smart Betting Logic**: Spread - TAIL bets underdog, FADE bets favorite; Totals - TAIL bets displayed pick, FADE bets opposite
  - **Stake Controls**: Clean +/- buttons to adjust bet amount for each market independently
  - **Mobile-Optimized**: Scrollable single-card layout perfect for mobile betting
  - **Consistent Design**: Matches the My Bets tab's card-based approach for visual consistency
  - **Custom Button Assets**: Uses branded FADE (blue gradient) and TAIL (red gradient) button images for consistent brand identity
  - **AI Bet Analytics**: Tappable analytics card attached to each market providing:
    - AI-powered bet analysis using OpenAI GPT-4o
    - Recommendation badges: VALUE BET (ice blue), FAIR ODDS (yellow), HIGH RISK (fire red)
    - Confidence percentage and risk level assessment
    - Key factors influencing the bet (max 3 points)
    - Quick take summary and value assessment
    - "The Moment" design concept: hero typography for picks, bold accent colors, prominent display
    - Expand/collapse functionality for seamless UX
    - Smart error handling with clear user feedback
- **FADE Brand Guidelines Implementation** (November 4, 2025): Official brand standards applied across the platform
  - **Color Palette**: Updated to official FADE colors: #000000 (Black), #FFFFFF (White), #FF0C00 (Fire Red), #0060FF (Ice Blue), #4D4D4D (Gray)
  - **Typography**: Implemented Proxima Nova and Proxima Nova Condensed as official brand fonts
  - **Fire to Ice Gradient**: Refined to use exact brand colors (#FF0C00 → #0060FF) instead of approximate shades
  - **Pure Black Background**: Changed from dark gray (#1a1a1a) to pure black (#000000) for official dark mode
  - **Color Variables**: Added `--fade-black`, `--fade-white`, `--fade-fire`, `--fade-ice`, `--fade-gray` CSS variables
  - **Tailwind Classes**: New utility classes: `text-fade-fire`, `text-fade-ice`, `bg-fade-fire`, `bg-fade-ice`, `font-condensed`
  - **Backward Compatibility**: Legacy `--fade-win`, `--fade-loss` variables maintained for existing components
- **AI-Generated Bettor Profile**: FADE Score cards now display intelligent, personalized descriptions of betting performance
  - `generateBettorProfile()` function analyzes multiple data points to create narrative profiles
  - Classifies betting style based on FADE Score (elite sharp, value hunter, developing bettor, etc.)
  - Highlights strengths: sport specialization, win-rate consistency, ROI management
  - Shows niches and favorite teams when available
  - Analyzes performance trends from last 10 bets (hot streak, rebuilding, steady)
  - Displays percentile ranking among all bettors
  - Example: "Specializes in NBA markets. 🔥 Hot streak (7-3 L10). A disciplined value hunter who consistently finds +EV spots with NBA specialist, high win-rate consistency. Currently ranked in the top 15% of all bettors."
  - Replaces static "{Sport} Expert" text with dynamic, context-aware descriptions
- **Full-Screen Shareable Bet Slip Layout**: Shareable bet cards now fill the entire viewport with optimized flex column structure and scrollable content
  - PublicBet page uses `flex flex-col` layout with `min-h-screen` root container
  - Main section uses `flex-1 overflow-hidden w-full` to fill remaining viewport after header
  - ShareableBetCard uses nested flex column structure for proper height propagation
  - Navigation controls marked `flex-shrink-0` to prevent shrinking
  - Carousel section uses `flex-1` to fill remaining space after navigation
  - Removed width constraints (max-w) for true edge-to-edge display
  - Overflow handling moved to Card content area only (scrolls when needed)
  - Mobile-optimized padding: `p-2` on mobile, `sm:p-4` on tablet+
  - "View Next Bet" button glow effects removed for cleaner appearance
  - Analytics and Share pages also use full-height scrollable layout

## User Preferences
I prefer simple language and clear, concise explanations.
I want iterative development, focusing on one feature at a time.
Ask before making major changes to the project structure or core functionalities.
I prefer detailed explanations when new concepts or complex solutions are introduced.
Do not make changes to the existing `client/public/manifest.json` file.
Do not make changes to the existing `client/public/sw.js` file.

## System Architecture
FADE is a Progressive Web App (PWA) built with a fullstack JavaScript architecture, emphasizing mobile-first development and a lean core to validate its primary hypothesis.

### UI/UX Decisions
The platform features official FADE brand guidelines (Established 2025) with a pure black (#000000) background and a "Fire to Ice" gradient color scheme using official brand colors: Fire Red (#FF0C00) for losses and Ice Blue (#0060FF) for wins. Typography uses Proxima Nova and Proxima Nova Condensed. Glassmorphism is applied to UI elements, complemented by live-pulse animations, story-ring-active gradients, and neon glows for interactive components. The FADE logo is prominently displayed across all pages. All Call-to-Action (CTA) elements adhere to WCAG AA contrast standards. Shareable bet cards are designed for full-screen display with a swipeable carousel for recent bets.

### Technical Implementations
- **Frontend**: React 18 + TypeScript.
- **Routing**: Wouter.
- **State Management**: TanStack Query (React Query).
- **Styling**: Tailwind CSS with Shadcn UI components (Radix UI).
- **Form Handling**: React Hook Form with Zod.
- **Notifications**: Sonner for toast notifications, browser Notification API for push notifications.
- **Date Utilities**: `date-fns`.
- **Icons**: Lucide React.
- **PWA**: Configured with `manifest.json`, `sw.js`, and iOS-specific meta tags.

### Feature Specifications
- **Authentication**: Apple/Google OAuth via Supabase Auth, including a 21+ age gate.
- **Bet Upload**: Screenshot upload with OCR auto-fill using OpenAI Vision API.
- **Bet Stories**: Instagram-style `BetStoryViewer`.
- **Interaction**: "Tail" and "Fade" buttons for copying or countering picks, with quick betting functionality in the Games tab.
- **Sharing**: `ShareableBetCard` with user identity, FADE Score badge, dynamic sport icons, last 10 record, win percentage graph, payout calculator, TAIL/FADE actions, and multiple share options (Copy link, SMS, Discord, Instagram, X). Card images are generated as PNGs for rich link unfurling.
- **Feed**: `FeedContent` displays friends' bets in a story format.
- **Bet Management**: `BetsPage` (Games, My Bets, Friends tabs) with live game indicators and editable stake amounts.
- **Analytics Dashboard**: `AnalyticsPage` displays FADE Score, ROI, win/loss record, net profit/loss, average bet size, win rate progression, and sport breakdown.
- **Profile**: `ProfileView` shows user stats, FADE Score, and an "Add Friend" feature.
- **Navigation**: Three-tab `BottomNav` (Bets, Analytics, Profile).

### System Design Choices
- **Core Hypothesis Testing**: The platform is designed to be lean, focusing on validating the social sharing and engagement loop.
- **Mobile-First Development**: Optimized for mobile UX, touch interactions, and PWA installation.
- **OCR Implementation**: Utilizes OpenAI Vision API (GPT-4o) via Replit AI Integrations for bet slip OCR, with manual entry as a fallback.
- **FADE Score System v2.0**: A 1.0-10.0 ranking system measuring betting performance across four pillars: Performance (40%), Market Efficiency (25%), Momentum & Recency (20%), and Social & Predictive Influence (15%). This system differentiates between "Real Bets" (verified wagers, heavier impact on score, count towards profit/loss) and "Tail/Fade Actions" (social predictions, lighter impact on score, do not count towards profit/loss).

## External Dependencies
- **Backend**: Supabase (PostgreSQL, Real-time, Authentication, Storage).
- **OAuth Providers**: Apple and Google for social login.
- **AI/ML**: OpenAI Vision API (GPT-4o) via Replit AI Integrations.
- **Third-Party Integrations**: iMessage, Discord (for sharing functionality).