# FADE Sports Betting Platform - Design Guidelines

## Design Approach

**Reference-Based Approach:** Drawing inspiration from Instagram (social stories), DraftKings/FanDuel (sports betting context), Discord (community chat), and Robinhood (performance tracking). The design prioritizes social engagement, real-time interaction, and competitive energy while maintaining clarity for critical betting information.

**Key Principles:**
- **Social-First**: Instagram-style visual hierarchy with story bubbles as the primary interaction
- **High-Energy**: Bold colors and dynamic elements that reflect the excitement of sports betting
- **Trust & Transparency**: Clear data presentation for performance metrics and betting history
- **Mobile-Optimized**: Touch-friendly targets, thumb-zone navigation, iOS-native feel

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- **Background Deep**: 15 8% 12% (rich dark base)
- **Background Elevated**: 15 6% 16% (cards, elevated surfaces)
- **Background Overlay**: 15 5% 20% (modals, overlays)

**Brand Colors**
- **Primary (Winning Green)**: 142 76% 45% - success states, tail actions, positive performance
- **Accent (Fade Red)**: 0 84% 60% - fade actions, loss indicators, alerts
- **Secondary (Electric Blue)**: 217 91% 60% - interactive elements, links, active states

**Functional Colors**
- **Text Primary**: 0 0% 95% (main content)
- **Text Secondary**: 0 0% 65% (supporting text)
- **Text Muted**: 0 0% 45% (metadata, timestamps)
- **Success**: 142 76% 45% (wins, positive trends)
- **Warning**: 38 92% 50% (alerts, important actions)
- **Error**: 0 84% 60% (losses, critical alerts)

**Story Bubble Gradients**
- **Active Pick**: Linear gradient from 142 76% 45% to 217 91% 60%
- **Hot Pick**: Linear gradient from 0 84% 60% to 38 92% 50%
- **Featured**: Linear gradient from 271 91% 65% to 217 91% 60%

### B. Typography

**Font Families**
- **Primary**: Inter (Google Fonts) - UI text, body content, data
- **Display**: Outfit (Google Fonts) - headlines, numbers, leaderboard stats
- **Monospace**: JetBrains Mono - betting odds, precise data

**Type Scale**
- **Display Large**: 3rem (48px), Outfit Bold - hero stats, big numbers
- **Display Medium**: 2rem (32px), Outfit Semibold - section headers
- **Heading**: 1.5rem (24px), Inter Semibold - card titles
- **Body Large**: 1.125rem (18px), Inter Regular - primary content
- **Body**: 1rem (16px), Inter Regular - standard text
- **Body Small**: 0.875rem (14px), Inter Regular - metadata
- **Caption**: 0.75rem (12px), Inter Medium - labels, timestamps

### C. Layout System

**Spacing Primitives**: Use Tailwind units of **2, 3, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8
- Card gaps: gap-4
- Safe areas (mobile): px-4, pt-16, pb-24

**Grid System**
- **Stories Row**: Horizontal scroll, gap-3, each bubble 72px (18 units)
- **Picks Feed**: Single column, max-w-2xl, mx-auto, space-y-4
- **Leaderboard**: Full width cards, space-y-2
- **Chat Messages**: max-w-2xl, mx-auto, space-y-3

**Layout Zones**
- **Top Fixed Bar**: 64px height, z-50, contains logo and notifications bell
- **Story Bubbles**: 96px height section, horizontal scroll
- **Main Content**: flex-1, overflow-y-auto, pb-24 (bottom nav clearance)
- **Bottom Navigation**: 72px height, z-50, fixed, 5 tabs

---

## D. Component Library

### Navigation Components

**Bottom Tab Bar**
- 5 equal-width tabs (Home, Bets, Chat, Leaderboard, Profile)
- Active state: Primary color with 2px top border
- Icon + label vertical stack
- Touch target: minimum 56px height
- Background: Background Elevated with blur backdrop

**Top Header**
- FADE logo (left): Outfit Bold, gradient text
- Notification bell (right): relative positioning for badge dot
- Height: 64px, backdrop blur, border-b with subtle gradient

### Story Bubbles (Instagram-Style)

**Story Ring**
- Outer diameter: 72px
- Inner image: 64px diameter, rounded-full
- Gradient border: 2px, animated on active picks
- Username below: text-xs, truncate at 8 characters
- Active indicator: pulsing green dot

**Story Viewer (Full Screen)**
- Full viewport overlay (z-50)
- Progress bars at top (segmented by media count)
- Pick details card: bottom-aligned, rounded-t-3xl, backdrop blur
- Action buttons row: Tail (green), Fade (red), Like, Comment
- Swipe gestures: left/right for navigation, down to close

### Pick Cards

**Standard Pick Card**
- Background: Background Elevated
- Rounded: rounded-xl, p-4
- Header: User avatar (40px) + name + timestamp
- Pick details: Team logos (48px), spread/odds in JetBrains Mono
- Social proof: Like count, tail count, fade count (icons + numbers)
- Footer: Tail/Fade buttons (full-width when not taken position)

**Live Pick Card** (active game)
- Border: 2px animated gradient
- Live badge: pulsing red dot + "LIVE"
- Real-time score updates
- Elevated shadow: shadow-xl

### Betting Interface

**Bet Slip (Sliding Panel)**
- Slides up from bottom, max-height: 75vh
- Rounded top corners: rounded-t-3xl
- Drag handle at top
- Individual bet rows with remove option
- Stake input: large touch target, number keyboard
- Place Bet CTA: full-width, 56px height, gradient background

**Sportsbook Integration Cards**
- Logo + name + "Synced" badge
- Last sync timestamp
- Sync button (if manual refresh needed)
- Grid layout: 2 columns on mobile

### Chat Components

**Message Bubble**
- Own messages: align right, Primary color background
- Others: align left, Background Elevated
- Max-width: 75%, rounded-2xl
- Tail pointing to sender
- Timestamp: text-xs, text-muted

**Chat Input**
- Fixed bottom (above tab bar if visible)
- Rounded-full container
- Height: 48px
- Attach, emoji, send buttons

### Leaderboard Components

**Leaderboard Card**
- Rank number (left): Display Medium, gradient text for top 3
- User info: Avatar + username + verified badge
- Stats grid: Win rate, ROI, streak (3 columns)
- Premium badge: If selling picks
- Hover/press: Subtle scale and shadow increase

**Performance Chart**
- Line chart: 7-day, 30-day, all-time tabs
- Green above baseline, red below
- Gradient fill under line
- Touch interaction: Show precise value on tap

### Profile Components

**Profile Header**
- Cover gradient (120px height)
- Avatar: 96px, border-4 white, overlap cover by 48px
- Stats row: Followers, Following, Win Rate (3 equal columns)
- Edit Profile / Follow button

**Stat Cards**
- Grid: 2 columns, gap-4
- Each card: Background Elevated, rounded-lg, p-4
- Icon (top-left), value (large display font), label (small)

---

## E. Interaction Patterns

**Story Interactions**
- Tap left/right third: Navigate stories
- Tap middle: Pause/play
- Swipe down: Close viewer
- Long press: View user profile

**Pick Actions**
- Tail button: Expands with haptic feedback, shows confirmation checkmark
- Fade button: Same interaction as tail
- Double-tap card: Quick like with heart animation

**Pull-to-Refresh**
- Home feed and leaderboard support
- Custom spinner with FADE logo animation

**Bottom Sheet Patterns**
- User profile preview: Slides up to 60vh
- Bet details: Slides up to 80vh
- Filters: Slides up to 50vh

---

## Images & Visual Assets

### Icons
Use **Heroicons** (outline for inactive, solid for active states)
- Home: Home icon
- Bets: DocumentText icon
- Chat: ChatBubbleLeftRight icon
- Leaderboard: Trophy icon
- Profile: UserCircle icon
- Tail: ArrowUp (in circle)
- Fade: ArrowDown (in circle)
- Like: Heart
- Comment: ChatBubbleLeft

### Images Needed

**Profile/Avatar Placeholders**
- Default avatar: Gradient circle with initials
- User avatars: Circular, 40px (cards), 64px (stories), 96px (profile)

**Team/Sport Logos**
- NFL, NBA, MLB, NHL team logos (48px standard size)
- Sport category icons for filtering

**Empty States**
- No active bets: Illustration of ticket with checkmark
- No chat messages: Speech bubble illustration
- No followers: Users icon with dashed circle

**Hero Section** (Home Tab when no stories)
- Featured pick showcase: 16:9 ratio, rounded-xl, gradient overlay
- CTA: "Share Your First Pick" with animated arrow

---

## Mobile-Specific Optimizations

**Touch Targets**
- Minimum: 44x44px (iOS standard)
- Preferred: 56x56px for primary actions

**iOS Safe Areas**
- Top inset: pt-safe (for notch)
- Bottom inset: pb-safe (for home indicator)

**Gestures**
- Native-feeling momentum scroll
- Haptic feedback on important actions
- Swipe-back navigation where appropriate

**PWA Optimizations**
- App icon: 512x512px with FADE logo on gradient background
- Splash screen: FADE logo on brand gradient
- Status bar: Translucent with light content

---

## Accessibility

- Maintain WCAG AA contrast ratios (4.5:1 for text)
- Focus indicators: 2px outline in Electric Blue
- Screen reader labels for all interactive elements
- Reduced motion support: Disable story animations if preferred
- High-stakes actions (Place Bet): Require confirmation dialog