import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Copy, Share2, MessageCircle, Send, TrendingUp, TrendingDown, Flame, Snowflake, Zap, Target } from 'lucide-react';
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
    const text = encodeURIComponent(getBetText());
    window.open(`sms:?body=${text}`, '_blank');
    toast({
      title: "iMessage Opened",
      description: "Share your bet link with friends",
    });
  };

  const handleInstagram = () => {
    const betUrl = getBetUrl();
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    navigator.clipboard.writeText(betUrl);
    toast({
      title: "Link Copied!",
      description: "Paste into Instagram Stories or DMs",
      duration: 4000,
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
    
    const tweetText = `🎯 Just logged this bet on FADE!\n\n${bet.sport} • ${bet.event_name}\n${marketLabels[bet.market] || bet.market}: ${bet.selection}\n\nCheck it out:`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(betUrl)}`;
    window.open(url, '_blank', 'width=550,height=420');
    toast({
      title: "Opening X (Twitter)",
      description: "Share your bet with followers",
    });
  };

  const handleDiscord = () => {
    const betUrl = getBetUrl();
    if (!betUrl) {
      toast({
        title: "Unable to Share",
        description: "Bet must be saved first",
        variant: "destructive",
      });
      return;
    }
    
    navigator.clipboard.writeText(`🎯 Check out my bet on FADE!\n${betUrl}`);
    toast({
      title: "Link Copied!",
      description: "Paste in your Discord server",
      duration: 4000,
    });
  };

  return (
    <div className="space-y-4 w-full max-w-md mx-auto">
      {/* Dynamic Shareable Visual Card */}
      <Card 
        ref={cardRef}
        className="relative overflow-hidden border-2 bg-gradient-to-br from-card via-card/95 to-card shadow-2xl"
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 animate-pulse" style={{ animationDuration: '3s' }} />
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-accent/20 to-transparent rounded-full blur-3xl opacity-50" />
        
        {/* Fire to Ice gradient border glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-accent via-primary to-primary opacity-20 blur-xl" />
        
        <div className="relative p-6 space-y-5">
          {/* Header with logo and animated accent */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={fadeLogo} alt="FADE" className="h-9 drop-shadow-lg" />
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            </div>
            <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Badge>
          </div>

          {/* User info with enhanced styling */}
          {username && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-background/80 to-background/50 backdrop-blur-sm border border-border/50">
              <Avatar className="w-14 h-14 ring-2 ring-primary/30 ring-offset-2 ring-offset-background">
                <AvatarImage src={avatarUrl} alt={username} />
                <AvatarFallback className="bg-gradient-to-br from-primary/40 to-accent/40 text-xl font-bold">
                  {username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-lg text-foreground truncate">{username}</p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {fadeScore !== undefined && (
                    <Badge 
                      variant="outline" 
                      className={`text-xs px-2.5 py-0.5 font-semibold ${getFadeRanking(fadeScore).color} bg-background/50`}
                    >
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {getFadeRanking(fadeScore).tier} • {Math.round(fadeScore)}
                    </Badge>
                  )}
                  {userRank !== undefined && (
                    <Badge variant="outline" className="text-xs px-2.5 py-0.5 bg-background/50">
                      #{userRank.toLocaleString()}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bet Details Card with enhanced visuals */}
          <div className="relative">
            {/* Sport badge with icon */}
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold text-primary uppercase tracking-widest">
                {bet.sport}
              </span>
            </div>

            {/* Event name with gradient text */}
            <h3 className="text-xl font-extrabold text-foreground leading-tight mb-4 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              {bet.event_name}
            </h3>

            {/* Market type badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 rounded-full mb-4">
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span className="text-sm font-bold text-primary">
                {marketLabels[bet.market] || bet.market}
              </span>
            </div>

            {/* Selection and odds showcase */}
            <div className="p-5 bg-gradient-to-br from-muted/50 via-muted/30 to-transparent backdrop-blur rounded-2xl border border-border/50 shadow-lg space-y-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-lg font-bold text-foreground flex-1">
                  {bet.selection}
                </p>
                <div className="text-right">
                  <p className="text-3xl font-black bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                    {formatOdds(bet.odds)}
                  </p>
                </div>
              </div>
              
              {/* Stake and payout grid */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/30">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Stake</p>
                  <p className="text-xl font-bold text-foreground">
                    {bet.stake_units}<span className="text-sm text-muted-foreground">u</span>
                  </p>
                </div>
                <div className="text-center border-x border-border/30">
                  <p className="text-xs text-muted-foreground mb-1">To Win</p>
                  <p className="text-xl font-bold text-primary">
                    +{potentialProfit.toFixed(1)}<span className="text-sm">u</span>
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Total</p>
                  <p className="text-xl font-bold text-foreground">
                    {totalReturn.toFixed(1)}<span className="text-sm text-muted-foreground">u</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Notes section */}
            {bet.notes && (
              <div className="mt-4 p-4 bg-gradient-to-r from-muted/40 to-muted/20 rounded-xl border border-border/30">
                <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Analysis</p>
                <p className="text-sm text-foreground/90 leading-relaxed italic">"{bet.notes}"</p>
              </div>
            )}
          </div>

          {/* Footer branding */}
          <div className="pt-4 border-t border-border/30">
            <p className="text-xs text-center font-medium bg-gradient-to-r from-muted-foreground via-foreground/60 to-muted-foreground bg-clip-text text-transparent">
              Bet Together on FADE 🎯
            </p>
          </div>
        </div>
      </Card>

      {/* Dynamic TAIL/FADE Action Buttons */}
      {user && (onTail || onFade) && (
        <div className="grid grid-cols-2 gap-3">
          {onTail && (
            <Button
              onClick={onTail}
              size="lg"
              className="relative w-full h-14 bg-gradient-to-r from-primary via-primary to-primary/90 hover:from-primary/95 hover:via-primary/90 hover:to-primary/80 text-primary-foreground font-black text-base tracking-wide shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 overflow-hidden group"
              data-testid="button-tail"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 group-hover:translate-x-full transition-transform duration-500" />
              <Snowflake className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform" />
              TAIL THIS PICK
              <TrendingUp className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Button>
          )}
          {onFade && (
            <Button
              onClick={onFade}
              size="lg"
              variant="outline"
              className="relative w-full h-14 border-2 border-accent/60 bg-gradient-to-r from-accent/10 to-accent/5 hover:from-accent/20 hover:to-accent/15 hover:border-accent text-accent font-black text-base tracking-wide shadow-lg hover:shadow-xl hover:shadow-accent/20 transition-all duration-300 overflow-hidden group"
              data-testid="button-fade"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-accent/0 via-accent/20 to-accent/0 group-hover:translate-x-full transition-transform duration-500" />
              <Flame className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
              FADE THIS PICK
              <TrendingDown className="h-4 w-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Button>
          )}
        </div>
      )}

      {/* Share Actions */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 justify-center">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Share Your Pick
          </p>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          <Button 
            onClick={handleCopy}
            variant="outline" 
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-copy-link"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          
          <Button 
            onClick={handleShare}
            variant="outline" 
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-share"
          >
            <Share2 className="h-3.5 w-3.5" />
          </Button>
          
          <Button 
            onClick={handleSMS}
            variant="outline" 
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-imessage"
          >
            <MessageCircle className="h-3.5 w-3.5" />
          </Button>
          
          <Button 
            onClick={handleInstagram}
            variant="outline" 
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-instagram"
          >
            <FaInstagram className="h-3.5 w-3.5" />
          </Button>
          
          <Button 
            onClick={handleTwitter}
            variant="outline" 
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-twitter"
          >
            <FaXTwitter className="h-3.5 w-3.5" />
          </Button>
          
          <Button 
            onClick={handleDiscord}
            variant="outline" 
            size="sm"
            className="w-full hover-elevate"
            data-testid="button-discord"
          >
            <Send className="h-3.5 w-3.5" />
          </Button>
        </div>
        
        {bet.id && (
          <div className="pt-3 border-t border-border/30">
            <p className="text-xs text-center text-muted-foreground mb-2 font-medium">
              Live Link
            </p>
            <code className="block text-xs bg-muted/30 px-3 py-2 rounded-lg text-center break-all font-mono" data-testid="text-share-url">
              {getBetUrl()}
            </code>
          </div>
        )}
      </div>
    </div>
  );
};
