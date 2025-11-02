# FADE Score Update Script

This script recalculates and updates all users' FADE scores using the v2.0 scoring engine.

## What It Does

1. Fetches all users from the `profiles` table
2. For each user:
   - Retrieves all resolved bets (win/loss/push)
   - Calculates their most successful sport (highest win rate with minimum 3 bets)
   - Recalculates their FADE Score using the v2.0 engine
   - Updates their profile with the new score and most successful sport

## Prerequisites

Before running this script, you need to:

1. **Add new database columns** - Run the migration to add the required fields:
   ```sql
   -- In your Supabase SQL Editor, run:
   ALTER TABLE profiles 
   ADD COLUMN IF NOT EXISTS most_successful_sport TEXT;

   ALTER TABLE profiles 
   ADD COLUMN IF NOT EXISTS last_score_update TIMESTAMPTZ;
   ```

   Or run the migration file directly:
   ```bash
   # Copy contents of migrations/add_most_successful_sport.sql
   # and run in Supabase SQL Editor
   ```

2. **Set up environment variables** - Make sure you have:
   - `VITE_SUPABASE_URL` - Your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (admin access)

## How to Run

```bash
# From the project root
npx tsx scripts/updateFadeScores.ts
```

## What You'll See

The script will output progress for each user:
```
🔥 Starting FADE Score v2.0 Update for all users...

Found 15 users to update

✅ Updated johndoe: Score 7.3 | Best Sport: NFL
✅ Updated janedoe: Score 6.2 | Best Sport: NBA
✅ Updated sportsfan123: Score 8.1 | Best Sport: CFB
...

🏁 Update Complete!
✅ Successfully updated: 15 users
❌ Failed: 0 users

✨ All done!
```

## What Gets Updated

For each user, the script updates:
- `fade_score` - New FADE Score (1.0-10.0 scale)
- `most_successful_sport` - Sport with highest win rate (min 3 bets)
- `last_score_update` - Timestamp of when the score was updated

## Notes

- Users with fewer than 3 bets in any sport will have `most_successful_sport` set to `null`
- New users with no bets will default to a FADE Score of 5.0
- The script uses the same v2.0 engine used for real-time score calculations
- Service role key is required because it bypasses Row Level Security (RLS) policies

## Troubleshooting

**Error: "Missing Supabase environment variables"**
- Make sure `VITE_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set in your `.env` file

**Error: "column most_successful_sport does not exist"**
- Run the database migration first (see Prerequisites above)

**Users showing as "Failed"**
- Check the error message in the console
- Verify the user has a valid profile in the database
- Ensure the bets table data is valid (no null required fields)
