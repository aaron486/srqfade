import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { TrendingUp, TrendingDown, ChevronDown, Info, BarChart3, Share2, Copy, MessageCircle, Send } from 'lucide-react';
import { FaInstagram } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { getFadeRanking } from '@/lib/fadeScore';
import fadeLogo from '@assets/Fade Black_1761882235365.png';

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
  };
  username?: string;
  avatarUrl?: string;
  fadeScore?: number;
  userRank?: number;
  onTail?: () => void;
  onFade?: () => void;
}

export const ShareableBetCard = ({ bet, username, avatarUrl, fadeScore = 50, userRank, onTail, onFade }: ShareableBetCardProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [moreInfoOpen, setMoreInfoOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const formatOdds = (odds: number) => {
    return odds > 0 ? `+${odds}` : odds.toString();
  };

  const calculatePayout = () => {
    const stake = bet.stake_units;
    const odds = bet.odds;
    
    if (odds > 0) {
      return stake * (odds / 100);
    } else {
      return stake * (100 / Math.abs(odds));
    }
  };

  const potentialProfit = calculatePayout();
  const totalReturn = bet.stake_units + potentialProfit;

  const marketLabels: Record<string, string> = {
    'ML': 'Moneyline',
    'Spread': 'Spread',
    'Total': 'Total',
    'Prop': 'Prop Bet',
    'Future': 'Future',
    'Parlay': 'Parlay'
  };

  const getBetUrl = () => {
    if (!bet.id) return '';
    const baseUrl = window.location.origin;
    return `${baseUrl}/bet/${bet.id}`;
  };

  const getBetText = () => {
    const betUrl = getBetUrl();
    const urlText = betUrl ? `\n\n${betUrl}` : '';
    return `🎯 ${username || 'Someone'} just logged a bet on FADE!\n\n${bet.sport} • ${bet.event_name}\n${marketLabels[bet.market] || bet.market}: ${bet.selection}\n\nOdds: ${formatOdds(bet.odds)} | Stake: ${bet.stake_units}u${bet.notes ? `\n\n💭 ${bet.notes}` : ''}${urlText}\n\nJoin me on FADE - Bet Together 🚀`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getBetText());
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
    const text = getBetText();
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My FADE Bet',
          text: text,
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
    const betUrl = getBetUrl();
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }

    // Enhanced iMessage sharing with better mobile support
    const shareText = `🎯 Check out my bet on FADE!\n\n${bet.sport} • ${bet.event_name}\n${bet.selection}\n\n${betUrl}`;
    const encodedText = encodeURIComponent(shareText);
    
    // Try to detect iOS for better iMessage integration
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    if (isIOS) {
      // On iOS, use sms: protocol
      window.location.href = `sms:&body=${encodedText}`;
    } else {
      // On Android/Desktop, try sms: protocol
      window.open(`sms:?body=${encodedText}`, '_blank');
    }
    
    toast({
      title: "Opening Messages",
      description: "Share your bet via text message",
    });
  };

  const handleInstagram = async () => {
    const betUrl = getBetUrl();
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
          text: `🎯 ${bet.sport} • ${bet.selection}`,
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
    const betUrl = getBetUrl();
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    // Enhanced Twitter/X sharing
    const tweetText = `🎯 Just logged this bet on FADE!\n\n${bet.sport} • ${bet.event_name}\n${marketLabels[bet.market] || bet.market}: ${bet.selection}\nOdds: ${formatOdds(bet.odds)}\n\nCheck it out:`;
    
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

  const handleDiscord = async () => {
    const betUrl = getBetUrl();
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    const discordMessage = `🎯 **Check out my bet on FADE!**\n\n**${bet.sport}** • ${bet.event_name}\n**${marketLabels[bet.market] || bet.market}**: ${bet.selection}\n**Odds**: ${formatOdds(bet.odds)} | **Stake**: $${bet.stake_units}\n\n${betUrl}`;
    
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

  // Swipe gesture handlers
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

    if (isLeftSwipe && currentPage < 2) {
      setCurrentPage(currentPage + 1);
    }
    if (isRightSwipe && currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }

    setTouchStart(0);
    setTouchEnd(0);
  };

  // Mock Last 10 record - in production, this would come from props
  const last10Record = { wins: 7, losses: 3 };
  const winPercentage = (last10Record.wins / (last10Record.wins + last10Record.losses)) * 100;

  return (
    <div className="space-y-4 w-full max-w-md mx-auto">
      {/* Page Indicators */}
      <div className="flex justify-center gap-2">
        {[0, 1, 2].map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`h-2 rounded-full transition-all ${
              currentPage === page ? 'w-8 bg-primary' : 'w-2 bg-muted'
            }`}
            data-testid={`page-indicator-${page}`}
          />
        ))}
      </div>

      {/* Swipeable Container */}
      <div 
        ref={containerRef}
        className="relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div 
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentPage * 100}%)` }}
        >
          {/* Page 1: Premium Bet Card */}
          <div className="w-full flex-shrink-0">
            <Card 
              ref={cardRef}
              className="relative overflow-hidden border-0 bg-black text-white shadow-2xl rounded-3xl"
            >
              <div className="relative p-6 space-y-5">
                {/* Header: Profile + Logo */}
                <div className="flex items-center gap-4">
                  <Avatar className="w-20 h-20 ring-2 ring-white/20 flex-shrink-0">
                    <AvatarImage src={avatarUrl} alt={username} />
                    <AvatarFallback className="bg-gradient-to-br from-primary/60 to-accent/60 text-2xl font-bold">
                      {username?.charAt(0).toUpperCase() || 'A'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <img 
                      src={fadeLogo} 
                      alt="FADE" 
                      className="h-10 mb-1.5 brightness-0 invert" 
                    />
                    <p className="text-white font-semibold text-lg tracking-wide">
                      @{username || 'anonymous'}
                    </p>
                  </div>
                </div>

                {/* Sport Expertise Badge */}
                {fadeScore !== undefined && (
                  <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl border border-primary/30">
                    <div className="w-12 h-12 rounded-full bg-primary/30 flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-white uppercase tracking-wider">
                        {bet.sport} EXPERT
                      </p>
                      <p className="text-xs text-white/70">
                        {getFadeRanking(fadeScore).tier} • Score: {Math.round(fadeScore)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Bet Type + Last 10 Record */}
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <p className="text-xs text-white/60 mb-1 uppercase tracking-wider">Bet Type</p>
                      <h3 className="text-xl font-bold text-white uppercase tracking-wide">
                        {marketLabels[bet.market] || bet.market}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-white/60 mb-1 uppercase tracking-wider">Last 10</p>
                      <div className="relative w-16 h-16">
                        {/* Circular progress indicator */}
                        <svg className="w-16 h-16 transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="none"
                            className="text-gray-700"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="28"
                            stroke="currentColor"
                            strokeWidth="6"
                            fill="none"
                            strokeDasharray={`${(winPercentage / 100) * 176} 176`}
                            className="text-green-500"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-sm font-bold text-white">{last10Record.wins}-{last10Record.losses}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Team/Selection */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 bg-black/40 rounded-xl border border-white/10">
                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl flex-shrink-0">
                        🏈
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-lg font-bold text-white mb-0.5">
                          {bet.selection}
                        </p>
                        <p className="text-xs text-white/50 uppercase tracking-wide">
                          {marketLabels[bet.market] || bet.market}
                        </p>
                      </div>
                    </div>
                    
                    <div className="px-3">
                      <p className="text-xs text-white/50 uppercase tracking-wide mb-1">Event</p>
                      <p className="text-sm text-white/80 font-medium">
                        {bet.event_name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stake + Return */}
                <div className="bg-black/50 rounded-2xl p-5 border border-white/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-white/60 mb-1 uppercase tracking-wide">Stake</p>
                      <p className="text-2xl font-bold text-white">
                        ${bet.stake_units}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    
                    <div className="text-right">
                      <p className="text-xs text-white/60 mb-1 uppercase tracking-wide">Return</p>
                      <p className="text-2xl font-bold text-white">
                        ${totalReturn.toFixed(0)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* More Info Collapsible */}
                <Collapsible open={moreInfoOpen} onOpenChange={setMoreInfoOpen}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full bg-gray-800 hover:bg-gray-700 text-white rounded-xl py-6"
                      data-testid="button-more-info"
                    >
                      <Info className="w-5 h-5 mr-2" />
                      MORE INFO
                      <ChevronDown className={`w-5 h-5 ml-2 transition-transform ${moreInfoOpen ? 'rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3 space-y-3">
                    <div className="p-4 bg-gray-900/50 rounded-xl border border-white/10">
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <p className="text-xs text-white/60 mb-1">Odds</p>
                          <p className="text-lg font-bold text-primary">{formatOdds(bet.odds)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-white/60 mb-1">To Win</p>
                          <p className="text-lg font-bold text-green-500">+${potentialProfit.toFixed(0)}</p>
                        </div>
                      </div>
                      
                      {bet.notes && (
                        <>
                          <div className="h-px bg-white/10 my-3" />
                          <div>
                            <p className="text-xs text-white/60 mb-2 uppercase tracking-wide">Analysis</p>
                            <p className="text-sm text-white/80 italic">"{bet.notes}"</p>
                          </div>
                        </>
                      )}
                      
                      {userRank && (
                        <>
                          <div className="h-px bg-white/10 my-3" />
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-white/60">Ranking</p>
                            <p className="text-sm font-semibold text-white">#{userRank.toLocaleString()}</p>
                          </div>
                        </>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                {/* Action Buttons: TAIL + FADE */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Button
                    onClick={onTail}
                    disabled={!onTail}
                    size="lg"
                    className="w-full h-16 bg-green-500 hover:bg-green-600 text-white font-black text-xl tracking-wider rounded-xl shadow-lg shadow-green-500/30"
                    data-testid="button-tail"
                  >
                    TAIL
                  </Button>
                  <Button
                    onClick={onFade}
                    disabled={!onFade}
                    size="lg"
                    className="w-full h-16 bg-red-500 hover:bg-red-600 text-white font-black text-xl tracking-wider rounded-xl shadow-lg shadow-red-500/30"
                    data-testid="button-fade"
                  >
                    FADE
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Page 2: Profile Stats */}
          <div className="w-full flex-shrink-0 px-4">
            <Card className="p-6 space-y-6 bg-gradient-to-br from-card via-card to-card/95">
              {username && (
                <div className="text-center space-y-4">
                  <Avatar className="w-24 h-24 mx-auto ring-4 ring-primary/30 ring-offset-4 ring-offset-background">
                    <AvatarImage src={avatarUrl} alt={username} />
                    <AvatarFallback className="bg-gradient-to-br from-primary/40 to-accent/40 text-3xl font-bold">
                      {username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">{username}</h2>
                    
                    {fadeScore !== undefined && (
                      <div className="flex flex-col items-center gap-3 mb-4">
                        <Badge 
                          variant="outline" 
                          className={`text-base px-4 py-2 font-bold ${getFadeRanking(fadeScore).color} bg-background/50`}
                        >
                          <TrendingUp className="w-4 h-4 mr-2" />
                          {getFadeRanking(fadeScore).tier}
                        </Badge>
                        
                        <div className="text-center">
                          <p className="text-4xl font-black bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                            {Math.round(fadeScore)}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">FADE Score</p>
                        </div>
                      </div>
                    )}

                    {userRank !== undefined && (
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted/30 rounded-full border border-border/50">
                        <BarChart3 className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold">
                          Ranked <span className="text-primary font-bold">#{userRank.toLocaleString()}</span> Overall
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {fadeScore !== undefined && (
                <div className="p-4 bg-gradient-to-r from-muted/40 to-muted/20 rounded-xl border border-border/30">
                  <p className="text-sm text-foreground/90 text-center leading-relaxed">
                    {getFadeRanking(fadeScore).description}
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-border/30 text-center">
                <p className="text-xs text-muted-foreground">
                  Last 10 Picks: {last10Record.wins}W - {last10Record.losses}L ({winPercentage.toFixed(0)}%)
                </p>
              </div>
            </Card>
          </div>

          {/* Page 3: Share Options */}
          <div className="w-full flex-shrink-0 px-4">
            <Card className="p-6 space-y-6">
              <div className="text-center space-y-2">
                <Share2 className="w-12 h-12 mx-auto text-primary" />
                <h3 className="text-xl font-bold">Share Your Pick</h3>
                <p className="text-sm text-muted-foreground">
                  Let your friends know about this bet
                </p>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={handleShare}
                  size="lg"
                  className="w-full gap-2 bg-gradient-to-r from-primary to-primary/80"
                  data-testid="button-share"
                >
                  <Share2 className="h-5 w-5" />
                  Share Now
                </Button>
                
                <Button 
                  onClick={handleCopy}
                  variant="outline"
                  size="lg" 
                  className="w-full gap-2"
                  data-testid="button-copy-link"
                >
                  <Copy className="h-5 w-5" />
                  Copy Link
                </Button>
              </div>

              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-3 text-center">
                  Share to Platform
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    onClick={handleSMS}
                    variant="outline" 
                    className="w-full gap-2 h-16 flex-col hover-elevate"
                    data-testid="button-imessage"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span className="text-xs">iMessage</span>
                  </Button>
                  
                  <Button 
                    onClick={handleInstagram}
                    variant="outline" 
                    className="w-full gap-2 h-16 flex-col hover-elevate"
                    data-testid="button-instagram"
                  >
                    <FaInstagram className="h-5 w-5" />
                    <span className="text-xs">Instagram</span>
                  </Button>
                  
                  <Button 
                    onClick={handleTwitter}
                    variant="outline" 
                    className="w-full gap-2 h-16 flex-col hover-elevate"
                    data-testid="button-twitter"
                  >
                    <FaXTwitter className="h-5 w-5" />
                    <span className="text-xs">X (Twitter)</span>
                  </Button>
                  
                  <Button 
                    onClick={handleDiscord}
                    variant="outline" 
                    className="w-full gap-2 h-16 flex-col hover-elevate"
                    data-testid="button-discord"
                  >
                    <Send className="h-5 w-5" />
                    <span className="text-xs">Discord</span>
                  </Button>
                </div>
              </div>

              {bet.id && (
                <div className="pt-4 border-t border-border/30">
                  <p className="text-xs text-center text-muted-foreground mb-3 font-medium">
                    Live Shareable Link
                  </p>
                  <code className="block text-xs bg-muted/30 px-3 py-3 rounded-lg text-center break-all font-mono border border-border/30" data-testid="text-share-url">
                    {getBetUrl()}
                  </code>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Swipe hint text */}
      <p className="text-xs text-center text-muted-foreground">
        Swipe left or right to view more
      </p>
    </div>
  );
};
