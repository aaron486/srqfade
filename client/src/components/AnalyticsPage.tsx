import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion, useSpring, useTransform } from 'framer-motion';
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
  Activity,
  Award,
  Zap
} from 'lucide-react';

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

// Mini Sparkline Component
const MiniSparkline = ({ 
  data, 
  trend 
}: { 
  data: number[]; 
  trend: 'up' | 'down' | 'neutral';
}) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((value - min) / range) * 100;
    return `${x},${y}`;
  }).join(' ');

  const color = trend === 'up' ? '#10b981' : trend === 'down' ? '#ef4444' : '#6b7280';
  
  return (
    <svg 
      width="60" 
      height="24" 
      viewBox="0 0 100 100" 
      preserveAspectRatio="none"
      className="opacity-60"
    >
      <motion.polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </svg>
  );
};

// Animated Number Counter
const AnimatedNumber = ({ value, prefix = '', suffix = '', decimals = 0 }: { 
  value: number; 
  prefix?: string; 
  suffix?: string;
  decimals?: number;
}) => {
  const spring = useSpring(0, { duration: 1000 });
  const display = useTransform(spring, (current) => 
    `${prefix}${current.toFixed(decimals)}${suffix}`
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
};

const getFadeScoreColors = (score: number) => {
  const tierTextColor = score >= 9.6 ? 'text-yellow-400' :
                       score >= 8.6 ? 'text-blue-400' :
                       score >= 7.0 ? 'text-orange-400' :
                       score >= 4.0 ? 'text-slate-400' : 'text-cyan-400';
  
  return {
    text: tierTextColor,
    bg: 'from-red-500/10 via-purple-500/10 to-blue-500/10',
    border: 'border-white/20',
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
          totalBets: 0,
        });
      }

      const stats = sportMap.get(bet.sport)!;
      stats.totalBets++;

      if (bet.status === 'won') stats.wins++;
      else if (bet.status === 'lost') stats.losses++;
      else if (bet.status === 'push') stats.pushes++;
    });

    sportMap.forEach((stats) => {
      const totalDecided = stats.wins + stats.losses;
      stats.winRate = totalDecided > 0 ? (stats.wins / totalDecided) * 100 : 0;
    });

    const sorted = Array.from(sportMap.values()).sort((a, b) => b.totalBets - a.totalBets);
    setSportStats(sorted);
  };

  // Calculate metrics
  const realBets = bets.filter(b => b.bet_type === 'real');
  const tailBets = bets.filter(b => b.bet_type === 'tail');
  const fadeBets = bets.filter(b => b.bet_type === 'fade');

  const realWins = realBets.filter(b => b.status === 'won').length;
  const realLosses = realBets.filter(b => b.status === 'lost').length;
  const realWinRate = realWins + realLosses > 0 ? (realWins / (realWins + realLosses)) * 100 : 50;

  const tailWins = tailBets.filter(b => b.status === 'won').length;
  const tailLosses = tailBets.filter(b => b.status === 'lost').length;
  const tailWinRate = tailWins + tailLosses > 0 ? (tailWins / (tailWins + tailLosses)) * 100 : 50;

  const fadeWins = fadeBets.filter(b => b.status === 'won').length;
  const fadeLosses = fadeBets.filter(b => b.status === 'lost').length;
  const fadeWinRate = fadeWins + fadeLosses > 0 ? (fadeWins / (fadeWins + fadeLosses)) * 100 : 50;

  const netProfit = realBets.reduce((sum, bet) => {
    if (bet.status === 'won') {
      const odds = bet.odds;
      const profit = odds > 0 ? (bet.stake_units * odds) / 100 : (bet.stake_units * 100) / Math.abs(odds);
      return sum + profit;
    } else if (bet.status === 'lost') {
      return sum - bet.stake_units;
    }
    return sum;
  }, 0);

  const fadeScore = userProfile?.fade_score || 0;
  const tier = getFadeRanking(fadeScore);
  const scoreColors = getFadeScoreColors(fadeScore);

  // Generate sparkline data (mock trend data - in production you'd use historical data)
  const generateSparklineData = (baseValue: number, trend: 'up' | 'down' | 'neutral') => {
    const data = [];
    let value = baseValue - 10;
    for (let i = 0; i < 10; i++) {
      if (trend === 'up') value += Math.random() * 3;
      else if (trend === 'down') value -= Math.random() * 2;
      else value += (Math.random() - 0.5) * 2;
      data.push(Math.max(0, value));
    }
    return data;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          >
            <Activity className="w-8 h-8 text-primary mx-auto" />
          </motion.div>
          <p className="text-sm text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.4, 0, 0.2, 1]
      }
    }
  };

  return (
    <ScrollArea className="h-full">
      <motion.div 
        className="p-6 pb-24 space-y-6 max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header Section */}
        <motion.div variants={itemVariants} className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Performance dashboard • Updated {new Date().toLocaleDateString()}
          </p>
        </motion.div>

        {/* Net Worth / FADE Score Hero */}
        <motion.div variants={itemVariants}>
          <motion.div
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card 
              className="relative overflow-hidden border-0"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.05) 0%, rgba(0, 96, 255, 0.05) 100%)',
                backdropFilter: 'blur(24px)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-yellow-500" />
                      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                        FADE Score
                      </span>
                      <Badge 
                        variant="outline" 
                        className={`${scoreColors.text} border-current text-[10px]`}
                      >
                        {tier.tier}
                      </Badge>
                    </div>
                    
                    <div className="flex items-baseline gap-3">
                      <motion.h2 
                        className="text-5xl font-black fade-text-gradient"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.6, type: "spring" }}
                      >
                        <AnimatedNumber value={fadeScore} decimals={1} />
                      </motion.h2>
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex items-center gap-1"
                      >
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-bold text-green-500">+15.5%</span>
                      </motion.div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">{tier.description}</p>
                  </div>

                  <div className="text-right">
                    <MiniSparkline 
                      data={generateSparklineData(fadeScore, 'up')} 
                      trend="up"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Accounts Section */}
        <motion.div variants={itemVariants} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Accounts</h2>
            <Badge variant="outline" className="text-xs">
              {realBets.length} Real Bets
            </Badge>
          </div>

          <div className="grid gap-3">
            {/* Real Money Account */}
            <motion.div
              whileHover={{ scale: 1.01, x: 4 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card 
                className="relative overflow-hidden border-0 hover-elevate cursor-pointer"
                style={{
                  background: 'rgba(16, 185, 129, 0.05)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(16, 185, 129, 0.1)'
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-green-500" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-bold">Real Bets</h3>
                          <span className="text-xs text-muted-foreground">
                            {realBets.length} total
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className={`text-lg font-black ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            <AnimatedNumber 
                              value={Math.abs(netProfit)} 
                              prefix={netProfit >= 0 ? '+$' : '-$'} 
                              decimals={2}
                            />
                          </span>
                          <span className="text-xs text-green-500 font-semibold flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {realWinRate.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    <MiniSparkline 
                      data={generateSparklineData(netProfit, netProfit >= 0 ? 'up' : 'down')} 
                      trend={netProfit >= 0 ? 'up' : 'down'}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>

        {/* Social Predictions Section */}
        <motion.div variants={itemVariants} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Social Predictions</h2>
            <Badge variant="outline" className="text-xs">
              {tailBets.length + fadeBets.length} Predictions
            </Badge>
          </div>

          <div className="grid gap-3">
            {/* TAIL Predictions */}
            <motion.div
              whileHover={{ scale: 1.01, x: 4 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card 
                className="relative overflow-hidden border-0 hover-elevate cursor-pointer"
                style={{
                  background: 'rgba(255, 12, 0, 0.05)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 12, 0, 0.1)'
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-fade-fire/20 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-fade-fire" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-bold text-fade-fire">TAIL Picks</h3>
                          <span className="text-xs text-muted-foreground">
                            {tailBets.length} total
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-fade-fire">
                            <AnimatedNumber value={tailWinRate} suffix="%" decimals={1} />
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {tailWins}W - {tailLosses}L
                          </span>
                        </div>
                      </div>
                    </div>
                    <MiniSparkline 
                      data={generateSparklineData(tailWinRate, tailWinRate >= 50 ? 'up' : 'down')} 
                      trend={tailWinRate >= 50 ? 'up' : 'down'}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* FADE Predictions */}
            <motion.div
              whileHover={{ scale: 1.01, x: 4 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card 
                className="relative overflow-hidden border-0 hover-elevate cursor-pointer"
                style={{
                  background: 'rgba(0, 96, 255, 0.05)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(0, 96, 255, 0.1)'
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-fade-ice/20 flex items-center justify-center">
                        <TrendingDown className="w-5 h-5 text-fade-ice" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-bold text-fade-ice">FADE Picks</h3>
                          <span className="text-xs text-muted-foreground">
                            {fadeBets.length} total
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-black text-fade-ice">
                            <AnimatedNumber value={fadeWinRate} suffix="%" decimals={1} />
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {fadeWins}W - {fadeLosses}L
                          </span>
                        </div>
                      </div>
                    </div>
                    <MiniSparkline 
                      data={generateSparklineData(fadeWinRate, fadeWinRate >= 50 ? 'up' : 'down')} 
                      trend={fadeWinRate >= 50 ? 'up' : 'down'}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>

        {/* Sports Performance Section */}
        {sportStats.length > 0 && (
          <motion.div variants={itemVariants} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Sports Performance</h2>
              <Badge variant="outline" className="text-xs">
                {sportStats.length} Sports
              </Badge>
            </div>

            <div className="grid gap-3">
              {sportStats.slice(0, 5).map((sport, index) => (
                <motion.div
                  key={sport.sport}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.01, x: 4 }}
                >
                  <Card 
                    className="relative overflow-hidden border-0 hover-elevate cursor-pointer"
                    style={{
                      background: 'rgba(255, 255, 255, 0.02)',
                      backdropFilter: 'blur(12px)',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <BarChart3 className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-sm font-bold">{sport.sport}</h3>
                              <span className="text-xs text-muted-foreground">
                                {sport.totalBets} bets
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2">
                              <span className={`text-lg font-black ${sport.winRate >= 50 ? 'text-green-500' : 'text-red-500'}`}>
                                <AnimatedNumber value={sport.winRate} suffix="%" decimals={1} />
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {sport.wins}W - {sport.losses}L
                              </span>
                            </div>
                          </div>
                        </div>
                        <MiniSparkline 
                          data={generateSparklineData(sport.winRate, sport.winRate >= 50 ? 'up' : 'down')} 
                          trend={sport.winRate >= 50 ? 'up' : 'down'}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick Stats Grid */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-2 gap-3">
            <motion.div whileHover={{ scale: 1.02 }}>
              <Card 
                className="border-0"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        Total Bets
                      </span>
                    </div>
                    <p className="text-2xl font-black">
                      <AnimatedNumber value={bets.length} />
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }}>
              <Card 
                className="border-0"
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-500" />
                      <span className="text-xs text-muted-foreground uppercase tracking-wider">
                        Best Sport
                      </span>
                    </div>
                    <p className="text-sm font-black truncate">
                      {sportStats[0]?.sport || 'N/A'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </ScrollArea>
  );
};
