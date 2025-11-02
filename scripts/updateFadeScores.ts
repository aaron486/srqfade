import { createClient } from '@supabase/supabase-js';
import { calculateFadeScore } from '../client/src/lib/fadeScoreEngine';

const supabaseUrl = process.env.VITE_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface BetStats {
  sport: string;
  wins: number;
  losses: number;
  pushes: number;
  total: number;
  winRate: number;
}

async function getMostSuccessfulSport(userId: string): Promise<string | null> {
  const { data: bets, error } = await supabase
    .from('bets')
    .select('sport, status')
    .eq('user_id', userId)
    .in('status', ['win', 'loss', 'push']);

  if (error || !bets || bets.length === 0) {
    return null;
  }

  // Group by sport and calculate win rates
  const sportStats = bets.reduce((acc, bet) => {
    if (!acc[bet.sport]) {
      acc[bet.sport] = { wins: 0, losses: 0, pushes: 0, total: 0 };
    }
    acc[bet.sport].total++;
    if (bet.status === 'win') acc[bet.sport].wins++;
    if (bet.status === 'loss') acc[bet.sport].losses++;
    if (bet.status === 'push') acc[bet.sport].pushes++;
    return acc;
  }, {} as Record<string, { wins: number; losses: number; pushes: number; total: number }>);

  // Calculate win rates and find the best sport (minimum 3 bets)
  let bestSport: string | null = null;
  let bestWinRate = 0;

  Object.entries(sportStats).forEach(([sport, stats]) => {
    if (stats.total >= 3) {
      const winRate = stats.total > 0 ? stats.wins / stats.total : 0;
      if (winRate > bestWinRate) {
        bestWinRate = winRate;
        bestSport = sport;
      }
    }
  });

  return bestSport;
}

async function updateAllFadeScores() {
  console.log('🔥 Starting FADE Score v2.0 Update for all users...\n');

  // Get all users
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, user_id, username');

  if (profilesError || !profiles) {
    console.error('Error fetching profiles:', profilesError);
    return;
  }

  console.log(`Found ${profiles.length} users to update\n`);

  let updated = 0;
  let failed = 0;

  for (const profile of profiles) {
    try {
      // Get all resolved bets for this user (use user_id, not profile id)
      const { data: bets, error: betsError } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', profile.user_id)
        .in('status', ['win', 'loss', 'push'])
        .order('created_at', { ascending: false });

      if (betsError) {
        console.error(`❌ Error fetching bets for ${profile.username}:`, betsError);
        failed++;
        continue;
      }

      // Build UserBettingStats
      const wins = bets?.filter(b => b.status === 'win').length || 0;
      const losses = bets?.filter(b => b.status === 'loss').length || 0;
      const pushes = bets?.filter(b => b.status === 'push').length || 0;
      const total_bets = wins + losses + pushes;

      const stats = {
        total_bets,
        wins,
        losses,
        pushes,
        total_units_wagered: bets?.reduce((sum, b) => sum + (b.stake_units || 0), 0) || 0,
        total_units_won: bets?.filter(b => b.status === 'win').reduce((sum, b) => sum + (b.stake_units || 0) * Math.abs(b.odds / 100), 0) || 0,
        current_streak: 0, // Will be calculated by engine
        streak_type: null,
        last_bet_at: bets?.[0]?.created_at || null,
      };

      // Calculate new FADE Score using v2.0 engine
      const newFadeScore = calculateFadeScore(bets || [], stats);
      
      // Get most successful sport
      const mostSuccessfulSport = await getMostSuccessfulSport(profile.user_id);

      // Update profile with new FADE Score
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          fade_score: newFadeScore,
          most_successful_sport: mostSuccessfulSport,
          last_score_update: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (updateError) {
        console.error(`❌ Error updating ${profile.username}:`, updateError);
        failed++;
      } else {
        console.log(`✅ Updated ${profile.username}: Score ${newFadeScore.toFixed(1)} | Best Sport: ${mostSuccessfulSport || 'N/A'}`);
        updated++;
      }
    } catch (err) {
      console.error(`❌ Error processing ${profile.username}:`, err);
      failed++;
    }
  }

  console.log('\n🏁 Update Complete!');
  console.log(`✅ Successfully updated: ${updated} users`);
  console.log(`❌ Failed: ${failed} users`);
}

// Run the update
updateAllFadeScores()
  .then(() => {
    console.log('\n✨ All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
