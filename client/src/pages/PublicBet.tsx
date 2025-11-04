import { useEffect, useState } from 'react';
import { useParams, useNavigate } from '@/hooks/useRouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { ShareableBetCard } from '@/components/ShareableBetCard';
import fadeLogo from '@assets/Fade Black_1761882235365.png';

interface PublicBetData {
  bet: {
    id: string;
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: number;
    stake_units: number;
    notes?: string | null;
    status: string;
    placed_at: string;
    image_url?: string | null;
  };
  bets: Array<{
    id: string;
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: number;
    stake_units: number;
    notes?: string | null;
    status: string;
    created_at: string;
    card_image_url?: string | null;
  }>;
  user: {
    user_id: string;
    username?: string | null;
    display_name?: string | null;
    avatar_url?: string | null;
    wins?: number;
    losses?: number;
    total_bets?: number;
    fade_score?: number;
    most_successful_sport?: string | null;
    user_rank?: number | null;
    total_users?: number | null;
    average_bet_size?: number | null;
    average_win_amount?: number | null;
    total_wagered?: number | null;
    total_won?: number | null;
    total_roi?: number | null;
  };
}

export default function PublicBet() {
  const { betId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery<PublicBetData>({
    queryKey: ['/api/bets/public', betId],
    enabled: !!betId,
  });

  useEffect(() => {
    if (data) {
      // Set meta tags for social sharing
      document.title = `${data.user.display_name || data.user.username}'s Bet on FADE`;
    }
  }, [data]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-16 mx-auto mb-4 animate-pulse"
            data-testid="img-logo-loading"
          />
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Loading bet...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-6 text-center space-y-4">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-12 mx-auto opacity-50"
            data-testid="img-logo-error"
          />
          <div>
            <h2 className="text-xl font-bold mb-2">Bet Not Found</h2>
            <p className="text-sm text-muted-foreground">
              This bet may have been deleted or the link is invalid.
            </p>
          </div>
          <Button onClick={() => navigate('/')} variant="outline" className="w-full">
            Go to FADE
          </Button>
        </Card>
      </div>
    );
  }

  const { bet, bets, user } = data;
  const displayName = user.display_name || user.username || 'Anonymous';

  // Calculate last 10 record from user stats
  const last10Record = {
    wins: user.wins || 0,
    losses: user.losses || 0
  };

  // Handlers for TAIL/FADE - redirect to auth/signup
  const handleTailOrFade = () => {
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/50 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-8 cursor-pointer" 
            onClick={() => navigate('/')}
            data-testid="img-logo"
          />
          <Button 
            onClick={() => navigate('/auth')} 
            size="sm"
            variant="outline"
            data-testid="button-join"
          >
            Join FADE
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* ShareableBetCard - now shows last 10 bets in a swipeable carousel */}
          <ShareableBetCard 
            bet={{
              id: bet.id,
              sport: bet.sport,
              event_name: bet.event_name,
              market: bet.market,
              selection: bet.selection,
              odds: bet.odds,
              stake_units: bet.stake_units,
              notes: bet.notes || undefined,
              status: bet.status as 'pending' | 'win' | 'loss' | 'push'
            }}
            bets={bets?.map(b => ({
              id: b.id,
              sport: b.sport,
              event_name: b.event_name,
              market: b.market,
              selection: b.selection,
              odds: b.odds,
              stake_units: b.stake_units,
              notes: b.notes || undefined,
              status: b.status as 'pending' | 'win' | 'loss' | 'push',
              card_image_url: b.card_image_url || undefined
            }))}
            username={displayName}
            avatarUrl={user.avatar_url || undefined}
            fadeScore={user.fade_score}
            mostSuccessfulSport={user.most_successful_sport || undefined}
            overallRank={user.user_rank || undefined}
            totalUsers={user.total_users || undefined}
            userRank={user.user_rank || undefined}
            last10Record={last10Record}
            averageBetSize={user.average_bet_size || undefined}
            averageWinAmount={user.average_win_amount || undefined}
            totalWagered={user.total_wagered || undefined}
            totalWon={user.total_won || undefined}
            totalROI={user.total_roi || undefined}
            initialPage={0}
            initialMoreInfoOpen={false}
            onTail={handleTailOrFade}
            onFade={handleTailOrFade}
          />

          {/* CTA */}
          <Card className="p-6 text-center space-y-4 bg-gradient-to-br from-primary/5 to-accent/5">
            <div>
              <h3 className="text-xl font-bold mb-2">
                Want to share your bets too?
              </h3>
              <p className="text-sm text-muted-foreground">
                Join FADE and bet together with friends
              </p>
            </div>
            <Button 
              onClick={() => navigate('/auth')} 
              size="lg"
              className="w-full group"
              data-testid="button-signup"
            >
              Get Started
              <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Card>
        </div>
      </main>
    </div>
  );
}
