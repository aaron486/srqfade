# FADE Sports Betting Platform - Design Guidelines
## Template: "DraftKings Dark Premium"

## Design Philosophy
**Reference-Based**: DraftKings premium sportsbook + Instagram Stories engagement + FanDuel betting efficiency. Dark-optimized glassmorphism with minimal cognitive load and one-tap betting flows.

**Core Principles**: Premium darkness • Frosted glass depth • Instant betting • Dense data clarity • Social-first gambling

---

## Color System

### Foundations
**Background Deep**: `#1a1a1a` (true black base)  
**Background Elevated**: `#262626` (raised surfaces)  
**Background Card**: `#2a2a2a` (content containers)  
**Glass Overlay**: `rgba(255,255,255,0.08)` + `backdrop-blur-2xl`  

### Neon Accents
- **Fire Red**: `#FF4500` - Hot picks, fade bets, live indicators, destructive actions
- **Ice Blue**: `#60A5FA` - Tail picks, analytics, primary CTAs, links
- **Premium Gold**: `#F59E0B` - VIP badges, featured content, winnings
- **Pure White**: `#FFFFFF` - All primary text
- **Muted Grey**: `#9CA3AF` - Secondary text (60% opacity white)

### Glass Surfaces
- **Card Glass**: White 0.08 opacity + blur-2xl + 1px border (white 0.1)
- **Modal Glass**: White 0.12 opacity + blur-3xl + shadow-2xl
- **Nav Glass**: White 0.06 opacity + blur-xl (bottom nav)
- **Hover State**: White 0.12 opacity + scale-105 transition (200ms)

### Gradients (Minimal Use)
- **VIP Accent**: `linear-gradient(135deg, #F59E0B 0%, #FF4500 100%)` - Exclusive features only
- **Live Pulse**: `radial-gradient(circle, #FF4500 0%, transparent 70%)` - Breathing animation 2s

### Functional
- **Success**: `#10B981` - Winning bets, confirmations
- **Warning**: `#F59E0B` - Pending states, cautions  
- **Error**: `#EF4444` - Losses, critical alerts
- **Text Hierarchy**: White 100% / 85% / 60% / 40%
- **Borders**: White 0.1 opacity, 1px stroke
- **Shadows**: `0 8px 32px rgba(0,0,0,0.5)` for cards

---

## Typography

### Families (CDN: Google Fonts)
- **Display**: Outfit Bold - Large numbers, odds, spreads
- **UI**: Inter Medium/Semibold - Navigation, buttons, labels
- **Mono**: JetBrains Mono Bold - Odds, money, stats

### Scale
- **Hero Numbers**: 72px Outfit Bold - Featured odds (fire-red or ice-blue)
- **Display**: 48px Outfit Bold - Section headers, big wins
- **Odds**: 36px JetBrains Mono Bold - Betting lines, spreads
- **Heading**: 24px Inter Semibold - Card titles, user names
- **Body**: 16px Inter Medium - Descriptions, insights
- **Caption**: 14px Inter Medium - Metadata, timestamps
- **Micro**: 12px Inter Medium - Legal, fine print

### Treatments
- Primary text: White 100%, letter-spacing -0.02em
- Numbers: Optional neon glow (fire-red or ice-blue shadow, 2px blur)
- Money values: JetBrains Mono, green (wins) / red (losses)
- VIP labels: Gold with 1px glow

---

## Layout

### Grid System
- **Max container**: 1440px, mx-auto
- **Padding**: px-4 (mobile), px-6 (tablet), px-8 (desktop)
- **Top stories bar**: 120px fixed height
- **Content area**: Calculated (100vh - 120px top - 80px bottom nav)
- **Bottom nav**: 80px fixed height

### Spacing (Tailwind)
**Primary units**: 2, 4, 6, 8, 12, 16 - Tight density for betting data

### Z-Index Layers
- Stories bar: z-50
- Bottom nav: z-50
- Bet slip modal: z-60
- Overlays/modals: z-55
- Cards: z-10
- Background: z-0

---

## Core Components

### Instagram Stories Bar (Fixed Top)
- **120px height**, glass background (white 0.06 + blur-xl), border-b (white 0.1)
- **Story circles**: 80px avatars, 6px spacing, horizontal scroll
  - Active/VIP: 3px fire-red ring, pulsing glow
  - Viewed: White 0.3 opacity ring
  - Unviewed: Ice-blue 0.6 opacity ring
- **Tap**: Opens full-screen story overlay (modal), auto-advances 7s
- **Content**: Quick pick highlights, analyst videos, live event clips

### Bottom Navigation (Fixed)
- **80px height**, glass background (white 0.06 + blur-xl), border-t (white 0.1)
- **5 tabs**: Feed, Bets, Chat, Leaderboard, Profile (equal width)
- **Icons**: 28px Heroicons, white 0.4 (inactive), fire-red/ice-blue (active)
- **Labels**: 11px Inter Medium, same color logic
- **Active indicator**: 3px fire-red top border, icon scale 1.1
- **Tap**: Instant page transition (150ms fade)

### Feed Cards (Main Content)
- **Glass card**: Background #2a2a2a, white 0.08 border, rounded-2xl, p-6
- **Header**: 48px avatar + username (white) + VIP badge (gold pill) + follow CTA (ice-blue text)
- **Pick display**:
  - 72px team logos side-by-side, 16px gap
  - Spread/total (48px Outfit, fire-red or ice-blue based on pick type)
  - AI confidence bar (8px height, gradient fill, white 0.2 track)
  - Insight text (16px Inter, white 85%, 4-line max)
- **Footer**: Engagement row (heart count, comment count, share icon), timestamp
- **Quick bet CTA**: "Bet Now" button (fire-red background, white text, hover glow), positioned bottom-right of card

### Expandable Bet Slip (Slide-Up Sheet)
- **Trigger**: Floating FAB (64px circle, fire-red gradient, white cart icon, badge count)
- **Sheet**: Slides from bottom (400ms spring), glass background (white 0.12 + blur-3xl), rounded-t-3xl
- **Handle**: 48px × 4px white pill (40% opacity), centered top
- **Content**:
  - Bet summary cards (stacked, compact glass cards)
  - Total wager input (56px JetBrains Mono, ice-blue focus ring)
  - Potential payout (56px Outfit, green glow)
  - "Place Bet" CTA (full-width, fire-red, 56px height, white text)
- **Dismiss**: Swipe down or tap scrim

### Live Betting Cards
- **Pulsing indicator**: 12px fire-red dot, 2s breathing animation, "LIVE" label
- **Real-time odds**: 28px JetBrains Mono, updating with 200ms flash (ice-blue highlight)
- **Video pip**: 96px × 54px thumbnail, top-right corner, tap to expand
- **Quick bet buttons**: Stacked inline (ice-blue outline, white text, instant tap)

### Chat Interface
- **Message bubbles**: Glass background, rounded-3xl, p-4, max-w-80%
  - Own messages: Fire-red tint (0.1 opacity), right-aligned
  - Others: White 0.08, left-aligned
- **Bet embeds**: Rich cards within messages (logos, odds, "Copy Bet" CTA)
- **Input bar**: Fixed bottom, glass background, rounded-full, ice-blue send icon

### Leaderboard Table
- **Dense rows**: 56px height, border-b (white 0.05)
- **Columns**: Rank (32px Outfit), Avatar (40px), Name (Inter), ROI% (JetBrains Mono, green/red), Streak (fire emoji count)
- **Top 3**: Gold/silver/bronze gradient backgrounds (subtle), larger row height (72px)
- **User highlight**: Ice-blue left border (4px), background white 0.08

### Profile Header
- **Hero**: 240px height, gradient background (VIP gold gradient or neutral dark-grey)
- **Avatar**: 120px circle, centered, white 4px border, overlapping hero by 50%
- **Stats grid**: 3 columns below (wins/losses, ROI, followers), JetBrains Mono numbers
- **Action buttons**: Follow/message/share (ice-blue outline, glass background)

---

## Animations

### Core Motion
- **Card hover**: Scale 1.02, shadow increase, 200ms ease-out
- **Button press**: Scale 0.97, 100ms, haptic feedback
- **Live pulse**: Fire-red glow 0 → 8px blur, 2s infinite
- **Odds update**: Flash ice-blue background (200ms), count-up numbers
- **Modal entry**: Slide-up (300ms spring) + backdrop blur fade-in (200ms)
- **Story advance**: Crossfade (250ms) + 20px horizontal slide

### Micro-Interactions
- **Toggle switches**: Slide (150ms), ice-blue active state
- **Number counters**: Easing count-up, 600ms
- **Success toasts**: Slide-in from top, green accent, 3s auto-dismiss
- **Bet slip add**: Floating icon flies to FAB badge (400ms curve)

### Reduced Motion
- Disable auto-advancing stories, pulsing indicators, sliding transitions
- Replace with instant state changes, static indicators

---

## Images

### Stories Content
**9:16 vertical videos/images**: Sports highlights, analyst breakdowns, team previews. Overlay gradient (bottom 40% dark to transparent) for text readability.

### Feed Cards
**Team logos**: 72px transparent PNGs, sharp edges, centered in card pick section.

### Profile Headers  
**Cover images**: 240px height, 1440px × 240px sports action shots or team branding, gradient overlay (dark to transparent).

### Live Event Thumbnails
**Video stills**: 96px × 54px, 16:9 ratio, positioned top-right of live betting cards.

### Empty States
Minimalist white line-art illustrations on dark background: "No bets yet", "Feed loading", "Chat quiet".

---

## Platform Optimizations

### Dark Theme Excellence
- Pure blacks (#1a1a1a) for OLED battery savings
- White text exclusively (varying opacity for hierarchy)
- Glass overlays reduce eye strain vs. solid surfaces
- Neon accents (fire-red, ice-blue) provide necessary contrast

### Performance
- Lazy load feed cards (viewport + 2 ahead)
- Preload next story in queue
- WebSocket for real-time odds (sub-200ms updates)
- Skeleton loaders (glass shimmer) during fetches

### Accessibility
- Focus rings: 3px ice-blue outline, 2px offset
- Touch targets: 48px minimum (72px for betting CTAs)
- Voice commands: "Place bet", "Next story", "Open chat"
- High contrast mode: Increase glass opacity to 0.2, solid borders