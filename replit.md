# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform designed to validate the hypothesis that users will share bet cards within group chats. The platform's core loop (v0.0) focuses on proving user engagement through sharing and interaction with friends' betting picks. Its business vision is to tap into the social aspect of sports betting, offering a unique user experience centered around shared betting experiences rather than just individual wagers.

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
The platform features a DraftKings Dark theme with a "Fire to Ice" color scheme, using Freezing Blue for wins and Fire Red for losses. Glassmorphism is applied to UI elements, complemented by live-pulse animations, story-ring-active gradients, and neon glows for interactive components. The FADE logo is prominently displayed across all pages. All Call-to-Action (CTA) elements adhere to WCAG AA contrast standards. Shareable bet cards are designed for full-screen display with a swipeable carousel for recent bets.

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
- **Interaction**: "Tail" and "Fade" buttons for copying or countering picks.
- **Sharing**: `ShareableBetCard` with user identity, FADE Score badge, dynamic sport icons, last 10 record, win percentage graph, payout calculator, TAIL/FADE actions, and multiple share options (Copy link, SMS, Discord, Instagram, X). Card images are generated as PNGs for rich link unfurling.
- **Feed**: `FeedContent` displays friends' bets in a story format.
- **Bet Management**: `BetsPage` (Games, My Bets, Friends tabs) with live game indicators and editable stake amounts. The Games tab features a full-screen swipeable card interface (Tinder-style) where users make quick betting decisions with one bet type per card (Moneyline, Spread, or Totals). Auto-advances to the next card after TAIL/FADE actions with 500ms delay and toast feedback.
- **Analytics Dashboard**: `AnalyticsPage` displays FADE Score, ROI, win/loss record, net profit/loss, average bet size, win rate progression, and sport breakdown.
- **Profile**: `ProfileView` shows user stats, FADE Score, and an "Add Friend" feature.
- **Navigation**: Four-tab `BottomNav` (Feed, Bets, Analytics, Profile). Feed is the default landing view.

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