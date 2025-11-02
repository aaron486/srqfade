-- Add most_successful_sport and last_score_update columns to profiles table
-- Run this if you already have a profiles table set up

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS most_successful_sport TEXT;

ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS last_score_update TIMESTAMPTZ;
