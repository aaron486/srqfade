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
Required secrets (configured in Replit Secrets):
- `VITE_SUPABASE_URL`: Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous/public key

## Recent Changes
### 2025-01-21: Lovable Import & Setup
- Imported complete FADE codebase from Lovable
- Migrated from React Router to Wouter for routing
- Configured Supabase credentials using environment variables (removed hardcoded keys)
- Set up fire-to-ice gradient theme with dark/light mode support
- Integrated Shadcn UI components with custom FADE design system
- Copied all assets (team logos, hero images, favicons)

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

## Next Steps
1. Enhance UX with improved loading states and transitions
2. Optimize iOS PWA experience with service workers
3. Set up web push notifications infrastructure
4. Test and refine all user journeys
5. Performance optimization and final polish
