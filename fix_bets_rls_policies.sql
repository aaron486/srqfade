-- Fix RLS Policies for Bets Table
-- Run this in your Supabase SQL Editor to allow users to create bets

-- First, drop any existing policies (in case they're misconfigured)
DROP POLICY IF EXISTS "Public bets are viewable by everyone" ON bets;
DROP POLICY IF EXISTS "Users can insert their own bets" ON bets;
DROP POLICY IF EXISTS "Users can update their own bets" ON bets;
DROP POLICY IF EXISTS "Users can delete their own bets" ON bets;

-- Enable RLS on bets table (if not already enabled)
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies for Bets

-- 1. Allow everyone to view all bets (public feed)
CREATE POLICY "Public bets are viewable by everyone" 
  ON bets FOR SELECT 
  USING (true);

-- 2. Allow users to insert their own bets
CREATE POLICY "Users can insert their own bets" 
  ON bets FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- 3. Allow users to update their own bets
CREATE POLICY "Users can update their own bets" 
  ON bets FOR UPDATE 
  USING (auth.uid() = user_id);

-- 4. Allow users to delete their own bets
CREATE POLICY "Users can delete their own bets" 
  ON bets FOR DELETE 
  USING (auth.uid() = user_id);

-- Verify the policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'bets'
ORDER BY policyname;
