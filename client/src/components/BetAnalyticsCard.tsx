import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Info, Sparkles, Target, Shield, Zap, Activity, AlertTriangle, Trophy, BarChart3, Brain, Clock, TrendingUpIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

interface BetAnalyticsCardProps {
  gameId: string;
  sport: string;
  homeTeam: string;
  awayTeam: string;
  market?: {
    type: 'spread' | 'totals';
    selection: string;
    odds: number;
    point?: number;
  };
}

interface BetAnalysis {
  recommendation: 'value' | 'fair' | 'avoid';
  confidence: number;
  keyFactors: string[];
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
  valueAssessment: string;
}

export const BetAnalyticsCard = ({ gameId, sport, homeTeam, awayTeam, market }: BetAnalyticsCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { data: analysis, isLoading, error } = useQuery<BetAnalysis>({
    queryKey: ['/api/analyze-bet', gameId, market?.type, market?.selection],
    enabled: !!market,
    queryFn: async () => {
      if (!market) return null;
      
      const params = new URLSearchParams({
        gameId,
        sport,
        homeTeam,
        awayTeam,
        type: market.type,
        selection: market.selection,
        odds: market.odds.toString(),
        ...(market.point && { point: market.point.toString() })
      });

      const response = await fetch(`/api/analyze-bet?${params.toString()}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to analyze bet');
      }

      return response.json();
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const getRecommendationColor = (recommendation?: string) => {
    switch (recommendation) {
      case 'value':
        return 'text-fade-ice';
      case 'fair':
        return 'text-yellow-500';
      case 'avoid':
        return 'text-fade-fire';
      default:
        return 'text-muted-foreground';
    }
  };

  const getRecommendationBadge = (recommendation?: string) => {
    switch (recommendation) {
      case 'value':
        return { text: 'VALUE BET', variant: 'default' as const, icon: TrendingUp, gradient: 'from-fade-ice via-blue-500 to-fade-ice' };
      case 'fair':
        return { text: 'FAIR ODDS', variant: 'secondary' as const, icon: Info, gradient: 'from-yellow-400 via-orange-400 to-yellow-500' };
      case 'avoid':
        return { text: 'HIGH RISK', variant: 'destructive' as const, icon: TrendingDown, gradient: 'from-fade-fire via-red-500 to-fade-fire' };
      default:
        return { text: 'ANALYZING', variant: 'outline' as const, icon: Info, gradient: 'from-gray-400 to-gray-500' };
    }
  };

  const getRiskColor = (risk?: string) => {
    switch (risk) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-fade-fire';
      default: return 'text-muted-foreground';
    }
  };

  const badge = getRecommendationBadge(analysis?.recommendation);
  const BadgeIcon = badge.icon;

  // Circular progress for confidence meter
  const circumference = 2 * Math.PI * 40; // radius = 40
  const strokeDashoffset = circumference - (circumference * (analysis?.confidence || 0)) / 100;

  return (
    <div className="mt-3">
      {/* Premium AI Analysis Card - Collapsed State */}
      {!isExpanded && (
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          onClick={() => setIsExpanded(true)}
          className="w-full text-left relative overflow-hidden rounded-xl border-2 border-fade-ice/30 bg-gradient-to-br from-fade-ice/10 via-background to-fade-ice/5 p-4 hover-elevate active-elevate-2 transition-all group"
          data-testid={`button-toggle-analytics-${gameId}`}
        >
          {/* Animated glow effect */}
          <motion.div 
            className="absolute -top-24 -right-24 w-48 h-48 bg-fade-ice/20 rounded-full blur-3xl"
            animate={{ opacity: [0, 0.5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          
          <div className="relative space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.div 
                  className="w-8 h-8 rounded-lg bg-fade-ice/20 flex items-center justify-center"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="w-4 h-4 text-fade-ice" />
                </motion.div>
                <span className="text-sm font-black text-fade-ice">AI BET INTELLIGENCE</span>
              </div>
              <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-fade-ice transition-colors" />
            </div>

            {/* Preview Data */}
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-fade-ice"></div>
                <p className="text-xs text-muted-foreground">Analyzing game...</p>
              </div>
            ) : analysis ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant={badge.variant} className="text-xs font-bold px-2 py-1">
                    <BadgeIcon className="w-3 h-3 mr-1" />
                    {badge.text}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Confidence:</span>
                    <span className="text-sm font-black text-fade-ice">{analysis.confidence}%</span>
                  </div>
                </div>
                <span className="text-xs text-fade-ice font-semibold">Tap for full report →</span>
              </div>
            ) : error ? (
              <p className="text-xs text-destructive">Analysis unavailable</p>
            ) : (
              <p className="text-xs text-muted-foreground">Click to generate AI analysis</p>
            )}
          </div>
        </motion.button>
      )}

      {/* Analytics Card - Expanded State */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <Card className="border-2 border-fade-ice/30 bg-gradient-to-br from-background via-fade-ice/5 to-background shadow-2xl shadow-fade-ice/20 relative overflow-hidden">
              {/* Animated background gradient */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-br from-fade-ice/5 via-transparent to-purple-500/5"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              
              <CardContent className="p-6 space-y-6 relative z-10">
                {/* Header with Close Button */}
                <motion.div 
                  className="flex items-center justify-between pb-4 border-b border-fade-ice/20"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fade-ice/30 to-purple-500/30 flex items-center justify-center backdrop-blur-xl">
                      <Brain className="w-5 h-5 text-fade-ice" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-fade-ice">AI BET INTELLIGENCE</h3>
                      <p className="text-xs text-muted-foreground">{homeTeam} vs {awayTeam}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsExpanded(false)}
                    className="h-9 w-9 rounded-xl hover-elevate active-elevate-2"
                    data-testid={`button-close-analytics-${gameId}`}
                  >
                    <ChevronUp className="w-5 h-5" />
                  </Button>
                </motion.div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center space-y-4">
                      <motion.div 
                        className="animate-spin rounded-full h-12 w-12 border-b-2 border-fade-ice mx-auto"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      />
                      <p className="text-sm text-muted-foreground">Analyzing game data...</p>
                    </div>
                  </div>
                ) : analysis ? (
                  <>
                    {/* Hero: Confidence Meter & Recommendation */}
                    <motion.div 
                      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-fade-ice/10 via-background to-purple-500/10 p-6 border border-fade-ice/20"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
                    >
                      {/* Glow effect */}
                      <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${badge.gradient} rounded-full blur-3xl opacity-30`} />
                      
                      <div className="relative flex items-center justify-between">
                        {/* Circular Confidence Meter */}
                        <div className="flex items-center gap-6">
                          <div className="relative">
                            <svg className="w-24 h-24 -rotate-90">
                              {/* Background circle */}
                              <circle
                                cx="48"
                                cy="48"
                                r="40"
                                stroke="currentColor"
                                strokeWidth="6"
                                fill="none"
                                className="text-muted/20"
                              />
                              {/* Progress circle */}
                              <motion.circle
                                cx="48"
                                cy="48"
                                r="40"
                                stroke="url(#confidenceGradient)"
                                strokeWidth="6"
                                fill="none"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset }}
                                transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                              />
                              <defs>
                                <linearGradient id="confidenceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#0060FF" />
                                  <stop offset="50%" stopColor="#A855F7" />
                                  <stop offset="100%" stopColor="#0060FF" />
                                </linearGradient>
                              </defs>
                            </svg>
                            {/* Center text */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="text-center">
                                <motion.p 
                                  className="text-2xl font-black text-fade-ice"
                                  initial={{ opacity: 0, scale: 0.5 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: 0.5, type: "spring", stiffness: 500 }}
                                >
                                  {analysis.confidence}
                                </motion.p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Confidence</p>
                              </div>
                            </div>
                          </div>

                          {/* Recommendation */}
                          <div className="space-y-2">
                            <Badge variant={badge.variant} className="text-sm px-3 py-1.5 shadow-lg">
                              <BadgeIcon className="w-4 h-4 mr-1.5" />
                              {badge.text}
                            </Badge>
                            <h4 className={`text-2xl font-black ${getRecommendationColor(analysis.recommendation)}`}>
                              {market?.selection}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {market?.type === 'spread' ? `${market?.point} Spread` : `Total ${market?.point}`}
                            </p>
                          </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="text-right space-y-2">
                          <div className="flex items-center gap-2 justify-end">
                            <Shield className={`w-4 h-4 ${getRiskColor(analysis.riskLevel)}`} />
                            <span className="text-xs text-muted-foreground">Risk:</span>
                            <span className={`text-sm font-bold uppercase ${getRiskColor(analysis.riskLevel)}`}>
                              {analysis.riskLevel}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                            <Target className="w-4 h-4 text-fade-ice" />
                            <span className="text-xs text-muted-foreground">Odds:</span>
                            <span className="text-sm font-bold text-fade-ice">
                              {market?.odds !== undefined && market.odds > 0 ? `+${market.odds}` : market?.odds}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Game Synopsis */}
                    <motion.div 
                      className="space-y-3"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-fade-ice" />
                        <h4 className="text-sm font-black text-fade-ice uppercase tracking-wide">Quick Take</h4>
                      </div>
                      <div className="rounded-xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/10 p-4">
                        <p className="text-sm leading-relaxed text-foreground/90">{analysis.summary}</p>
                      </div>
                    </motion.div>

                    {/* Value Assessment with Visual Indicator */}
                    <motion.div 
                      className="space-y-3"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-fade-ice" />
                        <h4 className="text-sm font-black text-fade-ice uppercase tracking-wide">Value Assessment</h4>
                      </div>
                      <div className="rounded-xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/10 p-4 space-y-3">
                        <p className="text-sm leading-relaxed text-foreground/90">{analysis.valueAssessment}</p>
                        
                        {/* Value Meter */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-fade-fire">Low Value</span>
                            <span className="text-yellow-500">Fair</span>
                            <span className="text-fade-ice">High Value</span>
                          </div>
                          <div className="h-2 rounded-full bg-gradient-to-r from-fade-fire/20 via-yellow-500/20 to-fade-ice/20 relative overflow-hidden">
                            <motion.div 
                              className={`absolute top-0 left-0 h-full rounded-full bg-gradient-to-r ${badge.gradient}`}
                              initial={{ width: 0 }}
                              animate={{ 
                                width: analysis.recommendation === 'value' ? '85%' : 
                                       analysis.recommendation === 'fair' ? '50%' : '25%' 
                              }}
                              transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Key Factors with Icons */}
                    <motion.div 
                      className="space-y-3"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-fade-ice" />
                        <h4 className="text-sm font-black text-fade-ice uppercase tracking-wide">Key Factors</h4>
                      </div>
                      <div className="grid gap-2">
                        {analysis.keyFactors.map((factor, index) => (
                          <motion.div
                            key={index}
                            className="rounded-xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/10 p-3 hover-elevate active-elevate-2 transition-all group"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 + index * 0.1 }}
                            data-testid={`insight-factor-${index}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-6 h-6 rounded-lg bg-fade-ice/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-xs font-bold text-fade-ice">{index + 1}</span>
                              </div>
                              <p className="text-sm leading-relaxed text-foreground/90 flex-1">{factor}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Risk & Confidence Dashboard */}
                    <motion.div 
                      className="grid grid-cols-3 gap-3 pt-4 border-t border-fade-ice/20"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <div className="text-center space-y-2 rounded-xl bg-gradient-to-br from-fade-ice/10 to-fade-ice/5 p-4 border border-fade-ice/20">
                        <Trophy className="w-5 h-5 text-fade-ice mx-auto" />
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Confidence</p>
                        <p className="text-2xl font-black text-fade-ice">{analysis.confidence}%</p>
                      </div>
                      <div className="text-center space-y-2 rounded-xl bg-gradient-to-br from-white/5 to-white/10 p-4 border border-white/10">
                        <AlertTriangle className={`w-5 h-5 ${getRiskColor(analysis.riskLevel)} mx-auto`} />
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Risk Level</p>
                        <Badge 
                          variant={analysis.riskLevel === 'low' ? 'default' : analysis.riskLevel === 'medium' ? 'secondary' : 'destructive'}
                          className="text-xs uppercase font-bold"
                        >
                          {analysis.riskLevel}
                        </Badge>
                      </div>
                      <div className="text-center space-y-2 rounded-xl bg-gradient-to-br from-white/5 to-white/10 p-4 border border-white/10">
                        <TrendingUpIcon className="w-5 h-5 text-fade-ice mx-auto" />
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Rating</p>
                        <Badge variant={badge.variant} className="text-xs font-bold">
                          {badge.text.split(' ')[0]}
                        </Badge>
                      </div>
                    </motion.div>

                    {/* Disclaimer */}
                    <motion.div
                      className="flex items-center gap-2 pt-3 border-t border-fade-ice/20"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8 }}
                    >
                      <Clock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <p className="text-xs text-muted-foreground">
                        AI analysis for informational purposes only. Bet responsibly. Data refreshes every 5 minutes.
                      </p>
                    </motion.div>
                  </>
                ) : error ? (
                  <div className="text-center py-12 space-y-3">
                    <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
                    <p className="text-sm font-medium text-destructive">
                      Unable to generate analysis
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {error instanceof Error ? error.message : 'Please try again later.'}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">
                      Unable to generate analysis. Please try again.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
