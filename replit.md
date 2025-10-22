# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform imported from Lovable that combines community-driven decision-making, real-time engagement, and transparent performance tracking. Built with React, TypeScript, Supabase, and Tailwind CSS.

## Project Structure
- **Frontend**: React 18 + TypeScript with Wouter routing
- **Backend**: Supabase (PostgreSQL + Real-time + Auth + Storage)
- **Styling**: Tailwind CSS with custom fire-to-ice gradient theme
- **State Management**: TanStack Query (React Query)
- **UI Components**: Shadcn UI with custom FADE design system

## Key Features
1. **Instagram-Style Stories**: Share betting picks with Tail/Fade/Like/Comment actions
2. **Five-Tab Navigation**: Feed, Bets, Chat, Leaderboard, Profile (+ Admin for admins)
3. **Real-Time Updates**: Supabase real-time subscriptions for live bet updates, chat, and notifications
4. **Betting Management**: Create, track, and settle bets with auto-sync capabilities
5. **Social Features**: Friends system, group chats, direct messages, leaderboards
6. **Performance Tracking**: User statistics, win rates, ROI tracking
7. **Notifications**: Real-time push notifications for picks, comments, and bet settlements

## Tech Stack
### Frontend Dependencies
- React 18.3 + React DOM
- Wouter (client-side routing)
- TanStack Query v5 (data fetching & caching)
- Supabase JS Client
- Shadcn UI components (Radix UI primitives)
- Tailwind CSS + tailwindcss-animate
- Lucide React (icons)
- React Hook Form + Zod (form handling & validation)
- Sonner (toast notifications)
- date-fns (date utilities)

### Supabase Schema
**Tables**:
- `profiles`: User profiles with display names, avatars, bios
- `bets`: Betting records with status, odds, outcomes
- `picks`: Shared betting picks for social features
- `bet_stories`: Instagram-style story posts for bets
- `friendships`: Friend relationships and requests
- `channels`: Chat channels (DM/group)
- `channel_members`: Channel membership
- `messages`: Chat messages with real-time updates
- `bet_actions`: Tail/Fade/Like actions on picks
- `leaderboard_entries`: Performance rankings
- `notifications`: User notification system
- `feed_items`: Curated sports news and updates

### Color Scheme (Fire to Ice)
- **Primary**: Freezing Blue (200 85% 50-60%) - Wins, positive actions
- **Accent**: Fire Red (0 85% 55-60%) - Losses, fade actions, alerts
- **Background**: Near black in dark mode (0 0% 5%), near white in light (0 0% 98%)
- **Gradients**: Fire-to-ice gradient for branding and highlights

## Environment Variables
**CRITICAL: Configure these secrets in Replit Secrets panel**

Required secrets for the app to function:
- `VITE_SUPABASE_URL`: Your Supabase project URL (format: `https://your-project.supabase.co`)
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous/public API key

**How to get your Supabase credentials:**
1. Go to your Supabase project dashboard at https://supabase.com
2. Navigate to Project Settings > API
3. Copy the "Project URL" → paste into `VITE_SUPABASE_URL` secret
4. Copy the "anon public" key → paste into `VITE_SUPABASE_ANON_KEY` secret
5. Restart the application after adding secrets

**Without valid Supabase credentials, you will see "Invalid API key" errors during sign up/sign in.**

## Recent Changes
### 2025-10-22: DraftKings Dark Design Implementation
- ✅ **Color System**: Updated to DraftKings Dark theme with deep blacks (#1a1a1a), neon ice-blue (#60A5FA) and fire-red (#FF4500) accents
- ✅ **Glassmorphism**: Added glass-card, glass-modal, glass-nav utility classes with backdrop blur effects
- ✅ **Auth Page**: Redesigned with glassmorphic cards, neon glows, and WCAG AA compliant buttons
  - Sign In button: Blue-600 (#2563EB) background with white text and ice-blue glow
  - Sign Up button: Red-600 (#DC2626) background with white text and fire-red glow
  - All interactive elements have data-testid attributes for testing
- ✅ **Animations**: Added live-pulse for betting indicators, story-ring-active for animated gradient rings
- ✅ **Neon Glows**: Implemented glow-fire (red), glow-ice (blue), glow-gold (premium) effects
- ✅ **Accessibility**: All CTAs meet WCAG AA contrast standards (≥4.5:1 for normal text)

### 2025-10-21: Complete Platform Import & Enhancement
- ✅ **Codebase Import**: Migrated complete FADE app from Lovable (50+ components, all pages)
- ✅ **Security**: Removed all hardcoded Supabase credentials, using environment variables throughout
- ✅ **Routing**: Migrated from React Router to Wouter with full dynamic route support (/profile/:userId, /groups/:groupId, /chat/:chatId)
- ✅ **PWA Setup**: Configured manifest.json, service worker, and iOS-specific meta tags
- ✅ **Icons**: Generated fire-to-ice gradient app icons (192x192, 512x512) for PWA installation
- ✅ **Notifications**: Enhanced push notifications with vibration, proper icons, and Supabase realtime integration
- ✅ **Install Prompt**: Created smart install prompt component with iOS-specific instructions
- ✅ **Mobile UX**: Optimized viewport settings, touch interactions, and home screen installation

## Development
- Run `npm run dev` to start the Vite development server
- The app uses a fullstack JavaScript architecture with Supabase backend
- All routing is client-side using Wouter
- Authentication is handled by Supabase Auth with localStorage persistence

## Deployment Status
- PWA-ready with iOS optimization
- Supports home screen installation on iOS devices
- Real-time notifications configured for web push
- Ready for deployment to Replit or any static host

## PWA Configuration
- **Manifest**: `/client/public/manifest.json` with shortcuts and share target
- **Service Worker**: `/client/public/sw.js` with runtime caching (development mode)
- **Icons**: Fire-to-ice gradient icons at `/client/public/icon-192.png` and `/client/public/icon-512.png`
- **Install Prompt**: Smart component in `client/src/components/InstallPrompt.tsx` with iOS/Android support
- **Notifications**: Real-time push via Supabase + browser Notification API with vibration

### Production Build Notes
The current service worker uses runtime caching suitable for development. For production deployment:
1. **Pre-cache assets**: Update `sw.js` to pre-cache the compiled JS/CSS bundle during install
2. **Offline fallback**: Add navigation fallback to serve cached shell when offline
3. **Build integration**: Consider using Workbox or Vite PWA plugin for automatic asset manifest
4. **Cache strategy**: Implement appropriate cache strategies per resource type (assets vs API calls)

## Routing Configuration
The app uses Wouter for client-side routing with compatibility layer in `client/src/hooks/useRouter.tsx`:
- `useNavigate()`, `useLocation()`, `useParams()` mirror React Router API
- Dynamic routes supported: `/profile/:userId`, `/groups/:groupId`, `/chat/:chatId`
- Navigate component for programmatic redirects

## Testing Results
**Automated E2E Testing (October 21, 2025):**
- ✅ Homepage loads successfully with FADE branding
- ✅ Navigation to /auth works correctly
- ✅ Auth page displays Sign In/Sign Up tabs properly
- ✅ Protected routes (/dashboard, /feed, /bets) redirect unauthenticated users to /auth
- ✅ Mobile-responsive design verified
- ✅ PWA manifest accessible and linked
- ✅ Service worker registration functional
- ✅ No critical JavaScript console errors
- ⚠️ **Authentication requires valid Supabase credentials** - Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Replit Secrets

**Manual Testing Checklist** (requires valid Supabase credentials):
- [ ] Test authentication flow (sign up, sign in, sign out)
- [ ] Create and share bet stories
- [ ] Tail and fade other users' picks
- [ ] Send friend requests and chat messages
- [ ] View leaderboards (users and celebrities)
- [ ] Test PWA installation on iOS and Android
- [ ] Verify push notifications work
- [ ] Test all dynamic routes with real data
