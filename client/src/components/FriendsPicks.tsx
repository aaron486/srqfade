import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ShareableBetCard } from '@/components/ShareableBetCard';

interface FriendBet {
  id: string;
  sport: string;
  event_name: string;
  selection: string;
  market: string;
  odds: number;
  stake_units: number;
  notes?: string;
  status?: 'pending' | 'win' | 'loss' | 'push';
  card_image_url?: string | null;
  created_at: string;
  user: {
    user_id: string;
    username: string;
    avatar_url: string | null;
    fade_score?: number;
    total_bets?: number;
    wins?: number;
    losses?: number;
  };
}

export const FriendsPicks = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bets, setBets] = useState<FriendBet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchFriendsBets();
  }, [user]);

  const fetchFriendsBets = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch all public bets with user profiles
      const { data: betsData, error: betsError } = await supabase
        .from('bets')
        .select(`
          id,
          sport,
          event_name,
          selection,
          market,
          odds,
          stake_units,
          notes,
          status,
          card_image_url,
          created_at,
          user_id
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (betsError) throw betsError;

      // Fetch user profiles for the bets
      const userIds = Array.from(new Set(betsData?.map(b => b.user_id) || []));
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, username, avatar_url, fade_score, total_bets, wins, losses')
        .in('user_id', userIds);

      if (profilesError) throw profilesError;

      // Combine bets with user data
      const enrichedBets: FriendBet[] = (betsData || [])
        .filter(bet => bet.user_id !== user.id) // Exclude current user's bets
        .map(bet => {
          const profile = profiles?.find(p => p.user_id === bet.user_id);
          return {
            id: bet.id,
            sport: bet.sport,
            event_name: bet.event_name,
            selection: bet.selection,
            market: bet.market,
            odds: bet.odds,
            stake_units: bet.stake_units,
            notes: bet.notes,
            status: bet.status,
            card_image_url: bet.card_image_url,
            created_at: bet.created_at,
            user: {
              user_id: bet.user_id,
              username: profile?.username || 'user',
              avatar_url: profile?.avatar_url,
              fade_score: profile?.fade_score,
              total_bets: profile?.total_bets,
              wins: profile?.wins,
              losses: profile?.losses
            }
          };
        });

      setBets(enrichedBets);
    } catch (error) {
      console.error('Error fetching friends bets:', error);
      toast({
        title: 'Error',
        description: 'Failed to load friends bets',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTailBet = async (bet: FriendBet) => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to tail bets',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Create tail bet directly
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: bet.sport,
            event_name: bet.event_name,
            market: bet.market,
            selection: bet.selection,
            odds: bet.odds,
            stake_units: bet.stake_units,
            notes: `Tailing ${bet.user.username}'s pick`,
            bet_type: 'tail',
            parent_bet_id: bet.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Tailed!',
        description: `Successfully tailed ${bet.user.username}'s pick`,
      });

      // Refresh the feed to show updated data
      await fetchFriendsBets();
    } catch (error) {
      console.error('Error creating tail bet:', error);
      toast({
        title: 'Error',
        description: 'Failed to tail this bet. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleFadeBet = async (bet: FriendBet) => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to fade bets',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Calculate inverted odds for fade
      const invertedOdds = bet.odds > 0 
        ? -bet.odds 
        : Math.abs(bet.odds);

      // Create fade bet directly
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: bet.sport,
            event_name: bet.event_name,
            market: bet.market,
            selection: `Against: ${bet.selection}`,
            odds: invertedOdds,
            stake_units: bet.stake_units,
            notes: `Fading ${bet.user.username}'s pick`,
            bet_type: 'fade',
            parent_bet_id: bet.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Faded!',
        description: `Successfully faded ${bet.user.username}'s pick`,
      });

      // Refresh the feed to show updated data
      await fetchFriendsBets();
    } catch (error) {
      console.error('Error creating fade bet:', error);
      toast({
        title: 'Error',
        description: 'Failed to fade this bet. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-96 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (bets.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-8 text-center">
          <Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-sm text-muted-foreground">
            No bets from friends yet. Check back soon!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {bets.map((bet) => {
        // Calculate last 10 record from user data
        const last10Record = bet.user.wins !== undefined && bet.user.losses !== undefined
          ? { wins: bet.user.wins, losses: bet.user.losses }
          : { wins: 0, losses: 0 };

        return (
          <ShareableBetCard
            key={bet.id}
            bet={{
              id: bet.id,
              sport: bet.sport,
              event_name: bet.event_name,
              market: bet.market,
              selection: bet.selection,
              odds: bet.odds,
              stake_units: bet.stake_units,
              notes: bet.notes,
              card_image_url: bet.card_image_url,
              status: bet.status
            }}
            username={bet.user.username}
            avatarUrl={bet.user.avatar_url || undefined}
            fadeScore={bet.user.fade_score || 5.0}
            last10Record={last10Record}
            onTail={() => handleTailBet(bet)}
            onFade={() => handleFadeBet(bet)}
          />
        );
      })}
    </div>
  );
};