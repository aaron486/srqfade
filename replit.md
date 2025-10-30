# FADE - Social Sports Betting Platform

## Overview
FADE is a social-first sports betting platform focused on testing the core betting loop hypothesis: **Will people share bet cards into their group chats?**

Currently at **v0.0 - "The Core Loop"** - focused exclusively on proving people will share bets and engage with friends' picks.

## Project Structure
- **Frontend**: React 18 + TypeScript with Wouter routing
- **Backend**: Supabase (PostgreSQL + Real-time + Auth)
- **Styling**: Tailwind CSS with DraftKings Dark theme
- **State Management**: TanStack Query (React Query)
- **UI Components**: Shadcn UI with custom FADE design system

## v0.0 Features (Core Loop Only)
1. **Basic Auth**: Email/password sign-up and sign-in
2. **Instagram-Style Bet Stories**: Share betting picks with Tail/Fade buttons
3. **Simple Feed**: View friends' bets only
4. **Bet Management**: Create and track bets
5. **Barebones Profile**: Username, total bets, wins, and losses only
6. **Three-Tab Navigation**: Feed, Bets, Profile

## What's NOT in v0.0 (Coming in Later Versions)
- ❌ No messaging/chat
- ❌ No AI features
- ❌ No marketplace
- ❌ No complex onboarding
- ❌ No team following
- ❌ No detailed notifications (except basic re-engagement)
- ❌ No leaderboards
- ❌ No verified badges
- ❌ No celebrity picks
- ❌ No admin panel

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

### Supabase Schema (v0.0 Core Tables)
**Essential Tables**:
- `profiles`: User profiles with username, wins, losses, total_bets
- `bets`: Betting records with status, odds, outcomes
- `bet_stories`: Instagram-style story posts for bets
- `bet_actions`: Tail/Fade actions on picks
- `friendships`: Friend relationships (for feed filtering)

**Future Tables** (not used in v0.0):
- `picks`, `channels`, `channel_members`, `messages`, `leaderboard_entries`, `notifications`, `feed_items`, `teams`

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

## Database Setup
**CRITICAL: Your Supabase database must be configured with the required tables and triggers**

### Current Status
⚠️ **Database Error**: The application is experiencing a "Database error saving new user" because the Supabase database is not fully configured.

### Required Setup Steps

1. **Go to your Supabase project** at https://supabase.com
2. **Navigate to SQL Editor** (left sidebar)
3. **Run the following SQL** to create the profiles table and automatic profile creation trigger:

```sql
-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  username TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  bettor_level TEXT,
  favorite_team TEXT,
  favorite_teams TEXT[],
  state TEXT,
  preferred_sportsbook TEXT,
  instagram_url TEXT,
  tiktok_url TEXT,
  x_url TEXT,
  discord_url TEXT,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  total_bets INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  streak_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles table
CREATE POLICY "Public profiles are viewable by everyone" 
  ON profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = user_id);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, display_name, avatar_url, bettor_level, favorite_team, state, preferred_sportsbook, instagram_url, tiktok_url, x_url, discord_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'bettor_level',
    NEW.raw_user_meta_data->>'favorite_team',
    NEW.raw_user_meta_data->>'state',
    NEW.raw_user_meta_data->>'preferred_sportsbook',
    NEW.raw_user_meta_data->>'instagram_url',
    NEW.raw_user_meta_data->>'tiktok_url',
    NEW.raw_user_meta_data->>'x_url',
    NEW.raw_user_meta_data->>'discord_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call function on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on profile updates
DROP TRIGGER IF EXISTS on_profile_updated ON profiles;
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Helper function to check if trigger exists (for health checks)
CREATE OR REPLACE FUNCTION public.check_trigger_exists(trigger_name text)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = trigger_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

4. **Verify the setup** by checking:
   - Tables appear in the "Table Editor" section
   - RLS policies are enabled (see "Authentication" > "Policies")
   - Triggers are created (check SQL Editor)

### Additional Tables Required
The full FADE application requires these additional tables (listed in Supabase Schema section):
- `bets`, `picks`, `bet_stories`, `friendships`, `channels`, `channel_members`, `messages`, `bet_actions`, `leaderboard_entries`, `notifications`, `feed_items`, `teams`

**Note**: The above SQL only creates the `profiles` table needed for authentication. You'll need to create the other tables to unlock all features.

### Troubleshooting Database Errors
- **"Database error saving new user"** → Run the profiles table SQL above
- **"Profile not found"** → Check RLS policies are configured correctly
- **"Invalid API key"** → Check environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY)

## Recent Changes
### 2025-10-30: v0.0 Core Loop Simplification
- ✅ **Removed Features**: Stripped down to v0.0 per product roadmap
  - Removed chat/messaging (DiscordChat, chat routes, chat panel from Dashboard)
  - Removed leaderboard and FadeSection
  - Removed admin panel
  - Removed team selection during signup
  - Removed Groups, Friends, Documentation routes
  - Removed complex notifications
- ✅ **Navigation**: Simplified to 3 tabs - Feed, Bets, Profile
- ✅ **Profile**: Created barebones ProfileView showing only username, wins, losses, total bets
- ✅ **Auth**: Streamlined signup to go straight to dashboard (no team selection)
- ✅ **Routes**: Reduced to core routes only (/, /setup, /dashboard, /auth)
- ✅ **Focus**: Testing the core hypothesis - will people share bet cards?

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
**Automated E2E Testing (October 25, 2025):**
- ✅ Homepage loads successfully with FADE branding
- ✅ Navigation to /auth works correctly
- ✅ Auth page displays Sign In/Sign Up tabs properly
- ✅ Protected routes (/dashboard, /feed, /bets) redirect unauthenticated users to /auth
- ✅ Mobile-responsive design verified
- ✅ PWA manifest accessible and linked
- ✅ Service worker registration functional
- ✅ No critical JavaScript console errors
- ✅ **Setup page properly detects database configuration status**
  - Database health checks work: Connection, Profiles Table, Database Trigger
  - Missing trigger correctly identified with error message
  - SQL script copy-to-clipboard functionality works
- ✅ **Signup flow properly handles database errors**
  - Shows clear error when database trigger is missing
  - Guides users to setup page when configuration is incomplete
  - Team selection is optional (users can skip)
- ⚠️ **Database Setup Required** - Run SQL script in Supabase before signup works
- ⚠️ **Authentication requires valid Supabase credentials** - Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Replit Secrets

**Manual Testing Checklist** (requires Supabase database configured with SQL script):
- [ ] Run SQL setup script in Supabase SQL Editor
- [ ] Verify health checks pass on /setup page
- [ ] Test authentication flow (sign up with/without teams, sign in, sign out)
- [ ] Create and share bet stories
- [ ] Tail and fade other users' picks
- [ ] Send friend requests and chat messages
- [ ] View leaderboards (users and celebrities)
- [ ] Test PWA installation on iOS and Android
- [ ] Verify push notifications work
- [ ] Test all dynamic routes with real data
