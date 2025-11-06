import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Trophy,
  BarChart3,
  Users,
  Flame,
  Snowflake,
  Info,
  ChevronDown,
  Activity,
  Award
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface BetRecord {
  id: string;
  sport: string;
  status: string;
  stake_units: number;
  odds: number;
  bet_type: string;
  placed_at: string;
}

interface SportStats {
  sport: string;
  wins: number;
  losses: number;
  pushes: number;
  winRate: number;
  totalBets: number;
}

const getFadeScoreColors = (score: number) => {
  // Unified fire-to-ice gradient for all tiers
  // Only tier badge text color changes based on score
  const tierTextColor = score >= 9.6 ? 'text-yellow-400' :
                       score >= 8.6 ? 'text-blue-400' :
                       score >= 7.0 ? 'text-orange-400' :
                       score >= 4.0 ? 'text-slate-400' : 'text-cyan-400';
  
  return {
    text: tierTextColor,
    bg: 'from-red-500/10 via-purple-500/10 to-blue-500/10',
    border: 'border-white/20',
    glow: 'none',
    gradient: 'from-red-500 via-purple-500 to-blue-500',
    icon: score >= 7.0 ? 'flame' : 'snowflake'
  };
};

const getFadeRanking = (score: number) => {
  if (score >= 9.6) return { tier: 'Elite', description: 'Top 1%' };
  if (score >= 8.6) return { tier: 'Sharp', description: 'Beating Market' };
  if (score >= 7.0) return { tier: 'Hot', description: 'Positive ROI' };
  if (score >= 4.0) return { tier: 'Active', description: 'Mixed Results' };
  return { tier: 'Cold', description: 'Below Average' };
};

export const AnalyticsPage = () => {
  const { user, userProfile } = useAuth();
  const [bets, setBets] = useState<BetRecord[]>([]);
  const [sportStats, setSportStats] = useState<SportStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [fadeScoreOpen, setFadeScoreOpen] = useState(false);

  useEffect(() => {
    if (user) {
      loadBets();
    }
  }, [user]);

  const loadBets = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', user.id)
        .order('placed_at', { ascending: false });

      if (error) throw error;

      setBets(data || []);
      calculateSportStats(data || []);
    } catch (error) {
      console.error('Error loading bets:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSportStats = (allBets: BetRecord[]) => {
    const sportMap = new Map<string, SportStats>();

    allBets.forEach((bet) => {
      if (!sportMap.has(bet.sport)) {
        sportMap.set(bet.sport, {
          sport: bet.sport,
          wins: 0,
          losses: 0,
          pushes: 0,
          winRate: 0,
          totalBets: 0
        });
      }

      const stats = sportMap.get(bet.sport)!;
      stats.totalBets++;

      if (bet.status === 'won') stats.wins++;
      else if (bet.status === 'lost') stats.losses++;
      else if (bet.status === 'push') stats.pushes++;
    });

    const statsArray = Array.from(sportMap.values()).map((stats) => ({
      ...stats,
      winRate: stats.wins + stats.losses > 0 
        ? (stats.wins / (stats.wins + stats.losses)) * 100 
        : 0
    })).sort((a, b) => b.winRate - a.winRate);

    setSportStats(statsArray);
  };

  // Separate bets by type
  const realBets = bets.filter((b) => b.bet_type === 'real');
  const tailBets = bets.filter((b) => b.bet_type === 'tail');
  const fadeBets = bets.filter((b) => b.bet_type === 'fade');

  // Calculate metrics for ALL bets
  const resolvedBets = bets.filter((b) => ['won', 'lost', 'push'].includes(b.status));
  const wins = resolvedBets.filter((b) => b.status === 'won').length;
  const losses = resolvedBets.filter((b) => b.status === 'lost').length;
  const pushes = resolvedBets.filter((b) => b.status === 'push').length;
  const winRate = wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0;

  // Calculate metrics for TAIL bets
  const resolvedTailBets = tailBets.filter((b) => ['won', 'lost', 'push'].includes(b.status));
  const tailWins = resolvedTailBets.filter((b) => b.status === 'won').length;
  const tailLosses = resolvedTailBets.filter((b) => b.status === 'lost').length;
  const tailWinRate = tailWins + tailLosses > 0 ? (tailWins / (tailWins + tailLosses)) * 100 : 0;

  // Calculate metrics for FADE bets
  const resolvedFadeBets = fadeBets.filter((b) => ['won', 'lost', 'push'].includes(b.status));
  const fadeWins = resolvedFadeBets.filter((b) => b.status === 'won').length;
  const fadeLosses = resolvedFadeBets.filter((b) => b.status === 'lost').length;
  const fadeWinRate = fadeWins + fadeLosses > 0 ? (fadeWins / (fadeWins + fadeLosses)) * 100 : 0;

  // Calculate metrics for REAL bets only
  const resolvedRealBets = realBets.filter((b) => ['won', 'lost', 'push'].includes(b.status));
  const realWins = resolvedRealBets.filter((b) => b.status === 'won').length;
  const realLosses = resolvedRealBets.filter((b) => b.status === 'lost').length;
  const realWinRate = realWins + realLosses > 0 ? (realWins / (realWins + realLosses)) * 100 : 0;

  // Calculate ROI - ONLY from resolved REAL bets (tail/fade don't count towards profit/loss)
  const totalWagered = resolvedRealBets.reduce((sum, bet) => sum + bet.stake_units, 0);
  const totalWon = resolvedRealBets.reduce((sum, bet) => {
    if (bet.status === 'won') {
      const profit = bet.odds > 0 
        ? (bet.odds / 100) * bet.stake_units 
        : (100 / Math.abs(bet.odds)) * bet.stake_units;
      return sum + bet.stake_units + profit;
    } else if (bet.status === 'push') {
      return sum + bet.stake_units;
    }
    return sum;
  }, 0);
  
  const netProfit = totalWon - totalWagered;
  const roi = totalWagered > 0 ? (netProfit / totalWagered) * 100 : 0;

  // Average bet size from all bets (including pending)
  const allTotalWagered = bets.reduce((sum, bet) => sum + bet.stake_units, 0);
  const averageBetSize = bets.length > 0 ? allTotalWagered / bets.length : 0;
  const averageWinAmount = wins > 0 
    ? resolvedBets.filter(b => b.status === 'won').reduce((sum, bet) => {
        const profit = bet.odds > 0 
          ? (bet.odds / 100) * bet.stake_units 
          : (100 / Math.abs(bet.odds)) * bet.stake_units;
        return sum + profit;
      }, 0) / wins
    : 0;

  // Win rate over time (last 30 bets)
  const recentBets = [...resolvedBets].slice(0, 30).reverse();
  const winRateHistory = recentBets.reduce((acc: any[], bet, index) => {
    const betsUpToNow = recentBets.slice(0, index + 1);
    const winsUpToNow = betsUpToNow.filter(b => b.status === 'won').length;
    const lossesUpToNow = betsUpToNow.filter(b => b.status === 'lost').length;
    const winRateAtPoint = winsUpToNow + lossesUpToNow > 0 
      ? (winsUpToNow / (winsUpToNow + lossesUpToNow)) * 100 
      : 0;

    acc.push({
      bet: index + 1,
      winRate: winRateAtPoint
    });
    return acc;
  }, []);

  const fadeScore = userProfile?.fade_score || 5.0;
  const scoreColors = getFadeScoreColors(fadeScore);
  const tier = getFadeRanking(fadeScore);
  const IconComponent = scoreColors.icon === 'snowflake' ? Snowflake : Flame;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-4 pb-24 space-y-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-black tracking-tight mb-1">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Your betting performance & statistics
          </p>
        </div>

        {/* FADE Score Hero Card - Three Ring Design */}
        <Card 
          className="relative overflow-hidden bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10 border-2 border-white/20 backdrop-blur-sm glow-fade"
        >
          <CardContent className="relative p-8">
            <div className="flex items-center justify-center gap-6">
              {/* Real Bets Ring (Left) */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-muted/10"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${(realWinRate / 100) * 352} 352`}
                      className="text-green-500"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <DollarSign className="w-6 h-6 mb-1 text-green-500" />
                    <p className="text-2xl font-black text-foreground">
                      {realWinRate.toFixed(0)}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wide">Real Bets</p>
              </div>

              {/* FADE Score Ring (Center - Largest) */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  <svg className="w-48 h-48 transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="84"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className="text-muted/10"
                    />
                    {/* Multi-color gradient ring */}
                    <circle
                      cx="96"
                      cy="96"
                      r="84"
                      stroke="url(#fadeGradient)"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${(fadeScore / 10) * 528} 528`}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="fadeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF0C00" />
                        <stop offset="50%" stopColor="#FFD700" />
                        <stop offset="100%" stopColor="#0060FF" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="flex items-center gap-1 mb-1">
                      <Flame className="w-4 h-4 text-fade-fire" />
                      <Snowflake className="w-4 h-4 text-fade-ice" />
                    </div>
                    <p className="text-5xl font-black fade-text-gradient">
                      {fadeScore.toFixed(1)}
                    </p>
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className={`mt-3 ${scoreColors.text} border-current bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10`}
                >
                  {tier.tier} • {tier.description}
                </Badge>
              </div>

              {/* Social Predictions Ring (Right) */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-muted/10"
                    />
                    {/* Split ring: TAIL (fire) and FADE (ice) */}
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${((tailWinRate + fadeWinRate) / 200) * 352} 352`}
                      className="text-fade-fire"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Users className="w-6 h-6 mb-1 text-primary" />
                    <p className="text-2xl font-black text-foreground">
                      {((tailWinRate + fadeWinRate) / 2).toFixed(0)}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wide">Social</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bet Type Performance Breakdown */}
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 left-0 w-48 h-48 bg-green-500/5 rounded-full blur-3xl" />
          <div className="absolute top-0 right-0 w-48 h-48 bg-fade-fire/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-fade-ice/5 rounded-full blur-3xl" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Bet Type Performance
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Compare your Real bets vs Social predictions
            </p>
          </CardHeader>
          <CardContent className="space-y-4 relative">
            {/* Three Column Comparison */}
            <div className="grid grid-cols-3 gap-3">
              {/* Real Bets */}
              <div className="relative overflow-hidden rounded-xl border-2 border-green-500/30 bg-gradient-to-br from-green-500/10 to-green-600/5 p-4">
                <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/20 rounded-full blur-xl" />
                <div className="relative space-y-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <h3 className="text-sm font-black text-green-500">REAL</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">Actual wagers</p>
                  
                  {/* Stats */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">Total</span>
                      <span className="text-2xl font-black">{realBets.length}</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between">
                      <span className="text-xs text-green-500">Wins</span>
                      <span className="text-sm font-bold text-green-500">{realWins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-red-500">Losses</span>
                      <span className="text-sm font-bold text-red-500">{realLosses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Win %</span>
                      <span className="text-sm font-bold text-green-500">{realWinRate.toFixed(0)}%</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Profit</span>
                      <span className={`text-sm font-bold ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {netProfit >= 0 ? '+' : ''}${netProfit.toFixed(0)}
                      </span>
                    </div>
                  </div>
                  
                  <Badge className="w-full justify-center bg-green-500/20 text-green-500 border-green-500/30 hover:bg-green-500/30">
                    Affects P&L
                  </Badge>
                </div>
              </div>

              {/* TAIL Bets */}
              <div className="relative overflow-hidden rounded-xl border-2 border-fade-fire/30 bg-gradient-to-br from-fade-fire/10 to-fade-fire/5 p-4">
                <div className="absolute top-0 right-0 w-16 h-16 bg-fade-fire/20 rounded-full blur-xl" />
                <div className="relative space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-fade-fire" />
                    <h3 className="text-sm font-black text-fade-fire">TAIL</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">Agree w/ pick</p>
                  
                  {/* Stats */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">Total</span>
                      <span className="text-2xl font-black">{tailBets.length}</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between">
                      <span className="text-xs text-green-500">Wins</span>
                      <span className="text-sm font-bold text-green-500">{tailWins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-red-500">Losses</span>
                      <span className="text-sm font-bold text-red-500">{tailLosses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Win %</span>
                      <span className="text-sm font-bold text-fade-fire">{tailWinRate.toFixed(0)}%</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Profit</span>
                      <span className="text-sm font-bold text-muted-foreground">—</span>
                    </div>
                  </div>
                  
                  <Badge className="w-full justify-center bg-fade-fire/20 text-fade-fire border-fade-fire/30 hover:bg-fade-fire/30">
                    Social Only
                  </Badge>
                </div>
              </div>

              {/* FADE Bets */}
              <div className="relative overflow-hidden rounded-xl border-2 border-fade-ice/30 bg-gradient-to-br from-fade-ice/10 to-fade-ice/5 p-4">
                <div className="absolute top-0 right-0 w-16 h-16 bg-fade-ice/20 rounded-full blur-xl" />
                <div className="relative space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-fade-ice" />
                    <h3 className="text-sm font-black text-fade-ice">FADE</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">Bet opposite</p>
                  
                  {/* Stats */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-muted-foreground">Total</span>
                      <span className="text-2xl font-black">{fadeBets.length}</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between">
                      <span className="text-xs text-green-500">Wins</span>
                      <span className="text-sm font-bold text-green-500">{fadeWins}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-red-500">Losses</span>
                      <span className="text-sm font-bold text-red-500">{fadeLosses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Win %</span>
                      <span className="text-sm font-bold text-fade-ice">{fadeWinRate.toFixed(0)}%</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Profit</span>
                      <span className="text-sm font-bold text-muted-foreground">—</span>
                    </div>
                  </div>
                  
                  <Badge className="w-full justify-center bg-fade-ice/20 text-fade-ice border-fade-ice/30 hover:bg-fade-ice/30">
                    Social Only
                  </Badge>
                </div>
              </div>
            </div>

            {/* Quick Insights */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Best Win Rate</span>
                  {realWinRate >= tailWinRate && realWinRate >= fadeWinRate ? (
                    <Badge variant="outline" className="text-green-500 border-green-500/50">
                      <DollarSign className="w-3 h-3 mr-1" />
                      Real ({realWinRate.toFixed(0)}%)
                    </Badge>
                  ) : tailWinRate >= fadeWinRate ? (
                    <Badge variant="outline" className="text-fade-fire border-fade-fire/50">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Tail ({tailWinRate.toFixed(0)}%)
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-fade-ice border-fade-ice/50">
                      <TrendingDown className="w-3 h-3 mr-1" />
                      Fade ({fadeWinRate.toFixed(0)}%)
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Total Activity</span>
                  <Badge variant="outline">
                    {bets.length} Predictions
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ROI & Performance */}
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Return on Investment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* ROI Circular Progress */}
            <div className="flex items-center gap-6">
              <div className="relative flex-shrink-0">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-muted/20"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="54"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${Math.min(100, Math.abs(roi * 2)) * 3.39} 339`}
                    className={roi >= 0 ? 'text-green-500' : 'text-red-500'}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className={`text-2xl font-black ${roi >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {roi >= 0 ? '+' : ''}{roi.toFixed(1)}%
                  </p>
                  <p className="text-[10px] text-muted-foreground font-semibold uppercase">
                    ROI
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                    {netProfit >= 0 ? 'Total Profit' : 'Total Loss'}
                  </p>
                  <p className={`text-4xl font-black ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {netProfit >= 0 ? '+' : ''}${netProfit.toFixed(0)}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Risked</p>
                    <p className="font-bold">${totalWagered.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Returned</p>
                    <p className="font-bold">${totalWon.toFixed(0)}</p>
                  </div>
                </div>
                {resolvedBets.length === 0 && bets.length > 0 && (
                  <p className="text-xs text-yellow-500/80 mt-2">
                    ROI will appear once bets are settled
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FADE vs TAIL Performance Comparison */}
        {(tailBets.length > 0 || fadeBets.length > 0) && (
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-64 h-64 bg-fade-fire/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-fade-ice/5 rounded-full blur-3xl" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Social Betting Performance
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Track your FADE vs TAIL prediction accuracy
              </p>
            </CardHeader>
            <CardContent className="space-y-6 relative">
              {/* Visual Comparison */}
              <div className="grid grid-cols-2 gap-4">
                {/* TAIL Stats */}
                <div className="relative overflow-hidden rounded-2xl border-2 border-fade-fire/30 bg-gradient-to-br from-fade-fire/10 to-fade-fire/5 p-4">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-fade-fire/20 rounded-full blur-2xl" />
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="w-5 h-5 text-fade-fire" />
                      <h3 className="text-lg font-black text-fade-fire">TAIL</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mb-4">Agree with picks</p>
                    
                    {/* Circular Progress for TAIL */}
                    <div className="flex flex-col items-center mb-4">
                      <div className="relative">
                        <svg className="w-24 h-24 transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="none"
                            className="text-fade-fire/20"
                          />
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="none"
                            strokeDasharray={`${(tailWinRate / 100) * 264} 264`}
                            className="text-fade-fire"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <p className="text-xl font-black text-fade-fire">
                            {tailWinRate.toFixed(0)}%
                          </p>
                          <p className="text-[9px] text-muted-foreground uppercase">Win Rate</p>
                        </div>
                      </div>
                    </div>

                    {/* TAIL Stats */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="font-bold">{tailBets.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-green-500">Wins:</span>
                        <span className="font-bold text-green-500">{tailWins}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-500">Losses:</span>
                        <span className="font-bold text-red-500">{tailLosses}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FADE Stats */}
                <div className="relative overflow-hidden rounded-2xl border-2 border-fade-ice/30 bg-gradient-to-br from-fade-ice/10 to-fade-ice/5 p-4">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-fade-ice/20 rounded-full blur-2xl" />
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingDown className="w-5 h-5 text-fade-ice" />
                      <h3 className="text-lg font-black text-fade-ice">FADE</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mb-4">Bet opposite</p>
                    
                    {/* Circular Progress for FADE */}
                    <div className="flex flex-col items-center mb-4">
                      <div className="relative">
                        <svg className="w-24 h-24 transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="none"
                            className="text-fade-ice/20"
                          />
                          <circle
                            cx="48"
                            cy="48"
                            r="42"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="none"
                            strokeDasharray={`${(fadeWinRate / 100) * 264} 264`}
                            className="text-fade-ice"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <p className="text-xl font-black text-fade-ice">
                            {fadeWinRate.toFixed(0)}%
                          </p>
                          <p className="text-[9px] text-muted-foreground uppercase">Win Rate</p>
                        </div>
                      </div>
                    </div>

                    {/* FADE Stats */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="font-bold">{fadeBets.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-green-500">Wins:</span>
                        <span className="font-bold text-green-500">{fadeWins}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-500">Losses:</span>
                        <span className="font-bold text-red-500">{fadeLosses}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Winner Badge */}
              {(tailWins + tailLosses > 0 || fadeWins + fadeLosses > 0) && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-fade-fire/10 to-fade-ice/10 border border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Better Strategy:</span>
                    {tailWinRate > fadeWinRate ? (
                      <Badge className="bg-fade-fire text-white border-fade-fire/50">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        TAIL (+{(tailWinRate - fadeWinRate).toFixed(1)}%)
                      </Badge>
                    ) : tailWinRate < fadeWinRate ? (
                      <Badge className="bg-fade-ice text-white border-fade-ice/50">
                        <TrendingDown className="w-3 h-3 mr-1" />
                        FADE (+{(fadeWinRate - tailWinRate).toFixed(1)}%)
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        Even Split
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Insight */}
              <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                <p className="text-xs text-muted-foreground">
                  <Info className="w-3 h-3 inline mr-1" />
                  Social predictions don't affect your profit/loss but contribute to your FADE Score
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Real Bets Only - Win/Loss Record */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-500" />
              Real Money Bets
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Only verified wagers (excludes social predictions)
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-500/10 rounded-xl border border-green-500/30">
                <Trophy className="w-6 h-6 mx-auto mb-2 text-green-500" />
                <p className="text-3xl font-black text-green-500">{realWins}</p>
                <p className="text-xs text-muted-foreground uppercase">Wins</p>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                <TrendingDown className="w-6 h-6 mx-auto mb-2 text-red-500" />
                <p className="text-3xl font-black text-red-500">{realLosses}</p>
                <p className="text-xs text-muted-foreground uppercase">Losses</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-xl border border-border">
                <Activity className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-3xl font-black">{realBets.filter(b => b.status === 'push').length}</p>
                <p className="text-xs text-muted-foreground uppercase">Pushes</p>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-green-500/10 to-green-600/10 rounded-xl border border-green-500/30">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Real Bets Win Rate</p>
                <p className="text-2xl font-black text-green-500">{realWinRate.toFixed(1)}%</p>
              </div>
            </div>

            {/* Total Bets Breakdown */}
            <div className="grid grid-cols-3 gap-2 p-3 bg-muted/50 rounded-lg">
              <div className="text-center">
                <p className="text-lg font-black">{realBets.length}</p>
                <p className="text-[10px] text-muted-foreground uppercase">Real</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-black text-fade-fire">{tailBets.length}</p>
                <p className="text-[10px] text-muted-foreground uppercase">Tail</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-black text-fade-ice">{fadeBets.length}</p>
                <p className="text-[10px] text-muted-foreground uppercase">Fade</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Betting Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-green-500" />
                <p className="text-xs text-muted-foreground uppercase">Avg Bet</p>
              </div>
              <p className="text-2xl font-black text-green-500">
                ${averageBetSize.toFixed(0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Per wager</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-4 h-4 text-green-500" />
                <p className="text-xs text-muted-foreground uppercase">Avg Win</p>
              </div>
              <p className="text-2xl font-black text-green-500">
                ${averageWinAmount.toFixed(0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">When won</p>
            </CardContent>
          </Card>
        </div>

        {/* Win Rate Trend */}
        {winRateHistory.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                Win Rate Progression
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={winRateHistory}>
                  <defs>
                    <linearGradient id="winRateGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="bet" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="winRate" 
                    stroke="hsl(var(--primary))" 
                    fillOpacity={1}
                    fill="url(#winRateGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Performance by Sport - Ring Design */}
        {sportStats.length > 0 && (
          <Card className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-48 h-48 bg-fade-fire/5 rounded-full blur-3xl" />
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                Performance by Sport
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Win rate breakdown across different sports
              </p>
            </CardHeader>
            <CardContent className="relative">
              <div className="grid grid-cols-2 gap-4">
                {sportStats.map((stat) => {
                  // Determine ring color based on win rate
                  const ringColor = stat.winRate >= 55 ? 'text-green-500' : stat.winRate >= 45 ? 'text-fade-fire' : 'text-red-500';
                  const bgColor = stat.winRate >= 55 ? 'from-green-500/10 to-green-600/5' : stat.winRate >= 45 ? 'from-fade-fire/10 to-fade-fire/5' : 'from-red-500/10 to-red-600/5';
                  const borderColor = stat.winRate >= 55 ? 'border-green-500/30' : stat.winRate >= 45 ? 'border-fade-fire/30' : 'border-red-500/30';
                  
                  return (
                    <div 
                      key={stat.sport} 
                      className={`relative overflow-hidden rounded-xl border-2 ${borderColor} bg-gradient-to-br ${bgColor} p-4`}
                    >
                      <div className="absolute top-0 right-0 w-16 h-16 bg-current/10 rounded-full blur-xl" />
                      <div className="relative flex flex-col items-center space-y-3">
                        {/* Sport Name */}
                        <h3 className="text-sm font-black uppercase tracking-wide">{stat.sport}</h3>
                        
                        {/* Circular Ring */}
                        <div className="relative">
                          <svg className="w-28 h-28 transform -rotate-90">
                            <circle
                              cx="56"
                              cy="56"
                              r="48"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="none"
                              className="text-muted/10"
                            />
                            <circle
                              cx="56"
                              cy="56"
                              r="48"
                              stroke="currentColor"
                              strokeWidth="8"
                              fill="none"
                              strokeDasharray={`${(stat.winRate / 100) * 302} 302`}
                              className={ringColor}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <p className={`text-2xl font-black ${ringColor}`}>
                              {stat.winRate.toFixed(0)}%
                            </p>
                            <p className="text-[9px] text-muted-foreground uppercase">Win Rate</p>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="w-full space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Total:</span>
                            <span className="font-bold">{stat.totalBets}</span>
                          </div>
                          <div className="h-px bg-border" />
                          <div className="flex justify-between">
                            <span className="text-green-500">Wins:</span>
                            <span className="font-bold text-green-500">{stat.wins}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-red-500">Losses:</span>
                            <span className="font-bold text-red-500">{stat.losses}</span>
                          </div>
                          {stat.pushes > 0 && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Pushes:</span>
                              <span className="font-bold text-muted-foreground">{stat.pushes}</span>
                            </div>
                          )}
                        </div>

                        {/* Performance Badge */}
                        <Badge 
                          variant="outline"
                          className={`w-full justify-center ${
                            stat.winRate >= 55 ? 'text-green-500 border-green-500/50' : 
                            stat.winRate >= 45 ? 'text-fade-fire border-fade-fire/50' : 
                            'text-red-500 border-red-500/50'
                          }`}
                        >
                          {stat.winRate >= 55 ? 'Profitable' : stat.winRate >= 45 ? 'Break Even' : 'Unprofitable'}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* No Bets State */}
        {bets.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg font-semibold mb-2">No Bets Yet</p>
              <p className="text-sm text-muted-foreground">
                Start placing bets to see your analytics
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </ScrollArea>
  );
};
