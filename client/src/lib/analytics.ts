/**
 * Shared Analytics Calculators
 * 
 * Reusable utilities for calculating betting statistics and analytics
 * across the FADE platform. Used by AnalyticsPage, ShareableBetCard,
 * and other components that display user performance metrics.
 */

export interface BetRecord {
  id: string;
  user_id: string;
  sport: string;
  status: 'pending' | 'won' | 'lost' | 'push';
  stake_units: number;
  odds: number;
  bet_type: 'real' | 'tail' | 'fade';
  placed_at: string;
  event_name?: string;
  market?: string;
  selection?: string;
}

export interface SportStats {
  sport: string;
  wins: number;
  losses: number;
  pushes: number;
  winRate: number;
  totalBets: number;
}

export interface Last10Performance {
  wins: number;
  losses: number;
  pushes: number;
  winRate: number;
  bets: Array<{
    id: string;
    status: 'won' | 'lost' | 'push' | 'pending';
    odds: number;
    placed_at: string;
  }>;
}

export interface WinPercentageData {
  month: string;
  winRate: number;
  totalBets: number;
}

export interface UserAnalytics {
  // Raw data (for consumers that need it)
  bets: BetRecord[];
  
  // Aggregate stats
  totalBets: number;
  realBets: {
    total: number;
    wins: number;
    losses: number;
    pushes: number;
    winRate: number;
    netProfit: number;
    averageStake: number;
  };
  tailBets: {
    total: number;
    wins: number;
    losses: number;
    winRate: number;
  };
  fadeBets: {
    total: number;
    wins: number;
    losses: number;
    winRate: number;
  };
  
  // Sport breakdown
  sportStats: SportStats[];
  mostSuccessfulSport: string | null;
  
  // Recent performance
  last10Performance: Last10Performance;
  
  // Historical trends
  winPercentageHistory: WinPercentageData[];
  fadeScoreHistory: Array<{ month: string; score: number }>;
  
  // Performance indicators
  performanceChange: number; // Percentage change in recent vs earlier performance
  momentum: 'hot' | 'cold' | 'neutral';
}

/**
 * Calculate sport-specific statistics from betting history
 */
export function calculateSportStats(bets: BetRecord[]): SportStats[] {
  const sportMap = new Map<string, SportStats>();

  bets.forEach((bet) => {
    if (!sportMap.has(bet.sport)) {
      sportMap.set(bet.sport, {
        sport: bet.sport,
        wins: 0,
        losses: 0,
        pushes: 0,
        winRate: 0,
        totalBets: 0,
      });
    }

    const stats = sportMap.get(bet.sport)!;
    stats.totalBets++;

    if (bet.status === 'won') stats.wins++;
    else if (bet.status === 'lost') stats.losses++;
    else if (bet.status === 'push') stats.pushes++;
  });

  // Calculate win rates
  sportMap.forEach((stats) => {
    const totalDecided = stats.wins + stats.losses;
    stats.winRate = totalDecided > 0 ? (stats.wins / totalDecided) * 100 : 0;
  });

  return Array.from(sportMap.values()).sort((a, b) => b.totalBets - a.totalBets);
}

/**
 * Calculate last 10 bets performance
 */
export function calculateLast10Performance(bets: BetRecord[]): Last10Performance {
  // Get the 10 most recent bets (pending included for display, but not in win rate)
  const sortedBets = [...bets]
    .sort((a, b) => new Date(b.placed_at).getTime() - new Date(a.placed_at).getTime())
    .slice(0, 10);

  const decidedBets = sortedBets.filter(b => b.status === 'won' || b.status === 'lost' || b.status === 'push');
  const wins = decidedBets.filter(b => b.status === 'won').length;
  const losses = decidedBets.filter(b => b.status === 'lost').length;
  const pushes = decidedBets.filter(b => b.status === 'push').length;

  return {
    wins,
    losses,
    pushes,
    winRate: wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0,
    bets: sortedBets.map(b => ({
      id: b.id,
      status: b.status,
      odds: b.odds,
      placed_at: b.placed_at,
    })),
  };
}

/**
 * Calculate net profit from betting history
 */
export function calculateNetProfit(bets: BetRecord[]): number {
  return bets.reduce((sum, bet) => {
    if (bet.status === 'won') {
      const odds = bet.odds;
      const profit = odds > 0 
        ? (bet.stake_units * odds) / 100 
        : (bet.stake_units * 100) / Math.abs(odds);
      return sum + profit;
    } else if (bet.status === 'lost') {
      return sum - bet.stake_units;
    }
    return sum;
  }, 0);
}

/**
 * Calculate performance change (comparing recent vs earlier performance)
 */
export function calculatePerformanceChange(bets: BetRecord[]): number {
  if (bets.length < 2) return 0;
  
  const sortedBets = [...bets].sort((a, b) => 
    new Date(a.placed_at).getTime() - new Date(b.placed_at).getTime()
  );
  
  const splitPoint = Math.floor(sortedBets.length / 2);
  const earlierBets = sortedBets.slice(0, splitPoint);
  const recentBets = sortedBets.slice(splitPoint);
  
  const calculateWinRate = (betSet: BetRecord[]) => {
    const wins = betSet.filter(b => b.status === 'won').length;
    const losses = betSet.filter(b => b.status === 'lost').length;
    return wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0;
  };
  
  const earlierWinRate = calculateWinRate(earlierBets);
  const recentWinRate = calculateWinRate(recentBets);
  
  if (earlierWinRate === 0) return 0;
  return ((recentWinRate - earlierWinRate) / earlierWinRate) * 100;
}

/**
 * Generate win percentage history data by month
 */
export function generateWinPercentageHistory(bets: BetRecord[], monthsToShow: number = 6): WinPercentageData[] {
  if (bets.length === 0) return [];

  const now = new Date();
  const monthlyData = new Map<string, { wins: number; losses: number; total: number }>();

  // Initialize last N months
  for (let i = monthsToShow - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
    monthlyData.set(monthKey, { wins: 0, losses: 0, total: 0 });
  }

  // Aggregate bets by month
  bets.forEach(bet => {
    const betDate = new Date(bet.placed_at);
    const monthKey = betDate.toLocaleDateString('en-US', { month: 'short' });
    
    if (monthlyData.has(monthKey)) {
      const data = monthlyData.get(monthKey)!;
      data.total++;
      if (bet.status === 'won') data.wins++;
      else if (bet.status === 'lost') data.losses++;
    }
  });

  // Convert to array with win rates
  return Array.from(monthlyData.entries()).map(([month, data]) => ({
    month,
    winRate: data.wins + data.losses > 0 
      ? (data.wins / (data.wins + data.losses)) * 100 
      : 0,
    totalBets: data.total,
  }));
}

/**
 * Generate FADE Score history (monthly progression)
 * Note: This is a simplified version. In production, FADE Scores would be
 * calculated at bet placement time and stored in the database.
 */
export function generateFadeScoreHistory(
  bets: BetRecord[], 
  currentScore: number,
  monthsToShow: number = 6
): Array<{ month: string; score: number }> {
  if (bets.length === 0) {
    return [];
  }

  const winPercentageHistory = generateWinPercentageHistory(bets, monthsToShow);
  
  // Approximate score progression based on cumulative win rate
  // In production, this would come from stored FADE Score snapshots
  return winPercentageHistory.map((data, index) => {
    // Simulate score progression from lower to current
    const progressionFactor = (index + 1) / winPercentageHistory.length;
    const estimatedScore = currentScore * 0.6 + (currentScore * 0.4 * progressionFactor);
    
    return {
      month: data.month,
      score: Math.max(1.0, Math.min(10.0, estimatedScore)),
    };
  });
}

/**
 * Calculate complete user analytics from betting history
 */
export function calculateUserAnalytics(
  bets: BetRecord[],
  currentFadeScore: number = 0
): UserAnalytics {
  // Filter by bet type
  const realBets = bets.filter(b => b.bet_type === 'real');
  const tailBets = bets.filter(b => b.bet_type === 'tail');
  const fadeBets = bets.filter(b => b.bet_type === 'fade');

  // Calculate real bets stats
  const realWins = realBets.filter(b => b.status === 'won').length;
  const realLosses = realBets.filter(b => b.status === 'lost').length;
  const realPushes = realBets.filter(b => b.status === 'push').length;
  const realWinRate = realWins + realLosses > 0 ? (realWins / (realWins + realLosses)) * 100 : 0;
  const realNetProfit = calculateNetProfit(realBets);
  const realAverageStake = realBets.length > 0 
    ? realBets.reduce((sum, b) => sum + b.stake_units, 0) / realBets.length 
    : 0;

  // Calculate tail bets stats
  const tailWins = tailBets.filter(b => b.status === 'won').length;
  const tailLosses = tailBets.filter(b => b.status === 'lost').length;
  const tailWinRate = tailWins + tailLosses > 0 ? (tailWins / (tailWins + tailLosses)) * 100 : 0;

  // Calculate fade bets stats
  const fadeWins = fadeBets.filter(b => b.status === 'won').length;
  const fadeLosses = fadeBets.filter(b => b.status === 'lost').length;
  const fadeWinRate = fadeWins + fadeLosses > 0 ? (fadeWins / (fadeWins + fadeLosses)) * 100 : 0;

  // Calculate sport stats
  const sportStats = calculateSportStats(bets);
  const mostSuccessfulSport = sportStats.length > 0 ? sportStats[0].sport : null;

  // Calculate last 10 performance
  const last10Performance = calculateLast10Performance(bets);

  // Calculate performance change
  const performanceChange = calculatePerformanceChange(bets);

  // Determine momentum
  let momentum: 'hot' | 'cold' | 'neutral' = 'neutral';
  if (last10Performance.winRate >= 60) momentum = 'hot';
  else if (last10Performance.winRate < 40 && last10Performance.wins + last10Performance.losses >= 5) momentum = 'cold';

  // Generate historical trends
  const winPercentageHistory = generateWinPercentageHistory(bets);
  const fadeScoreHistory = generateFadeScoreHistory(bets, currentFadeScore);

  return {
    bets, // Include raw bets for consumers that need them (e.g., sparkline calculations)
    totalBets: bets.length,
    realBets: {
      total: realBets.length,
      wins: realWins,
      losses: realLosses,
      pushes: realPushes,
      winRate: realWinRate,
      netProfit: realNetProfit,
      averageStake: realAverageStake,
    },
    tailBets: {
      total: tailBets.length,
      wins: tailWins,
      losses: tailLosses,
      winRate: tailWinRate,
    },
    fadeBets: {
      total: fadeBets.length,
      wins: fadeWins,
      losses: fadeLosses,
      winRate: fadeWinRate,
    },
    sportStats,
    mostSuccessfulSport,
    last10Performance,
    winPercentageHistory,
    fadeScoreHistory,
    performanceChange,
    momentum,
  };
}
