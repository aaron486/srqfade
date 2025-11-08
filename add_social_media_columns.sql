-- Add social media columns to profiles table if they don't exist
-- Run this in your Supabase SQL Editor

-- Add instagram_url column
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'instagram_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN instagram_url TEXT;
  END IF;
END $$;

-- Add tiktok_url column
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'tiktok_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN tiktok_url TEXT;
  END IF;
END $$;

-- Add x_url column
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'x_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN x_url TEXT;
  END IF;
END $$;

-- Add discord_url column
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'discord_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN discord_url TEXT;
  END IF;
END $$;
