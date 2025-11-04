import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import fadeLogoUrl from '@assets/Fade Black_1761882235365.png';
import tailButtonUrl from '@assets/Firefly_make this say tail 526738_1762073775545.png';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from '@/hooks/use-toast';
import { 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  Clock,
  Plus,
  Check,
  X,
  Minus,
  Trash2,
  Share2,
  BarChart3,
  Footprints,
  Circle,
  Disc
} from 'lucide-react';
import { BetForm } from '@/components/BetForm';
import BetConfirmation from '@/components/BetConfirmation';
import BetImageUpload from '@/components/BetImageUpload';
import { ShareableBetCard } from '@/components/ShareableBetCard';
import { SwipeableBetCards } from '@/components/SwipeableBetCards';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface Game {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  scores?: {
    home_score: number;
    away_score: number;
  };
  bookmakers?: Array<{
    key: string;
    title: string;
    markets: Array<{
      key: string;
      outcomes: Array<{
        name: string;
        price: number;
        point?: number;
      }>;
    }>;
  }>;
}

interface FriendPick {
  id: string;
  friend_name: string;
  friend_avatar?: string;
  event_name: string;
  selection: string;
  odds: number;
  stake_units: number;
  type: 'tail' | 'fade';
  placed_at: string;
}

interface UserBet {
  id: string;
  sport: string;
  event_name: string;
  market: string;
  selection: string;
  odds: number;
  stake_units: number;
  status: string;
  bet_type?: string;
  notes?: string;
  placed_at: string;
  resolved_at?: string;
  user_id?: string;
}

const MOCK_GAMES: Game[] = [
  {
    id: 'mock-1',
    sport_key: 'americanfootball_nfl',
    sport_title: 'NFL',
    commence_time: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
    home_team: 'San Francisco 49ers',
    away_team: 'Dallas Cowboys',
    bookmakers: [{
      key: 'draftkings',
      title: 'DraftKings',
      markets: [
        {
          key: 'h2h',
          outcomes: [
            { name: 'San Francisco 49ers', price: -165 },
            { name: 'Dallas Cowboys', price: 140 }
          ]
        },
        {
          key: 'spreads',
          outcomes: [
            { name: 'San Francisco 49ers', price: -110, point: -4.0 },
            { name: 'Dallas Cowboys', price: -110, point: 4.0 }
          ]
        },
        {
          key: 'totals',
          outcomes: [
            { name: 'Over', price: -112, point: 47.5 },
            { name: 'Under', price: -108, point: 47.5 }
          ]
        }
      ]
    }]
  },
  {
    id: 'mock-2',
    sport_key: 'basketball_nba',
    sport_title: 'NBA',
    commence_time: new Date(Date.now() + 14400000).toISOString(), // 4 hours from now
    home_team: 'Milwaukee Bucks',
    away_team: 'Brooklyn Nets',
    bookmakers: [{
      key: 'fanduel',
      title: 'FanDuel',
      markets: [
        {
          key: 'h2h',
          outcomes: [
            { name: 'Milwaukee Bucks', price: -195 },
            { name: 'Brooklyn Nets', price: 162 }
          ]
        },
        {
          key: 'spreads',
          outcomes: [
            { name: 'Milwaukee Bucks', price: -108, point: -5.5 },
            { name: 'Brooklyn Nets', price: -112, point: 5.5 }
          ]
        },
        {
          key: 'totals',
          outcomes: [
            { name: 'Over', price: -110, point: 234.5 },
            { name: 'Under', price: -110, point: 234.5 }
          ]
        }
      ]
    }]
  },
  {
    id: 'mock-3',
    sport_key: 'icehockey_nhl',
    sport_title: 'NHL',
    commence_time: new Date(Date.now() + 21600000).toISOString(), // 6 hours from now
    home_team: 'Colorado Avalanche',
    away_team: 'Vegas Golden Knights',
    bookmakers: [{
      key: 'betmgm',
      title: 'BetMGM',
      markets: [
        {
          key: 'h2h',
          outcomes: [
            { name: 'Colorado Avalanche', price: -145 },
            { name: 'Vegas Golden Knights', price: 125 }
          ]
        },
        {
          key: 'spreads',
          outcomes: [
            { name: 'Colorado Avalanche', price: -110, point: -1.5 },
            { name: 'Vegas Golden Knights', price: -110, point: 1.5 }
          ]
        },
        {
          key: 'totals',
          outcomes: [
            { name: 'Over', price: -115, point: 6.5 },
            { name: 'Under', price: -105, point: 6.5 }
          ]
        }
      ]
    }]
  },
  {
    id: 'mock-4',
    sport_key: 'basketball_nba',
    sport_title: 'NBA',
    commence_time: new Date(Date.now() + 28800000).toISOString(), // 8 hours from now
    home_team: 'Phoenix Suns',
    away_team: 'Golden State Warriors',
    bookmakers: [{
      key: 'caesars',
      title: 'Caesars',
      markets: [
        {
          key: 'h2h',
          outcomes: [
            { name: 'Phoenix Suns', price: 115 },
            { name: 'Golden State Warriors', price: -135 }
          ]
        },
        {
          key: 'spreads',
          outcomes: [
            { name: 'Phoenix Suns', price: -110, point: 3.0 },
            { name: 'Golden State Warriors', price: -110, point: -3.0 }
          ]
        },
        {
          key: 'totals',
          outcomes: [
            { name: 'Over', price: -108, point: 227.5 },
            { name: 'Under', price: -112, point: 227.5 }
          ]
        }
      ]
    }]
  },
  {
    id: 'mock-5',
    sport_key: 'americanfootball_nfl',
    sport_title: 'NFL',
    commence_time: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
    home_team: 'Philadelphia Eagles',
    away_team: 'Green Bay Packers',
    bookmakers: [{
      key: 'draftkings',
      title: 'DraftKings',
      markets: [
        {
          key: 'h2h',
          outcomes: [
            { name: 'Philadelphia Eagles', price: -175 },
            { name: 'Green Bay Packers', price: 150 }
          ]
        },
        {
          key: 'spreads',
          outcomes: [
            { name: 'Philadelphia Eagles', price: -112, point: -4.5 },
            { name: 'Green Bay Packers', price: -108, point: 4.5 }
          ]
        },
        {
          key: 'totals',
          outcomes: [
            { name: 'Over', price: -110, point: 49.0 },
            { name: 'Under', price: -110, point: 49.0 }
          ]
        }
      ]
    }]
  },
  {
    id: 'mock-6',
    sport_key: 'basketball_nba',
    sport_title: 'NBA',
    commence_time: new Date(Date.now() + 93600000).toISOString(), // Tomorrow evening
    home_team: 'Miami Heat',
    away_team: 'Chicago Bulls',
    bookmakers: [{
      key: 'fanduel',
      title: 'FanDuel',
      markets: [
        {
          key: 'h2h',
          outcomes: [
            { name: 'Miami Heat', price: -155 },
            { name: 'Chicago Bulls', price: 132 }
          ]
        },
        {
          key: 'spreads',
          outcomes: [
            { name: 'Miami Heat', price: -110, point: -3.5 },
            { name: 'Chicago Bulls', price: -110, point: 3.5 }
          ]
        },
        {
          key: 'totals',
          outcomes: [
            { name: 'Over', price: -112, point: 221.0 },
            { name: 'Under', price: -108, point: 221.0 }
          ]
        }
      ]
    }]
  }
];

export const BetsPage = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const [games, setGames] = useState<Game[]>([]);
  const [friendPicks, setFriendPicks] = useState<FriendPick[]>([]);
  const [userBets, setUserBets] = useState<UserBet[]>([]);
  const [allBets, setAllBets] = useState<UserBet[]>([]);
  const [loading, setLoading] = useState(false);
  const [showBetForm, setShowBetForm] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [updatingBetId, setUpdatingBetId] = useState<string | null>(null);
  const [sharingBet, setSharingBet] = useState<UserBet | null>(null);
  const [selectedBet, setSelectedBet] = useState<{
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: string;
    stake_units: string;
    notes?: string;
  } | null>(null);
  const [betAction, setBetAction] = useState<{
    type: 'real' | 'tail' | 'fade';
    parentBetId?: string;
  }>({ type: 'real' });
  
  // Track stake amounts for each game's bet types
  const [stakeAmounts, setStakeAmounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadGames();
    loadFriendPicks();
    loadUserBets();
    loadAllBets();
  }, [user]);
  
  // Helper to get stake amount for a specific game+bet type
  const getStakeKey = (gameId: string, betType: string) => `${gameId}-${betType}`;
  const getStakeAmount = (gameId: string, betType: string) => {
    const key = getStakeKey(gameId, betType);
    return stakeAmounts[key] || 1; // Default to $1
  };
  const updateStakeAmount = (gameId: string, betType: string, amount: number) => {
    const key = getStakeKey(gameId, betType);
    setStakeAmounts(prev => ({ ...prev, [key]: Math.max(1, amount) })); // Minimum $1
  };

  const loadGames = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-betting-odds', {
        body: { sport: 'upcoming' }
      });

      if (error) {
        console.error('Error loading games:', error);
        setGames([]);
        setLoading(false);
        return;
      }
      
      if (data?.events && data.events.length > 0) {
        // Transform scores from API format [{name, score}] to our format {home_score, away_score}
        const transformedGames = data.events.map((game: any) => {
          if (game.scores && Array.isArray(game.scores) && game.scores.length === 2) {
            // API returns scores as array with 2 entries - match by position or name
            let homeScore, awayScore;
            
            // Try exact match first
            const homeScoreData = game.scores.find((s: any) => s.name === game.home_team);
            const awayScoreData = game.scores.find((s: any) => s.name === game.away_team);
            
            if (homeScoreData && awayScoreData) {
              homeScore = Number(homeScoreData.score);
              awayScore = Number(awayScoreData.score);
            } else {
              // Fallback: assume first entry is away, second is home (common API pattern)
              // This works for most sports APIs when scores array has exactly 2 entries
              awayScore = Number(game.scores[0]?.score);
              homeScore = Number(game.scores[1]?.score);
              
              console.log('[BetsPage] Score fallback for:', game.home_team, 'vs', game.away_team, '- scores:', game.scores);
            }
            
            // Validate that scores are valid numbers (not NaN)
            if (!Number.isNaN(homeScore) && !Number.isNaN(awayScore)) {
              const { scores: _, ...gameWithoutScores } = game;
              return {
                ...gameWithoutScores,
                scores: {
                  home_score: homeScore,
                  away_score: awayScore
                }
              };
            } else {
              console.warn('[BetsPage] Invalid scores for game:', game.home_team, 'vs', game.away_team);
            }
          }
          // No scores or invalid format - explicitly remove scores property to maintain type safety
          const { scores: _, ...gameWithoutScores } = game;
          return gameWithoutScores;
        });
        
        setGames(transformedGames);
      } else {
        setGames([]);
      }
    } catch (error) {
      console.error('Error loading games:', error);
      setGames([]);
    } finally {
      setLoading(false);
    }
  };

  const loadUserBets = async () => {
    if (!user) return;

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
    }
  };

  const loadAllBets = async () => {
    try {
      const { data, error } = await supabase
        .from('bets')
        .select('*')
        .order('placed_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      const bets = (data || []).map(bet => ({
        ...bet,
        notes: bet.notes ?? undefined,
        resolved_at: bet.resolved_at ?? undefined
      }));
      setAllBets(bets);
    } catch (error) {
      console.error('Error loading all bets:', error);
    }
  };

  const handleBetClick = (bet: UserBet) => {
    setSelectedBet({
      sport: bet.sport,
      event_name: bet.event_name,
      market: bet.market,
      selection: bet.selection,
      odds: bet.odds.toString(),
      stake_units: bet.stake_units.toString(),
      notes: bet.notes,
    });
  };

  const loadFriendPicks = async () => {
    if (!user) return;

    try {
      // Get user's friends
      const { data: friendships, error: friendError } = await supabase
        .from('friendships')
        .select('user1_id, user2_id')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      if (friendError) throw friendError;

      const friendIds = friendships?.map(f => 
        f.user1_id === user.id ? f.user2_id : f.user1_id
      ) || [];

      if (friendIds.length === 0) {
        setFriendPicks([]);
        return;
      }

      // Get recent bets from friends with profile data
      const { data: bets, error: betsError } = await supabase
        .from('bets')
        .select('*')
        .in('user_id', friendIds)
        .eq('status', 'pending')
        .order('placed_at', { ascending: false })
        .limit(10);

      if (betsError) throw betsError;

      // Get profiles for the friends
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url')
        .in('user_id', friendIds);

      const profileMap = new Map(
        profiles?.map(p => [p.user_id, p]) || []
      );

      const picks: FriendPick[] = (bets || []).map(bet => {
        const profile = profileMap.get(bet.user_id);
        return {
          id: bet.id,
          friend_name: profile?.display_name || profile?.username || 'Friend',
          friend_avatar: profile?.avatar_url ?? undefined,
          event_name: bet.event_name,
          selection: bet.selection,
          odds: bet.odds,
          stake_units: bet.stake_units,
          type: 'tail', // Default to tail
          placed_at: bet.placed_at,
        };
      });

      setFriendPicks(picks);
    } catch (error) {
      console.error('Error loading friend picks:', error);
    }
  };

  const transformGamesToBetCards = () => {
    const betCards: any[] = [];
    
    // Sort games to show live games first
    const sortedGames = [...games].sort((a, b) => {
      const aLive = isGameLive(a.commence_time);
      const bLive = isGameLive(b.commence_time);
      if (aLive && !bLive) return -1;
      if (!aLive && bLive) return 1;
      return new Date(a.commence_time).getTime() - new Date(b.commence_time).getTime();
    });

    sortedGames.forEach((game) => {
      const bookmaker = game.bookmakers?.[0];
      const h2hMarket = bookmaker?.markets?.find(m => m.key === 'h2h');
      const spreadsMarket = bookmaker?.markets?.find(m => m.key === 'spreads');
      const totalsMarket = bookmaker?.markets?.find(m => m.key === 'totals');
      
      const homeML = h2hMarket?.outcomes?.find(o => o.name === game.home_team);
      const awayML = h2hMarket?.outcomes?.find(o => o.name === game.away_team);
      const homeSpread = spreadsMarket?.outcomes?.find(o => o.name === game.home_team);
      const awaySpread = spreadsMarket?.outcomes?.find(o => o.name === game.away_team);
      const over = totalsMarket?.outcomes?.find(o => o.name === 'Over');
      const under = totalsMarket?.outcomes?.find(o => o.name === 'Under');
      const gameLive = isGameLive(game.commence_time);

      // Moneyline Card
      if (h2hMarket && awayML && homeML) {
        const favoriteTeam = awayML.price < homeML.price ? game.away_team : game.home_team;
        const favoriteOdds = awayML.price < homeML.price ? awayML.price : homeML.price;
        const underdogTeam = awayML.price < homeML.price ? game.home_team : game.away_team;
        const underdogOdds = awayML.price < homeML.price ? homeML.price : awayML.price;

        betCards.push({
          id: `${game.id}-ml`,
          gameId: game.id,
          sport: game.sport_key,
          sportTitle: game.sport_title,
          awayTeam: game.away_team,
          homeTeam: game.home_team,
          commenceTime: game.commence_time,
          betType: 'Moneyline',
          selection: favoriteTeam,
          odds: favoriteOdds,
          description: `Favored to win straight up at ${formatOdds(favoriteOdds)}`,
          alternateSelection: underdogTeam,
          alternateOdds: underdogOdds,
          isLive: gameLive,
          scores: game.scores,
          teamLogo: `https://a.espncdn.com/combiner/i?img=/i/teamlogos/${game.sport_title === 'NFL' ? 'nfl' : game.sport_title === 'NBA' ? 'nba' : game.sport_title === 'NHL' ? 'nhl' : 'mlb'}/500/${favoriteTeam.replace(/\s+/g, '_')}.png&w=80&h=80&transparent=true`
        });
      }

      // Spread Card - Only create if both sides exist with valid points
      if (spreadsMarket && awaySpread && homeSpread && 
          typeof awaySpread.point === 'number' && typeof homeSpread.point === 'number') {
        const isAwayUnderdog = awaySpread.point > 0;
        const underdogTeam = isAwayUnderdog ? game.away_team : game.home_team;
        const underdogSpread = isAwayUnderdog ? awaySpread : homeSpread;
        const favoriteSpread = isAwayUnderdog ? homeSpread : awaySpread;
        const favoriteTeam = isAwayUnderdog ? game.home_team : game.away_team;
        const underdogPoint = underdogSpread.point!; // Type assertion safe due to check above
        const favoritePoint = favoriteSpread.point!; // Type assertion safe due to check above
        const spreadText = underdogPoint > 0 ? `+${underdogPoint}` : underdogPoint;
        const favoriteSpreadText = favoritePoint > 0 ? `+${favoritePoint}` : favoritePoint;

        betCards.push({
          id: `${game.id}-spread`,
          gameId: game.id,
          sport: game.sport_key,
          sportTitle: game.sport_title,
          awayTeam: game.away_team,
          homeTeam: game.home_team,
          commenceTime: game.commence_time,
          betType: 'Spread',
          selection: `${underdogTeam} ${spreadText}`,
          odds: underdogSpread.price,
          description: `Getting ${Math.abs(underdogPoint)} points to stay competitive`,
          alternateSelection: `${favoriteTeam} ${favoriteSpreadText}`,
          alternateOdds: favoriteSpread.price,
          point: underdogPoint,
          isLive: gameLive,
          scores: game.scores,
          teamLogo: `https://a.espncdn.com/combiner/i?img=/i/teamlogos/${game.sport_title === 'NFL' ? 'nfl' : game.sport_title === 'NBA' ? 'nba' : game.sport_title === 'NHL' ? 'nhl' : 'mlb'}/500/${underdogTeam.replace(/\s+/g, '_')}.png&w=80&h=80&transparent=true`
        });
      }

      // Total Card - Only create if both over and under exist
      if (totalsMarket && over && under && over.point != null && under.point != null) {
        const primaryBet = over;
        const primaryBetType = 'OVER';
        const primaryPoint = primaryBet.point;
        const primaryOdds = primaryBet.price;
        const alternateBet = under;
        const alternateBetType = 'UNDER';

        betCards.push({
          id: `${game.id}-total`,
          gameId: game.id,
          sport: game.sport_key,
          sportTitle: game.sport_title,
          awayTeam: game.away_team,
          homeTeam: game.home_team,
          commenceTime: game.commence_time,
          betType: 'Total',
          selection: `${primaryBetType} ${primaryPoint}`,
          odds: primaryOdds,
          description: `Combined score expected to go over the line`,
          alternateSelection: `${alternateBetType} ${alternateBet.point}`,
          alternateOdds: alternateBet.price,
          point: primaryPoint,
          isLive: gameLive,
          scores: game.scores,
        });
      }
    });

    return betCards;
  };

  const handleQuickBet = async (game: Game, selection: string, odds: number, market: string) => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to place bets',
        variant: 'destructive',
      });
      return;
    }

    try {
      console.log('[BetsPage] Creating quick bet...', {
        sport: game.sport_title,
        event: `${game.away_team} @ ${game.home_team}`,
        selection,
        odds,
        market
      });

      // Create bet directly in Supabase
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: game.sport_title,
            event_name: `${game.away_team} @ ${game.home_team}`,
            market,
            selection,
            odds: odds,
            stake_units: 1.0,
            notes: `Quick bet from Games`,
            bet_type: 'real',
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('[BetsPage] Supabase error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        toast({
          title: 'Error',
          description: error.message || 'Failed to place bet. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      console.log('[BetsPage] Quick bet created successfully:', newBet);

      toast({
        title: 'Bet Placed!',
        description: `Successfully placed bet on ${selection}`,
      });

      // Reload bets to show the new one
      loadUserBets();
      loadAllBets();
    } catch (error: any) {
      console.error('[BetsPage] Error creating quick bet:', error);
      toast({
        title: 'Error',
        description: error?.message || 'Failed to place bet. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleSwipeableTail = async (card: any, stake: number) => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to place bets',
        variant: 'destructive',
      });
      throw new Error('Not signed in');
    }

    try {
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: card.sportTitle,
            event_name: `${card.awayTeam} @ ${card.homeTeam}`,
            market: card.betType,
            selection: card.selection,
            odds: card.odds,
            stake_units: stake,
            notes: `Tailed from swipeable cards`,
            bet_type: 'real',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'TAIL Placed! 🔥',
        description: `$${stake} on ${card.selection}`,
      });

      loadUserBets();
      loadAllBets();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.message || 'Failed to place bet',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const handleSwipeableFade = async (card: any, stake: number) => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to place bets',
        variant: 'destructive',
      });
      throw new Error('Not signed in');
    }

    try {
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: card.sportTitle,
            event_name: `${card.awayTeam} @ ${card.homeTeam}`,
            market: card.betType,
            selection: card.alternateSelection,
            odds: card.alternateOdds,
            stake_units: stake,
            notes: `Faded from swipeable cards`,
            bet_type: 'real',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'FADE Placed! ❄️',
        description: `$${stake} on ${card.alternateSelection}`,
      });

      loadUserBets();
      loadAllBets();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error?.message || 'Failed to place bet',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const handleBetSuccess = () => {
    setSelectedBet(null);
    setShowBetForm(false);
    setShowImageUpload(false);
    loadUserBets();
    loadAllBets();
    toast({
      title: "Bet Placed!",
      description: "Your bet has been recorded successfully.",
    });
  };

  const handleBetExtracted = (betDetails: any) => {
    console.log('[BetsPage] Received bet details from OCR:', betDetails);
    setSelectedBet(betDetails);
    setBetAction({ type: 'real' }); // OCR bets are always real bets
    setShowImageUpload(false); // Close upload dialog so bet confirmation can show
  };

  const handleTailBet = () => {
    if (!sharingBet) return;
    
    // TAIL = Copy the same bet (social prediction)
    setSelectedBet({
      sport: sharingBet.sport,
      event_name: sharingBet.event_name,
      market: sharingBet.market,
      selection: sharingBet.selection,
      odds: sharingBet.odds.toString(),
      stake_units: sharingBet.stake_units.toString(),
      notes: `Tailing this pick`
    });
    
    // Track as tail action with parent bet ID
    setBetAction({
      type: 'tail',
      parentBetId: sharingBet.id
    });
    
    setSharingBet(null);
    toast({
      title: "Tailing Bet",
      description: "Review and place your bet",
    });
  };

  const handleFadeBet = () => {
    if (!sharingBet) return;
    
    // FADE = Take the opposite side (social prediction)
    setSelectedBet({
      sport: sharingBet.sport,
      event_name: sharingBet.event_name,
      market: sharingBet.market,
      selection: `Opposite of ${sharingBet.selection}`,
      odds: sharingBet.odds.toString(),
      stake_units: sharingBet.stake_units.toString(),
      notes: `Fading this pick`
    });
    
    // Track as fade action with parent bet ID
    setBetAction({
      type: 'fade',
      parentBetId: sharingBet.id
    });
    
    setSharingBet(null);
    toast({
      title: "Fading Bet",
      description: "Adjust the selection and place your bet",
    });
  };

  const updateBetStatus = async (betId: string, status: 'win' | 'loss' | 'push' | 'pending') => {
    setUpdatingBetId(betId);
    try {
      const updateData: any = { status };
      
      // Only set resolved_at if status is not pending
      if (status !== 'pending') {
        updateData.resolved_at = new Date().toISOString();
      } else {
        updateData.resolved_at = null;
      }

      const { error } = await supabase
        .from('bets')
        .update(updateData)
        .eq('id', betId);

      if (error) throw error;

      toast({
        title: "Bet Updated",
        description: `Bet marked as ${status}`,
      });

      loadUserBets();
      loadAllBets();
    } catch (error) {
      console.error('Error updating bet:', error);
      toast({
        title: "Error",
        description: "Failed to update bet status",
        variant: "destructive",
      });
    } finally {
      setUpdatingBetId(null);
    }
  };

  const deleteBet = async (betId: string) => {
    if (!confirm('Are you sure you want to delete this bet?')) return;
    
    try {
      const { error } = await supabase
        .from('bets')
        .delete()
        .eq('id', betId);

      if (error) throw error;

      toast({
        title: "Bet Deleted",
        description: "Bet has been removed",
      });

      loadUserBets();
      loadAllBets();
    } catch (error) {
      console.error('Error deleting bet:', error);
      toast({
        title: "Error",
        description: "Failed to delete bet",
        variant: "destructive",
      });
    }
  };

  const handleTailFade = (pick: FriendPick, action: 'tail' | 'fade') => {
    const selection = action === 'fade' ? `Fade ${pick.selection}` : pick.selection;
    const odds = action === 'fade' ? '100' : pick.odds.toString();
    
    setSelectedBet({
      sport: 'Various',
      event_name: pick.event_name,
      market: 'ML',
      selection,
      odds,
      stake_units: pick.stake_units.toString(),
    });
    
    // Track as tail/fade action with parent bet ID
    setBetAction({
      type: action,
      parentBetId: pick.id
    });
  };

  const formatOdds = (odds: number) => {
    return odds > 0 ? `+${odds}` : `${odds}`;
  };

  // Calculate potential return from odds (for $1 stake)
  const calculateReturn = (odds: number, stake: number = 1) => {
    if (odds > 0) {
      // Positive odds: profit = stake * (odds/100)
      return stake + (stake * (odds / 100));
    } else {
      // Negative odds: profit = stake * (100/|odds|)
      return stake + (stake * (100 / Math.abs(odds)));
    }
  };

  // Get sport icon component based on sport title
  const getSportIcon = (sportTitle: string) => {
    const sport = sportTitle.toLowerCase();
    const iconProps = { className: "w-6 h-6" };
    
    if (sport.includes('football') || sport.includes('nfl')) return <Footprints {...iconProps} />;
    if (sport.includes('basketball') || sport.includes('nba')) return <Circle {...iconProps} />;
    if (sport.includes('baseball') || sport.includes('mlb')) return <Circle {...iconProps} />;
    if (sport.includes('hockey') || sport.includes('nhl')) return <Disc {...iconProps} />;
    if (sport.includes('soccer') || sport.includes('mls')) return <Circle {...iconProps} />;
    return <Circle {...iconProps} />;
  };

  // Get team logo URL from ESPN CDN
  const getTeamLogo = (teamName: string, sportTitle: string) => {
    const sport = sportTitle.toLowerCase();
    
    // Team name to abbreviation mapping
    const teamAbbreviations: Record<string, string> = {
      // NFL
      'Arizona Cardinals': 'ari', 'Atlanta Falcons': 'atl', 'Baltimore Ravens': 'bal',
      'Buffalo Bills': 'buf', 'Carolina Panthers': 'car', 'Chicago Bears': 'chi',
      'Cincinnati Bengals': 'cin', 'Cleveland Browns': 'cle', 'Dallas Cowboys': 'dal',
      'Denver Broncos': 'den', 'Detroit Lions': 'det', 'Green Bay Packers': 'gb',
      'Houston Texans': 'hou', 'Indianapolis Colts': 'ind', 'Jacksonville Jaguars': 'jax',
      'Kansas City Chiefs': 'kc', 'Las Vegas Raiders': 'lv', 'Los Angeles Chargers': 'lac',
      'Los Angeles Rams': 'lar', 'Miami Dolphins': 'mia', 'Minnesota Vikings': 'min',
      'New England Patriots': 'ne', 'New Orleans Saints': 'no', 'New York Giants': 'nyg',
      'New York Jets': 'nyj', 'Philadelphia Eagles': 'phi', 'Pittsburgh Steelers': 'pit',
      'San Francisco 49ers': 'sf', 'Seattle Seahawks': 'sea', 'Tampa Bay Buccaneers': 'tb',
      'Tennessee Titans': 'ten', 'Washington Commanders': 'wsh',
      // NBA
      'Atlanta Hawks': 'atl', 'Boston Celtics': 'bos', 'Brooklyn Nets': 'bkn',
      'Charlotte Hornets': 'cha', 'Chicago Bulls': 'chi', 'Cleveland Cavaliers': 'cle',
      'Dallas Mavericks': 'dal', 'Denver Nuggets': 'den', 'Detroit Pistons': 'det',
      'Golden State Warriors': 'gs', 'Houston Rockets': 'hou', 'Indiana Pacers': 'ind',
      'Los Angeles Clippers': 'lac', 'Los Angeles Lakers': 'lal', 'Memphis Grizzlies': 'mem',
      'Miami Heat': 'mia', 'Milwaukee Bucks': 'mil', 'Minnesota Timberwolves': 'min',
      'New Orleans Pelicans': 'no', 'New York Knicks': 'ny', 'Oklahoma City Thunder': 'okc',
      'Orlando Magic': 'orl', 'Philadelphia 76ers': 'phi', 'Phoenix Suns': 'phx',
      'Portland Trail Blazers': 'por', 'Sacramento Kings': 'sac', 'San Antonio Spurs': 'sa',
      'Toronto Raptors': 'tor', 'Utah Jazz': 'utah', 'Washington Wizards': 'wsh',
    };

    const abbreviation = teamAbbreviations[teamName] || teamName.toLowerCase().replace(/\s+/g, '');
    
    // Determine sport league
    let league = 'nfl';
    if (sport.includes('basketball') || sport.includes('nba')) league = 'nba';
    else if (sport.includes('baseball') || sport.includes('mlb')) league = 'mlb';
    else if (sport.includes('hockey') || sport.includes('nhl')) league = 'nhl';
    else if (sport.includes('soccer') || sport.includes('mls')) league = 'soccer';
    
    return `https://a.espncdn.com/i/teamlogos/${league}/500/${abbreviation}.png`;
  };

  // Calculate Last 10 record from resolved real bets only
  const calculateLast10Record = () => {
    const resolvedBets = userBets
      .filter(bet => bet.bet_type === 'real' && (bet.status === 'win' || bet.status === 'loss'))
      .slice(0, 10);
    
    const wins = resolvedBets.filter(bet => bet.status === 'win').length;
    const losses = resolvedBets.filter(bet => bet.status === 'loss').length;
    
    return { wins, losses };
  };

  // Calculate win percentage over time (monthly) - real bets only
  const calculateWinPercentageOverTime = () => {
    const resolvedBets = userBets
      .filter(bet => bet.bet_type === 'real' && (bet.status === 'win' || bet.status === 'loss'))
      .sort((a, b) => new Date(a.placed_at).getTime() - new Date(b.placed_at).getTime());

    if (resolvedBets.length === 0) {
      return [];
    }

    // Group bets by month
    const monthlyData: Record<string, { wins: number; total: number }> = {};
    
    resolvedBets.forEach(bet => {
      const date = new Date(bet.placed_at);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = date.toLocaleDateString('en-US', { month: 'short' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { wins: 0, total: 0 };
      }
      
      monthlyData[monthKey].total++;
      if (bet.status === 'win') {
        monthlyData[monthKey].wins++;
      }
    });

    // Convert to array and calculate win percentages
    return Object.entries(monthlyData)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, data]) => {
        const date = new Date(key + '-01');
        const monthLabel = date.toLocaleDateString('en-US', { month: 'short' });
        return {
          month: monthLabel,
          winRate: (data.wins / data.total) * 100
        };
      });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Check if a game is currently live (started but within reasonable game duration)
  const isGameLive = (commenceTime: string) => {
    const date = new Date(commenceTime);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    // Game is live if it started in the last 4 hours (covers most sports)
    return diffMins >= 0 && diffMins <= 240;
  };

  // Format time with live indicator
  const formatGameTime = (commenceTime: string) => {
    if (isGameLive(commenceTime)) {
      return 'LIVE NOW';
    }
    const date = new Date(commenceTime);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 0) {
      return 'In Progress';
    } else if (diffMins < 60) {
      return `Starts in ${diffMins}m`;
    } else if (diffMins < 1440) {
      return `Starts in ${Math.floor(diffMins / 60)}h`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    }
  };

  return (
    <div className="h-full flex flex-col bg-background relative">
      {/* Content */}
      <div className="relative overflow-hidden flex-1">
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
          {/* Manual Bet Form */}
          {showBetForm && (
            <Card>
              <CardHeader>
                <CardTitle>Manual Bet Entry</CardTitle>
              </CardHeader>
              <CardContent>
                <BetForm 
                  onCancel={() => setShowBetForm(false)}
                  onSuccess={() => {
                    setShowBetForm(false);
                    toast({
                      title: "Bet Placed!",
                      description: "Your bet has been recorded.",
                    });
                  }}
                />
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="games" className="w-full" onValueChange={(value) => {
            // Track which tab is active for conditional rendering
            if (typeof window !== 'undefined') {
              const gamesTab = document.querySelector('[data-state="active"][value="games"]');
              const gamesContent = document.getElementById('games-tab-content');
              if (gamesContent) {
                gamesContent.style.display = value === 'games' ? 'block' : 'none';
              }
            }
          }}>
            <TabsList className="grid w-full grid-cols-3 bg-gradient-to-r from-red-500/10 via-purple-500/10 to-blue-500/10 border border-white/20">
              <TabsTrigger 
                value="games"
                className="font-bold data-[state=active]:bg-gradient-to-br data-[state=active]:from-red-500/20 data-[state=active]:via-purple-500/20 data-[state=active]:to-blue-500/20 data-[state=active]:text-white"
              >
                <div className="flex items-center gap-1">
                  Games {games.filter(g => isGameLive(g.commence_time)).length > 0 && (
                    <span className="ml-1 text-red-500 flex items-center gap-1">
                      ({games.filter(g => isGameLive(g.commence_time)).length} <Circle className="w-2 h-2 fill-red-500" />)
                    </span>
                  )}
                </div>
              </TabsTrigger>
              <TabsTrigger 
                value="my-bets"
                className="font-bold data-[state=active]:bg-gradient-to-br data-[state=active]:from-red-500/20 data-[state=active]:via-purple-500/20 data-[state=active]:to-blue-500/20 data-[state=active]:text-white"
              >
                My Bets ({userBets.length})
              </TabsTrigger>
              <TabsTrigger 
                value="friends"
                className="font-bold data-[state=active]:bg-gradient-to-br data-[state=active]:from-red-500/20 data-[state=active]:via-purple-500/20 data-[state=active]:to-blue-500/20 data-[state=active]:text-white"
              >
                Friends ({friendPicks.length})
              </TabsTrigger>
            </TabsList>

            {/* My Bets Tab */}
            <TabsContent value="my-bets" className="space-y-3 mt-4">
              {userBets.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground mb-2">No bets yet</p>
                    <p className="text-sm text-muted-foreground">
                      Place your first bet to get started!
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Dashboard Stats */}
                  <div className="space-y-3">
                    {/* FADE Score Hero Card */}
                    <Card className="bg-gradient-to-br from-red-500/10 via-purple-500/10 to-blue-500/10 border-none">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">FADE Score</p>
                            <div className="flex items-baseline gap-3">
                              <span className="text-4xl font-black bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
                                {(userProfile?.fade_score || 5.0).toFixed(1)}
                              </span>
                              <Badge 
                                variant="outline" 
                                className={`text-sm font-bold ${
                                  (userProfile?.fade_score || 5.0) >= 9.6 ? 'border-yellow-500 text-yellow-500' :
                                  (userProfile?.fade_score || 5.0) >= 8.6 ? 'border-blue-500 text-blue-500' :
                                  (userProfile?.fade_score || 5.0) >= 7.0 ? 'border-red-500 text-red-500' :
                                  (userProfile?.fade_score || 5.0) >= 4.0 ? 'border-muted-foreground text-muted-foreground' :
                                  'border-muted text-muted-foreground'
                                }`}
                              >
                                {(userProfile?.fade_score || 5.0) >= 9.6 ? 'Elite' :
                                 (userProfile?.fade_score || 5.0) >= 8.6 ? 'Sharp' :
                                 (userProfile?.fade_score || 5.0) >= 7.0 ? 'Hot' :
                                 (userProfile?.fade_score || 5.0) >= 4.0 ? 'Active' : 'Cold'}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground mb-1">Last 10</p>
                            <p className="text-lg font-bold">
                              {(() => {
                                const record = calculateLast10Record();
                                return `${record.wins}-${record.losses}`;
                              })()}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Live Bets & True Record */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* Live/Pending Bets */}
                      <Card>
                        <CardContent className="p-4">
                          <p className="text-xs text-muted-foreground mb-2">Live Bets</p>
                          <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-yellow-500">
                              {userBets.filter(b => b.status === 'pending' && b.bet_type === 'real').length}
                            </span>
                            <span className="text-sm text-muted-foreground">pending</span>
                          </div>
                          {userBets.filter(b => b.status === 'pending' && b.bet_type === 'real').length > 0 && (
                            <div className="mt-2 w-full h-1 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full animate-pulse" />
                          )}
                        </CardContent>
                      </Card>

                      {/* True Betting Record */}
                      <Card>
                        <CardContent className="p-4">
                          <p className="text-xs text-muted-foreground mb-2">True Record</p>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-lg font-bold text-green-500">
                              {userBets.filter(b => b.status === 'win' && b.bet_type === 'real').length}
                            </span>
                            <span className="text-muted-foreground">-</span>
                            <span className="text-lg font-bold text-red-500">
                              {userBets.filter(b => b.status === 'loss' && b.bet_type === 'real').length}
                            </span>
                            <span className="text-muted-foreground">-</span>
                            <span className="text-lg font-bold text-muted-foreground">
                              {userBets.filter(b => b.status === 'push' && b.bet_type === 'real').length}
                            </span>
                          </div>
                          {(() => {
                            const realWins = userBets.filter(b => b.status === 'win' && b.bet_type === 'real').length;
                            const realLosses = userBets.filter(b => b.status === 'loss' && b.bet_type === 'real').length;
                            const totalResolved = realWins + realLosses;
                            const winRate = totalResolved > 0 ? (realWins / totalResolved * 100).toFixed(1) : '0.0';
                            return (
                              <p className="text-xs text-muted-foreground mt-1">
                                {winRate}% win rate
                              </p>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    </div>

                    {/* Net Units */}
                    <Card>
                      <CardContent className="p-4">
                        <p className="text-xs text-muted-foreground mb-2">Net Units (Real Bets Only)</p>
                        {(() => {
                          const netUnits = userBets
                            .filter(b => b.bet_type === 'real')
                            .reduce((sum, b) => {
                              if (b.status === 'win') {
                                // American odds: positive odds = stake * (odds/100), negative odds = stake * (100/|odds|)
                                const profit = b.odds > 0 
                                  ? b.stake_units * (b.odds / 100)
                                  : b.stake_units * (100 / Math.abs(b.odds));
                                return sum + profit;
                              } else if (b.status === 'loss') {
                                return sum - b.stake_units;
                              }
                              return sum;
                            }, 0);
                          
                          return (
                            <div className="flex items-baseline gap-2">
                              <span className={`text-3xl font-bold ${netUnits >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {netUnits >= 0 ? '+' : ''}{netUnits.toFixed(1)}u
                              </span>
                              <span className="text-sm text-muted-foreground">
                                from {userBets.filter(b => b.bet_type === 'real').length} real bets
                              </span>
                            </div>
                          );
                        })()}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Bets List - Using ShareableBetCard format */}
                  {userBets.map((bet) => (
                    <div key={bet.id} className="space-y-3">
                      <ShareableBetCard
                        bet={{
                          id: bet.id,
                          sport: bet.sport,
                          event_name: bet.event_name,
                          market: bet.market,
                          selection: bet.selection,
                          odds: bet.odds,
                          stake_units: bet.stake_units,
                          notes: bet.notes,
                          status: bet.status as 'win' | 'loss' | 'push' | 'pending'
                        }}
                        username={userProfile?.display_name || userProfile?.username || 'You'}
                        avatarUrl={userProfile?.avatar_url || undefined}
                        fadeScore={userProfile?.fade_score || 5.0}
                        last10Record={calculateLast10Record()}
                        winPercentageData={calculateWinPercentageOverTime()}
                      />
                      
                      {/* Action buttons below bet card */}
                      <div className="flex gap-2 px-4">
                        {bet.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 text-green-600 hover:bg-green-50 hover:text-green-700"
                              onClick={() => updateBetStatus(bet.id, 'win')}
                              disabled={updatingBetId === bet.id}
                              data-testid="button-mark-win"
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Win
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => updateBetStatus(bet.id, 'loss')}
                              disabled={updatingBetId === bet.id}
                              data-testid="button-mark-loss"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Loss
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={() => updateBetStatus(bet.id, 'push')}
                              disabled={updatingBetId === bet.id}
                              data-testid="button-mark-push"
                            >
                              <Minus className="w-4 h-4 mr-1" />
                              Push
                            </Button>
                          </>
                        )}
                        
                        {bet.status !== 'pending' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1"
                              onClick={() => updateBetStatus(bet.id, 'pending')}
                              disabled={updatingBetId === bet.id}
                              data-testid="button-reset-bet"
                            >
                              <RefreshCw className="w-4 h-4 mr-1" />
                              Reset to Pending
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteBet(bet.id)}
                              data-testid="button-delete-bet"
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </TabsContent>

            {/* Available Games Tab - Placeholder to keep tab working */}
            <TabsContent value="games" className="mt-0">
              {/* Content rendered in absolute positioned div below */}
            </TabsContent>

            {/* Old Games Tab Content - REMOVED AND REPLACED WITH SWIPEABLE CARDS */}
            <TabsContent value="games-old-hidden" className="space-y-3 mt-4 hidden">
              {(
                // Sort games to show live games first
                [...games].sort((a, b) => {
                  const aLive = isGameLive(a.commence_time);
                  const bLive = isGameLive(b.commence_time);
                  if (aLive && !bLive) return -1;
                  if (!aLive && bLive) return 1;
                  return new Date(a.commence_time).getTime() - new Date(b.commence_time).getTime();
                }).map((game) => {
                  const bookmaker = game.bookmakers?.[0];
                  const h2hMarket = bookmaker?.markets?.find(m => m.key === 'h2h');
                  const spreadsMarket = bookmaker?.markets?.find(m => m.key === 'spreads');
                  const totalsMarket = bookmaker?.markets?.find(m => m.key === 'totals');
                  
                  const homeML = h2hMarket?.outcomes?.find(o => o.name === game.home_team);
                  const awayML = h2hMarket?.outcomes?.find(o => o.name === game.away_team);
                  const homeSpread = spreadsMarket?.outcomes?.find(o => o.name === game.home_team);
                  const awaySpread = spreadsMarket?.outcomes?.find(o => o.name === game.away_team);
                  const over = totalsMarket?.outcomes?.find(o => o.name === 'Over');
                  const under = totalsMarket?.outcomes?.find(o => o.name === 'Under');
                  const gameLive = isGameLive(game.commence_time);
                  
                  return (
                    <Card key={game.id} className={`overflow-hidden transition-all ${gameLive ? 'ring-2 ring-red-500 shadow-lg shadow-red-500/20' : ''}`}>
                      <CardContent className="p-3 sm:p-4 space-y-4 sm:space-y-6">
                        {/* Moneyline */}
                        {h2hMarket && awayML && homeML && (() => {
                          const favoriteTeam = awayML.price < homeML.price ? game.away_team : game.home_team;
                          const favoriteOdds = awayML.price < homeML.price ? awayML.price : homeML.price;
                          const underdogTeam = awayML.price < homeML.price ? game.home_team : game.away_team;
                          const underdogOdds = awayML.price < homeML.price ? homeML.price : awayML.price;
                          const stakeAmount = getStakeAmount(game.id, 'moneyline');
                          
                          return (
                            <Accordion type="single" collapsible defaultValue="moneyline" className="w-full">
                              <AccordionItem value="moneyline" className="border-none">
                                <AccordionTrigger className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 hover:from-slate-800/70 hover:to-slate-900/70 rounded-2xl px-3 sm:px-5 py-2 sm:py-3 border border-border/30 backdrop-blur-sm">
                                  <div className="flex items-center justify-between w-full pr-2">
                                    <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                                      <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground whitespace-nowrap">ML</span>
                                      <span className="font-bold text-xs sm:text-sm truncate">
                                        {game.away_team} @ {game.home_team}
                                      </span>
                                    </div>
                                    <span className="text-base sm:text-xl font-black text-blue-400 ml-2 flex-shrink-0">{formatOdds(favoriteOdds)}</span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-0 pt-3">
                                  <div className="space-y-3">
                              {/* Bet Card */}
                              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-2xl p-3 sm:p-5 border border-border/30 backdrop-blur-sm">
                                {/* Header */}
                                <div className="flex items-center justify-between mb-2 sm:mb-3">
                                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider">BET TYPE</span>
                                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider">ODDS</span>
                                </div>
                                
                                {/* Bet Type & Odds */}
                                <div className="flex items-baseline justify-between mb-3 sm:mb-4">
                                  <h3 className="text-lg sm:text-2xl font-black tracking-tight">MONEYLINE</h3>
                                  <span className="text-2xl sm:text-3xl font-black text-blue-400">{formatOdds(favoriteOdds)}</span>
                                </div>
                                
                                <div className="h-px bg-gradient-to-r from-border/50 via-border to-border/50 mb-3 sm:mb-4"></div>
                                
                                {/* Selection Card */}
                                <div className="bg-black/40 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4 border border-border/20">
                                  <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                                      <img 
                                        src={getTeamLogo(favoriteTeam, game.sport_title)} 
                                        alt={favoriteTeam}
                                        className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                                        onError={(e) => {
                                          e.currentTarget.style.display = 'none';
                                          e.currentTarget.parentElement!.innerHTML = `<div class="w-6 h-6">${getSportIcon(game.sport_title)}</div>`;
                                        }}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-sm sm:text-lg truncate">{favoriteTeam}</h4>
                                      <p className="text-[10px] sm:text-xs text-blue-400 mb-1">Favored to win straight up at {formatOdds(favoriteOdds)}</p>
                                      <p className="text-xs sm:text-sm text-muted-foreground">MONEYLINE</p>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Event */}
                                <div className="mb-3 sm:mb-4">
                                  <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">EVENT</p>
                                  <p className="text-xs sm:text-sm font-medium">{game.away_team} @ {game.home_team}</p>
                                  {gameLive && game.scores ? (
                                    <div className="mt-2 flex items-center gap-2 sm:gap-3 p-2 rounded-lg bg-red-500/10 border border-red-500/30">
                                      <span className="text-[10px] sm:text-xs font-bold text-red-500">LIVE SCORE</span>
                                      <span className="text-base sm:text-lg font-black text-foreground">
                                        {game.scores.away_score} - {game.scores.home_score}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="mt-2 text-[10px] sm:text-xs text-muted-foreground">
                                      <p>{new Date(game.commence_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {new Date(game.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</p>
                                    </div>
                                  )}
                                </div>
                                
                                {/* Stake & Return */}
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">STAKE</p>
                                    <div className="flex items-center gap-1 sm:gap-2">
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 sm:h-8 sm:w-8"
                                        onClick={() => updateStakeAmount(game.id, 'moneyline', stakeAmount - 1)}
                                        data-testid={`button-decrease-stake-moneyline-${game.id}`}
                                      >
                                        <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                                      </Button>
                                      <p className="text-lg sm:text-2xl font-black w-12 sm:w-16 text-center">${stakeAmount}</p>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 sm:h-8 sm:w-8"
                                        onClick={() => updateStakeAmount(game.id, 'moneyline', stakeAmount + 1)}
                                        data-testid={`button-increase-stake-moneyline-${game.id}`}
                                      >
                                        <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                                  <div className="text-right">
                                    <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">RETURN</p>
                                    <p className="text-lg sm:text-2xl font-black">${calculateReturn(favoriteOdds, stakeAmount).toFixed(2)}</p>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                <Button
                                  size="lg"
                                  className={`h-12 sm:h-16 bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 hover:from-blue-600 hover:via-purple-600 hover:to-red-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg glow-fade ${gameLive ? 'animate-pulse' : ''}`}
                                  onClick={() => handleQuickBet(game, underdogTeam, underdogOdds, 'Moneyline')}
                                  data-testid={`button-fade-moneyline-${game.id}`}
                                >
                                  <img src={fadeLogoUrl} alt="FADE" className="h-6 sm:h-8 invert brightness-0" />
                                </Button>
                                <Button
                                  size="lg"
                                  className={`h-12 sm:h-16 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 hover:from-red-600 hover:via-purple-600 hover:to-blue-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg glow-fade ${gameLive ? 'animate-pulse' : ''}`}
                                  onClick={() => handleQuickBet(game, favoriteTeam, favoriteOdds, 'Moneyline')}
                                  data-testid={`button-tail-moneyline-${game.id}`}
                                >
                                  <img src={tailButtonUrl} alt="TAIL" className="h-full w-auto px-2 sm:px-4" />
                                </Button>
                              </div>
                              
                              {/* Bet Insights */}
                              <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="insights" className="border-none">
                                  <AccordionTrigger className="bg-slate-800/30 hover:bg-slate-800/50 rounded-xl px-4 py-3 text-sm font-semibold">
                                    <div className="flex items-center gap-2">
                                      <BarChart3 className="w-4 h-4" />
                                      <span>BET INSIGHTS</span>
                                    </div>
                                  </AccordionTrigger>
                                  <AccordionContent className="px-4 pt-3 text-sm text-muted-foreground">
                                    <div className="space-y-2">
                                      <p>• Favorite: {favoriteTeam} ({formatOdds(favoriteOdds)})</p>
                                      <p>• Underdog: {underdogTeam} ({formatOdds(underdogOdds)})</p>
                                      <p>• Potential profit: ${(calculateReturn(favoriteOdds, stakeAmount) - stakeAmount).toFixed(2)}</p>
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              </Accordion>
                            </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          );
                        })()}

                        {/* Spreads */}
                        {spreadsMarket && (awaySpread || homeSpread) && (() => {
                          const isAwayUnderdog = awaySpread && awaySpread.point != null && awaySpread.point > 0;
                          const isHomeUnderdog = homeSpread && homeSpread.point != null && homeSpread.point > 0;
                          
                          const underdogTeam = isAwayUnderdog ? game.away_team : game.home_team;
                          const underdogSpread = isAwayUnderdog ? awaySpread : homeSpread;
                          const favoriteSpread = isAwayUnderdog ? homeSpread : awaySpread;
                          const favoriteTeam = isAwayUnderdog ? game.home_team : game.away_team;
                          const stakeAmount = getStakeAmount(game.id, 'spread');
                          const spreadText = underdogSpread?.point && underdogSpread.point > 0 ? `+${underdogSpread.point}` : underdogSpread?.point;
                          
                          return (
                            <Accordion type="single" collapsible className="w-full">
                              <AccordionItem value="spread" className="border-none">
                                <AccordionTrigger className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 hover:from-slate-800/70 hover:to-slate-900/70 rounded-2xl px-3 sm:px-5 py-2 sm:py-3 border border-border/30 backdrop-blur-sm">
                                  <div className="flex items-center justify-between w-full pr-2">
                                    <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                                      <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground whitespace-nowrap">SPREAD</span>
                                      <span className="font-bold text-xs sm:text-sm truncate">{underdogTeam} will cover {spreadText}</span>
                                    </div>
                                    <span className="text-base sm:text-xl font-black text-blue-400 ml-2 flex-shrink-0">{formatOdds(underdogSpread?.price || 0)}</span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-0 pt-3">
                                  <div className="space-y-3">
                              {/* Bet Card */}
                              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-2xl p-3 sm:p-5 border border-border/30 backdrop-blur-sm">
                                {/* Header */}
                                <div className="flex items-center justify-between mb-2 sm:mb-3">
                                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider">BET TYPE</span>
                                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider">ODDS</span>
                                </div>
                                
                                {/* Bet Type & Odds */}
                                <div className="flex items-baseline justify-between mb-3 sm:mb-4">
                                  <h3 className="text-lg sm:text-2xl font-black tracking-tight">SPREAD</h3>
                                  <span className="text-2xl sm:text-3xl font-black text-blue-400">{formatOdds(underdogSpread?.price || 0)}</span>
                                </div>
                                
                                <div className="h-px bg-gradient-to-r from-border/50 via-border to-border/50 mb-3 sm:mb-4"></div>
                                
                                {/* Selection Card */}
                                <div className="bg-black/40 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4 border border-border/20">
                                  <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                                      <img 
                                        src={getTeamLogo(underdogTeam, game.sport_title)} 
                                        alt={underdogTeam}
                                        className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                                        onError={(e) => {
                                          e.currentTarget.style.display = 'none';
                                          e.currentTarget.parentElement!.innerHTML = `<div class="w-6 h-6">${getSportIcon(game.sport_title)}</div>`;
                                        }}
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-sm sm:text-lg truncate">{underdogTeam}</h4>
                                      <p className="text-[10px] sm:text-xs text-blue-400 mb-1">Getting {Math.abs(underdogSpread?.point || 0)} points to stay competitive</p>
                                      <p className="text-xs sm:text-sm text-muted-foreground">SPREAD {spreadText}</p>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Event */}
                                <div className="mb-3 sm:mb-4">
                                  <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">EVENT</p>
                                  <p className="text-xs sm:text-sm font-medium">{game.away_team} @ {game.home_team}</p>
                                  {gameLive && game.scores ? (
                                    <div className="mt-2 flex items-center gap-2 sm:gap-3 p-2 rounded-lg bg-red-500/10 border border-red-500/30">
                                      <span className="text-[10px] sm:text-xs font-bold text-red-500">LIVE SCORE</span>
                                      <span className="text-base sm:text-lg font-black text-foreground">
                                        {game.scores.away_score} - {game.scores.home_score}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="mt-2 text-[10px] sm:text-xs text-muted-foreground">
                                      <p>{new Date(game.commence_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {new Date(game.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</p>
                                    </div>
                                  )}
                                </div>
                                
                                {/* Stake & Return */}
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">STAKE</p>
                                    <div className="flex items-center gap-1 sm:gap-2">
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 sm:h-8 sm:w-8"
                                        onClick={() => updateStakeAmount(game.id, 'spread', stakeAmount - 1)}
                                        data-testid={`button-decrease-stake-spread-${game.id}`}
                                      >
                                        <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                                      </Button>
                                      <p className="text-lg sm:text-2xl font-black w-12 sm:w-16 text-center">${stakeAmount}</p>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 sm:h-8 sm:w-8"
                                        onClick={() => updateStakeAmount(game.id, 'spread', stakeAmount + 1)}
                                        data-testid={`button-increase-stake-spread-${game.id}`}
                                      >
                                        <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                                  <div className="text-right">
                                    <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">RETURN</p>
                                    <p className="text-lg sm:text-2xl font-black">${calculateReturn(underdogSpread?.price || 0, stakeAmount).toFixed(2)}</p>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                <Button
                                  size="lg"
                                  className={`h-12 sm:h-16 bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 hover:from-blue-600 hover:via-purple-600 hover:to-red-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg glow-fade ${gameLive ? 'animate-pulse' : ''}`}
                                  onClick={() => handleQuickBet(game, `${favoriteTeam} ${favoriteSpread?.point && favoriteSpread.point > 0 ? '+' : ''}${favoriteSpread?.point}`, favoriteSpread?.price || 0, 'Spread')}
                                  data-testid={`button-fade-spread-${game.id}`}
                                >
                                  <img src={fadeLogoUrl} alt="FADE" className="h-6 sm:h-8 invert brightness-0" />
                                </Button>
                                <Button
                                  size="lg"
                                  className={`h-12 sm:h-16 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 hover:from-red-600 hover:via-purple-600 hover:to-blue-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg glow-fade ${gameLive ? 'animate-pulse' : ''}`}
                                  onClick={() => handleQuickBet(game, `${underdogTeam} ${spreadText}`, underdogSpread?.price || 0, 'Spread')}
                                  data-testid={`button-tail-spread-${game.id}`}
                                >
                                  <img src={tailButtonUrl} alt="TAIL" className="h-full w-auto px-2 sm:px-4" />
                                </Button>
                              </div>
                              
                              {/* Bet Insights */}
                              <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="insights" className="border-none">
                                  <AccordionTrigger className="bg-slate-800/30 hover:bg-slate-800/50 rounded-xl px-4 py-3 text-sm font-semibold">
                                    <div className="flex items-center gap-2">
                                      <BarChart3 className="w-4 h-4" />
                                      <span>BET INSIGHTS</span>
                                    </div>
                                  </AccordionTrigger>
                                  <AccordionContent className="px-4 pt-3 text-sm text-muted-foreground">
                                    <div className="space-y-2">
                                      <p>• Underdog: {underdogTeam} {spreadText} ({formatOdds(underdogSpread?.price || 0)})</p>
                                      <p>• Favorite: {favoriteTeam} {favoriteSpread?.point && favoriteSpread.point > 0 ? '+' : ''}{favoriteSpread?.point} ({formatOdds(favoriteSpread?.price || 0)})</p>
                                      <p>• Potential profit: ${(calculateReturn(underdogSpread?.price || 0, stakeAmount) - stakeAmount).toFixed(2)}</p>
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              </Accordion>
                            </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          );
                        })()}

                        {/* Totals */}
                        {totalsMarket && (over || under) && (() => {
                          const stakeAmount = getStakeAmount(game.id, 'totals');
                          const primaryBet = over || under;
                          const primaryBetType = over ? 'OVER' : 'UNDER';
                          const primaryPoint = primaryBet?.point || 0;
                          const primaryOdds = primaryBet?.price || 0;
                          const alternateBet = over ? under : over;
                          const alternateBetType = over ? 'UNDER' : 'OVER';
                          
                          return (
                            <Accordion type="single" collapsible className="w-full">
                              <AccordionItem value="total" className="border-none">
                                <AccordionTrigger className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 hover:from-slate-800/70 hover:to-slate-900/70 rounded-2xl px-3 sm:px-5 py-2 sm:py-3 border border-border/30 backdrop-blur-sm">
                                  <div className="flex items-center justify-between w-full pr-2">
                                    <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                                      <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground whitespace-nowrap">TOTAL</span>
                                      <span className="font-bold text-xs sm:text-sm truncate">
                                        This game will go {primaryBetType === 'OVER' ? 'over' : 'under'} {primaryPoint} points
                                      </span>
                                    </div>
                                    <span className="text-base sm:text-xl font-black text-blue-400 ml-2 flex-shrink-0">{formatOdds(primaryOdds)}</span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-0 pt-3">
                                  <div className="space-y-3">
                              {/* Bet Card */}
                              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-2xl p-3 sm:p-5 border border-border/30 backdrop-blur-sm">
                                {/* Header */}
                                <div className="flex items-center justify-between mb-2 sm:mb-3">
                                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider">BET TYPE</span>
                                  <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider">ODDS</span>
                                </div>
                                
                                {/* Bet Type & Odds */}
                                <div className="flex items-baseline justify-between mb-3 sm:mb-4">
                                  <h3 className="text-lg sm:text-2xl font-black tracking-tight">TOTAL</h3>
                                  <span className="text-2xl sm:text-3xl font-black text-blue-400">{formatOdds(primaryOdds)}</span>
                                </div>
                                
                                <div className="h-px bg-gradient-to-r from-border/50 via-border to-border/50 mb-3 sm:mb-4"></div>
                                
                                {/* Selection Card */}
                                <div className="bg-black/40 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4 border border-border/20">
                                  <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-700/50 flex items-center justify-center text-xl sm:text-2xl flex-shrink-0">
                                      {getSportIcon(game.sport_title)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className="font-bold text-sm sm:text-lg">{primaryBetType} {primaryPoint}</h4>
                                      <p className="text-[10px] sm:text-xs text-blue-400 mb-1">Combined score expected to go {primaryBetType === 'OVER' ? 'over' : 'under'} the line</p>
                                      <p className="text-xs sm:text-sm text-muted-foreground">TOTAL POINTS</p>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Event */}
                                <div className="mb-3 sm:mb-4">
                                  <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">EVENT</p>
                                  <p className="text-xs sm:text-sm font-medium">{game.away_team} @ {game.home_team}</p>
                                  {gameLive && game.scores ? (
                                    <div className="mt-2 flex items-center gap-2 sm:gap-3 p-2 rounded-lg bg-red-500/10 border border-red-500/30">
                                      <span className="text-[10px] sm:text-xs font-bold text-red-500">LIVE SCORE</span>
                                      <span className="text-base sm:text-lg font-black text-foreground">
                                        {game.scores.away_score} - {game.scores.home_score}
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="mt-2 text-[10px] sm:text-xs text-muted-foreground">
                                      <p>{new Date(game.commence_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {new Date(game.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</p>
                                    </div>
                                  )}
                                </div>
                                
                                {/* Stake & Return */}
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">STAKE</p>
                                    <div className="flex items-center gap-1 sm:gap-2">
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 sm:h-8 sm:w-8"
                                        onClick={() => updateStakeAmount(game.id, 'totals', stakeAmount - 1)}
                                        data-testid={`button-decrease-stake-totals-${game.id}`}
                                      >
                                        <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                                      </Button>
                                      <p className="text-lg sm:text-2xl font-black w-12 sm:w-16 text-center">${stakeAmount}</p>
                                      <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-7 w-7 sm:h-8 sm:w-8"
                                        onClick={() => updateStakeAmount(game.id, 'totals', stakeAmount + 1)}
                                        data-testid={`button-increase-stake-totals-${game.id}`}
                                      >
                                        <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                                  <div className="text-right">
                                    <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground tracking-wider mb-1">RETURN</p>
                                    <p className="text-lg sm:text-2xl font-black">${calculateReturn(primaryOdds, stakeAmount).toFixed(2)}</p>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                {alternateBet && (
                                  <Button
                                    size="lg"
                                    className={`h-12 sm:h-16 bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 hover:from-blue-600 hover:via-purple-600 hover:to-red-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg glow-fade ${gameLive ? 'animate-pulse' : ''}`}
                                    onClick={() => handleQuickBet(game, `${game.away_team} vs ${game.home_team} will score ${alternateBetType === 'OVER' ? 'More' : 'Less'} than ${alternateBet.point} points`, alternateBet.price, 'Total')}
                                    data-testid={`button-fade-total-${game.id}`}
                                  >
                                    <img src={fadeLogoUrl} alt="FADE" className="h-6 sm:h-8 invert brightness-0" />
                                  </Button>
                                )}
                                {primaryBet && (
                                  <Button
                                    size="lg"
                                    className={`h-12 sm:h-16 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 hover:from-red-600 hover:via-purple-600 hover:to-blue-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg glow-fade ${gameLive ? 'animate-pulse' : ''}`}
                                    onClick={() => handleQuickBet(game, `${game.away_team} vs ${game.home_team} will score ${primaryBetType === 'OVER' ? 'More' : 'Less'} than ${primaryPoint} points`, primaryOdds, 'Total')}
                                    data-testid={`button-tail-total-${game.id}`}
                                  >
                                    <img src={tailButtonUrl} alt="TAIL" className="h-full w-auto px-2 sm:px-4" />
                                  </Button>
                                )}
                              </div>
                              
                              {/* Bet Insights */}
                              <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value="insights" className="border-none">
                                  <AccordionTrigger className="bg-slate-800/30 hover:bg-slate-800/50 rounded-xl px-4 py-3 text-sm font-semibold">
                                    <div className="flex items-center gap-2">
                                      <BarChart3 className="w-4 h-4" />
                                      <span>BET INSIGHTS</span>
                                    </div>
                                  </AccordionTrigger>
                                  <AccordionContent className="px-4 pt-3 text-sm text-muted-foreground">
                                    <div className="space-y-2">
                                      {over && <p>• Over {over.point} ({formatOdds(over.price)})</p>}
                                      {under && <p>• Under {under.point} ({formatOdds(under.price)})</p>}
                                      <p>• Potential profit: ${(calculateReturn(primaryOdds, stakeAmount) - stakeAmount).toFixed(2)}</p>
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              </Accordion>
                            </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          );
                        })()}

                        {bookmaker && (
                          <div className="text-xs text-muted-foreground pt-2 border-t">
                            via {bookmaker.title}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            {/* Friend Picks Tab */}
            <TabsContent value="friends" className="space-y-3 mt-4">
              {friendPicks.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-muted-foreground mb-2">No friend picks yet</p>
                    <p className="text-sm text-muted-foreground">
                      Add friends to see their recent bets
                    </p>
                  </CardContent>
                </Card>
              ) : (
                friendPicks.map((pick) => (
                  <Card key={pick.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{pick.friend_name}</span>
                            <Badge variant="outline" className="text-xs">
                              {formatOdds(pick.odds)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">
                            {pick.event_name}
                          </p>
                          <p className="font-medium">{pick.selection}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {pick.stake_units} units • {formatTime(pick.placed_at)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleTailFade(pick, 'tail')}
                        >
                          <TrendingUp className="w-4 h-4 mr-1" />
                          Tail
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleTailFade(pick, 'fade')}
                        >
                          <TrendingDown className="w-4 h-4 mr-1" />
                          Fade
                        </Button>
                      </div>
                    </CardContent>
                </Card>
              ))
            )}
            </TabsContent>
          </Tabs>
          </div>
        </ScrollArea>
      </div>
      
      {/* Full-Screen Games Tab Content - Rendered outside ScrollArea */}
      <div 
        id="games-tab-content"
        className="absolute inset-0 bg-background z-50"
        style={{ display: 'none' }}
      >
        <div className="h-full flex flex-col">
          {/* Tab Header */}
          <div className="flex-shrink-0 p-4 pb-0">
            <div className="grid grid-cols-3 gap-2 bg-gradient-to-r from-red-500/10 via-purple-500/10 to-blue-500/10 border border-white/20 rounded-lg p-1">
              <button 
                onClick={() => {
                  document.querySelector<HTMLButtonElement>('[value="games"]')?.click();
                }}
                className="font-bold bg-gradient-to-br from-red-500/20 via-purple-500/20 to-blue-500/20 text-white px-4 py-2 rounded"
              >
                <div className="flex items-center gap-1 justify-center">
                  Games {games.filter(g => isGameLive(g.commence_time)).length > 0 && (
                    <span className="ml-1 text-red-500 flex items-center gap-1">
                      ({games.filter(g => isGameLive(g.commence_time)).length} <Circle className="w-2 h-2 fill-red-500" />)
                    </span>
                  )}
                </div>
              </button>
              <button 
                onClick={() => {
                  document.querySelector<HTMLButtonElement>('[value="my-bets"]')?.click();
                }}
                className="font-bold text-muted-foreground px-4 py-2 rounded"
              >
                My Bets ({userBets.length})
              </button>
              <button 
                onClick={() => {
                  document.querySelector<HTMLButtonElement>('[value="friends"]')?.click();
                }}
                className="font-bold text-muted-foreground px-4 py-2 rounded"
              >
                Friends ({friendPicks.length})
              </button>
            </div>
          </div>
          
          {/* Swipeable Cards */}
          <div className="flex-1 overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-full">
                <RefreshCw className="w-8 h-8 animate-spin mb-2 text-muted-foreground" />
                <p className="text-muted-foreground">Loading games...</p>
              </div>
            ) : games.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <Card className="max-w-md w-full mx-4">
                  <CardContent className="py-8 text-center">
                    <Clock className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground mb-2">No games available</p>
                    <p className="text-sm text-muted-foreground mb-4">Check back soon for upcoming games</p>
                    <Button onClick={loadGames} variant="outline" size="sm" data-testid="button-refresh-games">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Refresh
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : transformGamesToBetCards().length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <Card className="max-w-md w-full mx-4">
                  <CardContent className="py-8 text-center">
                    <Clock className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground mb-2">No betting markets available</p>
                    <p className="text-sm text-muted-foreground mb-4">Odds are being updated</p>
                    <Button onClick={loadGames} variant="outline" size="sm" data-testid="button-refresh-markets">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Refresh
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <SwipeableBetCards
                betCards={transformGamesToBetCards()}
                onTail={handleSwipeableTail}
                onFade={handleSwipeableFade}
              />
            )}
          </div>
        </div>
      </div>

      {/* Bet Confirmation Dialog */}
      {selectedBet && (
        <BetConfirmation
          betDetails={selectedBet}
          betType={betAction.type}
          parentBetId={betAction.parentBetId}
          onCancel={() => {
            setSelectedBet(null);
            setBetAction({ type: 'real' }); // Reset to real bet
          }}
          onSuccess={() => {
            handleBetSuccess();
            setBetAction({ type: 'real' }); // Reset to real bet
          }}
        />
      )}

      {/* Image Upload Dialog */}
      <Dialog open={showImageUpload} onOpenChange={setShowImageUpload}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <BetImageUpload
            onBetExtracted={handleBetExtracted}
            onCancel={() => setShowImageUpload(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Share Bet Dialog */}
      <Dialog open={!!sharingBet} onOpenChange={(open) => !open && setSharingBet(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-6">
          {sharingBet && (
            <ShareableBetCard
              bet={{
                id: sharingBet.id,
                sport: sharingBet.sport,
                event_name: sharingBet.event_name,
                market: sharingBet.market,
                selection: sharingBet.selection,
                odds: sharingBet.odds,
                stake_units: sharingBet.stake_units,
                notes: sharingBet.notes,
                status: sharingBet.status as 'win' | 'loss' | 'push' | 'pending'
              }}
              username={userProfile?.display_name || userProfile?.username || 'Anonymous'}
              avatarUrl={userProfile?.avatar_url || undefined}
              fadeScore={userProfile?.fade_score || 5.0}
              last10Record={calculateLast10Record()}
              winPercentageData={calculateWinPercentageOverTime()}
              onTail={handleTailBet}
              onFade={handleFadeBet}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
