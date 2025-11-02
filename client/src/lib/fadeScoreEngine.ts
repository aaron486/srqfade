/**
 * FADE Score Engine - v2.0
 * Implementation of the FADE Score Thesis
 * Score Range: 1.0 - 10.0
 * 
 * Pillars:
 * - Performance (40%): Win rate, ROI, bet difficulty
 * - Market Efficiency (25%): EV, CLV, line timing
 * - Momentum & Recency (20%): Streaks, recent form, decay
 * - Social & Predictive Influence (15%): Tail/fade accuracy, engagement
 */

export interface BetData {
  id: string;
  odds: number;
  status: 'win' | 'loss' | 'push' | 'pending';
  stake_units: number;
  placed_at: string;
  resolved_at?: string | null;
  market: string;
  // Optional advanced metrics
  closing_odds?: number | null;
  expected_value?: number | null;
  tail_count?: number;
  fade_count?: number;
}

export interface UserBettingStats {
  total_bets: number;
  wins: number;
  losses: number;
  pushes: number;
  total_units_wagered: number;
  total_units_won: number;
  current_streak: number;
  streak_type?: 'win' | 'loss' | null;
  last_bet_at?: string | null;
}

export interface SocialStats {
  total_tails: number;
  successful_tails: number;
  total_fades: number;
  successful_fades: number;
  followers: number;
  engagement_score: number;
}

// Tier definitions based on 1.0-10.0 scale
export interface FadeTier {
  name: 'Cold' | 'Active' | 'Hot' | 'Sharp' | 'Elite';
  min: number;
  max: number;
  color: string;
  description: string;
}

export const FADE_TIERS: FadeTier[] = [
  {
    name: 'Elite',
    min: 9.6,
    max: 10.0,
    color: 'text-yellow-400',
    description: 'Top 1% - Exceptional accuracy and influence'
  },
  {
    name: 'Sharp',
    min: 8.6,
    max: 9.5,
    color: 'text-blue-400',
    description: 'Consistently beating the market'
  },
  {
    name: 'Hot',
    min: 7.0,
    max: 8.5,
    color: 'text-green-400',
    description: 'Positive ROI and strong performance'
  },
  {
    name: 'Active',
    min: 4.0,
    max: 6.9,
    color: 'text-gray-400',
    description: 'Average performance, mixed results'
  },
  {
    name: 'Cold',
    min: 1.0,
    max: 3.9,
    color: 'text-red-400',
    description: 'Below average, losing streaks'
  }
];

export function getTierFromScore(score: number): FadeTier {
  for (const tier of FADE_TIERS) {
    if (score >= tier.min && score <= tier.max) {
      return tier;
    }
  }
  // Default to Cold if somehow out of range
  return FADE_TIERS[4];
}

/**
 * PILLAR 1: PERFORMANCE (40%)
 * Evaluates raw betting outcomes and success rate
 */
function calculatePerformanceScore(
  recentBets: BetData[],
  stats: UserBettingStats
): number {
  if (stats.total_bets === 0) return 5.0; // Neutral for new users

  const resolvedBets = recentBets.filter(b => b.status !== 'pending');
  if (resolvedBets.length === 0) return 5.0;

  // Win Rate (0-10 scale)
  const winRate = stats.wins / (stats.wins + stats.losses);
  const winRateScore = Math.min(10, winRate * 15); // 67% win rate = 10 pts

  // ROI (Return on Investment)
  const roi = stats.total_units_wagered > 0
    ? (stats.total_units_won - stats.total_units_wagered) / stats.total_units_wagered
    : 0;
  const roiScore = Math.min(10, Math.max(0, (roi + 0.2) * 25)); // -20% to +20% ROI scaled

  // Bet Difficulty Index (weighted by odds)
  const difficultyScore = calculateBetDifficulty(resolvedBets);

  // Weighted combination
  return (winRateScore * 0.5) + (roiScore * 0.35) + (difficultyScore * 0.15);
}

function calculateBetDifficulty(bets: BetData[]): number {
  if (bets.length === 0) return 5.0;

  const wins = bets.filter(b => b.status === 'win');
  if (wins.length === 0) return 3.0;

  // Higher odds = harder to win = more points when you do
  const avgWinningOdds = wins.reduce((sum, bet) => {
    const impliedProb = oddsToImpliedProbability(bet.odds);
    return sum + (1 / impliedProb); // Harder bets score higher
  }, 0) / wins.length;

  return Math.min(10, avgWinningOdds * 1.5);
}

/**
 * PILLAR 2: MARKET EFFICIENCY (25%)
 * Measures how effectively bettor identifies market inefficiencies
 */
function calculateMarketEfficiencyScore(recentBets: BetData[]): number {
  if (recentBets.length === 0) return 5.0;

  const betsWithCLV = recentBets.filter(b => b.closing_odds != null);
  
  // If no CLV data available, estimate based on win rate vs expected
  if (betsWithCLV.length === 0) {
    return estimateEfficiencyFromWinRate(recentBets);
  }

  // Calculate CLV (Closing Line Value)
  const clvScore = calculateCLVScore(betsWithCLV);

  // Expected Value score (if available)
  const evScore = calculateEVScore(recentBets);

  // Line timing efficiency (early bets often get better value)
  const timingScore = calculateLineTimingScore(recentBets);

  return (clvScore * 0.5) + (evScore * 0.3) + (timingScore * 0.2);
}

function calculateCLVScore(bets: BetData[]): number {
  let totalCLV = 0;
  let count = 0;

  for (const bet of bets) {
    if (bet.closing_odds && bet.closing_odds !== bet.odds) {
      // Positive CLV = bet at better odds than close
      // For positive odds (+150): better = higher number
      // For negative odds (-110): better = smaller absolute value (closer to 0)
      let clv: number;
      
      if (isPositiveOdds(bet.odds) && isPositiveOdds(bet.closing_odds!)) {
        // Both positive: higher placed odds = better
        clv = (bet.odds - bet.closing_odds!) / Math.abs(bet.closing_odds!);
      } else if (!isPositiveOdds(bet.odds) && !isPositiveOdds(bet.closing_odds!)) {
        // Both negative: smaller absolute placed odds = better (e.g., -105 better than -110)
        clv = (Math.abs(bet.closing_odds!) - Math.abs(bet.odds)) / Math.abs(bet.closing_odds!);
      } else {
        // Mixed signs: convert to implied probability for comparison
        const placedProb = oddsToImpliedProbability(bet.odds);
        const closingProb = oddsToImpliedProbability(bet.closing_odds!);
        // Lower implied prob at placed = better odds
        clv = (closingProb - placedProb) / closingProb;
      }
      
      totalCLV += clv;
      count++;
    }
  }

  if (count === 0) return 5.0;

  const avgCLV = totalCLV / count;
  // Scale CLV from -5% to +5% to 0-10 score
  return Math.min(10, Math.max(0, (avgCLV + 0.05) * 100));
}

function calculateEVScore(bets: BetData[]): number {
  const betsWithEV = bets.filter(b => b.expected_value != null);
  if (betsWithEV.length === 0) return 5.0;

  const avgEV = betsWithEV.reduce((sum, b) => sum + (b.expected_value || 0), 0) / betsWithEV.length;
  return Math.min(10, Math.max(0, (avgEV + 0.1) * 50));
}

function calculateLineTimingScore(bets: BetData[]): number {
  // Placeholder: Would need market data to truly calculate
  // For now, slight bonus for bets placed early
  return 5.0;
}

function estimateEfficiencyFromWinRate(bets: BetData[]): number {
  const resolved = bets.filter(b => b.status !== 'pending');
  if (resolved.length === 0) return 5.0;

  const wins = resolved.filter(b => b.status === 'win').length;
  const expectedWins = resolved.reduce((sum, b) => {
    return sum + oddsToImpliedProbability(b.odds);
  }, 0);

  const efficiency = wins / expectedWins;
  return Math.min(10, Math.max(0, efficiency * 8));
}

/**
 * PILLAR 3: MOMENTUM & RECENCY (20%)
 * Represents form, streaks, and hot/cold cycles
 */
function calculateMomentumScore(
  recentBets: BetData[],
  stats: UserBettingStats
): number {
  if (recentBets.length === 0) return 5.0;

  // Last 10 bets record (heavily weighted)
  const last10Score = calculateLast10Score(recentBets.slice(0, 10));

  // Current streak multiplier
  const streakScore = calculateStreakBonus(stats.current_streak, stats.streak_type);

  // Rolling ROI trend
  const trendScore = calculateROITrend(recentBets);

  // Recency decay (penalize inactivity)
  const recencyScore = calculateRecencyDecay(stats.last_bet_at);

  return (
    (last10Score * 0.4) +
    (streakScore * 0.3) +
    (trendScore * 0.2) +
    (recencyScore * 0.1)
  );
}

function calculateLast10Score(last10: BetData[]): number {
  if (last10.length === 0) return 5.0;

  const resolved = last10.filter(b => b.status !== 'pending');
  if (resolved.length === 0) return 5.0;

  // Weight recent bets more heavily
  let weightedWins = 0;
  let totalWeight = 0;

  resolved.forEach((bet, index) => {
    const weight = resolved.length - index; // Most recent = highest weight
    if (bet.status === 'win') weightedWins += weight;
    totalWeight += weight;
  });

  const weightedWinRate = weightedWins / totalWeight;
  return Math.min(10, weightedWinRate * 15);
}

function calculateStreakBonus(streak: number, type?: 'win' | 'loss' | null): number {
  if (!type || streak === 0) return 5.0;

  if (type === 'win') {
    // Winning streak: exponential bonus up to 10
    return Math.min(10, 5 + (streak * 0.8));
  } else {
    // Losing streak: penalty
    return Math.max(0, 5 - (streak * 0.6));
  }
}

function calculateROITrend(bets: BetData[]): number {
  if (bets.length < 5) return 5.0;

  // Compare recent 5 vs previous 5
  const recent5 = bets.slice(0, 5).filter(b => b.status !== 'pending');
  const previous5 = bets.slice(5, 10).filter(b => b.status !== 'pending');

  if (recent5.length === 0 || previous5.length === 0) return 5.0;

  const recentROI = calculateSubsetROI(recent5);
  const previousROI = calculateSubsetROI(previous5);

  const trend = recentROI - previousROI;
  return Math.min(10, Math.max(0, 5 + (trend * 20)));
}

function calculateRecencyDecay(lastBetAt?: string | null): number {
  if (!lastBetAt) return 3.0; // Penalty for never betting

  const daysSinceLastBet = (Date.now() - new Date(lastBetAt).getTime()) / (1000 * 60 * 60 * 24);

  if (daysSinceLastBet < 1) return 10.0;
  if (daysSinceLastBet < 3) return 8.0;
  if (daysSinceLastBet < 7) return 6.0;
  if (daysSinceLastBet < 14) return 4.0;
  if (daysSinceLastBet < 30) return 2.0;
  return 1.0; // Heavy penalty for >30 days inactive
}

/**
 * PILLAR 4: SOCIAL & PREDICTIVE INFLUENCE (15%)
 * Captures community impact and engagement
 */
function calculateSocialInfluenceScore(
  recentBets: BetData[],
  social: SocialStats
): number {
  // Tail accuracy (how often your shared bets hit)
  const tailAccuracy = social.total_tails > 0
    ? (social.successful_tails / social.total_tails) * 10
    : 5.0;

  // Fade accuracy (when users fade you, how often they lose)
  const fadeAccuracy = social.total_fades > 0
    ? (social.successful_fades / social.total_fades) * 10
    : 5.0;

  // Engagement index (followers, interactions)
  const engagementScore = Math.min(10, social.engagement_score / 10);

  // Community bet influence
  const influenceScore = calculateBetInfluence(recentBets);

  return (
    (tailAccuracy * 0.35) +
    (fadeAccuracy * 0.25) +
    (engagementScore * 0.25) +
    (influenceScore * 0.15)
  );
}

function calculateBetInfluence(bets: BetData[]): number {
  const totalEngagement = bets.reduce((sum, bet) => {
    return sum + (bet.tail_count || 0) + (bet.fade_count || 0);
  }, 0);

  return Math.min(10, totalEngagement / 5);
}

/**
 * MAIN CALCULATION ENGINE
 * Combines all pillars with their weights to produce final score (1.0 - 10.0)
 */
export function calculateFadeScore(
  recentBets: BetData[],
  stats: UserBettingStats,
  socialStats: SocialStats = {
    total_tails: 0,
    successful_tails: 0,
    total_fades: 0,
    successful_fades: 0,
    followers: 0,
    engagement_score: 0
  }
): number {
  // New user default
  if (stats.total_bets === 0) {
    return 5.0; // Middle of Active tier
  }

  // Calculate each pillar (all on 0-10 scale)
  const performance = calculatePerformanceScore(recentBets, stats);
  const efficiency = calculateMarketEfficiencyScore(recentBets);
  const momentum = calculateMomentumScore(recentBets, stats);
  const socialInfluence = calculateSocialInfluenceScore(recentBets, socialStats);

  // Weighted combination
  const rawScore = (
    (performance * 0.40) +
    (efficiency * 0.25) +
    (momentum * 0.20) +
    (socialInfluence * 0.15)
  );

  // Ensure score is within 1.0 - 10.0 range
  return Math.max(1.0, Math.min(10.0, rawScore));
}

// Helper functions
function oddsToImpliedProbability(odds: number): number {
  if (odds > 0) {
    return 100 / (odds + 100);
  } else {
    return Math.abs(odds) / (Math.abs(odds) + 100);
  }
}

function isPositiveOdds(odds: number): boolean {
  return odds > 0;
}

function calculateSubsetROI(bets: BetData[]): number {
  const wagered = bets.reduce((sum, b) => sum + b.stake_units, 0);
  const won = bets.reduce((sum, b) => {
    if (b.status === 'win') {
      const profit = b.odds > 0
        ? (b.stake_units * b.odds / 100)
        : (b.stake_units * 100 / Math.abs(b.odds));
      return sum + profit + b.stake_units;
    } else if (b.status === 'push') {
      return sum + b.stake_units;
    }
    return sum;
  }, 0);

  return wagered > 0 ? (won - wagered) / wagered : 0;
}
