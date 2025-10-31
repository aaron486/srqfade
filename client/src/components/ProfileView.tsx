import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut, TrendingUp, TrendingDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from '@/hooks/useRouter';
import { useToast } from '@/hooks/use-toast';

interface UserBet {
  id: string;
  sport: string;
  event_name: string;
  market: string;
  selection: string;
  odds: number;
  stake_units: number;
  status: string;
  notes?: string;
  placed_at: string;
  resolved_at?: string;
}

export const ProfileView = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [userBets, setUserBets] = useState<UserBet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserBets();
  }, [user]);

  const loadUserBets = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', user.id)
        .order('placed_at', { ascending: false });

      if (error) throw error;
      const bets = (data || []).map(bet => ({
        ...bet,
        notes: bet.notes ?? undefined,
        resolved_at: bet.resolved_at ?? undefined
      }));
      setUserBets(bets);
    } catch (error) {
      console.error('Error loading user bets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed Out",
      description: "You've been successfully signed out",
    });
    navigate('/auth');
  };

  // Calculate EV (Expected Value) for a bet
  const calculateBetEV = (bet: UserBet): number => {
    const odds = bet.odds;
    const stake = bet.stake_units;
    
    // Calculate implied probability from American odds
    let impliedProb: number;
    if (odds > 0) {
      // Positive odds: +150 means you win $150 on a $100 bet
      impliedProb = 100 / (odds + 100);
    } else {
      // Negative odds: -150 means you need to bet $150 to win $100
      impliedProb = Math.abs(odds) / (Math.abs(odds) + 100);
    }
    
    // Calculate profit if bet wins
    let profit: number;
    if (odds > 0) {
      profit = stake * (odds / 100);
    } else {
      profit = stake * (100 / Math.abs(odds));
    }
    
    // EV = (probability of winning × profit) - (probability of losing × stake)
    const ev = (impliedProb * profit) - ((1 - impliedProb) * stake);
    
    return ev;
  };

  // Calculate average EV across all bets
  const calculateAverageEV = (): number => {
    if (userBets.length === 0) return 0;
    
    const totalEV = userBets.reduce((sum, bet) => {
      return sum + calculateBetEV(bet);
    }, 0);
    
    return totalEV / userBets.length;
  };

  // Calculate W-L record for latest 10 bets
  const getLatest10Record = (): { wins: number; losses: number; pending: number } => {
    const latest10 = userBets.slice(0, 10);
    
    return {
      wins: latest10.filter(b => b.status === 'win').length,
      losses: latest10.filter(b => b.status === 'loss').length,
      pending: latest10.filter(b => b.status === 'pending').length,
    };
  };

  if (!userProfile) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  const displayName = userProfile.display_name || userProfile.username || 'User';
  const wins = userProfile.wins || 0;
  const losses = userProfile.losses || 0;
  const totalBets = userProfile.total_bets || 0;
  
  const averageEV = calculateAverageEV();
  const latest10 = getLatest10Record();

  return (
    <div className="h-full overflow-y-auto p-4 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="glass-card p-6">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-24 w-24 ring-2 ring-primary/20">
              <AvatarImage src={userProfile.avatar_url || undefined} />
              <AvatarFallback className="text-2xl bg-gradient-to-br from-accent to-primary text-white font-bold">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold" data-testid="text-username">
                {displayName}
              </h2>
              {userProfile.username && (
                <p className="text-sm text-muted-foreground">
                  @{userProfile.username}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Bet Stats */}
        <Card className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Overall Stats</h3>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold" data-testid="text-total-bets">
                {totalBets}
              </div>
              <div className="text-xs text-muted-foreground">Total Bets</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-primary" data-testid="text-wins">
                {wins}
              </div>
              <div className="text-xs text-muted-foreground">Wins</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-accent" data-testid="text-losses">
                {losses}
              </div>
              <div className="text-xs text-muted-foreground">Losses</div>
            </div>
          </div>
        </Card>

        {/* Latest 10 Picks */}
        {userBets.length > 0 && (
          <Card className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-4">Latest 10 Picks</h3>
            
            <div className="flex items-center justify-center gap-2">
              <Badge 
                variant="default" 
                className="text-sm px-3 py-1"
                data-testid="badge-latest10-wins"
              >
                <TrendingUp className="w-4 h-4 mr-1" />
                {latest10.wins}W
              </Badge>
              <span className="text-muted-foreground">-</span>
              <Badge 
                variant="destructive" 
                className="text-sm px-3 py-1"
                data-testid="badge-latest10-losses"
              >
                <TrendingDown className="w-4 h-4 mr-1" />
                {latest10.losses}L
              </Badge>
              {latest10.pending > 0 && (
                <>
                  <span className="text-muted-foreground">-</span>
                  <Badge 
                    variant="outline" 
                    className="text-sm px-3 py-1"
                    data-testid="badge-latest10-pending"
                  >
                    {latest10.pending}P
                  </Badge>
                </>
              )}
            </div>
            
            <p className="text-xs text-muted-foreground text-center mt-2">
              Record over your last {Math.min(userBets.length, 10)} bet{Math.min(userBets.length, 10) !== 1 ? 's' : ''}
            </p>
          </Card>
        )}

        {/* Average EV */}
        {userBets.length > 0 && (
          <Card className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-4">Average Expected Value</h3>
            
            <div className="text-center">
              <div 
                className={`text-3xl font-bold ${
                  averageEV > 0 ? 'text-primary' : 
                  averageEV < 0 ? 'text-accent' : 
                  'text-muted-foreground'
                }`}
                data-testid="text-average-ev"
              >
                {averageEV > 0 ? '+' : ''}{averageEV.toFixed(3)}u
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Per bet across {userBets.length} bet{userBets.length !== 1 ? 's' : ''}
              </p>
            </div>
            
            <div className="mt-4 p-3 rounded-md bg-muted/50">
              <p className="text-xs text-muted-foreground">
                {averageEV > 0 ? (
                  <>
                    <span className="text-primary font-semibold">Positive EV!</span> Your bets have a theoretical edge based on implied odds.
                  </>
                ) : averageEV < 0 ? (
                  <>
                    <span className="text-accent font-semibold">Negative EV.</span> Consider finding better lines or markets.
                  </>
                ) : (
                  <>
                    <span className="font-semibold">Break-even EV.</span> Your bets are fairly priced according to the odds.
                  </>
                )}
              </p>
            </div>
          </Card>
        )}

        {/* Sign Out */}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleSignOut}
          data-testid="button-signout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
};
