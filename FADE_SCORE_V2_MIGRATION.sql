-- FADE Score v2.0 Database Migration
-- Adds tracking fields for comprehensive 4-pillar FADE Score calculation
-- Run this in your Supabase SQL Editor

-- ============================================
-- STEP 1: Update profiles table for new 1.0-10.0 scale
-- ============================================

-- Update default fade_score to 5.0 (middle of Active tier)
ALTER TABLE profiles 
ALTER COLUMN fade_score SET DEFAULT 5.0;

-- Update existing scores from 0-100 scale to 1.0-10.0 scale
-- Formula: newScore = (oldScore / 10) but clamped to 1.0-10.0
-- This rescales ALL existing scores, not just those > 10
UPDATE profiles
SET fade_score = GREATEST(1.0, LEAST(10.0, fade_score / 10.0))
WHERE fade_score IS NOT NULL;

-- Add new tracking columns for FADE Score pillars
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS last_score_update TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS total_units_wagered REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_units_won REAL DEFAULT 0,
ADD COLUMN IF NOT EXISTS pushes INTEGER DEFAULT 0;

-- ============================================
-- STEP 2: Enhance bets table for Market Efficiency tracking
-- ============================================

ALTER TABLE bets
ADD COLUMN IF NOT EXISTS placed_odds REAL, -- Odds when bet was placed
ADD COLUMN IF NOT EXISTS closing_odds REAL, -- Closing line odds (for CLV)
ADD COLUMN IF NOT EXISTS clv_value REAL, -- Calculated CLV
ADD COLUMN IF NOT EXISTS expected_value REAL, -- EV at time of bet
ADD COLUMN IF NOT EXISTS bet_timing TEXT, -- 'early', 'mid', 'late', 'live'
ADD COLUMN IF NOT EXISTS line_movement REAL; -- How much line moved after bet

-- Copy existing odds to placed_odds
UPDATE bets
SET placed_odds = odds
WHERE placed_odds IS NULL;

-- ============================================
-- STEP 3: Add Social Influence tracking table
-- ============================================

CREATE TABLE IF NOT EXISTS bet_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bet_id UUID REFERENCES bets(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('tail', 'fade', 'share', 'comment')),
  result TEXT CHECK (result IN ('win', 'loss', 'push', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Enable RLS
ALTER TABLE bet_interactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view bet interactions"
  ON bet_interactions FOR SELECT
  USING (true);

CREATE POLICY "Users can create interactions"
  ON bet_interactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_bet_interactions_bet_id ON bet_interactions(bet_id);
CREATE INDEX IF NOT EXISTS idx_bet_interactions_user_id ON bet_interactions(user_id);

-- ============================================
-- STEP 4: Create FADE Score calculation helper function
-- ============================================

CREATE OR REPLACE FUNCTION calculate_user_roi(p_user_id UUID)
RETURNS TABLE (
  total_wagered REAL,
  total_won REAL,
  roi_percentage REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(b.stake_units), 0) as total_wagered,
    COALESCE(SUM(
      CASE 
        WHEN b.status = 'win' THEN
          CASE 
            WHEN b.odds > 0 THEN b.stake_units + (b.stake_units * b.odds / 100)
            ELSE b.stake_units + (b.stake_units * 100 / ABS(b.odds))
          END
        WHEN b.status = 'push' THEN b.stake_units
        ELSE 0
      END
    ), 0) as total_won,
    CASE 
      WHEN SUM(b.stake_units) > 0 THEN
        ((SUM(
          CASE 
            WHEN b.status = 'win' THEN
              CASE 
                WHEN b.odds > 0 THEN b.stake_units + (b.stake_units * b.odds / 100)
                ELSE b.stake_units + (b.stake_units * 100 / ABS(b.odds))
              END
            WHEN b.status = 'push' THEN b.stake_units
            ELSE 0
          END
        ) - SUM(b.stake_units)) / SUM(b.stake_units)) * 100
      ELSE 0
    END as roi_percentage
  FROM bets b
  WHERE b.user_id = p_user_id
    AND b.status IN ('win', 'loss', 'push');
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 5: Create trigger to update stats on bet resolution
-- ============================================

CREATE OR REPLACE FUNCTION update_profile_stats_on_bet_resolution()
RETURNS TRIGGER AS $$
DECLARE
  roi_data RECORD;
BEGIN
  -- Only trigger on status change to resolved state
  IF NEW.status IN ('win', 'loss', 'push') AND (OLD.status IS NULL OR OLD.status = 'pending') THEN
    
    -- Update basic stats
    UPDATE profiles
    SET 
      total_bets = total_bets + 1,
      wins = wins + CASE WHEN NEW.status = 'win' THEN 1 ELSE 0 END,
      losses = losses + CASE WHEN NEW.status = 'loss' THEN 1 ELSE 0 END,
      pushes = pushes + CASE WHEN NEW.status = 'push' THEN 1 ELSE 0 END,
      updated_at = NOW()
    WHERE user_id = NEW.user_id;
    
    -- Update streak
    UPDATE profiles
    SET
      current_streak = CASE
        WHEN NEW.status = 'win' THEN
          CASE WHEN streak_type = 'win' THEN current_streak + 1 ELSE 1 END
        WHEN NEW.status = 'loss' THEN
          CASE WHEN streak_type = 'loss' THEN current_streak + 1 ELSE 1 END
        ELSE current_streak
      END,
      streak_type = CASE
        WHEN NEW.status IN ('win', 'loss') THEN NEW.status
        ELSE streak_type
      END
    WHERE user_id = NEW.user_id;
    
    -- Calculate and update ROI-based stats
    SELECT * INTO roi_data FROM calculate_user_roi(NEW.user_id);
    
    UPDATE profiles
    SET
      total_units_wagered = roi_data.total_wagered,
      total_units_won = roi_data.total_won,
      last_score_update = NOW()
    WHERE user_id = NEW.user_id;
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop old trigger if exists and create new one
DROP TRIGGER IF EXISTS trigger_update_profile_stats ON bets;
CREATE TRIGGER trigger_update_profile_stats
  AFTER INSERT OR UPDATE OF status ON bets
  FOR EACH ROW
  EXECUTE FUNCTION update_profile_stats_on_bet_resolution();

-- ============================================
-- STEP 6: Update existing bet counts (one-time fix)
-- ============================================

-- Recalculate existing stats for all users
DO $$
DECLARE
  user_record RECORD;
  roi_data RECORD;
BEGIN
  FOR user_record IN SELECT DISTINCT user_id FROM bets LOOP
    -- Recalculate wins, losses, pushes
    UPDATE profiles p
    SET
      wins = (SELECT COUNT(*) FROM bets WHERE user_id = user_record.user_id AND status = 'win'),
      losses = (SELECT COUNT(*) FROM bets WHERE user_id = user_record.user_id AND status = 'loss'),
      pushes = (SELECT COUNT(*) FROM bets WHERE user_id = user_record.user_id AND status = 'push'),
      total_bets = (SELECT COUNT(*) FROM bets WHERE user_id = user_record.user_id AND status IN ('win', 'loss', 'push'))
    WHERE p.user_id = user_record.user_id;
    
    -- Calculate ROI stats
    SELECT * INTO roi_data FROM calculate_user_roi(user_record.user_id);
    
    UPDATE profiles
    SET
      total_units_wagered = roi_data.total_wagered,
      total_units_won = roi_data.total_won
    WHERE user_id = user_record.user_id;
  END LOOP;
END $$;

-- ============================================
-- COMPLETED: FADE Score v2.0 Migration
-- ============================================

-- Verify migration
SELECT 
  'Migration Complete!' as status,
  COUNT(*) as total_profiles,
  AVG(fade_score) as avg_fade_score,
  MIN(fade_score) as min_score,
  MAX(fade_score) as max_score
FROM profiles;
