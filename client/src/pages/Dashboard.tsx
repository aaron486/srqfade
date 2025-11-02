import React, { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from '@/hooks/useRouter';
import { FeedContent } from '@/components/FeedContent';
import { BetsPage } from '@/components/BetsPage';
import { ProfileView } from '@/components/ProfileView';
import { AnalyticsPage } from '@/components/AnalyticsPage';
import { BottomNav } from '@/components/BottomNav';
import { Badge } from '@/components/ui/badge';
import { Flame, Snowflake } from 'lucide-react';
import BetStoriesBar from '@/components/BetStoriesBar';
import LiveOddsBar from '@/components/LiveOddsBar';
import BetConfirmation from '@/components/BetConfirmation';
import { useBetSettlement } from '@/hooks/useBetSettlement';
import { BetSettlementNotifier } from '@/components/BetSettlementNotifier';
import { InstallPrompt } from '@/components/InstallPrompt';
import fadeLogo from "@assets/Fade Black_1761882235365.png";

const Dashboard = () => {
  const { user, loading, userProfile } = useAuth();
  const [activeView, setActiveView] = useState('bets');
  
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
          <div className="h-full overflow-hidden">
            <BetsPage />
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
        <div className="flex items-center justify-between h-14 px-4">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-8"
            data-testid="img-logo-dashboard"
          />
          {userProfile && (() => {
            const score = userProfile?.fade_score || 5.0;
            const { tier, color, percentile } = getFadeTier(score);
            return (
              <div 
                className="relative flex flex-col items-end gap-0.5"
                data-testid="badge-dashboard-fade-score"
              >
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-red-500/20 via-purple-500/20 to-blue-500/20 border border-white/20 backdrop-blur-sm">
                  <Flame className="w-3 h-3 text-red-500" />
                  <div className="flex items-center gap-1">
                    <span className={`text-xs font-bold ${color}`}>{tier}</span>
                    <span className="text-white/50 text-xs">•</span>
                    <span className="text-sm font-black bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
                      {score.toFixed(1)}
                    </span>
                  </div>
                  <Snowflake className="w-3 h-3 text-blue-400" />
                </div>
                <div className="flex items-center gap-1 px-2">
                  <span className="text-[10px] text-muted-foreground font-medium">FADE Score</span>
                  <span className="text-white/50 text-[10px]">•</span>
                  <span className="text-[10px] text-primary font-bold">{percentile}</span>
                </div>
              </div>
            );
          })()}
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
    </div>
  );
};

export default Dashboard;