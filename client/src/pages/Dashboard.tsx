import React, { useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from '@/hooks/useRouter';
import { FeedContent } from '@/components/FeedContent';
import { BetsPage } from '@/components/BetsPage';
import { ProfileView } from '@/components/ProfileView';
import { BottomNav } from '@/components/BottomNav';
import BetStoriesBar from '@/components/BetStoriesBar';
import LiveOddsBar from '@/components/LiveOddsBar';
import BetConfirmation from '@/components/BetConfirmation';
import { useBetSettlement } from '@/hooks/useBetSettlement';
import { BetSettlementNotifier } from '@/components/BetSettlementNotifier';
import { InstallPrompt } from '@/components/InstallPrompt';

const Dashboard = () => {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState('feed');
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

  // v0.0: Simple view renderer - Feed, Bets, Profile only
  const renderView = useMemo(() => {
    switch (activeView) {
      case 'profile':
        return (
          <div className="h-full overflow-y-auto">
            <ProfileView />
          </div>
        );
      case 'feed':
        return (
          <div className="h-full overflow-hidden">
            <FeedContent />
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
          <div className="h-12 w-12 mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full fade-gradient animate-spin"></div>
            <div className="absolute inset-1 rounded-full bg-black"></div>
          </div>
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
      
      {/* Top Bars - Stories & Live Odds - Hidden for profile view */}
      {activeView !== 'profile' && (
        <div className="flex-shrink-0">
          <BetStoriesBar />
          <LiveOddsBar onBetClick={handleBetClick} />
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