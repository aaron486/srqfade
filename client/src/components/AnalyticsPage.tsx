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
  if (score >= 9.6) {
    return {
      text: 'text-[#FFD700]',
      bg: 'from-yellow-500/20 to-yellow-500/5',
      border: 'border-yellow-500/40',
      glow: '0 0 30px rgba(255,215,0,0.4)',
      gradient: 'from-yellow-500 to-amber-500',
      icon: 'flame'
    };
  } else if (score >= 8.6) {
    return {
      text: 'text-[#22c55e]',
      bg: 'from-green-500/20 to-green-500/5',
      border: 'border-green-500/40',
      glow: '0 0 30px rgba(34,197,94,0.4)',
      gradient: 'from-green-500 to-emerald-500',
      icon: 'flame'
    };
  } else if (score >= 7.0) {
    return {
      text: 'text-[#f97316]',
      bg: 'from-orange-500/20 to-orange-500/5',
      border: 'border-orange-500/40',
      glow: '0 0 30px rgba(249,115,22,0.4)',
      gradient: 'from-orange-500 to-red-500',
      icon: 'flame'
    };
  } else if (score >= 4.0) {
    return {
      text: 'text-[#3b82f6]',
      bg: 'from-blue-500/20 to-blue-500/5',
      border: 'border-blue-500/40',
      glow: '0 0 30px rgba(59,130,246,0.4)',
      gradient: 'from-blue-500 to-cyan-500',
      icon: 'snowflake'
    };
  } else {
    return {
      text: 'text-[#06b6d4]',
      bg: 'from-cyan-500/20 to-cyan-500/5',
      border: 'border-cyan-500/40',
      glow: '0 0 30px rgba(6,182,212,0.4)',
      gradient: 'from-cyan-500 to-blue-500',
      icon: 'snowflake'
    };
  }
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
        .eq('bet_type', 'real')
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

  // Calculate metrics
  const resolvedBets = bets.filter((b) => ['won', 'lost', 'push'].includes(b.status));
  const wins = resolvedBets.filter((b) => b.status === 'won').length;
  const losses = resolvedBets.filter((b) => b.status === 'lost').length;
  const pushes = resolvedBets.filter((b) => b.status === 'push').length;
  const winRate = wins + losses > 0 ? (wins / (wins + losses)) * 100 : 0;

  // Calculate ROI - ONLY from resolved bets
  const totalWagered = resolvedBets.reduce((sum, bet) => sum + bet.stake_units, 0);
  const totalWon = resolvedBets.reduce((sum, bet) => {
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

        {/* FADE Score Hero Card */}
        <Card 
          className="relative overflow-hidden bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10 border-2 border-white/20 backdrop-blur-sm glow-fade"
        >
          <CardContent className="relative p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="w-4 h-4 text-red-500" />
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    Your FADE Score
                  </p>
                  <Snowflake className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-5xl font-black fade-text-gradient">{fadeScore.toFixed(1)}</span>
                </div>
                <Badge 
                  variant="outline" 
                  className={`mt-3 ${scoreColors.text} border-current bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10`}
                >
                  {tier.tier} • {tier.description}
                </Badge>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground mb-1">Total Bets</p>
                <p className="text-3xl font-black text-foreground">
                  {bets.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  placed
                </p>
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

        {/* Win/Loss Record */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Overall Record
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-500/10 rounded-xl border border-green-500/30">
                <Trophy className="w-6 h-6 mx-auto mb-2 text-green-500" />
                <p className="text-3xl font-black text-green-500">{wins}</p>
                <p className="text-xs text-muted-foreground uppercase">Wins</p>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                <TrendingDown className="w-6 h-6 mx-auto mb-2 text-red-500" />
                <p className="text-3xl font-black text-red-500">{losses}</p>
                <p className="text-xs text-muted-foreground uppercase">Losses</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-xl border border-border">
                <Activity className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-3xl font-black">{pushes}</p>
                <p className="text-xs text-muted-foreground uppercase">Pushes</p>
              </div>
            </div>

            <div className="p-4 bg-primary/10 rounded-xl border border-primary/30">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Win Rate</p>
                <p className="text-2xl font-black text-primary">{winRate.toFixed(1)}%</p>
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

        {/* Performance by Sport */}
        {sportStats.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                Performance by Sport
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sportStats.map((stat) => (
                <div key={stat.sport} className="p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold">{stat.sport}</p>
                    <Badge variant={stat.winRate >= 55 ? 'default' : 'secondary'}>
                      {stat.winRate.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-green-500 font-bold">{stat.wins}W</span>
                    <span className="text-red-500 font-bold">{stat.losses}L</span>
                    {stat.pushes > 0 && (
                      <span className="text-muted-foreground font-bold">{stat.pushes}P</span>
                    )}
                    <span className="text-muted-foreground ml-auto">
                      {stat.totalBets} bets
                    </span>
                  </div>
                </div>
              ))}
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
