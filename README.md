# Micro Feed

A minimal social media feed app built with React Native and Expo.

## Tech Stack

- **Frontend**: React Native with Expo SDK 52
- **Routing**: Expo Router (file-based routing)
- **State Management**: TanStack Query (React Query) for server state
- **Backend**: Supabase (PostgreSQL + Auth)
- **Authentication**: Supabase Auth with magic links and OAuth
- **Validation**: Zod for runtime type checking
- **Styling**: React Native StyleSheet with dark/light theme support
- **TypeScript**: Full type safety throughout the codebase

## Features


✅ Sign in (magic link or OAuth via Supabase)
Uses deep link micro-feed:// (and Expo dev URLs) with PKCE. 

✅ Paginated feed (newest first)
Implemented with useInfiniteQuery (TanStack) + keyset pagination (created_at, id).

✅ Create a text post (≤ 280 chars) with optimistic UI
Zod-validated content, optimistic insert with rollback on error.

✅ Like / Unlike with optimistic UI
Single toggle mutation updates cache across lists (all/mine) atomically with rollback.

✅ Filter: all vs mine
Kept in query key so caches don’t clash; simple segmented control.

✅ Pull-to-refresh + infinite scroll
FlatList refreshing + onRefresh wired to refetch, onEndReached to fetchNextPage.

✅ Constraints

    Expo (latest), TS, TanStack Query, Expo Router (Reason: Expo Router = file-based routing + painless deep links + less boilerplate than React Navigation for this scope.)

    Supabase for auth + data 

    Separation of concerns (services, hooks, ui, screens, types).

    Zod validation on inputs + server calls.

    Optimistic updates w/ rollback (shown below).
    Minimal styling, dark/light via useColorScheme.

## Setup & Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd micro-feed
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Configuration**
   - Copy `env.example` to `.env`
   ```bash
   cp env.example .env
   ```
   - Update the following variables in `.env`:
     ```
     EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
     EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     EXPO_PUBLIC_AUTH_REDIRECT_URL=exp://<YOUR_LAN_IP>:8081  # For development 
     ```

4. **Supabase Dashboard Configuration**
   
   In your Supabase project dashboard:
   
   **Authentication Settings:**
   - Go to Authentication → Settings → URL Configuration
   - Set **Site URL**: `exp://<YOUR_LAN_IP>:8081:8081`   (for development)
   - Add **Redirect URLs**:
     - Development: `exp://<YOUR_LAN_IP>:8081:8081` 
   
   **Database Setup:**
   - The app expects tables for `profiles` and `posts` with appropriate RLS policies
   - Enable Row Level Security (RLS) on all tables
   - Set up authentication triggers for profile creation

5. **Run the app**
   ```bash
   npx expo start
   ```
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app for physical device

