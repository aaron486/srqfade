import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Copy, Share2, MessageCircle, Send, TrendingUp, Flame, Snowflake } from 'lucide-react';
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
      // Positive odds: profit = stake × (odds / 100)
      return stake * (odds / 100);
    } else {
      // Negative odds: profit = stake × (100 / |odds|)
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
    
    // Copy link for Instagram Stories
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
    <div className="space-y-6 w-full max-w-md mx-auto">
      {/* Shareable Visual Card */}
      <Card 
        ref={cardRef}
        className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background via-background to-primary/5"
      >
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl" />
        
        <div className="relative p-6 space-y-4">
          {/* Header with logo */}
          <div className="flex items-center justify-between">
            <img src={fadeLogo} alt="FADE" className="h-8" />
            <span className="text-xs font-medium text-muted-foreground">
              {new Date().toLocaleDateString()}
            </span>
          </div>

          {/* User info */}
          {username && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12 ring-2 ring-primary/20">
                  <AvatarImage src={avatarUrl} alt={username} />
                  <AvatarFallback className="bg-gradient-to-br from-primary/30 to-accent/30 text-xl font-bold text-foreground">
                    {username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-bold text-foreground">{username}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {fadeScore !== undefined && (
                      <Badge 
                        variant="outline" 
                        className={`text-xs px-2 py-0.5 ${getFadeRanking(fadeScore).color}`}
                      >
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {getFadeRanking(fadeScore).tier} • {Math.round(fadeScore)}
                      </Badge>
                    )}
                    {userRank !== undefined && (
                      <Badge variant="outline" className="text-xs px-2 py-0.5 text-muted-foreground">
                        Ranked #{userRank.toLocaleString()}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bet Details */}
          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {bet.sport}
              </p>
              <p className="text-lg font-bold text-foreground leading-tight">
                {bet.event_name}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs font-semibold rounded">
                {marketLabels[bet.market] || bet.market}
              </span>
            </div>

            <div className="p-4 bg-card/50 backdrop-blur rounded-lg border border-border/50 space-y-3">
              <p className="text-base font-semibold text-foreground">
                {bet.selection}
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Odds</p>
                  <p className="text-xl font-bold text-primary">
                    {formatOdds(bet.odds)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Stake</p>
                  <p className="text-xl font-bold text-foreground">
                    {bet.stake_units}u
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-border/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">To Win</p>
                    <p className="text-lg font-bold text-primary">
                      +{potentialProfit.toFixed(2)}u
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Total Return</p>
                    <p className="text-lg font-bold text-foreground">
                      {totalReturn.toFixed(2)}u
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {bet.notes && (
              <div className="p-3 bg-muted/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Notes</p>
                <p className="text-sm text-foreground italic">{bet.notes}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-border/30">
            <p className="text-xs text-center text-muted-foreground">
              Bet Together on FADE 🎯
            </p>
          </div>
        </div>
      </Card>

      {/* FADE/TAIL Action Buttons */}
      {user && (onTail || onFade) && (
        <div className="grid grid-cols-2 gap-3">
          {onTail && (
            <Button
              onClick={onTail}
              size="lg"
              className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-bold gap-2"
              data-testid="button-tail"
            >
              <Snowflake className="h-5 w-5" />
              TAIL
            </Button>
          )}
          {onFade && (
            <Button
              onClick={onFade}
              size="lg"
              variant="outline"
              className="w-full border-accent/50 hover:bg-accent/10 hover:border-accent font-bold gap-2"
              data-testid="button-fade"
            >
              <Flame className="h-5 w-5 text-accent" />
              FADE
            </Button>
          )}
        </div>
      )}

      {/* Share Actions */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-center text-muted-foreground">
          Share Your Bet
        </p>
        
        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={handleCopy}
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-copy-link"
          >
            <Copy className="h-4 w-4" />
            Copy Link
          </Button>
          
          <Button 
            onClick={handleShare}
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-share"
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>
          
          <Button 
            onClick={handleSMS}
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-imessage"
          >
            <MessageCircle className="h-4 w-4" />
            iMessage
          </Button>
          
          <Button 
            onClick={handleInstagram}
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-instagram"
          >
            <FaInstagram className="h-4 w-4" />
            Instagram
          </Button>
          
          <Button 
            onClick={handleTwitter}
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-twitter"
          >
            <FaXTwitter className="h-4 w-4" />
            X
          </Button>
          
          <Button 
            onClick={handleDiscord}
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-discord"
          >
            <Send className="h-4 w-4" />
            Discord
          </Button>
        </div>
        
        {bet.id && (
          <div className="pt-3 border-t border-border/30">
            <p className="text-xs text-center text-muted-foreground mb-2">
              Live Link
            </p>
            <code className="block text-xs bg-muted/30 px-3 py-2 rounded text-center break-all" data-testid="text-share-url">
              {getBetUrl()}
            </code>
          </div>
        )}
      </div>
    </div>
  );
};