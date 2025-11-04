import React, { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from '@/hooks/useRouter';
import { FeedContent } from '@/components/FeedContent';
import { BetsPage } from '@/components/BetsPage';
import { ProfileView } from '@/components/ProfileView';
import { AnalyticsPage } from '@/components/AnalyticsPage';
import { BottomNav } from '@/components/BottomNav';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Flame, Snowflake, TrendingUp, Target, Zap, Users, Info } from 'lucide-react';
import BetStoriesBar from '@/components/BetStoriesBar';
import LiveOddsBar from '@/components/LiveOddsBar';
import BetConfirmation from '@/components/BetConfirmation';
import { useBetSettlement } from '@/hooks/useBetSettlement';
import { BetSettlementNotifier } from '@/components/BetSettlementNotifier';
import { InstallPrompt } from '@/components/InstallPrompt';
import fadeLogo from "@assets/Fade Black_1761882235365.png";

const Dashboard = () => {
  const { user, loading, userProfile } = useAuth();
  const [activeView, setActiveView] = useState('feed');
  const [showFadeScoreInfo, setShowFadeScoreInfo] = useState(false);
  
  const getFadeTier = (score: number): { tier: string; color: string; percentile: string } => {
    if (score >= 9.6) return { tier: 'Elite', color: 'text-yellow-400', percentile: 'Top 1%' };
    if (score >= 8.6) return { tier: 'Sharp', color: 'text-blue-400', percentile: 'Top 10%' };
    if (score >= 7.0) return { tier: 'Hot', color: 'text-orange-400', percentile: 'Top 30%' };
    if (score >= 4.0) return { tier: 'Active', color: 'text-slate-400', percentile: 'Top 70%' };
    return { tier: 'Cold', color: 'text-cyan-400', percentile: 'Bottom 30%' };
  };
  const [selectedBet, setSelectedBet] = useState<{
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: string;
    stake_units: string;
    notes?: string;
  } | null>(null);
  
  // Auto-settle bets when games finish
  useBetSettlement();

  // Memoize callbacks to prevent unnecessary re-renders
  const handleBetClick = useCallback((betDetails: typeof selectedBet) => {
    setSelectedBet(betDetails);
  }, []);

  const handleBetSuccess = useCallback(() => {
    setSelectedBet(null);
    if (activeView === 'bets') {
      setActiveView('bets');
    }
  }, [activeView]);

  const renderView = useMemo(() => {
    switch (activeView) {
      case 'feed':
        return (
          <div className="h-full overflow-y-auto">
            <FeedContent />
          </div>
        );
      case 'profile':
        return (
          <div className="h-full overflow-y-auto">
            <ProfileView />
          </div>
        );
      case 'analytics':
        return (
          <div className="h-full overflow-hidden">
            <AnalyticsPage />
          </div>
        );
      case 'bets':
        return (
          <div className="h-full overflow-hidden">
            <BetsPage />
          </div>
        );
      default:
        return (
          <div className="h-full overflow-y-auto">
            <FeedContent />
          </div>
        );
    }
  }, [activeView]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        <div className="text-center relative z-10">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-16 mx-auto mb-6 animate-pulse"
            data-testid="img-logo-loading"
          />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-background pt-[env(safe-area-inset-top)]">
      {/* Real-time bet settlement notifications */}
      <BetSettlementNotifier />
      
      {/* App Header with Logo */}
      <div className="flex-shrink-0 bg-black/95 backdrop-blur-lg border-b border-border/50">
        <div className="flex items-center justify-between min-h-16 py-2 px-4">
          {userProfile && (() => {
            const score = Math.min(userProfile?.fade_score || 5.0, 10.0);
            const { tier, color, percentile } = getFadeTier(score);
            return (
              <button
                onClick={() => setShowFadeScoreInfo(true)}
                className="relative flex flex-col gap-1.5 px-4 py-3 rounded-xl bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10 border-2 border-white/20 backdrop-blur-sm hover:from-red-500/20 hover:via-purple-500/20 hover:to-blue-500/20 transition-all active:scale-95"
                data-testid="badge-dashboard-fade-score"
              >
                <div className="flex items-center justify-between gap-3">
                  <img src={fadeLogo} alt="FADE" className="h-4" />
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-red-500" />
                    <Snowflake className="w-4 h-4 text-blue-400" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${color}`}>{tier}</span>
                  <span className="text-white/50 text-sm">•</span>
                  <span className="text-2xl font-black bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
                    {score.toFixed(1)}
                  </span>
                </div>
                <div className="text-xs text-primary font-bold">
                  {percentile} amongst all bettors
                </div>
              </button>
            );
          })()}
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-8"
            data-testid="img-logo-dashboard"
          />
        </div>
      </div>
      
      {/* Top Bars - Stories - Hidden for profile and analytics views */}
      {activeView !== 'profile' && activeView !== 'analytics' && (
        <div className="flex-shrink-0">
          <BetStoriesBar />
        </div>
      )}

      {/* Full Screen Content Area */}
      <main className="flex-1 overflow-hidden">
        {renderView}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeView={activeView} onViewChange={setActiveView} />

      {/* Bet Confirmation Modal */}
      {selectedBet && (
        <BetConfirmation
          betDetails={selectedBet}
          onCancel={() => setSelectedBet(null)}
          onSuccess={handleBetSuccess}
        />
      )}

      {/* Install Prompt for PWA */}
      <InstallPrompt />

      {/* FADE Score Info Dialog */}
      <Dialog open={showFadeScoreInfo} onOpenChange={setShowFadeScoreInfo}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-red-500" />
                <span className="bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">FADE Score System</span>
                <Snowflake className="w-5 h-5 text-blue-400" />
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Overview */}
            <div>
              <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                What is FADE Score?
              </h3>
              <p className="text-sm text-muted-foreground">
                Your FADE Score (1.0-10.0) is a comprehensive ranking that measures your betting performance, 
                market efficiency, momentum, and social influence. It's your reputation as a bettor.
              </p>
            </div>

            {/* Four Pillars */}
            <div>
              <h3 className="text-sm font-bold mb-3">The Four Pillars</h3>
              <div className="space-y-3">
                <div className="flex gap-3 p-3 rounded-lg bg-muted/50">
                  <TrendingUp className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold">Performance (40%)</h4>
                    <p className="text-xs text-muted-foreground">Win rate, ROI, and bet difficulty</p>
                  </div>
                </div>
                
                <div className="flex gap-3 p-3 rounded-lg bg-muted/50">
                  <Target className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold">Market Efficiency (25%)</h4>
                    <p className="text-xs text-muted-foreground">CLV (Closing Line Value), Expected Value, line timing</p>
                  </div>
                </div>
                
                <div className="flex gap-3 p-3 rounded-lg bg-muted/50">
                  <Zap className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold">Momentum & Recency (20%)</h4>
                    <p className="text-xs text-muted-foreground">Current streaks, recent form, recency decay</p>
                  </div>
                </div>
                
                <div className="flex gap-3 p-3 rounded-lg bg-muted/50">
                  <Users className="w-5 h-5 text-purple-500 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold">Social & Predictive Influence (15%)</h4>
                    <p className="text-xs text-muted-foreground">Tail/fade accuracy, engagement score</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Tier System */}
            <div>
              <h3 className="text-sm font-bold mb-3">Tier Rankings</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded-lg bg-gradient-to-r from-yellow-500/10 to-yellow-500/5">
                  <span className="text-sm font-bold text-yellow-400">Elite</span>
                  <span className="text-xs text-muted-foreground">9.6-10.0 • Top 1%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-blue-500/5">
                  <span className="text-sm font-bold text-blue-400">Sharp</span>
                  <span className="text-xs text-muted-foreground">8.6-9.5 • Top 10%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-gradient-to-r from-orange-500/10 to-orange-500/5">
                  <span className="text-sm font-bold text-orange-400">Hot</span>
                  <span className="text-xs text-muted-foreground">7.0-8.5 • Top 30%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-gradient-to-r from-slate-500/10 to-slate-500/5">
                  <span className="text-sm font-bold text-slate-400">Active</span>
                  <span className="text-xs text-muted-foreground">4.0-6.9 • Top 70%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-gradient-to-r from-cyan-500/10 to-cyan-500/5">
                  <span className="text-sm font-bold text-cyan-400">Cold</span>
                  <span className="text-xs text-muted-foreground">1.0-3.9 • Bottom 30%</span>
                </div>
              </div>
            </div>

            {/* How to Improve */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10 border border-white/20">
              <h3 className="text-sm font-bold mb-2">How to Improve Your Score</h3>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>✓ Win more bets (especially verified real bets)</li>
                <li>✓ Beat closing lines (get better odds than final market price)</li>
                <li>✓ Build winning streaks and maintain consistency</li>
                <li>✓ Share accurate picks that others can tail successfully</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;