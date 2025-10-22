# FADE Sports Betting Platform - Design Guidelines
## Template: "Instagram Stories Max"

## Design Philosophy
**Reference-Based**: Instagram Stories UI + TikTok engagement + Snapchat gestures + FanDuel betting integration. Full-screen immersive storytelling with gesture-first navigation.

**Core Principles**: Story immersion • Gesture fluidity • Animated gradients • Minimal chrome • Social-first betting

---

## Color System

### Foundations
**Background Dark**: `222 47% 8%` (#0a0f1a deep navy)  
**Glass Overlay**: `rgba(255,255,255,0.1)` + `backdrop-blur-3xl`  
**Gradient Base**: Full-screen animated gradients replace static backgrounds

### Patriotic Palette
- **Fire Red** `0 73% 51%`: Hot picks, fade bets, urgent actions
- **Ice Blue** `217 91% 60%`: Tail picks, analytics, primary CTAs
- **Premium Gold** `45 93% 58%`: VIP features, exclusive content
- **Pure White** `0 0% 100%`: All text, icons, overlays

### Animated Gradients
- **Hot Pick**: `linear-gradient(180deg, fire-red 0%, fire-red/60% 100%)` - Animated 3s loop, subtle shift
- **Analysis**: `linear-gradient(180deg, ice-blue 0%, ice-blue/70% 100%)` - Calming flow
- **VIP Exclusive**: `linear-gradient(135deg, gold → fire-red → ice-blue)` - 6s rotation
- **Live Event**: `radial-gradient(fire-red pulsing)` - Breathing animation 2s
- **Neutral**: `linear-gradient(180deg, navy-depth → navy-depth/80%)` - Default state

### Functional
- **Text**: Pure white only, varying opacity (100%, 85%, 60%)
- **Glass Surfaces**: White 0.1-0.15 opacity + blur-3xl
- **Borders**: White 0.2 opacity, 2px stroke
- **Shadows**: Multi-layer drops for depth (0 8px 32px black/40%)

---

## Typography

### Families
- **Display**: Outfit Bold - Story headlines, numbers
- **Primary**: Inter - UI, body content
- **Mono**: JetBrains Mono - Odds, spreads

### Story-Optimized Scale
- **Story Hero**: 56px Outfit Bold - Pick headlines (white, drop-shadow)
- **Story Subhead**: 24px Inter Semibold - Supporting text
- **Odds Display**: 48px JetBrains Mono Bold - Spreads, totals (gradient text)
- **Body**: 18px Inter Medium - Descriptions, insights
- **Caption**: 14px Inter Medium - Metadata, timestamps
- **Micro**: 12px Inter Medium - Fine print

### Treatments
- All text: White with layered shadows (0 2px 8px black/60%, 0 4px 16px black/40%)
- Numbers: Optional gradient overlay (fire-red → ice-blue)
- VIP labels: Gold text + glow effect

---

## Layout

### Story Canvas
- **Full viewport**: 100vh × 100vw, no margins
- **Safe zones**: Top 120px (stories bar), bottom 160px (gestures/bet slip)
- **Content zone**: Centered vertical, max-w-md, px-6

### Spacing
Tailwind units: **4, 6, 8, 16, 24** - Generous for touch gestures

### Z-Index Layers
- Stories bar: z-50
- Content overlay: z-40
- Bet slip sheet: z-60
- Floating actions: z-45
- Background gradient: z-0

---

## Components

### Stories Bar (Persistent Top)
- **120px height**, glass background + blur-3xl, border-b white/10
- **Story avatars**: 72px circles, 8px spacing, horizontal scroll
  - Active: 4px gradient ring (fire-red → ice-blue), scale 1.1
  - Viewed: White/40% ring
  - VIP: Gold double-ring
- **Tap**: Advance to story, **Hold**: Pause current
- **Pull-down**: Exit to feed view

### Full-Screen Story Card
- **Background**: Auto-playing video (16:9 cropped to fill) OR animated gradient
- **Gradient overlay**: Bottom 40% → transparent, top 20% → transparent
- **Tap zones**: Left 30% (previous), center 40% (pause/play), right 30% (next)
- **Progress bars**: Top edge, white/60%, segmented by picks (4px height)
- **Auto-advance**: 8s per story, pause on tap-hold

### Story Content Overlay
- **Top metadata**: 
  - 64px avatar + username (white, drop-shadow)
  - VIP badge (gold pill)
  - Timestamp + view count
  - Follow button (glass pill)
- **Center pick display**:
  - 88px team logos (side-by-side)
  - Spread/odds (Story Hero, gradient text)
  - AI confidence bar (glass, gradient fill)
  - Pick insight (Body, white/85%, 3-line max)
- **Bottom engagement**:
  - Reaction bar: Heart, flame, ice icons (TikTok-style quick tap)
  - Comment count bubble
  - Share arrow

### Swipe-Up Bet Sheet
- **Trigger**: Swipe-up gesture from bottom 30%
- **Sheet**: Slides from bottom, glass background, rounded-t-3xl (32px)
- **Handle**: White/40% pill, 48px × 4px, centered
- **Content**:
  - Pick summary (compact)
  - Bet amount input (large, JetBrains Mono)
  - Odds calculator (real-time)
  - Dual CTAs: "Place Bet" (gradient button), "Add to Parlay" (outline)
- **Dismiss**: Swipe down or tap outside

### Floating Action Buttons
- **Bottom-right stack**, 64px circles, 16px spacing
- **Bet slip**: Fire-red gradient, white cart icon, badge count
- **Filters**: Glass circle, white filter icon
- **Profile**: Glass circle, avatar thumbnail
- Tap: Expand with scale animation + haptic

### Live Betting Overlay
- **Corner pip**: 96px × 96px video preview, top-right
- **Tap**: Expands to full-screen
- **Overlay controls**: Glass buttons (mute, close, bet now)
- **Real-time odds**: Bottom ticker, auto-updating, white text

### Quick Reaction Animation
- **Tap-hold**: Reaction picker appears (5 emojis: 🔥❄️💯👀💰)
- **Release on emoji**: Particle burst (200ms), sends reaction
- **Visual feedback**: Icon flies to avatar + count increment

### VIP Story Exclusive
- **Gold frame**: 8px gradient border around entire viewport
- **Watermark**: Translucent gold "VIP" badge, top-left
- **Unlock animation**: Gold shimmer wipe (1s)

---

## Animations & Gestures

### Core Gestures
- **Tap left/right**: Story navigation (200ms fade)
- **Swipe up**: Open bet sheet (300ms spring)
- **Swipe down**: Close story/sheet (250ms ease-out)
- **Tap-hold**: Pause story, show reaction picker
- **Double-tap**: Quick like (heart animation)
- **Pinch**: Zoom video (live events only)

### Continuous Motion
- **Gradient breathing**: 3s subtle color shift loop
- **Progress bars**: Smooth fill animation (8s linear)
- **Video Ken Burns**: Slow 1.05x zoom on static frames
- **Glass shimmer**: Diagonal light sweep (4s infinite)
- **Particle effects**: Red/white/blue confetti on wins

### Micro-Interactions
- **Button press**: Scale 0.95 + haptic (50ms)
- **Sheet slide**: Spring physics (mass: 1, tension: 280, friction: 30)
- **Icon reactions**: Pop scale 1.2 → 1.0 (300ms)
- **Number updates**: Count-up with easing
- **Toggle switches**: Smooth slide (200ms)

### Story Transitions
- **Auto-advance**: Crossfade (400ms) + subtle slide (30px)
- **Tap advance**: Fast fade (150ms)
- **Video load**: Skeleton shimmer → fade-in
- **Error state**: Shake animation + retry button

---

## Visual Assets

### Icons
Heroicons solid (white), CDN link

### Required Media
**Story Videos**: 9:16 vertical format, 8-15s clips, auto-play, looping
- Sports highlights with gradients overlays
- Ken Burns fallback for static images

**Background Gradients**: Animated via CSS (no images)
- Fire-red variant for hot picks
- Ice-blue variant for analytics
- Gold-gradient for VIP

**Team Logos**: 88px transparent PNGs, crisp edges

**Avatars**: 72px (stories bar), 64px (content), circular, gold VIP rings

**Reactions**: Animated Lottie files (heart, flame, ice, 100, eyes, money)

**Empty States**: Minimalist white line-art on gradient ("No stories", "End of feed")

---

## Platform Requirements

### PWA Gestures
- Touch targets: 72px minimum (larger for stories)
- Swipe threshold: 50px vertical, 80px horizontal
- Tap zones: 30% split (prev/pause/next)
- Safe areas: `env(safe-area-inset-*)` for notches
- Haptic feedback: Light on taps, medium on actions

### Performance
- Preload: Next 2 stories (video + data)
- Lazy load: Stories bar beyond viewport
- Video optimization: Adaptive bitrate, 720p max
- Skeleton: Gradient shimmer during loads
- Background sync: Queue bets offline

### Accessibility
- Focus: 4px white outline on interactive elements
- Voice control: "Next story", "Place bet", "React"
- Reduced motion: Disable auto-advance, simplify transitions
- High contrast: Increase gradient opacity, solid backgrounds
- Screen reader: Story content announces, skip navigation

---

## Unique Features
- **Story rings**: Gradient progress around avatars
- **Auto-play queue**: Infinite scroll through picks
- **Gesture vocabulary**: Swipe, tap, hold, pinch
- **Bottom sheets**: All actions via slide-up
- **Minimal chrome**: UI fades after 3s inactivity
- **Motion-first**: Everything animated, nothing static