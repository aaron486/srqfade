import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import fadeLogoUrl from '@assets/Fade Black_1761882235365.png';
import tailButtonUrl from '@assets/Firefly_make this say tail 526738_1762073775545.png';
import fadeButtonUrl from '@assets/Fade icon button_1762396837836.png';
import tailIconButtonUrl from '@assets/Tail icon button (1)_1762396862503.png';
import tailFlashLogo from '@assets/Tail icon button_1762484446865.png';
import fadeFlashLogo from '@assets/Fade icon button_1762484446865.png';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BetAnalyticsCard } from '@/components/BetAnalyticsCard';
import { BetOutcomeAnalysis } from '@/components/BetOutcomeAnalysis';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from '@/hooks/use-toast';
import { useBetSettlement } from '@/hooks/useBetSettlement';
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
  Disc,
  ChevronDown,
  ChevronUp,
  SkipForward
} from 'lucide-react';
import { BetForm } from '@/components/BetForm';
import BetConfirmation from '@/components/BetConfirmation';
import BetImageUpload from '@/components/BetImageUpload';
import { ShareableBetCard } from '@/components/ShareableBetCard';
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
  sport: string;
  event_name: string;
  market: string;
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

// Generate authentic sports-betting slang headlines
const generateBetHeadline = (params: {
  teamName: string;
  betType: 'spread_favorite' | 'spread_underdog' | 'moneyline_favorite' | 'moneyline_underdog' | 'over' | 'under';
  point?: number;
  isHome?: boolean;
}): string => {
  const { teamName, betType, point, isHome } = params;
  
  // Extract team nickname/mascot (last word usually)
  const teamParts = teamName.split(' ');
  const nickname = teamParts[teamParts.length - 1];
  const shortName = teamParts.length > 2 ? teamParts.slice(-2).join(' ') : teamName;
  
  const slangTemplates = {
    spread_favorite: [
      `Roll with the ${nickname}${isHome ? ' at Home' : ''}`,
      `Riding ${shortName} Minus the Points`,
      `${nickname} by a Mile`,
      `Backing ${shortName} to Cover`,
      `Lock in ${shortName}${isHome ? ' at the Crib' : ' on the Road'}`,
    ],
    spread_underdog: [
      `Taking the Points with ${shortName}`,
      `Dogs Bark Here — ${nickname} Plus ${point}`,
      `${nickname} Keep It Close`,
      `Sprinkle ${shortName} to Cover`,
      `Underdog Energy with the ${nickname}`,
    ],
    moneyline_favorite: [
      `Backing ${shortName} Straight Up`,
      `Ride the Wave with ${nickname}`,
      `${shortName} Handle Business`,
      `Lock ${nickname} to Win`,
      `Moneyline Magic with ${shortName}`,
    ],
    moneyline_underdog: [
      `Sprinkle the Upset with ${shortName}`,
      `${nickname} Shock the World`,
      `Underdog Energy in ${isHome ? 'Their House' : 'Enemy Territory'}`,
      `${shortName} Pull the Upset`,
      `Believe in ${nickname}`,
    ],
    over: [
      `Points Party Incoming (Over ${point})`,
      `Hammer the Over at ${point}`,
      `Offense Wins Here — Over ${point}`,
      `Scoreboard Lights Up (O ${point})`,
      `Over ${point} Hits Again`,
    ],
    under: [
      `Defense Wins Here (Under ${point})`,
      `Lock the Under at ${point}`,
      `Low-Scoring Battle (U ${point})`,
      `Take Under ${point} to the Bank`,
      `Grind it Out — Under ${point}`,
    ],
  };
  
  const templates = slangTemplates[betType];
  return templates[Math.floor(Math.random() * templates.length)];
};

export const BetsPage = () => {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  const { settleBets } = useBetSettlement();
  const [games, setGames] = useState<Game[]>([]);
  const [currentGameIndex, setCurrentGameIndex] = useState(0);
  const [selectedSport, setSelectedSport] = useState<string>('all');
  const [selectedGameStatus, setSelectedGameStatus] = useState<'all' | 'live' | 'upcoming'>('all');
  const [friendPicks, setFriendPicks] = useState<FriendPick[]>([]);
  const [userBets, setUserBets] = useState<UserBet[]>([]);
  const [allBets, setAllBets] = useState<UserBet[]>([]);
  const [loading, setLoading] = useState(false);
  const [showBetForm, setShowBetForm] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [updatingBetId, setUpdatingBetId] = useState<string | null>(null);
  const [sharingBet, setSharingBet] = useState<UserBet | null>(null);
  const [expandedMarkets, setExpandedMarkets] = useState<Record<string, boolean>>({});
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
  
  // Filter for My Bets tab
  const [betStatusFilter, setBetStatusFilter] = useState<'all' | 'win' | 'loss' | 'pending'>('all');
  
  // Bet settlement state
  const [checkingResults, setCheckingResults] = useState(false);
  
  // Flash animation state (Fire Red for TAIL, Ice Blue for FADE)
  const [flashColor, setFlashColor] = useState<'blue' | 'red' | null>(null);
  
  // Stable headline cache (memoized per game/market/outcome)
  const headlineCache = useRef<Map<string, string>>(new Map());
  
  // Get stable headline for a bet (cached by key)
  const getStableHeadline = (key: string, generator: () => string): string => {
    if (!headlineCache.current.has(key)) {
      headlineCache.current.set(key, generator());
    }
    return headlineCache.current.get(key)!;
  };

  useEffect(() => {
    loadGames();
    loadFriendPicks();
    loadUserBets();
    loadAllBets();
  }, [user]);

  // Auto-refresh live games every 30 seconds
  useEffect(() => {
    // Check if there are any live games
    const hasLiveGames = games.some(game => isGameLive(game.commence_time));
    
    if (!hasLiveGames) return;

    // Set up interval to refresh games
    const interval = setInterval(() => {
      console.log('[BetsPage] Auto-refreshing live game scores...');
      loadGames();
    }, 30000); // 30 seconds

    // Cleanup interval on unmount or when no more live games
    return () => clearInterval(interval);
  }, [games]);
  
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
      // Request games from NFL, NBA, and College Football
      // We'll fetch from multiple sports and combine them
      const sports = ['americanfootball_nfl', 'basketball_nba', 'americanfootball_ncaaf'];
      
      const allGames: any[] = [];
      
      for (const sport of sports) {
        const { data, error } = await supabase.functions.invoke('get-betting-odds', {
          body: { sport }
        });
        
        if (!error && data?.events) {
          allGames.push(...data.events);
        }
      }
      
      const data = { events: allGames };
      const error = allGames.length === 0 ? { message: 'No games found' } : null;

      if (error && allGames.length === 0) {
        console.error('Error loading games:', error);
        setGames([]);
        setLoading(false);
        return;
      }
      
      console.log('[BetsPage] API Response:', { 
        eventsCount: data?.events?.length || 0,
        firstEvent: data?.events?.[0] 
      });

      if (data?.events && data.events.length > 0) {
        // Transform scores from API format [{name, score}] to our format {home_score, away_score}
        const transformedGames = data.events.map((game: any) => {
          // Fix commence_time: Odds API returns Unix timestamps in SECONDS, but JavaScript expects MILLISECONDS
          let fixedCommenceTime = game.commence_time;
          if (typeof game.commence_time === 'number' || (typeof game.commence_time === 'string' && !isNaN(Number(game.commence_time)))) {
            // Convert seconds to milliseconds, then to ISO string
            fixedCommenceTime = new Date(Number(game.commence_time) * 1000).toISOString();
          }
          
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
                commence_time: fixedCommenceTime,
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
          return {
            ...gameWithoutScores,
            commence_time: fixedCommenceTime
          };
        });
        
        setGames(transformedGames);
        console.log('[BetsPage] Loaded', transformedGames.length, 'games');
        
        // Log first few game times for debugging
        const now = new Date();
        console.log('[BetsPage] Current time:', now.toISOString());
        transformedGames.slice(0, 5).forEach((game: any) => {
          const gameDate = new Date(game.commence_time);
          const diffMs = gameDate.getTime() - now.getTime();
          const diffMins = Math.floor(diffMs / 60000);
          const diffHours = Math.floor(diffMins / 60);
          console.log('[Game Time Debug]', {
            teams: `${game.away_team} @ ${game.home_team}`,
            sport: game.sport_title,
            commenceTime: game.commence_time,
            commenceDate: gameDate.toISOString(),
            hoursUntilStart: diffHours,
            minutesUntilStart: diffMins,
            isInPast: diffMins < 0,
            isLive: diffMins < 0 && diffMins >= -240,
            isUpcoming: diffMins > 0
          });
        });
        
        // Summary
        const upcomingCount = transformedGames.filter((g: any) => isGameUpcoming(g.commence_time)).length;
        const liveCount = transformedGames.filter((g: any) => isGameLive(g.commence_time)).length;
        console.log('[BetsPage] Game Summary:', {
          total: transformedGames.length,
          upcoming: upcomingCount,
          live: liveCount,
          pastFinished: transformedGames.length - upcomingCount - liveCount
        });
        
        // Additional debugging for upcoming filter issue
        if (upcomingCount === 0 && transformedGames.length > 0) {
          console.warn('[BetsPage] NO UPCOMING GAMES DETECTED!');
          console.log('[BetsPage] First game raw data:', transformedGames[0]);
          const firstGame = transformedGames[0];
          const gameDate = new Date(firstGame.commence_time);
          const now = new Date();
          console.log('[BetsPage] Timestamp Debug:', {
            rawCommenceTime: firstGame.commence_time,
            parsedDate: gameDate.toISOString(),
            now: now.toISOString(),
            gameTime: gameDate.getTime(),
            nowTime: now.getTime(),
            isInFuture: gameDate.getTime() > now.getTime()
          });
        }
      } else {
        console.log('[BetsPage] No events in response');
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

  const handleCheckResults = async () => {
    setCheckingResults(true);
    try {
      const result = await settleBets(false);
      await loadUserBets(); // Reload bets to show updated results
      if (result.settled > 0) {
        toast({
          title: 'Bets Settled',
          description: `${result.settled} bet(s) have been settled`,
        });
      } else {
        toast({
          title: 'No Updates',
          description: 'All bets are up to date',
        });
      }
    } catch (error) {
      console.error('Settlement error:', error);
      toast({
        title: 'Error',
        description: 'Failed to check results. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCheckingResults(false);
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
          sport: bet.sport,
          event_name: bet.event_name,
          market: bet.market,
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

  const handleQuickBet = async (game: Game, selection: string, odds: number, market: string, betType: 'tail' | 'fade') => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to place bets',
        variant: 'destructive',
      });
      return;
    }

    // Trigger full-screen flash animation (Fire Red for TAIL, Ice Blue for FADE)
    setFlashColor(betType === 'tail' ? 'red' : 'blue');

    try {
      console.log('[BetsPage] Creating quick bet...', {
        sport: game.sport_title,
        event: `${game.away_team} @ ${game.home_team}`,
        selection,
        odds,
        market,
        betType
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
        setFlashColor(null); // Clear flash on error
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

      // Clear flash and navigate to next game after animation completes
      const totalGames = filteredGames.length;
      setTimeout(() => {
        setFlashColor(null);
        if (currentGameIndex < totalGames - 1) {
          setCurrentGameIndex(currentGameIndex + 1);
        }
      }, 800); // 800ms for full flash animation
    } catch (error: any) {
      console.error('[BetsPage] Error creating quick bet:', error);
      setFlashColor(null); // Clear flash on error
      toast({
        title: 'Error',
        description: error?.message || 'Failed to place bet. Please try again.',
        variant: 'destructive',
      });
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

  // Check if a game is upcoming (hasn't started yet)
  const isGameUpcoming = (commenceTime: string) => {
    const date = new Date(commenceTime);
    const now = new Date();
    return date.getTime() > now.getTime();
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

  // Check if a game is completed (not live and not upcoming)
  const isGameCompleted = (commenceTime: string) => {
    if (!commenceTime) return false; // Fallback for games lacking commence_time
    const isLive = isGameLive(commenceTime);
    const isUpcoming = isGameUpcoming(commenceTime);
    return !isLive && !isUpcoming;
  };

  // Get unique sports from games
  const getUniqueSports = () => {
    const sports = games.map(game => game.sport_title);
    return Array.from(new Set(sports)).sort();
  };

  // Filter games by sport and status
  const filteredGames = games.filter(game => {
    // Sport filter
    const matchesSport = selectedSport === 'all' || game.sport_title === selectedSport;
    
    // Status filter - exclude completed games when showing 'all'
    const isLive = isGameLive(game.commence_time);
    const isUpcoming = isGameUpcoming(game.commence_time);
    const isCompleted = isGameCompleted(game.commence_time);
    
    const matchesStatus = selectedGameStatus === 'all' ? !isCompleted :  
                         (selectedGameStatus === 'live' && isLive) ||
                         (selectedGameStatus === 'upcoming' && isUpcoming);
    
    return matchesSport && matchesStatus;
  });

  // Debug: Log filter results
  useEffect(() => {
    if (games.length > 0) {
      const liveCount = games.filter(g => isGameLive(g.commence_time)).length;
      const upcomingCount = games.filter(g => isGameUpcoming(g.commence_time)).length;
      console.log('[BetsPage Filter Debug]', {
        totalGames: games.length,
        liveGames: liveCount,
        upcomingGames: upcomingCount,
        selectedStatus: selectedGameStatus,
        filteredCount: filteredGames.length
      });
      
      // Log first few games for debugging
      if (selectedGameStatus === 'upcoming' && upcomingCount > 0) {
        const upcomingGames = games.filter(g => isGameUpcoming(g.commence_time)).slice(0, 3);
        upcomingGames.forEach(game => {
          const commenceDate = new Date(game.commence_time);
          const now = new Date();
          const diffMins = Math.floor((commenceDate.getTime() - now.getTime()) / 60000);
          console.log('[Upcoming Game]', {
            teams: `${game.away_team} @ ${game.home_team}`,
            commenceTime: game.commence_time,
            minutesUntilStart: diffMins
          });
        });
      }
    }
  }, [games, selectedGameStatus, filteredGames.length]);

  // Reset game index when sport or status filter changes
  useEffect(() => {
    setCurrentGameIndex(0);
  }, [selectedSport, selectedGameStatus]);

  // Bound currentGameIndex when filteredGames changes (e.g., games become completed)
  useEffect(() => {
    if (filteredGames.length > 0 && currentGameIndex >= filteredGames.length) {
      setCurrentGameIndex(filteredGames.length - 1);
    }
  }, [filteredGames.length, currentGameIndex]);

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
    <div className="h-full flex flex-col bg-background">
      {/* Content */}
      <div className="relative flex-1 overflow-y-auto">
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

          <Tabs defaultValue="games" className="w-full">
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
                  {/* Check Results Button */}
                  <div className="flex justify-end">
                    <Button 
                      variant="outline" 
                      onClick={handleCheckResults}
                      disabled={checkingResults}
                      className="gap-2"
                      data-testid="button-check-results"
                    >
                      <RefreshCw className={`w-4 h-4 ${checkingResults ? 'animate-spin' : ''}`} />
                      {checkingResults ? 'Checking...' : 'Check Results'}
                    </Button>
                  </div>

                  {/* Recent Record Summary */}
                  <Card className="bg-gradient-to-br from-fade-fire/5 via-purple-500/5 to-fade-ice/5">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground mb-2">Recent Activity - Click to filter</p>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => setBetStatusFilter(betStatusFilter === 'win' ? 'all' : 'win')}
                              className={`flex items-center gap-2 p-2 rounded-lg hover-elevate active-elevate-2 transition-all ${
                                betStatusFilter === 'win' ? 'bg-green-500/20 ring-2 ring-green-500/50' : ''
                              }`}
                              data-testid="button-filter-wins"
                            >
                              <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                                <Check className="w-5 h-5 text-green-500" />
                              </div>
                              <div>
                                <p className="text-2xl font-black text-green-500">{userBets.filter(b => b.status === 'win').length}</p>
                                <p className="text-xs text-muted-foreground">Wins</p>
                              </div>
                            </button>
                            <button 
                              onClick={() => setBetStatusFilter(betStatusFilter === 'loss' ? 'all' : 'loss')}
                              className={`flex items-center gap-2 p-2 rounded-lg hover-elevate active-elevate-2 transition-all ${
                                betStatusFilter === 'loss' ? 'bg-red-500/20 ring-2 ring-red-500/50' : ''
                              }`}
                              data-testid="button-filter-losses"
                            >
                              <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                <X className="w-5 h-5 text-red-500" />
                              </div>
                              <div>
                                <p className="text-2xl font-black text-red-500">{userBets.filter(b => b.status === 'loss').length}</p>
                                <p className="text-xs text-muted-foreground">Losses</p>
                              </div>
                            </button>
                            <button 
                              onClick={() => setBetStatusFilter(betStatusFilter === 'pending' ? 'all' : 'pending')}
                              className={`flex items-center gap-2 p-2 rounded-lg hover-elevate active-elevate-2 transition-all ${
                                betStatusFilter === 'pending' ? 'bg-blue-500/20 ring-2 ring-blue-500/50' : ''
                              }`}
                              data-testid="button-filter-pending"
                            >
                              <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-muted-foreground" />
                              </div>
                              <div>
                                <p className="text-2xl font-black">{userBets.filter(b => b.status === 'pending').length}</p>
                                <p className="text-xs text-muted-foreground">Pending</p>
                              </div>
                            </button>
                          </div>
                        </div>
                        {userBets.filter(b => b.status === 'win' || b.status === 'loss').length > 0 && (
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground mb-1">Win Rate</p>
                            <p className="text-2xl font-black text-fade-ice">
                              {Math.round((userBets.filter(b => b.status === 'win').length / userBets.filter(b => b.status === 'win' || b.status === 'loss').length) * 100)}%
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Active Filter Indicator */}
                  {betStatusFilter !== 'all' && (
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <p className="text-sm text-muted-foreground">
                        Showing: <span className="font-bold">
                          {betStatusFilter === 'win' && 'Wins only'}
                          {betStatusFilter === 'loss' && 'Losses only'}
                          {betStatusFilter === 'pending' && 'Pending only'}
                        </span>
                      </p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => setBetStatusFilter('all')}
                        data-testid="button-clear-filter"
                      >
                        Show All
                      </Button>
                    </div>
                  )}

                  {/* Bet Cards - Sorted by most recent, filtered by status */}
                  {userBets
                    .filter(bet => betStatusFilter === 'all' || bet.status === betStatusFilter)
                    .length === 0 ? (
                      <Card>
                        <CardContent className="py-8 text-center">
                          <p className="text-muted-foreground">
                            No {betStatusFilter === 'win' ? 'winning' : betStatusFilter === 'loss' ? 'losing' : 'pending'} bets found
                          </p>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => setBetStatusFilter('all')}
                            className="mt-4"
                            data-testid="button-show-all-bets"
                          >
                            Show All Bets
                          </Button>
                        </CardContent>
                      </Card>
                    ) : (
                  userBets
                    .filter(bet => betStatusFilter === 'all' || bet.status === betStatusFilter)
                    .map((bet) => {
                    const isWin = bet.status === 'win';
                    const isLoss = bet.status === 'loss';
                    const isPending = bet.status === 'pending';
                    const isPush = bet.status === 'push';
                    
                    return (
                      <Card 
                        key={bet.id} 
                        data-testid={`card-bet-${bet.id}`}
                        className={
                          isWin ? 'border-l-4 border-l-green-500 bg-green-500/5' :
                          isLoss ? 'border-l-4 border-l-red-500 bg-red-500/5' :
                          isPending ? 'border-l-4 border-l-blue-500/50' :
                          'border-l-4 border-l-yellow-500/50'
                        }
                      >
                        <CardContent className="p-4">
                          {/* Status Banner */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              {isWin && (
                                <div className="flex items-center gap-2">
                                  <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                                    <Check className="w-6 h-6 text-white" data-testid={`icon-win-${bet.id}`} />
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-green-500">WON</p>
                                    <p className="text-xs text-muted-foreground">{bet.sport}</p>
                                  </div>
                                </div>
                              )}
                              {isLoss && (
                                <div className="flex items-center gap-2">
                                  <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center">
                                    <X className="w-6 h-6 text-white" data-testid={`icon-loss-${bet.id}`} />
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-red-500">LOST</p>
                                    <p className="text-xs text-muted-foreground">{bet.sport}</p>
                                  </div>
                                </div>
                              )}
                              {isPending && (
                                <div className="flex items-center gap-2">
                                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                                    <Clock className="w-6 h-6 text-blue-500" data-testid={`icon-pending-${bet.id}`} />
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-blue-500">PENDING</p>
                                    <p className="text-xs text-muted-foreground">{bet.sport}</p>
                                  </div>
                                </div>
                              )}
                              {isPush && (
                                <div className="flex items-center gap-2">
                                  <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                                    <TrendingUp className="w-6 h-6 text-yellow-500" data-testid={`icon-push-${bet.id}`} />
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-yellow-500">PUSH</p>
                                    <p className="text-xs text-muted-foreground">{bet.sport}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                            {bet.bet_type && (
                              <Badge variant="outline" className="text-xs font-bold">
                                {bet.bet_type === 'real' ? 'REAL BET' : bet.bet_type === 'tail' ? 'TAIL' : 'FADE'}
                              </Badge>
                            )}
                          </div>

                          {/* Bet Details */}
                          <div className="space-y-3">
                            <div>
                              <h5 className="font-bold text-base mb-1" data-testid={`text-event-${bet.id}`}>{bet.event_name}</h5>
                              <p className="text-sm font-semibold" data-testid={`text-selection-${bet.id}`}>{bet.selection}</p>
                            </div>

                            <div className="grid grid-cols-3 gap-3 p-3 rounded-lg bg-muted/30">
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">Market</p>
                                <p className="font-bold text-sm">{bet.market}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">Odds</p>
                                <p className="font-bold text-sm">{formatOdds(bet.odds)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">Stake</p>
                                <p className="font-bold text-sm" data-testid={`text-stake-${bet.id}`}>${bet.stake_units}</p>
                              </div>
                            </div>

                            {bet.notes && (
                              <div className="p-2 rounded bg-muted/20">
                                <p className="text-xs text-muted-foreground italic" data-testid={`text-notes-${bet.id}`}>{bet.notes}</p>
                              </div>
                            )}

                            {/* AI Outcome Analysis for Settled Bets */}
                            {(isWin || isLoss) && (
                              <BetOutcomeAnalysis
                                betId={bet.id}
                                eventName={bet.event_name}
                                selection={bet.selection}
                                market={bet.market}
                                odds={bet.odds}
                                status={bet.status as 'win' | 'loss'}
                                sport={bet.sport}
                              />
                            )}

                            <div className="flex items-center justify-between pt-2 border-t">
                              <p className="text-xs text-muted-foreground">
                                {new Date(bet.placed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                              </p>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (updatingBetId === bet.id) {
                                      setUpdatingBetId(null);
                                    } else {
                                      setUpdatingBetId(bet.id);
                                    }
                                  }}
                                  data-testid={`button-update-${bet.id}`}
                                >
                                  {updatingBetId === bet.id ? 'Cancel' : 'Update'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSharingBet(bet)}
                                  data-testid={`button-share-${bet.id}`}
                                >
                                  <Share2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            {updatingBetId === bet.id && (
                              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border-t">
                                <Button
                                  size="sm"
                                  onClick={() => updateBetStatus(bet.id, 'win')}
                                  className="flex-1 bg-green-500 hover:bg-green-600"
                                  data-testid={`button-mark-win-${bet.id}`}
                                >
                                  <Check className="w-4 h-4 mr-1" />
                                  Win
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => updateBetStatus(bet.id, 'loss')}
                                  className="flex-1"
                                  variant="destructive"
                                  data-testid={`button-mark-loss-${bet.id}`}
                                >
                                  <X className="w-4 h-4 mr-1" />
                                  Loss
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => updateBetStatus(bet.id, 'push')}
                                  className="flex-1"
                                  variant="secondary"
                                  data-testid={`button-mark-push-${bet.id}`}
                                >
                                  Push
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                  )}
                </>
              )}
            </TabsContent>

            {/* Available Games Tab */}
            <TabsContent value="games" className="space-y-3 mt-4">
              {/* Filters */}
              {games.length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-muted-foreground">Sport:</label>
                    <Select value={selectedSport} onValueChange={setSelectedSport}>
                      <SelectTrigger className="w-40" data-testid="select-sport-filter">
                        <SelectValue placeholder="All Sports" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Sports</SelectItem>
                        {getUniqueSports().map(sport => (
                          <SelectItem key={sport} value={sport}>
                            {sport}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-muted-foreground">Status:</label>
                    <Select value={selectedGameStatus} onValueChange={(value: 'all' | 'live' | 'upcoming') => setSelectedGameStatus(value)}>
                      <SelectTrigger className="w-40" data-testid="select-status-filter">
                        <SelectValue placeholder="All Games" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Games</SelectItem>
                        <SelectItem value="live">Live Only</SelectItem>
                        <SelectItem value="upcoming">Upcoming Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    {filteredGames.length} {filteredGames.length === 1 ? 'game' : 'games'}
                  </div>
                </div>
              )}

              {loading ? (
                <div className="text-center py-8">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                  <p className="text-muted-foreground">Loading games...</p>
                </div>
              ) : filteredGames.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <Clock className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      {games.length === 0 
                        ? 'No games available' 
                        : selectedGameStatus === 'live'
                        ? 'No live games at this time'
                        : selectedGameStatus === 'upcoming'
                        ? 'No upcoming games scheduled'
                        : `No ${selectedSport === 'all' ? '' : selectedSport + ' '}games available`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {games.length === 0 
                        ? 'Check back later or try refreshing' 
                        : selectedGameStatus === 'upcoming'
                        ? 'All current games are live or have finished. Try "All Games" or check back later.'
                        : ''}
                    </p>
                    <Button onClick={loadGames} variant="outline" size="sm" className="mt-4" data-testid="button-refresh-games">
                      Refresh Games
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Sort games to show live games first */}
                  {[...filteredGames].sort((a, b) => {
                    const aLive = isGameLive(a.commence_time);
                    const bLive = isGameLive(b.commence_time);
                    if (aLive && !bLive) return -1;
                    if (!aLive && bLive) return 1;
                    return new Date(a.commence_time).getTime() - new Date(b.commence_time).getTime();
                  }).slice(currentGameIndex, currentGameIndex + 1).map((game) => {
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
                    <div key={game.id} className="relative space-y-3 animate-in fade-in slide-in-from-right-4 duration-500">
                      {/* Energy Burst Background for Live Games */}
                      {gameLive && (
                        <div 
                          className="absolute inset-0 -z-10 rounded-3xl blur-3xl opacity-40"
                          style={{
                            background: 'radial-gradient(circle at 50% 40%, rgba(255, 12, 0, 0.5), transparent 70%)',
                            animation: 'pulse 2s ease-in-out infinite'
                          }}
                        />
                      )}

                      {/* Premium Glassmorphic Game Card */}
                      <div 
                        className="relative overflow-hidden rounded-3xl border"
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          backdropFilter: 'blur(24px)',
                          borderColor: gameLive ? 'rgba(255, 12, 0, 0.5)' : 'rgba(255, 255, 255, 0.1)',
                          boxShadow: gameLive 
                            ? '0 40px 120px rgba(255, 12, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                            : '0 20px 80px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        {/* Animated Gradient Sheen */}
                        <div 
                          className="absolute inset-0 pointer-events-none opacity-10"
                          style={{
                            background: 'linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.3) 45%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.3) 55%, transparent 100%)',
                            animation: 'shimmer 4s infinite linear',
                            transform: 'translateX(-100%)',
                          }}
                        />

                        <div className="p-4 space-y-4">
                          {/* Compact Game Header */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {/* Compact Team Logos */}
                                <div className="flex items-center gap-2">
                                  <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                                    <img 
                                      src={getTeamLogo(game.away_team, game.sport_title)} 
                                      alt={game.away_team}
                                      className="w-7 h-7 object-contain"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                  <span className="text-white/30 font-black text-sm">VS</span>
                                  <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                                    <img 
                                      src={getTeamLogo(game.home_team, game.sport_title)} 
                                      alt={game.home_team}
                                      className="w-7 h-7 object-contain"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <h3 className="font-bold text-sm text-white tracking-tight leading-tight">
                                    {game.away_team} @ {game.home_team}
                                  </h3>
                                  <p className="text-[10px] text-white/50 uppercase tracking-wider font-medium">
                                    {new Date(game.commence_time).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {new Date(game.commence_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                              {gameLive && (
                                <Badge 
                                  className="bg-gradient-to-r from-fade-fire/30 to-fade-fire/20 text-white border-fade-fire/50 font-bold text-[10px] px-2 py-0.5 backdrop-blur-sm uppercase tracking-wider"
                                  style={{
                                    animation: 'pulse 2s ease-in-out infinite'
                                  }}
                                >
                                  <span className="relative flex h-1.5 w-1.5 mr-1.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fade-fire opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-fade-fire"></span>
                                  </span>
                                  LIVE
                                </Badge>
                              )}
                            </div>

                            {/* Compact Hairline */}
                            <div 
                              className="h-px w-full"
                              style={{
                                background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.3) 0%, rgba(0, 96, 255, 0.3) 100%)'
                              }}
                            />
                          </div>
                          
                          

                          {/* No Markets Available Message */}
                          {(!bookmaker || (!spreadsMarket && !totalsMarket)) && (
                            <div className="p-6 text-center space-y-2">
                              <Clock className="w-12 h-12 mx-auto text-muted-foreground opacity-50" />
                              <p className="text-muted-foreground font-semibold">Betting markets unavailable</p>
                              <p className="text-xs text-muted-foreground">
                                Odds for this game aren't available yet. Check back closer to game time.
                              </p>
                            </div>
                          )}

                          {/* Premium Spread Market */}
                          {spreadsMarket && (awaySpread || homeSpread) && (() => {
                            const isAwayUnderdog = awaySpread && awaySpread.point != null && awaySpread.point > 0;
                            const underdogTeam = isAwayUnderdog ? game.away_team : game.home_team;
                            const underdogSpread = isAwayUnderdog ? awaySpread : homeSpread;
                            const favoriteTeam = isAwayUnderdog ? game.home_team : game.away_team;
                            const favoriteSpread = isAwayUnderdog ? homeSpread : awaySpread;
                            const spreadText = underdogSpread?.point && underdogSpread.point > 0 ? `+${underdogSpread.point}` : underdogSpread?.point;
                            const favoriteSpreadText = favoriteSpread?.point && favoriteSpread.point < 0 ? favoriteSpread.point : favoriteSpread?.point;
                            const stakeAmount = getStakeAmount(game.id, 'spread');
                            
                            // Generate stable betting slang headline (cached with point value)
                            const headlineKey = `${game.id}-spread-${underdogTeam}-${underdogSpread?.point}`;
                            const betHeadline = getStableHeadline(headlineKey, () => 
                              generateBetHeadline({
                                teamName: underdogTeam,
                                betType: 'spread_underdog',
                                point: Math.abs(underdogSpread?.point || 0),
                                isHome: underdogTeam === game.home_team
                              })
                            );
                            
                            return (
                              <div 
                                className="pt-3 border-t"
                                style={{
                                  borderColor: 'rgba(255, 255, 255, 0.1)'
                                }}
                              >
                                {/* Compact Podium */}
                                <div 
                                  className="relative p-4 rounded-2xl overflow-hidden"
                                  style={{
                                    background: 'linear-gradient(145deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4))',
                                    border: '1px solid',
                                    borderImage: 'linear-gradient(135deg, rgba(255, 12, 0, 0.3), rgba(0, 96, 255, 0.3)) 1',
                                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.05)'
                                  }}
                                >
                                  <div className="space-y-3">
                                    {/* Premium Betting Headline with Team Photo */}
                                    <div className="text-center space-y-3 py-2">
                                      {/* Large Team Logo */}
                                      <div className="flex justify-center">
                                        <div 
                                          className="relative w-20 h-20 rounded-full flex items-center justify-center"
                                          style={{
                                            background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.2), rgba(0, 96, 255, 0.2))',
                                            padding: '3px'
                                          }}
                                        >
                                          <div className="w-full h-full rounded-full bg-black/60 backdrop-blur-sm border border-white/10 flex items-center justify-center p-3">
                                            <img 
                                              src={getTeamLogo(underdogTeam, game.sport_title)} 
                                              alt={underdogTeam}
                                              className="w-full h-full object-contain"
                                              onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                              }}
                                            />
                                          </div>
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-2">
                                        <h3 className="text-xl font-black text-white tracking-tight leading-tight">{betHeadline}</h3>
                                        <p className="text-sm text-white/60 uppercase tracking-wider font-bold">
                                          {underdogTeam} {spreadText} • {formatOdds(underdogSpread?.price || 0)}
                                        </p>
                                      </div>
                                    </div>
                                    
                                    {/* AI Analytics */}
                                    <BetAnalyticsCard
                                      gameId={game.id}
                                      sport={game.sport_title}
                                      homeTeam={game.home_team}
                                      awayTeam={game.away_team}
                                      market={{
                                        type: 'spread',
                                        selection: `${underdogTeam} ${spreadText}`,
                                        odds: underdogSpread?.price || 0,
                                        point: underdogSpread?.point
                                      }}
                                    />

                                    {/* Compact Stake & Payout Grid */}
                                    <div className="grid grid-cols-2 gap-2">
                                      {/* Stake Control */}
                                      <div 
                                        className="flex items-center justify-center gap-2 p-2 rounded-full"
                                        style={{
                                          background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.15), rgba(0, 96, 255, 0.15))',
                                          border: '1px solid rgba(255, 255, 255, 0.2)',
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
                                        }}
                                      >
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => updateStakeAmount(game.id, 'spread', Math.max(1, stakeAmount - 1))}
                                          className="h-6 w-6 rounded-full bg-white/10 hover:bg-white/20"
                                          data-testid={`button-decrease-stake-spread-${game.id}`}
                                        >
                                          <Minus className="w-3 h-3 text-white" />
                                        </Button>
                                        <span className="text-base font-black text-white min-w-[60px] text-center">${stakeAmount}</span>
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => updateStakeAmount(game.id, 'spread', stakeAmount + 1)}
                                          className="h-6 w-6 rounded-full bg-white/10 hover:bg-white/20"
                                          data-testid={`button-increase-stake-spread-${game.id}`}
                                        >
                                          <Plus className="w-3 h-3 text-white" />
                                        </Button>
                                      </div>

                                      {/* Compact Payout */}
                                      <div 
                                        className="p-2 rounded-xl flex items-center justify-between"
                                        style={{
                                          background: 'linear-gradient(135deg, rgba(0, 96, 255, 0.1), rgba(0, 96, 255, 0.05))',
                                          border: '1px solid rgba(0, 96, 255, 0.3)'
                                        }}
                                      >
                                        <span className="text-[10px] text-white/60 uppercase tracking-wide font-medium">Payout</span>
                                        <span className="text-sm font-black text-fade-ice">${calculateReturn(underdogSpread?.price || 0, stakeAmount).toFixed(2)}</span>
                                      </div>
                                    </div>

                                    {/* Compact Action Buttons */}
                                    <div className="grid grid-cols-2 gap-2">
                                      <Button
                                        size="default"
                                        className="h-12 p-0 overflow-hidden rounded-xl ring-1 ring-white/10 hover:ring-white/30 transition-all hover:scale-105"
                                        onClick={() => handleQuickBet(game, `${favoriteTeam} ${favoriteSpreadText}`, favoriteSpread?.price || 0, `Spread ${favoriteSpreadText}`, 'fade')}
                                        data-testid={`button-fade-spread-${game.id}`}
                                      >
                                        <img src={fadeButtonUrl} alt="FADE" className="h-full w-full object-cover" />
                                      </Button>
                                      <Button
                                        size="default"
                                        className="h-12 p-0 overflow-hidden rounded-xl ring-1 ring-white/10 hover:ring-white/30 transition-all hover:scale-105"
                                        onClick={() => handleQuickBet(game, `${underdogTeam} ${spreadText}`, underdogSpread?.price || 0, `Spread ${spreadText}`, 'tail')}
                                        data-testid={`button-tail-spread-${game.id}`}
                                      >
                                        <img src={tailIconButtonUrl} alt="TAIL" className="h-full w-full object-cover" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Premium Totals Market */}
                          {totalsMarket && (over || under) && (() => {
                            const stakeAmount = getStakeAmount(game.id, 'totals');
                            const primaryBet = over || under;
                            const primaryBetType = over ? 'Over' : 'Under';
                            const primaryPoint = primaryBet?.point || 0;
                            const primaryOdds = primaryBet?.price || 0;
                            const oppositeBet = over ? under : over;
                            const oppositeBetType = over ? 'Under' : 'Over';
                            const oppositePoint = oppositeBet?.point || 0;
                            const oppositeOdds = oppositeBet?.price || 0;
                            const marketKey = `${game.id}-totals`;
                            const isExpanded = expandedMarkets[marketKey] ?? false;
                            
                            // Generate stable betting slang headline for totals (cached with point value)
                            const totalsHeadlineKey = `${game.id}-totals-${primaryBetType}-${primaryPoint}`;
                            const totalsHeadline = getStableHeadline(totalsHeadlineKey, () =>
                              generateBetHeadline({
                                teamName: game.home_team,
                                betType: primaryBetType.toLowerCase() as 'over' | 'under',
                                point: primaryPoint
                              })
                            );
                            
                            return (
                              <div 
                                className="pt-3 border-t"
                                style={{
                                  borderColor: 'rgba(255, 255, 255, 0.1)'
                                }}
                              >
                                {/* Compact Collapsible Header */}
                                <button
                                  className="w-full flex items-center justify-between hover:opacity-80 transition-opacity p-1 -m-1 rounded-xl"
                                  onClick={() => setExpandedMarkets(prev => ({ ...prev, [marketKey]: !prev[marketKey] }))}
                                  data-testid={`button-toggle-totals-${game.id}`}
                                >
                                  <span className="text-sm font-bold text-white/70">{totalsHeadline}</span>
                                  {isExpanded ? 
                                    <ChevronUp className="w-4 h-4 text-white/60" /> : 
                                    <ChevronDown className="w-4 h-4 text-white/60" />
                                  }
                                </button>
                                
                                {isExpanded && (
                                <div 
                                  className="relative p-4 rounded-2xl overflow-hidden mt-3"
                                  style={{
                                    background: 'linear-gradient(145deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4))',
                                    border: '1px solid',
                                    borderImage: 'linear-gradient(135deg, rgba(255, 12, 0, 0.3), rgba(0, 96, 255, 0.3)) 1',
                                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.05)'
                                  }}
                                >
                                  <div className="space-y-3">
                                    {/* Premium Betting Headline with Sport Icon */}
                                    <div className="text-center space-y-3 py-2">
                                      {/* Large Sport Icon */}
                                      <div className="flex justify-center">
                                        <div 
                                          className="relative w-20 h-20 rounded-full flex items-center justify-center"
                                          style={{
                                            background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.2), rgba(0, 96, 255, 0.2))',
                                            padding: '3px'
                                          }}
                                        >
                                          <div className="w-full h-full rounded-full bg-black/60 backdrop-blur-sm border border-white/10 flex items-center justify-center text-4xl">
                                            {getSportIcon(game.sport_title)}
                                          </div>
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-2">
                                        <h3 className="text-xl font-black text-white tracking-tight leading-tight">{totalsHeadline}</h3>
                                        <p className="text-sm text-white/60 uppercase tracking-wider font-bold">
                                          {primaryBetType} {primaryPoint} • {formatOdds(primaryOdds)}
                                        </p>
                                      </div>
                                    </div>
                                    
                                    {/* AI Analytics */}
                                    <BetAnalyticsCard
                                      gameId={game.id}
                                      sport={game.sport_title}
                                      homeTeam={game.home_team}
                                      awayTeam={game.away_team}
                                      market={{
                                        type: 'totals',
                                        selection: `${primaryBetType} ${primaryPoint}`,
                                        odds: primaryOdds,
                                        point: primaryPoint
                                      }}
                                    />

                                    {/* Compact 2-Column Grid: Stake + Payout */}
                                    <div className="grid grid-cols-2 gap-3">
                                      {/* Stake Control */}
                                      <div 
                                        className="flex items-center justify-center gap-2 p-2 rounded-full"
                                        style={{
                                          background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.15), rgba(0, 96, 255, 0.15))',
                                          border: '1px solid rgba(255, 255, 255, 0.2)',
                                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)'
                                        }}
                                      >
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => updateStakeAmount(game.id, 'totals', Math.max(1, stakeAmount - 1))}
                                          className="h-6 w-6 rounded-full bg-white/10 hover:bg-white/20"
                                          data-testid={`button-decrease-stake-totals-${game.id}`}
                                        >
                                          <Minus className="w-3 h-3 text-white" />
                                        </Button>
                                        <span className="text-base font-black text-white min-w-[60px] text-center">${stakeAmount}</span>
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          onClick={() => updateStakeAmount(game.id, 'totals', stakeAmount + 1)}
                                          className="h-6 w-6 rounded-full bg-white/10 hover:bg-white/20"
                                          data-testid={`button-increase-stake-totals-${game.id}`}
                                        >
                                          <Plus className="w-3 h-3 text-white" />
                                        </Button>
                                      </div>

                                      {/* Payout Display */}
                                      <div 
                                        className="p-2 rounded-xl flex flex-col justify-center"
                                        style={{
                                          background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.1), rgba(255, 12, 0, 0.05))',
                                          border: '1px solid rgba(255, 12, 0, 0.3)'
                                        }}
                                      >
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="text-white/60 uppercase tracking-wide font-medium">Win</span>
                                          <span className="font-black text-fade-fire">${calculateReturn(primaryOdds, stakeAmount).toFixed(2)}</span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Compact Action Buttons */}
                                    <div className="grid grid-cols-2 gap-3">
                                      <Button
                                        size="default"
                                        className="h-12 p-0 overflow-hidden rounded-xl ring-2 ring-white/10 hover:ring-white/30 transition-all hover:scale-105"
                                        onClick={() => handleQuickBet(game, `${oppositeBetType} ${oppositePoint}`, oppositeOdds, `Total ${oppositeBetType} ${oppositePoint}`, 'fade')}
                                        data-testid={`button-fade-totals-${game.id}`}
                                      >
                                        <img src={fadeButtonUrl} alt="FADE" className="h-full w-full object-cover" />
                                      </Button>
                                      <Button
                                        size="default"
                                        className="h-12 p-0 overflow-hidden rounded-xl ring-2 ring-white/10 hover:ring-white/30 transition-all hover:scale-105"
                                        onClick={() => handleQuickBet(game, `${primaryBetType} ${primaryPoint}`, primaryOdds, `Total ${primaryBetType} ${primaryPoint}`, 'tail')}
                                        data-testid={`button-tail-totals-${game.id}`}
                                      >
                                        <img src={tailIconButtonUrl} alt="TAIL" className="h-full w-full object-cover" />
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Compact Footer */}
                          <div 
                            className="pt-3 border-t flex items-center justify-between"
                            style={{
                              borderColor: 'rgba(255, 255, 255, 0.1)'
                            }}
                          >
                            {bookmaker && (
                              <span className="text-[10px] text-white/40 uppercase tracking-wider font-medium">
                                via {bookmaker.title}
                              </span>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setCurrentGameIndex(Math.min(filteredGames.length - 1, currentGameIndex + 1))}
                              disabled={currentGameIndex === filteredGames.length - 1}
                              className="text-[10px] text-white/60 hover:text-white h-6 px-2"
                              data-testid="button-skip-game"
                            >
                              Skip <SkipForward className="w-3 h-3 ml-1" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    
                    <div className="space-y-3 pt-2">
                      
                      {/* Navigation Controls */}
                      <div className="flex items-center justify-between gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentGameIndex(Math.max(0, currentGameIndex - 1))}
                          disabled={currentGameIndex === 0}
                          data-testid="button-prev-game"
                        >
                          Previous
                        </Button>
                        <div className="text-xs text-muted-foreground">
                          Game {currentGameIndex + 1} of {filteredGames.length}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentGameIndex(Math.min(filteredGames.length - 1, currentGameIndex + 1))}
                          disabled={currentGameIndex === filteredGames.length - 1}
                          data-testid="button-next-game"
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                    </div>
                  );
                })}
                </>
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
                  <div 
                    key={pick.id} 
                    className="relative animate-in fade-in slide-in-from-bottom-4 duration-500"
                    data-testid={`card-friend-pick-${pick.id}`}
                  >
                    {/* Premium Glassmorphic Friend Pick Card */}
                    <div 
                      className="relative overflow-hidden rounded-3xl border transition-all duration-300 hover:scale-[1.02]"
                      style={{
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(24px)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        boxShadow: '0 20px 80px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      {/* Shimmer Effect */}
                      <div 
                        className="absolute inset-0 pointer-events-none opacity-10"
                        style={{
                          background: 'linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.3) 45%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.3) 55%, transparent 100%)',
                          animation: 'shimmer 5s infinite linear',
                          transform: 'translateX(-100%)',
                        }}
                      />

                      <div className="p-6 space-y-5">
                        {/* Social Header with Premium Avatar */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div 
                              className="relative"
                              style={{
                                background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.3), rgba(0, 96, 255, 0.3))',
                                padding: '2px',
                                borderRadius: '50%',
                              }}
                            >
                              <Avatar className="h-12 w-12 border-2 border-black">
                                <AvatarImage src={pick.friend_avatar} />
                                <AvatarFallback className="bg-gradient-to-br from-fade-ice to-fade-fire text-white font-bold">
                                  {pick.friend_name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                            <div>
                              <h3 className="font-bold text-base text-white tracking-tight">{pick.friend_name}</h3>
                              <p className="text-xs text-white/50 uppercase tracking-wider font-medium">
                                {new Date(pick.placed_at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • {new Date(pick.placed_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                          <Badge className="bg-white/10 text-white/80 border-white/20 font-bold text-xs px-3 py-1 uppercase tracking-wider">
                            Pending
                          </Badge>
                        </div>

                        {/* Gradient Hairline */}
                        <div 
                          className="h-px w-full"
                          style={{
                            background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.3) 0%, rgba(0, 96, 255, 0.3) 100%)'
                          }}
                        />

                        {/* Event Display */}
                        <div 
                          className="p-3 rounded-xl"
                          style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)'
                          }}
                        >
                          <p className="text-xs text-white/40 uppercase tracking-wider font-medium mb-1">{pick.sport}</p>
                          <p className="font-bold text-white">{pick.event_name}</p>
                        </div>

                        {/* Premium Market Section */}
                        <div 
                          className="pt-4 border-t space-y-4"
                          style={{
                            borderColor: 'rgba(255, 255, 255, 0.1)'
                          }}
                        >
                          {/* Market Header */}
                          <div className="flex items-center justify-between">
                            <Badge 
                              className="bg-gradient-to-r from-fade-ice/20 to-fade-ice/10 text-fade-ice border-fade-ice/30 font-bold text-xs px-3 py-1 uppercase tracking-wider"
                            >
                              {pick.market}
                            </Badge>
                            <span 
                              className="text-3xl font-black tracking-tight"
                              style={{
                                background: 'linear-gradient(135deg, #0060FF 0%, #4A9FFF 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                filter: 'drop-shadow(0 0 12px rgba(0, 96, 255, 0.5))'
                              }}
                            >
                              {formatOdds(pick.odds)}
                            </span>
                          </div>
                          
                          {/* Dark Podium */}
                          <div 
                            className="p-5 rounded-2xl space-y-4"
                            style={{
                              background: 'linear-gradient(145deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4))',
                              border: '1px solid',
                              borderImage: 'linear-gradient(135deg, rgba(255, 12, 0, 0.3), rgba(0, 96, 255, 0.3)) 1',
                              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.05)'
                            }}
                          >
                            {/* Selection */}
                            <div className="flex items-center gap-3">
                              <div 
                                className="relative"
                                style={{
                                  background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.2), rgba(0, 96, 255, 0.2))',
                                  padding: '1px',
                                  borderRadius: '50%',
                                }}
                              >
                                <Avatar className="h-9 w-9 border border-black">
                                  <AvatarImage src={pick.friend_avatar} />
                                  <AvatarFallback className="bg-gradient-to-br from-fade-ice to-fade-fire text-white text-xs font-bold">
                                    {pick.friend_name.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                              </div>
                              <div>
                                <p className="font-bold text-white tracking-tight">{pick.selection}</p>
                                <p className="text-xs text-white/40 uppercase tracking-wider font-medium">
                                  {pick.friend_name}'s pick
                                </p>
                              </div>
                            </div>
                            
                            {/* Stake Info */}
                            <div 
                              className="p-3 rounded-xl space-y-2"
                              style={{
                                background: 'linear-gradient(135deg, rgba(0, 96, 255, 0.1), rgba(0, 96, 255, 0.05))',
                                border: '1px solid rgba(0, 96, 255, 0.3)'
                              }}
                            >
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-white/60 uppercase tracking-wide font-medium">Stake</span>
                                <span className="font-black text-white">${pick.stake_units}</span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-white/60 uppercase tracking-wide font-medium">Potential Win</span>
                                <span className="font-black text-green-400">+${(calculateReturn(pick.odds, pick.stake_units) - pick.stake_units).toFixed(2)}</span>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-2 gap-3">
                              <Button
                                size="lg"
                                className="h-14 p-0 overflow-hidden rounded-2xl ring-2 ring-white/10 hover:ring-white/30 transition-all hover:scale-105"
                                onClick={() => handleTailFade(pick, 'tail')}
                                data-testid={`button-tail-${pick.id}`}
                              >
                                <img src={tailIconButtonUrl} alt="TAIL" className="h-full w-full object-cover" />
                              </Button>
                              <Button
                                size="lg"
                                className="h-14 p-0 overflow-hidden rounded-2xl ring-2 ring-white/10 hover:ring-white/30 transition-all hover:scale-105"
                                onClick={() => handleTailFade(pick, 'fade')}
                                data-testid={`button-fade-${pick.id}`}
                              >
                                <img src={fadeButtonUrl} alt="FADE" className="h-full w-full object-cover" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>
          </Tabs>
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

      {/* Full-Screen Flash Animation with Logo */}
      {flashColor && (
        <div 
          className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center"
          style={{
            background: flashColor === 'blue' 
              ? 'rgba(0, 96, 255, 0.85)'  // FADE Ice Blue #0060FF
              : 'rgba(255, 12, 0, 0.85)',  // FADE Fire Red #FF0C00
            animation: 'flash 800ms ease-in-out'
          }}
        >
          {/* Animated Logo */}
          <div className="relative">
            {/* Glow effect behind logo */}
            <div 
              className="absolute inset-0 blur-3xl"
              style={{
                background: 'white',
                opacity: 0.4,
                animation: 'pulse-glow 800ms ease-in-out'
              }}
            />
            
            {/* Logo Image */}
            <img 
              src={flashColor === 'blue' ? fadeFlashLogo : tailFlashLogo}
              alt={flashColor === 'blue' ? 'FADE' : 'TAIL'}
              className="relative"
              style={{
                width: '70vw',
                maxWidth: '600px',
                height: 'auto',
                filter: 'drop-shadow(0 0 40px rgba(255,255,255,0.6))',
                animation: 'text-pop 800ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            />
            
            {/* Particle burst effect */}
            <div className="absolute inset-0 flex items-center justify-center">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-4 h-4 rounded-full bg-white"
                  style={{
                    animation: `particle-burst 800ms ease-out forwards`,
                    animationDelay: `${i * 20}ms`,
                    transform: `rotate(${i * 30}deg) translateY(0)`,
                    opacity: 0
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
