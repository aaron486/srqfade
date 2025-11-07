# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform designed to validate the hypothesis that users will share bet cards within group chats. Its core loop focuses on proving user engagement through sharing and interaction with friends' betting picks. The platform aims to tap into the social aspect of sports betting, offering a unique user experience centered around shared betting experiences rather than just individual wagers.

## Recent Changes (November 2025)
- **Premium Social Trophy Bet Card Redesign** (November 7, 2025): Transformed ShareableBetCard into an iconic, motion-rich social trophy
  - **Fluid Entrance Animations**: Framer-motion slide-in (cubic-bezier easing), opacity/scale transitions, staggered header delays
  - **Live Momentum Indicators**: Auto-detecting performance badges (Win Streak ≥7 wins with Zap icon, Hot Hand ≥60% win rate with Flame icon, Rising Star ≥50% win rate with Star icon), pulsing glow animations, gradient backgrounds
  - **Haptic Feedback System**: Mobile vibration on swipes (10ms) and button presses (20ms), graceful degradation on unsupported devices
  - **Spring Physics Interactions**: All share buttons wrapped with motion.div, whileHover/whileTap scale effects (stiffness: 400, damping: 25), natural bouncy feedback
  - **Bold Trophy Typography**: Odds (text-5xl with primary gradient + glow), Likelihood (text-6xl with Fire→Purple→Ice gradient), Selection (text-2xl), Stake/Win (text-3xl with green gradient)
  - **Dramatic Gradient Overlays**: Likelihood section (Fire→Purple→Ice with outer glow), Bet details (glassmorphic white/5 overlay), Stake/Return (Primary→Green gradient background)
  - **Glassmorphic Layers**: Backdrop-blur-xl on all major sections, frosted glass overlays, top shine effects (white/40 gradient lines), inset highlights for depth
  - **Achievement-Focused Layout**: Larger sport icon (w-16 h-16), prominent confidence badge with backdrop-blur, enhanced gradient dividers, trophy-style borders (white/20)
  - **Instagram Stories Ready**: Vertical format optimized for 9:16 aspect ratio, high-resolution image generation (2x scale), Web Share API integration
  - **Smart Scroll Navigation**: Floating scroll-to-top button appears after 200px scroll, premium gradient with glow effects, smooth scroll animation, haptic feedback on tap, properly scoped to currently visible card in multi-bet carousel
- **Repositioned AI Bet Analysis** (November 7, 2025): Strategic UX redesign to drive engagement with AI insights
  - **Flow Optimization**: Analysis → Stake → Actions sequence guides informed decision-making
  - **Above-the-Fold Placement**: AI analysis now appears BEFORE stake controls and action buttons
  - **Premium Preview State**: Collapsed card shows confidence % and recommendation badge to entice engagement
  - **Auto-Loading**: Analysis fetches immediately on game view for instant access to insights
  - **Enhanced Visuals**: Gradient backgrounds, glow effects, hover states, and clear information hierarchy
  - **Collapsible Design**: Users can expand for full analysis or collapse back to preview
  - **Works for All Markets**: Consistent experience for both Spread and Totals betting markets
- **Immersive TAIL/FADE Flash Animation** (November 7, 2025): Addictive full-screen animations for bet placement
  - **Full-Screen Logo Flash**: Official TAIL/FADE logos explode onto screen in brand colors
  - **Multi-Layer Animation**: Explosive scale-up, rotation wobble, glowing halo, particle burst
  - **Brand Colors**: TAIL = Fire Red (#FF0C00), FADE = Ice Blue (#0060FF) backgrounds
  - **Auto-Navigation**: Smooth transition to next game after 600ms
  - **Dopamine-Driven UX**: Elastic bounce (scale 0.3→1.15→1.0), white particle burst (12 particles)
  - **Typography**: Uses Proxima Nova Condensed for brand consistency
- **Centered Bet Display** (November 7, 2025): Prominent, centered bet selection UI
  - **"YOUR BET" Badge**: Gradient badge (Fire to Ice) clearly labels the bet section
  - **Centered Layout**: Team logo, name, and spread centered with generous spacing
  - **Visual Hierarchy**: Larger team logo (12×12), bold team name (xl), huge spread (2xl)
  - **Gradient Border**: Ice Blue border for spreads, Fire Red for totals
  - **Enhanced Clarity**: Shadow effects, background gradients, and clear visual focus
- **AI Bet Outcome Analysis** (November 7, 2025): Intelligent post-game analysis for settled bets
  - **What Happened**: AI-generated explanation of game events that determined bet outcome
  - **Key Factors**: Identifies the single most important factor that decided the bet
  - **Insights & Takeaways**: Educational lessons learned from each result
  - **Auto-Generated**: Uses OpenAI (GPT-4o-mini) via Replit AI Integrations
  - **Win/Loss Specific**: Tailored analysis explaining what went right or wrong
  - **Cached Results**: Analysis generated once and cached for performance
- **Premium Betting Intelligence Report** (November 7, 2025): Transformed AI analysis into a dynamic, professional sports intelligence experience
  - **Circular Confidence Meter**: Animated SVG progress circle with Fire→Purple→Ice gradient, draws from 0 to confidence % over 1.5s
  - **Staggered Animations**: Framer-motion entrance effects with sequential delays (0.2s, 0.3s, 0.4s) for hero, synopsis, assessment, factors sections
  - **Glassmorphic Design**: Backdrop-blur-xl layers, gradient overlays, frosted glass effects on all cards
  - **Visual Value Assessment**: Animated horizontal progress bar showing Low→Fair→High value scale based on AI recommendation
  - **Numbered Key Factors**: Individual glassmorphic cards (1, 2, 3...) with staggered reveals and hover effects
  - **Intelligence Dashboard**: 3-column grid displaying Confidence % (Trophy icon), Risk Level (AlertTriangle icon), Rating (TrendingUp icon)
  - **Premium Typography**: Bold UPPERCASE headings with tracking-wide, proper hierarchy, color-coded by recommendation
  - **Animated Backgrounds**: Pulsing gradient overlays, glow effects, smooth spring physics interactions (stiffness: 400, damping: 25)
  - **Hero Section**: Large confidence meter + recommendation badge + quick stats (risk/odds) in single viewport
  - **Information Architecture**: Quick Take → Value Assessment → Key Factors → Dashboard sequence for optimal comprehension
- **Personalized Betting Profile Share Page** (November 7, 2025): Transformed share page into personal betting identity card
  - **Profile Header**: Avatar (20×20), display name, username with animated pulsing glow background
  - **Quick Stats Grid**: FADE Score (gradient Trophy icon), Win Rate %, W-L Record in glassmorphic cards
  - **Editable Bio Section**: 200-char betting philosophy/tagline with edit/save/cancel controls, character counter
  - **Glassmorphic Bio Display**: Frosted glass card with backdrop-blur when not editing, gradient border
  - **Achievement Badges**: Conditional rendering of Win/Loss Streak (if >0), Sport Specialist (most successful sport), Veteran (≥50 total bets)
  - **Staggered Entrance Animations**: Sequential 0.2s, 0.3s, 0.4s delays for smooth reveal
  - **Bio Save & Refresh**: Updates Supabase profiles table, calls refreshProfile() for immediate context sync
  - **Premium Typography**: Bold UPPERCASE section labels with tracking-wide, gradient accent colors
  - **AuthContext Enhancement**: Exposed refreshProfile() function to allow components to refresh user data after mutations
  - **Share Integration**: Personal profile appears above share buttons, making cards feel like social credentials
- **Enhanced My Bets Tab** (November 7, 2025): Redesigned bet history for maximum clarity
  - **Summary Dashboard**: Shows wins, losses, pending bets, and win rate at a glance
  - **Clickable Filters**: Click any stat (Wins/Losses/Pending) to filter bet list to that status
  - **Visual Feedback**: Active filters highlighted with colored rings and backgrounds
  - **Filter Indicators**: Shows active filter with "Show All" button to clear
  - **Visual Status Indicators**: Color-coded left borders (green for wins, red for losses, blue for pending)
  - **Large Status Icons**: Prominent circular badges showing WON/LOST/PENDING
  - **Background Tinting**: Subtle background colors reinforce win/loss status
  - **Organized Layout**: Clean grid showing market, odds, and stake side-by-side
  - **Most Recent First**: Bets sorted by placement date (newest on top)
- **Multi-Sport API Integration** (November 7, 2025): Fixed Games tab to load NFL, NBA, and College Football
  - **Individual Sport Requests**: Fetches from 3 specific sports instead of generic "upcoming"
  - **Fresh Data**: Gets real-time game schedules directly from Odds API
  - **Proper Filtering**: Status filter now correctly shows upcoming vs live games
  - **Timestamp Conversion**: Converts API Unix timestamps (seconds) to JavaScript milliseconds
- **Game Status Filter** (November 7, 2025): Added ability to filter games by live/upcoming status
  - **Status Selector**: Dropdown to filter by All Games, Live Only, or Upcoming Only
  - **Combined Filters**: Works seamlessly with sport filter for precise game discovery
  - **Auto-Reset Navigation**: Game index resets to 0 when changing status filter
  - **Context-Aware Empty States**: Shows specific messages for each filter combination
  - **All Games Default**: Shows both live and upcoming games by default
- **Live Score Auto-Refresh** (November 7, 2025): Automatic polling for live game scores
  - **30-Second Refresh**: Scores update every 30 seconds during live games
  - **Smart Polling**: Only polls when live games are detected
  - **Auto-Cleanup**: Stops polling when no live games or user leaves page
  - **Always Visible**: Score box shows "Updating..." when scores aren't available yet
  - **Resource Efficient**: No unnecessary API calls for non-live games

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
The platform adheres to official FADE brand guidelines, featuring a pure black (#000000) background and a "Fire to Ice" gradient color scheme (Fire Red #FF0C00 for losses, Ice Blue #0060FF for wins). Typography uses Proxima Nova and Proxima Nova Condensed. UI elements incorporate Glassmorphism, live-pulse animations, story-ring-active gradients, and neon glows. The FADE logo is prominent, and all Call-to-Action elements meet WCAG AA contrast standards. Shareable bet cards are full-screen with a swipeable carousel.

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

### Feature Specifications
- **Authentication**: Apple/Google OAuth via Supabase Auth, with a 21+ age gate.
- **Bet Upload**: Screenshot OCR using OpenAI Vision API, with manual entry fallback.
- **Bet Stories**: Instagram-style `BetStoryViewer` for friends' bets.
- **Interaction**: "Tail" (copy) and "Fade" (counter) buttons with quick betting in the Games tab.
- **Sharing**: `ShareableBetCard` with user identity, FADE Score, dynamic sport icons, win percentage graph, payout calculator, and multiple sharing options (link, SMS, Discord, Instagram, X). Card images are generated as PNGs.
- **Analytics Dashboard**: Displays FADE Score, ROI, win/loss, net profit/loss, average bet size, and sport breakdown, using Apple Watch-inspired circular progress rings. Includes AI-generated bettor profiles.
- **Games Tab**: Unified bet card design displaying one game at a time with live scores, custom TAIL/FADE buttons, stake controls, and AI-powered bet analytics (likelihood to cash, recommendations). Includes sport filtering and skip navigation.

### System Design Choices
- **Core Hypothesis Testing**: Lean platform focused on validating social sharing and engagement.
- **Mobile-First Development**: Optimized for mobile UX and PWA installation.
- **OCR Implementation**: Utilizes OpenAI Vision API (GPT-4o) via Replit AI Integrations.
- **FADE Score System v2.0**: A 1.0-10.0 ranking system measuring betting performance across four pillars: Performance (40%), Market Efficiency (25%), Momentum & Recency (20%), and Social & Predictive Influence (15%), differentiating between "Real Bets" and "Tail/Fade Actions".

## External Dependencies
- **Backend**: Supabase (PostgreSQL, Real-time, Authentication, Storage).
- **OAuth Providers**: Apple and Google.
- **AI/ML**: OpenAI Vision API (GPT-4o) via Replit AI Integrations.
- **Third-Party Integrations**: iMessage, Discord (for sharing).