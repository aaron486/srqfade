import { useEffect, useState } from 'react';
import { useParams, useNavigate } from '@/hooks/useRouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { getFadeRanking } from '@/lib/fadeScore';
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
  user: {
    user_id: string;
    username?: string | null;
    display_name?: string | null;
    avatar_url?: string | null;
    wins?: number;
    losses?: number;
    total_bets?: number;
    fade_score?: number;
    user_rank?: number | null;
  };
}

export default function PublicBet() {
  const { betId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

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

  const formatOdds = (odds: number) => {
    return odds > 0 ? `+${odds}` : odds.toString();
  };

  const marketLabels: Record<string, string> = {
    'ML': 'Moneyline',
    'Spread': 'Spread',
    'O/U': 'Over/Under',
    'Prop': 'Prop Bet',
    'Future': 'Future',
    'Parlay': 'Parlay'
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'win':
        return (
          <Badge className="bg-primary/20 text-primary border-primary/50">
            <TrendingUp className="h-3 w-3 mr-1" />
            Won
          </Badge>
        );
      case 'loss':
        return (
          <Badge className="bg-accent/20 text-accent border-accent/50">
            <TrendingDown className="h-3 w-3 mr-1" />
            Lost
          </Badge>
        );
      case 'push':
        return (
          <Badge variant="secondary" className="bg-muted/50">
            Push
          </Badge>
        );
      case 'pending':
      default:
        return (
          <Badge variant="outline" className="bg-muted/30">
            Pending
          </Badge>
        );
    }
  };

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

  const { bet, user } = data;
  const displayName = user.display_name || user.username || 'Anonymous';
  const winRate = user.total_bets && user.total_bets > 0
    ? Math.round(((user.wins || 0) / user.total_bets) * 100)
    : 0;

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
          {/* User Info Card */}
          <Card className="p-6 glass-card">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 ring-2 ring-primary/30 ring-offset-2 ring-offset-background">
                  <AvatarImage src={user.avatar_url || undefined} />
                  <AvatarFallback className="text-xl bg-gradient-to-br from-primary/40 to-accent/40 font-bold">
                    {displayName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h2 className="text-xl font-bold" data-testid="text-username">
                    {displayName}
                  </h2>
                  {user.username && (
                    <p className="text-sm text-muted-foreground mb-2">
                      @{user.username}
                    </p>
                  )}
                  
                  {/* FADE Score & Ranking */}
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {user.fade_score !== undefined && (
                      <Badge 
                        variant="outline" 
                        className={`text-xs px-2.5 py-0.5 font-semibold ${getFadeRanking(user.fade_score).color} bg-background/50`}
                      >
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {getFadeRanking(user.fade_score).tier} • {Math.round(user.fade_score)}
                      </Badge>
                    )}
                    {user.user_rank && (
                      <Badge variant="outline" className="text-xs px-2.5 py-0.5 bg-background/50">
                        Ranked #{user.user_rank.toLocaleString()}
                      </Badge>
                    )}
                  </div>
                  
                  {/* Stats */}
                  {user.total_bets && user.total_bets > 0 && (
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-muted-foreground">
                        {user.total_bets} bets
                      </span>
                      <span className="text-primary font-semibold">
                        {winRate}% win rate
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              {getStatusBadge(bet.status)}
            </div>
          </Card>

          {/* Bet Card */}
          <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background via-background to-primary/5">
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl" />
            
            <div className="relative p-6 space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {bet.sport}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(bet.placed_at).toLocaleDateString()}
                </span>
              </div>

              {/* Event */}
              <div>
                <p className="text-2xl font-bold text-foreground leading-tight" data-testid="text-event">
                  {bet.event_name}
                </p>
              </div>

              {/* Market Type */}
              <div className="flex items-center gap-2">
                <Badge className="bg-primary/10 text-primary border-primary/30">
                  {marketLabels[bet.market] || bet.market}
                </Badge>
              </div>

              {/* Selection & Odds */}
              <div className="p-4 bg-card/50 backdrop-blur rounded-lg border border-border/50">
                <p className="text-lg font-semibold text-foreground mb-4" data-testid="text-selection">
                  {bet.selection}
                </p>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Odds</p>
                    <p className="text-2xl font-bold text-primary" data-testid="text-odds">
                      {formatOdds(bet.odds)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground mb-1">Stake</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-stake">
                      {bet.stake_units}u
                    </p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {bet.notes && (
                <div className="p-4 bg-muted/30 rounded-lg border border-border/30">
                  <p className="text-xs text-muted-foreground mb-1">Reasoning</p>
                  <p className="text-sm text-foreground" data-testid="text-notes">
                    {bet.notes}
                  </p>
                </div>
              )}

              {/* Bet Slip Image */}
              {bet.image_url && (
                <div className="rounded-lg overflow-hidden border border-border/30">
                  <img 
                    src={bet.image_url} 
                    alt="Bet slip" 
                    className="w-full"
                    data-testid="img-betslip"
                  />
                </div>
              )}
            </div>
          </Card>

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
