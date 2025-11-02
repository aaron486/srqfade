# FADE Database Setup - Step by Step

If the full SQL script isn't working, run these steps **one at a time** in your Supabase SQL Editor.

## Step 1: Create Profiles Table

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
  fade_score REAL DEFAULT 5.0,
  most_successful_sport TEXT,
  last_score_update TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Run this, then verify:** Go to Table Editor and confirm `profiles` table exists.

---

## Step 2: Create Bets Table

```sql
-- Create bets table
CREATE TABLE IF NOT EXISTS bets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  sport TEXT NOT NULL,
  event_name TEXT NOT NULL,
  market TEXT NOT NULL,
  selection TEXT NOT NULL,
  odds REAL NOT NULL,
  stake_units REAL DEFAULT 100,
  status TEXT DEFAULT 'pending',
  placed_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  notes TEXT,
  image_url TEXT,
  card_image_url TEXT,
  action_type TEXT,
  pick_id UUID,
  channel_id UUID,
  team_id UUID,
  units REAL,
  wager_amount REAL,
  bet_type TEXT DEFAULT 'real' NOT NULL,
  parent_bet_id UUID REFERENCES bets(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for bet_type and parent_bet_id
CREATE INDEX IF NOT EXISTS idx_bets_bet_type ON bets(bet_type);
CREATE INDEX IF NOT EXISTS idx_bets_parent_bet_id ON bets(parent_bet_id);

-- Add comments for clarity
COMMENT ON COLUMN bets.bet_type IS 'Type of betting action: real (actual wager), tail (agree with pick), fade (oppose pick)';
COMMENT ON COLUMN bets.parent_bet_id IS 'For tail/fade actions, references the original bet being tailed or faded';
```

**Run this, then verify:** Go to Table Editor and confirm `bets` table exists with `bet_type` and `parent_bet_id` columns.

---

## Step 3: Enable Row Level Security

```sql
-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Enable RLS on bets
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;
```

**Run this together.**

---

## Step 4: Create RLS Policies for Profiles

```sql
-- Profiles: Public reads
CREATE POLICY "Public profiles are viewable by everyone" 
  ON profiles FOR SELECT 
  USING (true);

-- Profiles: Users can insert their own
CREATE POLICY "Users can insert their own profile" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Profiles: Users can update their own
CREATE POLICY "Users can update their own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = user_id);
```

**Run this together.**

---

## Step 5: Create RLS Policies for Bets

```sql
-- Bets: Public reads
CREATE POLICY "Public bets are viewable by everyone" 
  ON bets FOR SELECT 
  USING (true);

-- Bets: Users can insert their own
CREATE POLICY "Users can insert their own bets" 
  ON bets FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Bets: Users can update their own
CREATE POLICY "Users can update their own bets" 
  ON bets FOR UPDATE 
  USING (auth.uid() = user_id);

-- Bets: Users can delete their own
CREATE POLICY "Users can delete their own bets" 
  ON bets FOR DELETE 
  USING (auth.uid() = user_id);
```

**Run this together.**

---

## Step 6: Create Auto-Profile Function

```sql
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
```

**Run this.**

---

## Step 7: Create Trigger for New Users

```sql
-- Drop old trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Run this together.**

---

## Step 8: Create Updated_At Functions

```sql
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

**Run this.**

---

## Step 9: Create Updated_At Triggers

```sql
-- Profiles updated_at trigger
DROP TRIGGER IF EXISTS on_profile_updated ON profiles;
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Bets updated_at trigger
DROP TRIGGER IF EXISTS on_bet_updated ON bets;
CREATE TRIGGER on_bet_updated
  BEFORE UPDATE ON bets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

**Run this together.**

---

## Step 10: Create Health Check Function

```sql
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

**Run this.**

---

## Step 11: Add Bet Type and Parent Bet Tracking (For Existing Databases)

**NOTE:** If you created your database using Step 2 above, these fields are already present. This step is only needed for existing databases that were created before the two-tier betting system was added.

This migration adds support for differentiating **Real Bets** from **Tail/Fade Actions**.

```sql
-- Add bet_type column to differentiate real bets from social predictions
-- 'real' = Actual wager placed (screenshot/manual upload)
-- 'tail' = Social prediction agreeing with a friend's pick
-- 'fade' = Social prediction opposing a friend's pick
ALTER TABLE bets 
  ADD COLUMN IF NOT EXISTS bet_type TEXT DEFAULT 'real' NOT NULL;

-- Add parent_bet_id to track which bet was tailed/faded
-- NULL for real bets, references another bet.id for tail/fade actions
ALTER TABLE bets 
  ADD COLUMN IF NOT EXISTS parent_bet_id UUID REFERENCES bets(id) ON DELETE SET NULL;

-- Add index for faster queries on bet_type
CREATE INDEX IF NOT EXISTS idx_bets_bet_type ON bets(bet_type);

-- Add index for parent bet lookups
CREATE INDEX IF NOT EXISTS idx_bets_parent_bet_id ON bets(parent_bet_id);

-- Add comment for clarity
COMMENT ON COLUMN bets.bet_type IS 'Type of betting action: real (actual wager), tail (agree with pick), fade (oppose pick)';
COMMENT ON COLUMN bets.parent_bet_id IS 'For tail/fade actions, references the original bet being tailed or faded';
```

**Run this together. Then verify:** Check Table Editor to confirm `bet_type` and `parent_bet_id` columns exist.

---

## ✅ Verify Everything Works

After running all 10 steps, run this test query:

```sql
-- Test the health check function
SELECT check_trigger_exists('on_auth_user_created');
```

**Should return:** `true`

---

## 🔧 Troubleshooting Common Errors

### "relation already exists"
**Solution:** The table already exists. This is fine - skip that step.

### "policy already exists"
**Solution:** The policy already exists. Run this first:
```sql
DROP POLICY IF EXISTS "policy_name_here" ON table_name;
```
Then run the CREATE POLICY again.

### "function already exists"
**Solution:** Use `CREATE OR REPLACE FUNCTION` (already in the scripts above)

### "trigger already exists"
**Solution:** Run `DROP TRIGGER IF EXISTS` first (already in the scripts above)

---

## 🎯 After All Steps Complete

Go back to your FADE app at `/setup` and click **"Recheck Status"**. All three checks should be green!
