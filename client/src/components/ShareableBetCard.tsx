import { useRef, useState, useEffect } from 'react';
import { motion, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { TrendingUp, TrendingDown, ChevronDown, ChevronLeft, ChevronRight, Info, BarChart3, Share2, Copy, MessageCircle, Send, Trophy, Medal, Award, Image as ImageIcon, Loader2, Target, TrendingUpIcon, Snowflake, Flame, DollarSign, Zap, Star, ArrowUp, User, Edit2, Check, X, Sparkles } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { getFadeRanking, formatFadeScore } from '@/lib/fadeScore';
import { getFadeScoreColors, getFadeScoreAnimationClass } from '@/lib/fadeScoreColors';
import { calculateLikelihoodToCash, getLikelihoodColors, getConfidenceLabel, generateLikelihoodSynopsis } from '@/lib/likelihoodToCash';
import fadeLogo from '@assets/Fade Black_1761882235365.png';
import fadeButtonUrl from '@assets/Fade icon button_1762396837836.png';
import tailIconButtonUrl from '@assets/Tail icon button (1)_1762396862503.png';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { generateCardImage } from '@/lib/cardImageGenerator';
import { useAutoGenerateCardImage } from '@/hooks/useAutoGenerateCardImage';

// Premium Animation Utilities
const useCountUp = (end: number, duration: number = 1000) => {
  const [count, setCount] = useState(0);
  const springValue = useSpring(0, { stiffness: 75, damping: 15 });
  
  useEffect(() => {
    springValue.set(end);
    const unsubscribe = springValue.on('change', (latest) => {
      setCount(Math.floor(latest));
    });
    return () => unsubscribe();
  }, [end, springValue]);
  
  return count;
};

// Momentum Indicators - Check most specific conditions first
const getMomentumIndicator = (last10Record?: { wins: number; losses: number }) => {
  if (!last10Record) return null;
  
  const { wins, losses } = last10Record;
  const totalGames = wins + losses;
  if (totalGames === 0) return null;
  
  const winRate = wins / totalGames;
  
  // Winning Streak (7+ wins) - Most elite tier, check first
  if (wins >= 7) {
    return {
      type: 'streak',
      icon: Zap,
      label: `${wins} WIN STREAK`,
      color: 'text-yellow-400',
      glow: 'shadow-[0_0_40px_rgba(250,204,21,0.6)]',
      bgGradient: 'from-yellow-400/30 to-orange-400/20',
    };
  }
  
  // Hot Hand (60%+ win rate OR 6+ wins)
  if (winRate >= 0.6 || wins >= 6) {
    return {
      type: 'hot',
      icon: Flame,
      label: 'HOT HAND',
      color: 'text-fade-fire',
      glow: 'shadow-[0_0_40px_rgba(255,12,0,0.6)]',
      bgGradient: 'from-fade-fire/30 to-orange-500/20',
    };
  }
  
  // Rising Star (50%+ win rate, positive momentum)
  if (winRate >= 0.5) {
    return {
      type: 'rising',
      icon: Star,
      label: 'ON THE RISE',
      color: 'text-fade-ice',
      glow: 'shadow-[0_0_40px_rgba(0,96,255,0.6)]',
      bgGradient: 'from-fade-ice/30 to-blue-400/20',
    };
  }
  
  return null;
};

interface WinPercentageData {
  month: string;
  winRate: number;
}

interface ShareableBetCardProps {
  bet: {
    id?: string;
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: number;
    stake_units: number;
    notes?: string;
    card_image_url?: string | null;
    status?: 'pending' | 'win' | 'loss' | 'push';
    bet_type?: 'real' | 'tail' | 'fade';
  };
  bets?: Array<{
    id?: string;
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: number;
    stake_units: number;
    notes?: string;
    card_image_url?: string | null;
    status?: 'pending' | 'win' | 'loss' | 'push';
  }>;
  username?: string;
  avatarUrl?: string;
  fadeScore?: number;
  userRank?: number;
  friendRank?: number;
  totalFriends?: number;
  evValue?: number;
  last10Record?: { wins: number; losses: number };
  last10Bets?: Array<{ status: 'win' | 'loss' | 'push'; odds: number }>;
  fadeScoreHistory?: Array<{ date: string; score: number }>;
  winPercentageData?: WinPercentageData[];
  favoriteTeam?: string;
  mostSuccessfulSport?: string;
  overallRank?: number;
  totalUsers?: number;
  averageBetSize?: number;
  averageWinAmount?: number;
  totalWagered?: number;
  totalWon?: number;
  totalROI?: number;
  betSynopsis?: string;
  sportRecord?: { sport: string; wins: number; losses: number; pushes: number };
  initialPage?: number;
  initialMoreInfoOpen?: boolean;
  onTail?: (bet?: ShareableBetCardProps['bet']) => void;
  onFade?: (bet?: ShareableBetCardProps['bet']) => void;
}

export const ShareableBetCard = ({ 
  bet, 
  bets,
  username, 
  avatarUrl, 
  fadeScore = 5.0, 
  userRank, 
  friendRank, 
  totalFriends, 
  evValue, 
  last10Record,
  last10Bets,
  fadeScoreHistory,
  winPercentageData,
  favoriteTeam,
  mostSuccessfulSport,
  overallRank,
  totalUsers,
  averageBetSize,
  averageWinAmount,
  totalWagered,
  totalWon,
  totalROI,
  betSynopsis,
  sportRecord,
  initialPage = 0,
  initialMoreInfoOpen = false,
  onTail, 
  onFade 
}: ShareableBetCardProps) => {
  const { toast } = useToast();
  const { user, userProfile, refreshProfile } = useAuth();
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState(userProfile?.bio || '');
  const [isSavingBio, setIsSavingBio] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [moreInfoOpen, setMoreInfoOpen] = useState(initialMoreInfoOpen);
  const [fadeScoreInfoOpen, setFadeScoreInfoOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  // Use the bets array if provided, otherwise fallback to single bet
  const betsList = bets && bets.length > 0 ? bets : [bet];
  const totalBets = betsList.length;
  
  // Auto-generate card image for new real bets without an image
  // ONLY Real Bets can have shareable card images generated
  const isRealBet = !bet.bet_type || bet.bet_type === 'real';
  
  // currentPage represents: 0 to (totalBets-1) = individual bets, totalBets = analytics page, totalBets+1 = share page (if real bet)
  const totalPages = totalBets + 1 + (isRealBet ? 1 : 0); // All bets + analytics + share (if real)
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string>('');
  
  // Get the current bet being displayed
  const currentBet = currentPage < totalBets ? betsList[currentPage] : bet;
  
  // Auto-generate card image for the first bet
  useAutoGenerateCardImage({
    betId: bet.id,
    userId: user?.id,
    cardElement: cardRef.current,
    hasExistingImage: !!bet.card_image_url,
    enabled: !!bet.id && !!user?.id && isRealBet, // Only for real bets
  });

  const formatOdds = (odds: number) => {
    return odds > 0 ? `+${odds}` : odds.toString();
  };

  const calculateFadePercentage = (odds: number): number => {
    // Calculate implied probability of winning
    let impliedWinProbability: number;
    
    if (odds > 0) {
      // Positive odds (underdog): implied win % = 100 / (odds + 100)
      impliedWinProbability = (100 / (odds + 100)) * 100;
    } else {
      // Negative odds (favorite): implied win % = |odds| / (|odds| + 100)
      const absOdds = Math.abs(odds);
      impliedWinProbability = (absOdds / (absOdds + 100)) * 100;
    }
    
    // FADE % is the probability the bet LOSES (doesn't hit)
    return 100 - impliedWinProbability;
  };

  const calculatePayout = (betData: typeof currentBet) => {
    const stake = betData.stake_units;
    const odds = betData.odds;
    
    if (odds > 0) {
      return stake * (odds / 100);
    } else {
      return stake * (100 / Math.abs(odds));
    }
  };

  const potentialProfit = calculatePayout(currentBet);
  const totalReturn = currentBet.stake_units + potentialProfit;

  const marketLabels: Record<string, string> = {
    'ML': 'Moneyline',
    'Spread': 'Spread',
    'Total': 'Total',
    'Prop': 'Prop Bet',
    'Future': 'Future',
    'Parlay': 'Parlay'
  };

  const getBetUrl = (betData: typeof currentBet = currentBet) => {
    if (!betData.id) return '';
    const baseUrl = window.location.origin;
    return `${baseUrl}/c/${betData.id}`;
  };

  const abbreviateSport = (sport: string) => {
    const sportLower = sport.toLowerCase();
    if (sportLower.includes('college football') || sportLower === 'cfb') return 'CFB';
    if (sportLower.includes('college basketball') || sportLower === 'cbb') return 'CBB';
    if (sportLower.includes('nfl')) return 'NFL';
    if (sportLower.includes('nba')) return 'NBA';
    if (sportLower.includes('mlb')) return 'MLB';
    if (sportLower.includes('nhl')) return 'NHL';
    if (sportLower.includes('mls')) return 'MLS';
    if (sportLower.includes('ufc')) return 'UFC';
    if (sportLower.includes('mma')) return 'MMA';
    if (sportLower.includes('boxing')) return 'Boxing';
    if (sportLower.includes('tennis')) return 'Tennis';
    if (sportLower.includes('golf')) return 'Golf';
    if (sportLower.includes('soccer')) return 'Soccer';
    return sport; // Return original if no abbreviation
  };

  const getSportEmoji = (sport: string) => {
    const sportLower = sport.toLowerCase();
    if (sportLower.includes('nfl') || sportLower.includes('football')) return '🏈';
    if (sportLower.includes('nba') || sportLower.includes('basketball')) return '🏀';
    if (sportLower.includes('mlb') || sportLower.includes('baseball')) return '⚾';
    if (sportLower.includes('nhl') || sportLower.includes('hockey')) return '🏒';
    if (sportLower.includes('soccer') || sportLower.includes('mls') || sportLower.includes('premier')) return '⚽';
    if (sportLower.includes('tennis')) return '🎾';
    if (sportLower.includes('golf')) return '⛳';
    if (sportLower.includes('mma') || sportLower.includes('ufc') || sportLower.includes('boxing')) return '🥊';
    if (sportLower.includes('racing') || sportLower.includes('nascar') || sportLower.includes('f1')) return '🏎️';
    return '🎯'; // Default for general sports betting
  };

  // Generate AI-style bettor profile description
  const generateBettorProfile = () => {
    const score = fadeScore || 5.0;
    const tier = getFadeRanking(score);
    const winRate = last10Record ? (last10Record.wins / (last10Record.wins + last10Record.losses) * 100) : 50;
    const percentile = overallRank && totalUsers 
      ? Math.ceil((overallRank / totalUsers) * 100)
      : Math.ceil(Math.max(0, Math.min(100, (10 - Math.min(10, Math.max(1, score))) * 10)));
    
    // Determine betting style based on FADE score and performance
    let bettingStyle = '';
    if (score >= 8.6) {
      bettingStyle = 'elite sharp bettor with exceptional market timing';
    } else if (score >= 7.0) {
      bettingStyle = 'disciplined value hunter who consistently finds +EV spots';
    } else if (score >= 5.5) {
      bettingStyle = 'developing bettor showing solid fundamentals';
    } else {
      bettingStyle = 'active participant building their betting resume';
    }

    // Build strengths description
    let strengths = [];
    if (mostSuccessfulSport) {
      const sportName = abbreviateSport(mostSuccessfulSport);
      strengths.push(`${sportName} specialist`);
    }
    if (winRate >= 60) {
      strengths.push('high win-rate consistency');
    } else if (winRate >= 50) {
      strengths.push('balanced risk-reward approach');
    }
    if (totalROI && totalROI > 10) {
      strengths.push('strong ROI management');
    }

    // Build niche/specialty
    let specialty = '';
    if (favoriteTeam) {
      specialty = `Known for ${favoriteTeam} insights. `;
    } else if (mostSuccessfulSport) {
      specialty = `Specializes in ${abbreviateSport(mostSuccessfulSport)} markets. `;
    }

    // Performance indicator
    let performance = '';
    if (last10Record) {
      const streak = last10Record.wins >= 7 ? '🔥 Hot streak' : last10Record.losses >= 7 ? 'Rebuilding' : 'Steady performer';
      performance = `${streak} (${last10Record.wins}-${last10Record.losses} L10). `;
    }

    // Construct the profile
    return {
      title: tier.tier.toUpperCase(),
      description: `${specialty}${performance}A ${bettingStyle}${strengths.length > 0 ? ` with ${strengths.join(', ')}` : ''}. Currently ranked in the top ${percentile}% of all bettors.`
    };
  };

  // Generate mock sport record if not provided
  const actualSportRecord = sportRecord || {
    sport: abbreviateSport(bet.sport),
    wins: 15,
    losses: 8,
    pushes: 1
  };

  const getBetText = (betData: typeof currentBet = currentBet) => {
    const betUrl = getBetUrl(betData);
    const urlText = betUrl ? `\n\n${betUrl}` : '';
    return `🎯 ${username || 'Someone'} just logged a bet on FADE!\n\n${betData.sport} • ${betData.event_name}\n${marketLabels[betData.market] || betData.market}: ${betData.selection}\n\nOdds: ${formatOdds(betData.odds)} | Stake: ${betData.stake_units}u${betData.notes ? `\n\n💭 ${betData.notes}` : ''}${urlText}\n\nJoin me on FADE - Bet Together 🚀`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getBetText(currentBet));
      toast({
        title: "Copied!",
        description: "Bet details copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    const betUrl = getBetUrl(currentBet);
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${username}'s Bet on FADE`,
          text: `🎯 ${currentBet.sport} • ${currentBet.selection}\n${marketLabels[currentBet.market] || currentBet.market}: ${formatOdds(currentBet.odds)}`,
          url: betUrl,
        });
        toast({
          title: "Shared!",
          description: "Bet shared successfully",
        });
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          handleCopy();
        }
      }
    } else {
      handleCopy();
    }
  };

  const handleSMS = () => {
    const betUrl = getBetUrl(currentBet);
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }

    // Enhanced iMessage sharing with better mobile support
    const shareText = `🎯 Check out my bet on FADE!\n\n${currentBet.sport} • ${currentBet.event_name}\n${currentBet.selection}\n\n${betUrl}`;
    const encodedText = encodeURIComponent(shareText);
    
    // Try to detect iOS for better iMessage integration
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    if (isIOS) {
      // On iOS, use correct sms: protocol format with "?" separator
      // This opens Messages app with pre-filled text but no recipient selected
      window.location.href = `sms://&body=${encodedText}`;
    } else {
      // On Android/Desktop, use standard format
      window.open(`sms:?body=${encodedText}`, '_blank');
    }
    
    toast({
      title: "Opening Messages",
      description: "Share your bet via text message",
    });
  };

  const handleInstagram = async () => {
    const betUrl = getBetUrl(currentBet);
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    // Try Web Share API first (works on mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${username}'s Bet on FADE`,
          text: `🎯 ${currentBet.sport} • ${currentBet.selection}`,
          url: betUrl,
        });
        toast({
          title: "Shared!",
          description: "Share to Instagram via your device",
        });
        return;
      } catch (error: any) {
        if (error.name === 'AbortError') {
          return; // User cancelled, don't show error
        }
      }
    }
    
    // Fallback: Copy link and provide instructions
    await navigator.clipboard.writeText(betUrl);
    toast({
      title: "Link Copied!",
      description: "Open Instagram and paste the link in your story, bio, or DM",
      duration: 5000,
    });
  };

  const handleTwitter = () => {
    const betUrl = getBetUrl(currentBet);
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    // Enhanced Twitter/X sharing
    const tweetText = `🎯 Just logged this bet on FADE!\n\n${currentBet.sport} • ${currentBet.event_name}\n${marketLabels[currentBet.market] || currentBet.market}: ${currentBet.selection}\nOdds: ${formatOdds(currentBet.odds)}\n\nCheck it out:`;
    
    // Try Twitter app URL scheme on mobile
    const isMobile = /Android|iPhone|iPad|iPod/.test(navigator.userAgent);
    
    if (isMobile) {
      // Try to open Twitter app
      const twitterAppUrl = `twitter://post?message=${encodeURIComponent(tweetText + '\n' + betUrl)}`;
      window.location.href = twitterAppUrl;
      
      // Fallback to web after a short delay if app doesn't open
      setTimeout(() => {
        const webUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(betUrl)}`;
        window.open(webUrl, '_blank');
      }, 500);
    } else {
      // Desktop: Open Twitter web intent
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(betUrl)}`;
      window.open(url, '_blank', 'width=550,height=420');
    }
    
    toast({
      title: "Opening X (Twitter)",
      description: "Share your bet with followers",
    });
  };

  const handleGenerateCardImage = async () => {
    if (!bet.id) {
      toast({
        title: "Cannot Generate Image",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }

    if (!user?.id) {
      toast({
        title: "Not Authenticated",
        description: "Please sign in to generate card images",
        variant: "destructive",
      });
      return;
    }

    if (!cardRef.current) {
      toast({
        title: "Card Not Ready",
        description: "Please wait for the card to load",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingImage(true);
    setGenerationStatus('Preparing card...');

    // Remember original state
    const wasMoreInfoOpen = moreInfoOpen;

    try {
      // Expand all collapsibles to show full card
      setMoreInfoOpen(true);
      
      // Wait for DOM to update
      await new Promise(resolve => setTimeout(resolve, 300));

      setGenerationStatus('Capturing card...');

      const result = await generateCardImage({
        betId: bet.id,
        userId: user.id,
        cardElement: cardRef.current,
        onProgress: (status) => {
          setGenerationStatus(status);
        },
      });

      if (result.success) {
        toast({
          title: "Card Image Generated!",
          description: "Your shareable bet card is ready. Links will now show a preview image!",
          duration: 5000,
        });
      } else {
        toast({
          title: "Generation Failed",
          description: result.error || "Could not create bet card image",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Card generation error:', error);
      toast({
        title: "Generation Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      // Restore original collapsible state
      setMoreInfoOpen(wasMoreInfoOpen);
      setIsGeneratingImage(false);
      setGenerationStatus('');
    }
  };

  const handleDownloadBetslip = async () => {
    if (!cardRef.current) {
      toast({
        title: "Card Not Ready",
        description: "Please wait for the card to load",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingImage(true);
    setGenerationStatus('Preparing download...');

    const wasMoreInfoOpen = moreInfoOpen;

    try {
      // Expand all collapsibles
      setMoreInfoOpen(true);
      await new Promise(resolve => setTimeout(resolve, 300));

      setGenerationStatus('Creating image...');

      // Dynamically import html2canvas
      const html2canvas = (await import('html2canvas')).default;
      
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#000000',
        scale: 2,
        logging: false,
        useCORS: true,
      });

      setGenerationStatus('Downloading...');

      // Convert to blob and download
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `fade-bet-${currentBet.sport}-${Date.now()}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);

          toast({
            title: "Download Complete!",
            description: "Your bet card has been saved to your device",
          });
        }
      }, 'image/png');
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Download Failed",
        description: "Could not export bet card",
        variant: "destructive",
      });
    } finally {
      setMoreInfoOpen(wasMoreInfoOpen);
      setIsGeneratingImage(false);
      setGenerationStatus('');
    }
  };

  const handleDiscord = async () => {
    const betUrl = getBetUrl(currentBet);
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    const discordMessage = `🎯 **Check out my bet on FADE!**\n\n**${currentBet.sport}** • ${currentBet.event_name}\n**${marketLabels[currentBet.market] || currentBet.market}**: ${currentBet.selection}\n**Odds**: ${formatOdds(currentBet.odds)} | **Stake**: $${currentBet.stake_units}\n\n${betUrl}`;
    
    // Try Web Share API first (works on mobile)
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${username}'s Bet on FADE`,
          text: discordMessage,
        });
        toast({
          title: "Shared!",
          description: "Select Discord from your share menu",
        });
        return;
      } catch (error: any) {
        if (error.name === 'AbortError') {
          return; // User cancelled
        }
      }
    }
    
    // Fallback: Copy formatted message
    await navigator.clipboard.writeText(discordMessage);
    toast({
      title: "Message Copied!",
      description: "Paste into your Discord server or DM",
      duration: 5000,
    });
  };

  // Haptic feedback for mobile devices
  const triggerHaptic = (style: 'light' | 'medium' | 'heavy' = 'light') => {
    if ('vibrate' in navigator) {
      const patterns = {
        light: [10],
        medium: [20],
        heavy: [30],
      };
      navigator.vibrate(patterns[style]);
    }
  };

  // Update bio text when userProfile changes
  useEffect(() => {
    if (userProfile?.bio !== undefined) {
      setBioText(userProfile.bio || '');
    }
  }, [userProfile?.bio]);

  // Save bio to database
  const handleSaveBio = async () => {
    if (!user) return;
    
    setIsSavingBio(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ bio: bioText || null })
        .eq('user_id', user.id);

      if (error) throw error;

      // Refresh profile to get updated bio
      await refreshProfile();
      
      toast({
        title: "Bio Updated!",
        description: "Your betting bio has been saved",
      });
      setIsEditingBio(false);
      triggerHaptic('medium');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save bio",
        variant: "destructive",
      });
    } finally {
      setIsSavingBio(false);
    }
  };

  // Swipe gesture handlers with haptic feedback
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
      triggerHaptic('light'); // Haptic feedback on swipe
    }
    if (isRightSwipe && currentPage > 0) {
      setCurrentPage(currentPage - 1);
      triggerHaptic('light'); // Haptic feedback on swipe
    }

    setTouchStart(0);
    setTouchEnd(0);
  };

  // Scroll tracking for scroll button visibility - updates when page changes
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleScroll = () => {
      const scrollTop = scrollContainer.scrollTop;
      setShowScrollButton(scrollTop > 200);
    };

    scrollContainer.addEventListener('scroll', handleScroll);
    // Also check initial scroll position
    handleScroll();
    
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [currentPage]); // Re-attach listener when page changes

  // Scroll to top function
  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      triggerHaptic('light');
    }
  };

  // Use provided data or fallback to default values
  const actualLast10 = last10Record || { wins: 0, losses: 0 };
  const winPercentage = actualLast10.wins + actualLast10.losses > 0 
    ? (actualLast10.wins / (actualLast10.wins + actualLast10.losses)) * 100 
    : 0;

  // Generate Last 10 Bets visualization data with odds-based heights
  const generateLast10VisualizationData = () => {
    // Use provided last10Bets if available, otherwise generate mock data
    if (last10Bets && last10Bets.length > 0) {
      const data = last10Bets.slice(-10); // Take last 10
      // Pad with pending if less than 10
      while (data.length < 10) {
        data.unshift({ status: 'push', odds: 0 } as any);
      }
      return data.map(bet => ({
        status: bet.status === 'push' ? 'pending' : bet.status,
        odds: bet.odds,
        height: calculateBarHeight(bet.odds, bet.status)
      }));
    }
    
    // Fallback: generate mock pattern if no data provided
    const totalBets = actualLast10.wins + actualLast10.losses;
    if (totalBets === 0) {
      return Array(10).fill({ status: 'pending', odds: 0, height: 20 });
    }
    
    const pattern: Array<{ status: 'win' | 'loss' | 'pending'; odds: number; height: number }> = [];
    const betsToShow = Math.min(totalBets, 10);
    
    // Generate mock odds and results
    for (let i = 0; i < betsToShow; i++) {
      const isWin = i < actualLast10.wins;
      const status = isWin ? 'win' : 'loss';
      // Mock odds: mix of favorites and underdogs
      const mockOdds = Math.random() > 0.5 ? 
        Math.floor(Math.random() * 300) + 100 : // Underdog +100 to +400
        -Math.floor(Math.random() * 200) - 100;  // Favorite -100 to -300
      
      pattern.push({
        status,
        odds: mockOdds,
        height: calculateBarHeight(mockOdds, status)
      });
    }
    
    // Shuffle for realistic distribution
    for (let i = pattern.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pattern[i], pattern[j]] = [pattern[j], pattern[i]];
    }
    
    // Pad with pending
    while (pattern.length < 10) {
      pattern.unshift({ status: 'pending', odds: 0, height: 20 });
    }
    
    return pattern;
  };

  // Calculate bar height based on odds and result
  const calculateBarHeight = (odds: number, status: 'win' | 'loss' | 'push' | 'pending'): number => {
    if (status === 'pending' || status === 'push') return 20;
    
    // For positive odds (underdogs): higher percentage = taller bar
    if (odds > 0) {
      // Scale: +100 = 40%, +200 = 60%, +300 = 80%, +500+ = 100%
      const percentage = Math.min(100, 30 + (odds / 10));
      return percentage;
    } else {
      // For negative odds (favorites): lower percentage = shorter bar
      // Scale: -100 = 30%, -200 = 25%, -300 = 20%, -500+ = 15%
      const absOdds = Math.abs(odds);
      const percentage = Math.max(15, 35 - (absOdds / 20));
      return percentage;
    }
  };

  const last10VisualizationData = generateLast10VisualizationData();
  
  // Get momentum indicator
  const momentumIndicator = getMomentumIndicator(last10Record);

  // Generate FADE Score history data
  const generateFadeScoreHistory = () => {
    if (fadeScoreHistory && fadeScoreHistory.length > 0) {
      return fadeScoreHistory;
    }
    
    // Mock data: show progression from starting score to current
    const currentScore = fadeScore || 5.0;
    const mockHistory = [
      { date: 'Week 1', score: 5.0 },
      { date: 'Week 2', score: 5.0 + (currentScore - 5.0) * 0.2 },
      { date: 'Week 3', score: 5.0 + (currentScore - 5.0) * 0.4 },
      { date: 'Week 4', score: 5.0 + (currentScore - 5.0) * 0.7 },
      { date: 'Week 5', score: currentScore },
    ];
    return mockHistory;
  };

  const fadeScoreHistoryData = generateFadeScoreHistory();

  // Use provided win percentage data or fallback to mock data
  const actualWinPercentageData = winPercentageData && winPercentageData.length > 0
    ? winPercentageData
    : [{ month: 'No Data', winRate: 0 }];

  // Mock leaderboard data - in production, this would come from friend rankings
  // Ensure fadeScore is in valid range (1.0-10.0)
  const validatedFadeScore = Math.min(10.0, Math.max(1.0, fadeScore || 5.0));
  
  // Create unsorted leaderboard with avatars
  const unsortedLeaderboard = [
    { username: 'CryptoKing', fadeScore: 8.7, isCurrentUser: false, avatarUrl: null },
    { username: username || 'KingAaron', fadeScore: validatedFadeScore, isCurrentUser: true, avatarUrl: avatarUrl },
    { username: 'SharpShooter', fadeScore: 6.8, isCurrentUser: false, avatarUrl: null },
    { username: 'BetMaster', fadeScore: 6.2, isCurrentUser: false, avatarUrl: null },
    { username: 'TheFader', fadeScore: 5.8, isCurrentUser: false, avatarUrl: null },
  ];
  
  // Sort by fadeScore (highest first) and assign ranks
  const leaderboardData = unsortedLeaderboard
    .sort((a, b) => b.fadeScore - a.fadeScore)
    .map((player, index) => ({
      ...player,
      rank: index + 1
    }));

  return (
    <div 
      className={`w-full h-full ${
        currentBet.status === 'win' 
          ? 'animate-bg-pulse-green' 
          : currentBet.status === 'loss' 
          ? 'animate-bg-pulse-red'
          : ''
      }`}
    >
      <div className="flex flex-col h-full min-h-0">
        {/* Enhanced Page Navigation with Bet Counter */}
        <div className="space-y-3 flex-shrink-0 px-2 pt-2">
          {/* Bet Counter - shown when viewing bet pages */}
          {currentPage < totalBets && (
            <div className="text-center">
              <Badge variant="outline" className="bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 text-white border-0 text-sm font-black px-4 py-1.5">
                Bet {currentPage + 1} of {totalBets}
              </Badge>
            </div>
          )}
          
          {/* Arrow Navigation */}
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentPage === 0
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-primary/10 text-primary hover-elevate active-elevate-2'
              }`}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            
            {/* Page Indicators (dots) */}
            <div className="flex gap-2 overflow-x-auto max-w-[200px] hide-scrollbar">
              {Array.from({ length: totalPages }).map((_, page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-2.5 rounded-full transition-all flex-shrink-0 ${
                    currentPage === page ? 'w-10 bg-primary' : 'w-2.5 bg-muted hover:bg-muted-foreground/50'
                  }`}
                  data-testid={`page-indicator-${page}`}
                  title={page < totalBets ? `Bet ${page + 1}` : 'Analytics'}
                />
              ))}
            </div>
            
            <button
              onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage === totalPages - 1}
              className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentPage === totalPages - 1
                  ? 'opacity-30 cursor-not-allowed'
                  : 'bg-primary/10 text-primary hover-elevate active-elevate-2'
              }`}
              data-testid="button-next-page"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      {/* Swipeable Container */}
      <div 
        ref={containerRef}
        className="flex-1 min-h-0 relative overflow-x-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div 
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentPage * 100}%)` }}
        >
          {/* Render all bet card pages */}
          {betsList.map((_, betIndex) => {
            const displayBet = betsList[betIndex];
            const isCurrentPage = currentPage === betIndex;
            
            return (
              <motion.div 
                key={displayBet.id || betIndex}
                ref={betIndex === 0 && currentPage === 0 ? cardRef : undefined}
                className={`w-full h-full flex-shrink-0 p-2 sm:p-4 ${
                  displayBet.status === 'win' 
                    ? 'animate-bg-pulse-green' 
                    : displayBet.status === 'loss' 
                    ? 'animate-bg-pulse-red'
                    : ''
                }`}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ 
                  opacity: isCurrentPage ? 1 : 0.3,
                  y: 0, 
                  scale: isCurrentPage ? 1 : 0.95 
                }}
                transition={{ 
                  duration: 0.6, 
                  ease: [0.16, 1, 0.3, 1],
                  opacity: { duration: 0.3 }
                }}
              >
            {/* Premium Glassmorphic Card with Energy Aura */}
            <div 
              className="absolute inset-0 -z-10 rounded-3xl blur-3xl opacity-40"
              style={{
                background: displayBet.status === 'win'
                  ? 'radial-gradient(circle at 50% 40%, rgba(0, 96, 255, 0.6), transparent 70%)'
                  : displayBet.status === 'loss'
                  ? 'radial-gradient(circle at 50% 40%, rgba(255, 12, 0, 0.6), transparent 70%)'
                  : 'radial-gradient(circle at 50% 40%, rgba(100, 100, 100, 0.3), transparent 70%)',
                animation: displayBet.status === 'win' || displayBet.status === 'loss' ? 'pulse 2s ease-in-out infinite' : 'none'
              }}
            />

            <motion.div
              className="flex flex-col h-full relative border rounded-3xl overflow-x-hidden"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(24px)',
                borderColor: displayBet.status === 'win'
                  ? 'rgba(0, 96, 255, 0.5)'
                  : displayBet.status === 'loss'
                  ? 'rgba(255, 12, 0, 0.5)'
                  : 'rgba(255, 255, 255, 0.1)',
                boxShadow: displayBet.status === 'win'
                  ? '0 40px 120px rgba(0, 96, 255, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                  : displayBet.status === 'loss'
                  ? '0 40px 120px rgba(255, 12, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                  : '0 20px 80px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
              }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              {/* Animated Shimmer Overlay */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-10 z-0"
                style={{
                  background: 'linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.3) 45%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.3) 55%, transparent 100%)',
                  animation: 'shimmer 6s infinite linear',
                  transform: 'translateX(-100%)',
                }}
              />
            
              <div ref={isCurrentPage ? scrollContainerRef : null} className="relative flex-1 p-3 sm:p-6 space-y-3 sm:space-y-5 z-10 overflow-y-auto">
                {/* Momentum Indicator Badge - Premium Feature */}
                <AnimatePresence>
                  {momentumIndicator && (
                    <motion.div
                      initial={{ opacity: 0, y: -20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 300, 
                        damping: 20,
                        delay: 0.3 
                      }}
                      className={`absolute top-4 right-4 z-50 ${momentumIndicator.glow}`}
                    >
                      <motion.div
                        className={`flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${momentumIndicator.bgGradient} backdrop-blur-xl border border-white/20`}
                        animate={{
                          scale: [1, 1.05, 1],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        <momentumIndicator.icon className={`w-5 h-5 ${momentumIndicator.color}`} />
                        <span className={`text-xs font-black tracking-wider ${momentumIndicator.color}`}>
                          {momentumIndicator.label}
                        </span>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Header: Profile + Logo */}
                <motion.div 
                  className="flex items-center gap-2 sm:gap-4"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  <Avatar className="w-12 h-12 sm:w-20 sm:h-20 ring-2 ring-white/20 flex-shrink-0">
                    <AvatarImage src={avatarUrl} alt={username} />
                    <AvatarFallback className="bg-gradient-to-br from-primary/60 to-accent/60 text-lg sm:text-2xl font-bold">
                      {username?.charAt(0).toUpperCase() || 'A'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <img 
                      src={fadeLogo} 
                      alt="FADE" 
                      className="h-6 sm:h-10 mb-1 sm:mb-1.5 brightness-0 invert" 
                    />
                    <p className="text-white font-semibold text-sm sm:text-lg tracking-wide truncate">
                      @{username || 'anonymous'}
                    </p>
                  </div>
                </motion.div>

                {/* Likelihood to Cash - Premium Trophy Badge */}
                {(() => {
                  // Calculate likelihood based on odds and user's track record
                  const totalBets = (last10Record?.wins || 0) + (last10Record?.losses || 0);
                  const totalWins = last10Record?.wins || 0;
                  const likelihood = calculateLikelihoodToCash(displayBet.odds, totalWins, totalBets);
                  const confidenceLabel = getConfidenceLabel(likelihood.confidence);
                  const synopsis = generateLikelihoodSynopsis(
                    likelihood, 
                    displayBet.odds, 
                    displayBet.sport,
                    username || 'user',
                    displayBet.event_name
                  );
                  
                  return (
                    <div 
                      className="relative overflow-hidden p-3 sm:p-6 rounded-2xl sm:rounded-3xl border border-fade-fire/40 backdrop-blur-xl"
                      style={{ 
                        boxShadow: '0 0 40px rgba(255, 12, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
                      }}
                    >
                      {/* FADE Brand Gradient overlay - Enhanced */}
                      <div className="absolute inset-0 bg-gradient-to-br from-fade-fire/15 via-purple-500/10 to-fade-ice/15" />
                      {/* Top shine */}
                      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                      
                      <div className="relative flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
                        {/* Probability Display - Trophy Style */}
                        <div className="flex-shrink-0 w-full sm:w-auto">
                          <div className="text-center">
                            <p className="text-[10px] sm:text-xs text-white/50 uppercase tracking-widest font-bold mb-2 sm:mb-3">Likelihood to Cash</p>
                            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                              <Target className="w-6 h-6 sm:w-10 sm:h-10 text-fade-ice drop-shadow-[0_0_15px_rgba(0,96,255,0.6)]" />
                              <span className="text-4xl sm:text-6xl font-black bg-gradient-to-r from-fade-fire via-purple-400 to-fade-ice bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(255,12,0,0.5)]">
                                {likelihood.probability}%
                              </span>
                            </div>
                            <Badge variant="outline" className="px-2 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm text-fade-ice border-fade-ice/60 bg-fade-ice/10 backdrop-blur-sm font-bold">
                              {confidenceLabel} Confidence
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Divider with gradient */}
                        <div className="hidden sm:block w-px h-24 bg-gradient-to-b from-transparent via-white/30 to-transparent" />
                        <div className="block sm:hidden h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                        
                        {/* Written Synopsis */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-medium text-center sm:text-left">
                            {synopsis}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Bet Details Card - Premium Trophy Style */}
                <div className="relative overflow-hidden bg-gradient-to-br from-gray-800/80 via-gray-900/80 to-black/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-3 sm:p-6 space-y-3 sm:space-y-5 border border-white/10">
                  {/* Glassmorphic glow overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                  
                  {/* Top Row: Bet Type + Odds - Enhanced Typography */}
                  <div className="relative flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] sm:text-xs text-white/50 mb-1 sm:mb-2 uppercase tracking-widest font-bold">Bet Type</p>
                      <h3 className="text-lg sm:text-2xl font-black text-white uppercase tracking-wider bg-gradient-to-r from-white to-white/80 bg-clip-text truncate">
                        {marketLabels[displayBet.market] || displayBet.market}
                      </h3>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[10px] sm:text-xs text-white/50 mb-1 sm:mb-2 uppercase tracking-widest font-bold">Odds</p>
                      <div className="flex items-center justify-end">
                        <p className="text-3xl sm:text-5xl font-black bg-gradient-to-br from-primary via-primary to-primary/70 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(0,96,255,0.5)]">
                          {formatOdds(displayBet.odds)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-white/10" />

                  {/* Team/Selection - Trophy Style */}
                  <div className="relative overflow-hidden flex items-center gap-2 sm:gap-4 p-3 sm:p-5 bg-gradient-to-br from-black/60 via-black/40 to-black/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-white/20">
                    {/* Glassmorphic shine */}
                    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                    
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0 border border-white/10">
                      {getSportEmoji(displayBet.sport)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-lg sm:text-2xl font-black text-white mb-0.5 sm:mb-1 tracking-wide truncate">
                        {displayBet.selection}
                      </p>
                      <p className="text-[10px] sm:text-xs text-white/40 uppercase tracking-widest font-bold">
                        {marketLabels[displayBet.market] || displayBet.market}
                      </p>
                    </div>
                  </div>
                  
                  {/* Event */}
                  <div className="px-2 sm:px-4">
                    <p className="text-[10px] sm:text-xs text-white/40 uppercase tracking-widest font-bold mb-1 sm:mb-2">Event</p>
                    <p className="text-sm sm:text-base text-white/90 font-semibold line-clamp-2">
                      {displayBet.event_name}
                    </p>
                  </div>

                  {/* Divider with gradient */}
                  <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                  {/* Stake + Return - Trophy Style with Dramatic Gradients */}
                  <div className="relative overflow-hidden p-3 sm:p-5 bg-gradient-to-br from-primary/10 via-transparent to-green-500/10 rounded-xl sm:rounded-2xl border border-white/10">
                    {/* Trophy glow overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent pointer-events-none" />
                    
                    <div className="relative flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] sm:text-xs text-white/40 mb-1 sm:mb-2 uppercase tracking-widest font-bold">Stake</p>
                        <p className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                          ${displayBet.stake_units}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                        <TrendingUp className="w-5 h-5 sm:w-8 sm:h-8 text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]" />
                      </div>
                      
                      <div className="text-right flex-1 min-w-0">
                        <p className="text-[10px] sm:text-xs text-white/40 mb-1 sm:mb-2 uppercase tracking-widest font-bold">Potential Win</p>
                        <p className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-green-400 via-emerald-400 to-green-300 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(74,222,128,0.4)]">
                          ${(() => {
                            const stake = displayBet.stake_units;
                            const odds = displayBet.odds;
                            const profit = odds > 0 ? stake * (odds / 100) : stake * (100 / Math.abs(odds));
                            return (stake + profit).toFixed(0);
                          })()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons: FADE + TAIL */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <Button
                    onClick={() => onFade?.(currentBet)}
                    disabled={!onFade}
                    className="w-full h-12 sm:h-16 p-0 overflow-hidden rounded-lg sm:rounded-xl"
                    data-testid="button-fade"
                  >
                    <img src={fadeButtonUrl} alt="FADE" className="h-full w-full object-cover" />
                  </Button>
                  <Button
                    onClick={() => onTail?.(currentBet)}
                    disabled={!onTail}
                    className="w-full h-12 sm:h-16 p-0 overflow-hidden rounded-lg sm:rounded-xl"
                    data-testid="button-tail"
                  >
                    <img src={tailIconButtonUrl} alt="TAIL" className="h-full w-full object-cover" />
                  </Button>
                </div>

                {/* Next Bet Button - Only show when there's a next bet */}
                {currentPage < totalBets - 1 && (
                  <Button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    size="lg"
                    className="w-full h-14 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 hover:from-red-600 hover:via-purple-600 hover:to-blue-600 text-white font-black text-lg tracking-wider rounded-xl"
                    data-testid="button-view-next-bet"
                  >
                    <span>View Next Bet</span>
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>
                )}

                {/* Bet Synopsis & Stats Collapsible */}
                <Collapsible open={moreInfoOpen} onOpenChange={setMoreInfoOpen}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full bg-gray-800 hover:bg-gray-700 text-white rounded-xl py-6"
                      data-testid="button-more-info"
                    >
                      <BarChart3 className="w-5 h-5 mr-2" />
                      BET INSIGHTS
                      <ChevronDown className={`w-5 h-5 ml-2 transition-transform ${moreInfoOpen ? 'rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3 space-y-3">
                    {/* Sport-Specific Record */}
                    <div className="p-4 bg-gradient-to-br from-green-500/20 to-green-500/5 rounded-xl border border-green-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-white/80 font-semibold uppercase tracking-wide flex items-center gap-1.5">
                          <Target className="w-3.5 h-3.5 text-green-500" />
                          Your {actualSportRecord.sport} Record
                        </p>
                        <p className="text-xs text-green-500 font-bold">
                          {((actualSportRecord.wins / (actualSportRecord.wins + actualSportRecord.losses)) * 100).toFixed(1)}% Win Rate
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-500" />
                          <p className="text-sm text-white font-bold">{actualSportRecord.wins}W</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-red-500" />
                          <p className="text-sm text-white font-bold">{actualSportRecord.losses}L</p>
                        </div>
                        {actualSportRecord.pushes > 0 && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-gray-500" />
                            <p className="text-sm text-white font-bold">{actualSportRecord.pushes}P</p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Bet Synopsis */}
                    <div className="p-4 bg-gray-900/50 rounded-xl border border-white/10 space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Info className="w-4 h-4 text-primary" />
                        <p className="text-xs text-white/80 font-semibold uppercase tracking-wide">Event Synopsis</p>
                      </div>
                      <p className="text-sm text-white/90 leading-relaxed">
                        {betSynopsis || `${displayBet.event_name} - This ${displayBet.market} bet on ${displayBet.selection} at ${formatOdds(displayBet.odds)} odds represents ${displayBet.odds > 0 ? 'an underdog' : 'a favorite'} play. ${displayBet.notes ? `Reasoning: ${displayBet.notes}` : 'Analysis based on recent form and matchup dynamics.'}`}
                      </p>
                      
                      <div className="h-px bg-white/10 my-3" />
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-white/60 mb-1">FADE %</p>
                          <p className="text-lg font-bold text-accent">{calculateFadePercentage(displayBet.odds).toFixed(1)}%</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-white/60 mb-1">To Win</p>
                          <p className="text-lg font-bold text-green-500">+${(() => {
                            const stake = displayBet.stake_units;
                            const odds = displayBet.odds;
                            return odds > 0 ? (stake * (odds / 100)).toFixed(0) : (stake * (100 / Math.abs(odds))).toFixed(0);
                          })()}</p>
                        </div>
                      </div>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
                
                {/* Scroll to Top Button */}
                <AnimatePresence>
                  {showScrollButton && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.8, x: 20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.8, x: 20 }}
                      transition={{ type: "spring", stiffness: 400, damping: 25 }}
                      onClick={scrollToTop}
                      className="fixed bottom-20 right-6 z-50 p-4 rounded-full bg-gradient-to-br from-primary via-purple-500 to-primary/70 backdrop-blur-xl border border-white/20 shadow-[0_0_30px_rgba(0,96,255,0.6)] hover:shadow-[0_0_40px_rgba(0,96,255,0.8)] transition-shadow"
                      data-testid="button-scroll-top"
                    >
                      <ArrowUp className="w-6 h-6 text-white" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
            );
          })}

          {/* Analytics Page - Final page after all bets */}
          <div className="w-full h-full flex-shrink-0 p-2 sm:p-4">
            <Card className="flex flex-col h-full border-0 bg-gradient-to-br from-card via-card to-card/95">
              <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {/* ROI Calculator - Dynamic Visual */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500/15 via-card to-green-500/5 p-4 border border-green-500/30">
                {/* Decorative glow effects */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/20 rounded-full blur-3xl -z-10" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald-500/20 rounded-full blur-2xl -z-10" />
                
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-2 rounded-lg bg-green-500/20 backdrop-blur-sm">
                    <TrendingUpIcon className="w-4 h-4 text-green-500" />
                  </div>
                  <h3 className="text-sm font-black text-green-500">
                    ROI Calculator
                  </h3>
                </div>
                
                <div className="flex items-center justify-between gap-4">
                  {/* Left: ROI Circular Progress */}
                  <div className="relative flex-shrink-0">
                    <svg className="w-28 h-28 transform -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r="46"
                        stroke="currentColor"
                        strokeWidth="7"
                        fill="none"
                        className="text-muted/20"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r="46"
                        stroke="currentColor"
                        strokeWidth="7"
                        fill="none"
                        strokeDasharray={`${Math.min(100, Math.abs((totalROI || 12.5) * 2)) * 2.89} 289`}
                        className={(totalROI || 12.5) >= 0 ? 'text-green-500' : 'text-red-500'}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <p className={`text-xl font-black ${(totalROI || 12.5) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {(totalROI || 12.5) >= 0 ? '+' : ''}{(totalROI || 12.5).toFixed(1)}%
                      </p>
                      <p className="text-[8px] text-muted-foreground font-semibold uppercase tracking-wide">
                        ROI
                      </p>
                    </div>
                  </div>
                  
                  {/* Right: Money Stats */}
                  <div className="flex-1 space-y-3">
                    {/* Total Won/Lost */}
                    <div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold mb-1">
                        {(totalWon || (totalWagered || 1000) * 1.125) - (totalWagered || 1000) >= 0 ? 'Total Won' : 'Total Lost'}
                      </p>
                      <p className={`text-3xl font-black ${(totalWon || (totalWagered || 1000) * 1.125) - (totalWagered || 1000) >= 0 ? 'text-green-500' : 'text-red-500'} drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]`}>
                        {(totalWon || (totalWagered || 1000) * 1.125) - (totalWagered || 1000) >= 0 ? '+' : ''}${(((totalWon || (totalWagered || 1000) * 1.125) - (totalWagered || 1000))).toFixed(0)}
                      </p>
                    </div>
                    
                    {/* Total Wagered */}
                    <div className="flex items-center justify-between gap-2 bg-card/40 backdrop-blur-sm rounded-lg p-2 border border-border/30">
                      <div>
                        <p className="text-[9px] text-muted-foreground uppercase tracking-wide">Total Wagered</p>
                        <p className="text-sm font-bold text-foreground">${(totalWagered || 1000).toFixed(0)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-muted-foreground uppercase tracking-wide">Total Returned</p>
                        <p className="text-sm font-bold text-foreground">${(totalWon || (totalWagered || 1000) * 1.125).toFixed(0)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-border/40" />

              {/* Betting Stats - Two Column Grid */}
              <div className="grid grid-cols-2 gap-3">
                {/* Average Bet Size */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500/15 to-green-500/5 border border-green-500/30 p-2.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <DollarSign className="w-3.5 h-3.5 text-green-500" />
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Avg Bet</p>
                  </div>
                  <p className="text-2xl font-black text-green-500">
                    ${averageBetSize?.toFixed(0) || bet.stake_units.toFixed(0)}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Per wager
                  </p>
                </div>

                {/* Average Win Amount */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500/15 to-green-500/5 border border-green-500/30 p-2.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">Avg Win</p>
                  </div>
                  <p className="text-2xl font-black text-green-500">
                    ${averageWinAmount?.toFixed(0) || Math.round((averageBetSize || bet.stake_units) * 0.91)}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    When won
                  </p>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-border/40" />

              {/* FADE Score Gauge */}
              <Collapsible open={fadeScoreInfoOpen} onOpenChange={setFadeScoreInfoOpen}>
                <CollapsibleTrigger asChild>
                  <button 
                    className="w-full relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500/15 to-green-500/5 border border-green-500/30 p-3 hover-elevate transition-all"
                    data-testid="button-fade-score-info"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">FADE Score</p>
                          <Info className="w-3 h-3 text-muted-foreground" />
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-3xl font-black text-green-500">
                            {formatFadeScore(fadeScore || 5.0)}
                          </p>
                          <Badge variant="outline" className="bg-background/50 text-[#22c55f]">
                            {getFadeRanking(fadeScore || 5.0).tier}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Last 10: {actualLast10.wins}W-{actualLast10.losses}L
                        </p>
                      </div>
                      <div className="h-24 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={fadeScoreHistoryData} margin={{ top: 5, right: 5, bottom: 20, left: 0 }}>
                            <defs>
                              <linearGradient id="fadeScoreGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3}/>
                                <stop offset="100%" stopColor="#22c55e" stopOpacity={0.05}/>
                              </linearGradient>
                            </defs>
                            <XAxis 
                              dataKey="date"
                              tick={{ fill: '#9ca3af', fontSize: 8 }}
                              tickLine={false}
                              axisLine={false}
                              angle={-45}
                              textAnchor="end"
                              height={40}
                            />
                            <YAxis 
                              domain={[0, 10]} 
                              hide={false}
                              tick={{ fill: '#9ca3af', fontSize: 9 }}
                              tickLine={false}
                              axisLine={false}
                              width={20}
                              ticks={[0, 5, 10]}
                            />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                                border: '1px solid #22c55e',
                                borderRadius: '6px',
                                fontSize: '10px'
                              }}
                              labelStyle={{ color: '#22c55e', fontWeight: 'bold' }}
                              itemStyle={{ color: '#fff' }}
                            />
                            <Line 
                              type="monotone" 
                              dataKey="score" 
                              stroke="#22c55e" 
                              strokeWidth={3}
                              dot={{ fill: '#22c55e', r: 4, strokeWidth: 2, stroke: '#fff' }}
                              activeDot={{ r: 5, stroke: '#22c55e', strokeWidth: 2 }}
                            />
                            <Area 
                              type="monotone" 
                              dataKey="score" 
                              fill="url(#fadeScoreGradient)" 
                              stroke="none"
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-2">
                  <div className="rounded-xl bg-muted/50 border border-border/30 p-3 space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-foreground mb-2">What is FADE Score?</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        A 1.0-10.0 ranking system measuring betting performance through four pillars: Performance, Market Efficiency, Momentum, and Social Influence.
                      </p>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-foreground mb-2">Four Pillars</h4>
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Performance (Win Rate, ROI)</span>
                          <span className="text-xs font-semibold text-foreground">40%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Market Efficiency (CLV, EV)</span>
                          <span className="text-xs font-semibold text-foreground">25%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Momentum (Streaks, Form)</span>
                          <span className="text-xs font-semibold text-foreground">20%</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Social Influence (Engagement)</span>
                          <span className="text-xs font-semibold text-foreground">15%</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-foreground mb-2">Tier Rankings</h4>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-yellow-400" />
                          <span className="text-xs font-semibold text-foreground">Elite (9.6-10.0)</span>
                          <span className="text-xs text-muted-foreground">- Top 1%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-blue-400" />
                          <span className="text-xs font-semibold text-foreground">Sharp (8.6-9.5)</span>
                          <span className="text-xs text-muted-foreground">- Beating the market</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-green-400" />
                          <span className="text-xs font-semibold text-foreground">Hot (7.0-8.5)</span>
                          <span className="text-xs text-muted-foreground">- Positive ROI</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-gray-400" />
                          <span className="text-xs font-semibold text-foreground">Active (4.0-6.9)</span>
                          <span className="text-xs text-muted-foreground">- Average performance</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-red-400" />
                          <span className="text-xs font-semibold text-foreground">Cold (1.0-3.9)</span>
                          <span className="text-xs text-muted-foreground">- Below average</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-border/30">
                      <p className="text-xs text-center text-muted-foreground italic">
                        New users start at 5.0 (Active tier)
                      </p>
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Divider */}
              <div className="border-t border-border/40" />

              {/* Friends Leaderboard */}
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500/10 via-background to-green-500/5 border border-green-500/20 p-4">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-green-500/10 rounded-full blur-2xl" />
                
                <div className="relative space-y-3">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 rounded-lg bg-yellow-500/20 backdrop-blur-sm">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                    </div>
                    <h3 className="text-sm font-black bg-gradient-to-r from-yellow-500 to-green-500 bg-clip-text text-transparent">
                      Friends Leaderboard
                    </h3>
                  </div>
                  
                  <div className="space-y-2">
                    {leaderboardData.map((player, idx) => (
                      <div
                        key={idx}
                        className={`relative overflow-hidden flex items-center gap-3 p-3 rounded-xl transition-all backdrop-blur-sm ${
                          player.isCurrentUser
                            ? 'bg-gradient-to-r from-green-500/20 to-green-500/10 border-2 border-green-500/40 shadow-lg shadow-green-500/20'
                            : 'bg-card/40 border border-border/40 hover-elevate'
                        }`}
                        data-testid={`leaderboard-rank-${player.rank}`}
                      >
                        {/* Rank Badge */}
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm shadow-lg ${
                          player.rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-950 shadow-yellow-500/50' :
                          player.rank === 2 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-gray-950 shadow-gray-400/50' :
                          player.rank === 3 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-orange-950 shadow-orange-500/50' :
                          'bg-gradient-to-br from-muted to-muted-foreground/20 text-foreground'
                        }`}>
                          {player.rank === 1 ? <Trophy className="w-4 h-4" /> :
                           player.rank === 2 ? <Medal className="w-4 h-4" /> :
                           player.rank === 3 ? <Award className="w-4 h-4" /> :
                           `#${player.rank}`}
                        </div>
                        
                        {/* Avatar */}
                        <Avatar className="h-10 w-10 border-2 border-border/50 shadow-md">
                          <AvatarImage src={player.avatarUrl || undefined} alt={player.username} />
                          <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                            {player.username.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        
                        {/* Player Info */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-bold truncate ${
                            player.isCurrentUser ? 'text-green-500' : 'text-foreground'
                          }`}>
                            {player.username}
                            {player.isCurrentUser && ' 👑'}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Badge 
                              variant="outline" 
                              className={`${getFadeRanking(player.fadeScore).color} text-[9px] px-1.5 py-0 h-auto`}
                            >
                              {getFadeRanking(player.fadeScore).tier}
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Score Display */}
                        <div className="text-right">
                          <p className={`text-xl font-black ${
                            player.isCurrentUser ? 'text-green-500' : 'text-foreground'
                          }`}>
                            {formatFadeScore(player.fadeScore)}
                          </p>
                          <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wide">
                            Score
                          </p>
                        </div>
                        
                        {/* Highlight glow for current user */}
                        {player.isCurrentUser && (
                          <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent pointer-events-none" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              </div>
            </Card>
          </div>

          {/* Page 3: Personal Betting Profile - ONLY for Real Bets */}
          {isRealBet && (
            <div className="w-full h-full flex-shrink-0 p-2 sm:p-4">
              <Card className="flex flex-col h-full border-0 bg-gradient-to-br from-background via-fade-ice/5 to-background">
                <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto">
                  {/* Profile Header */}
                  <motion.div 
                    className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-fade-ice/10 via-purple-500/10 to-background p-4 sm:p-6 border border-fade-ice/20"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Animated background glow */}
                    <motion.div 
                      className="absolute -top-20 -right-20 w-40 h-40 bg-fade-ice/20 rounded-full blur-3xl"
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    />
                    
                    <div className="relative flex items-start gap-3 sm:gap-4">
                      {/* Avatar */}
                      <Avatar className="w-16 h-16 sm:w-20 sm:h-20 ring-2 sm:ring-4 ring-fade-ice/30 ring-offset-1 sm:ring-offset-2 ring-offset-background">
                        <AvatarImage src={userProfile?.avatar_url || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-fade-ice to-purple-500 text-white text-xl sm:text-2xl font-bold">
                          {userProfile?.username?.[0]?.toUpperCase() || <User className="w-6 h-6 sm:w-8 sm:h-8" />}
                        </AvatarFallback>
                      </Avatar>

                      {/* Name & Stats */}
                      <div className="flex-1 min-w-0">
                        <h2 className="text-xl sm:text-2xl font-black text-foreground truncate">
                          {userProfile?.display_name || userProfile?.username || 'Bettor'}
                        </h2>
                        <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3 truncate">
                          @{userProfile?.username || 'bettor'}
                        </p>

                        {/* Quick Stats */}
                        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                          {/* FADE Score */}
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-fade-fire via-purple-500 to-fade-ice flex items-center justify-center">
                              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                            </div>
                            <div>
                              <p className="text-[10px] sm:text-xs text-muted-foreground">FADE Score</p>
                              <p className="text-base sm:text-lg font-black text-fade-ice">
                                {userProfile?.fade_score?.toFixed(1) || '5.0'}
                              </p>
                            </div>
                          </div>

                          {/* Win Rate */}
                          {userProfile && (userProfile.wins || 0) + (userProfile.losses || 0) > 0 && (
                            <div className="flex items-center gap-1.5 sm:gap-2">
                              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                              <div>
                                <p className="text-[10px] sm:text-xs text-muted-foreground">Win Rate</p>
                                <p className="text-base sm:text-lg font-black text-green-500">
                                  {(((userProfile.wins || 0) / ((userProfile.wins || 0) + (userProfile.losses || 0))) * 100).toFixed(0)}%
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Record */}
                          {userProfile && (userProfile.wins || userProfile.losses) && (
                            <div className="flex items-center gap-1.5 sm:gap-2">
                              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-fade-ice" />
                              <div>
                                <p className="text-[10px] sm:text-xs text-muted-foreground">Record</p>
                                <p className="text-base sm:text-lg font-black">
                                  {userProfile.wins || 0}-{userProfile.losses || 0}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Editable Bio Section */}
                  <motion.div
                    className="space-y-2 sm:space-y-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-fade-ice" />
                        <h4 className="text-xs sm:text-sm font-black text-fade-ice uppercase tracking-wide">Betting Bio</h4>
                      </div>
                      {!isEditingBio ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsEditingBio(true)}
                          className="h-8 hover-elevate active-elevate-2"
                          data-testid="button-edit-bio"
                        >
                          <Edit2 className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setBioText(userProfile?.bio || '');
                              setIsEditingBio(false);
                            }}
                            className="h-8"
                            data-testid="button-cancel-bio"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={handleSaveBio}
                            disabled={isSavingBio}
                            className="h-8 bg-gradient-to-r from-fade-ice to-purple-500"
                            data-testid="button-save-bio"
                          >
                            {isSavingBio ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Check className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      )}
                    </div>

                    {isEditingBio ? (
                      <Textarea
                        value={bioText}
                        onChange={(e) => setBioText(e.target.value)}
                        placeholder="Share your betting philosophy, favorite strategies, or what makes you stand out... (e.g., 'Sharp underdog player 🎯 | NFL & NBA specialist | Live bet enthusiast')"
                        className="resize-none min-h-[80px] sm:min-h-[100px] text-xs sm:text-sm bg-white/5 border-fade-ice/20 focus:border-fade-ice/40"
                        maxLength={200}
                        data-testid="textarea-bio"
                      />
                    ) : (
                      <div className="rounded-lg sm:rounded-xl bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/10 p-3 sm:p-4 min-h-[80px] sm:min-h-[100px] flex items-center justify-center">
                        <p className="text-xs sm:text-sm text-foreground/90 text-center leading-relaxed">
                          {bioText || "Click 'Edit' to add your betting bio and let people know what makes you unique!"}
                        </p>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground text-right">
                      {bioText.length}/200
                    </p>
                  </motion.div>

                  {/* Personality Badges */}
                  {userProfile && (userProfile.current_streak || userProfile.most_successful_sport) && (
                    <motion.div
                      className="space-y-2 sm:space-y-3"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <Medal className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-fade-ice" />
                        <h4 className="text-xs sm:text-sm font-black text-fade-ice uppercase tracking-wide">Achievements</h4>
                      </div>
                      
                      <div className="flex gap-1.5 sm:gap-2 flex-wrap">
                        {userProfile.current_streak && userProfile.current_streak > 0 && (
                          <Badge className="px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm bg-gradient-to-r from-green-500/20 to-green-400/10 border-green-500/30 text-green-400 font-bold">
                            <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1" />
                            {userProfile.current_streak} {userProfile.streak_type === 'win' ? 'Win' : 'Loss'} Streak
                          </Badge>
                        )}
                        {userProfile.most_successful_sport && (
                          <Badge className="px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm bg-gradient-to-r from-fade-ice/20 to-purple-500/10 border-fade-ice/30 text-fade-ice font-bold">
                            <Trophy className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1" />
                            {userProfile.most_successful_sport} Specialist
                          </Badge>
                        )}
                        {userProfile.total_bets && userProfile.total_bets >= 50 && (
                          <Badge className="px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm bg-gradient-to-r from-yellow-500/20 to-orange-400/10 border-yellow-500/30 text-yellow-400 font-bold">
                            <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-1" />
                            Veteran ({userProfile.total_bets} bets)
                          </Badge>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Share Header */}
                  <motion.div
                    className="text-center space-y-1.5 sm:space-y-2 pt-3 sm:pt-4 border-t border-border/30"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Share2 className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-fade-ice" />
                    <h3 className="text-base sm:text-lg font-bold">Share Your Profile</h3>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      Let your friends see your betting prowess
                    </p>
                  </motion.div>

                <div className="space-y-3">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleShare(); triggerHaptic('medium'); }}
                      size="lg"
                      className="w-full gap-2 bg-gradient-to-r from-fade-fire to-fade-ice hover:brightness-110"
                      data-testid="button-share"
                    >
                      <Share2 className="h-5 w-5" />
                      Share Now
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleDownloadBetslip(); triggerHaptic('medium'); }}
                      disabled={isGeneratingImage}
                      size="lg"
                      className="w-full gap-2 bg-gradient-to-r from-fade-fire to-fade-ice hover:brightness-110"
                      data-testid="button-download-betslip"
                    >
                      {isGeneratingImage ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          {generationStatus || 'Exporting...'}
                        </>
                      ) : (
                        <>
                          <ImageIcon className="h-5 w-5" />
                          Download Bet Card
                        </>
                      )}
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleGenerateCardImage(); triggerHaptic('light'); }}
                      disabled={isGeneratingImage || !bet.id}
                      variant="outline"
                      size="lg"
                      className="w-full gap-2"
                      data-testid="button-generate-card"
                    >
                      {isGeneratingImage ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          {generationStatus || 'Generating...'}
                        </>
                      ) : (
                        <>
                          <ImageIcon className="h-5 w-5" />
                          Generate Preview Image
                        </>
                      )}
                    </Button>
                  </motion.div>
                
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                  <Button 
                    onClick={() => { handleCopy(); triggerHaptic('light'); }}
                    variant="outline"
                    size="lg" 
                    className="w-full gap-2"
                    data-testid="button-copy-link"
                  >
                    <Copy className="h-5 w-5" />
                    Copy Link
                  </Button>
                </motion.div>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-3 text-center">
                  Share to Platform
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleSMS(); triggerHaptic('light'); }}
                      variant="outline" 
                      className="w-full gap-2 h-16 flex-col hover-elevate"
                      data-testid="button-imessage"
                    >
                      <MessageCircle className="h-5 w-5" />
                      <span className="text-xs">iMessage</span>
                    </Button>
                  </motion.div>
                  
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleInstagram(); triggerHaptic('light'); }}
                      variant="outline" 
                      className="w-full gap-2 h-16 flex-col hover-elevate"
                      data-testid="button-instagram"
                    >
                      <FaInstagram className="h-5 w-5" />
                      <span className="text-xs">Instagram</span>
                    </Button>
                  </motion.div>
                  
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleTwitter(); triggerHaptic('light'); }}
                      variant="outline" 
                      className="w-full gap-2 h-16 flex-col hover-elevate"
                      data-testid="button-twitter"
                    >
                      <FaXTwitter className="h-5 w-5" />
                      <span className="text-xs">X (Twitter)</span>
                    </Button>
                  </motion.div>
                  
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                    <Button 
                      onClick={() => { handleDiscord(); triggerHaptic('light'); }}
                      variant="outline" 
                      className="w-full gap-2 h-16 flex-col hover-elevate"
                      data-testid="button-discord"
                    >
                      <Send className="h-5 w-5" />
                      <span className="text-xs">Discord</span>
                    </Button>
                  </motion.div>
                </div>
              </div>

              {bet.id && (
                <div className="pt-4 border-t border-border/30">
                  <p className="text-xs text-center text-muted-foreground mb-3 font-medium">
                    Live Shareable Link
                  </p>
                  <a 
                    href={getBetUrl()} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block text-xs bg-muted/30 px-3 py-3 rounded-lg text-center break-all font-mono border border-border/30 hover:bg-muted/50 hover:border-primary/30 transition-colors text-primary underline"
                    data-testid="link-share-url"
                  >
                    {getBetUrl()}
                  </a>
                </div>
              )}
                </div>
            </Card>
          </div>
          )}
        </div>
      </div>

      {/* Swipe hint text */}
      <p className="text-xs text-center text-muted-foreground">
        Swipe left or right to view more
      </p>
      </div>
    </div>
  );
};
