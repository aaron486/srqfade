import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, Share2, MessageCircle, Send, TrendingUp, TrendingDown, Flame, Snowflake, Zap, Target, User, BarChart3 } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState("bet");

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
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Tab Navigation */}
        <TabsList className="grid w-full grid-cols-3 mb-4 bg-muted/50">
          <TabsTrigger value="bet" className="gap-2" data-testid="tab-bet">
            <Target className="w-4 h-4" />
            Bet
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-2" data-testid="tab-profile">
            <User className="w-4 h-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="share" className="gap-2" data-testid="tab-share">
            <Share2 className="w-4 h-4" />
            Share
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Bet Details */}
        <TabsContent value="bet" className="space-y-4 m-0">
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
              {/* Header with logo */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={fadeLogo} alt="FADE" className="h-9 drop-shadow-lg" />
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                </div>
                <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">
                  {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Badge>
              </div>

              {/* User info */}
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

              {/* Bet Details */}
              <div className="relative">
                {/* Sport badge */}
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-primary uppercase tracking-widest">
                    {bet.sport}
                  </span>
                </div>

                {/* Event name */}
                <h3 className="text-xl font-extrabold text-foreground leading-tight mb-4">
                  {bet.event_name}
                </h3>

                {/* Market type */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 rounded-full mb-4">
                  <Zap className="w-3.5 h-3.5 text-primary" />
                  <span className="text-sm font-bold text-primary">
                    {marketLabels[bet.market] || bet.market}
                  </span>
                </div>

                {/* Selection and odds */}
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
                  
                  {/* Payout grid */}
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

                {/* Notes */}
                {bet.notes && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-muted/40 to-muted/20 rounded-xl border border-border/30">
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Analysis</p>
                    <p className="text-sm text-foreground/90 leading-relaxed italic">"{bet.notes}"</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-border/30">
                <p className="text-xs text-center font-medium bg-gradient-to-r from-muted-foreground via-foreground/60 to-muted-foreground bg-clip-text text-transparent">
                  Bet Together on FADE 🎯
                </p>
              </div>
            </div>
          </Card>

          {/* TAIL/FADE Buttons */}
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
        </TabsContent>

        {/* Tab 2: Profile Stats */}
        <TabsContent value="profile" className="space-y-4 m-0">
          <Card className="p-6 space-y-6 bg-gradient-to-br from-card via-card to-card/95">
            {/* Profile Header */}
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
                  
                  {/* FADE Score Badge */}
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

                  {/* Ranking */}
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

            {/* Tier Description */}
            {fadeScore !== undefined && (
              <div className="p-4 bg-gradient-to-r from-muted/40 to-muted/20 rounded-xl border border-border/30">
                <p className="text-sm text-foreground/90 text-center leading-relaxed">
                  {getFadeRanking(fadeScore).description}
                </p>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20">
                <TrendingUp className="w-6 h-6 text-primary mx-auto mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Credibility</p>
                <p className="text-lg font-bold text-foreground">
                  {getFadeRanking(fadeScore).tier}
                </p>
              </div>
              
              <div className="text-center p-4 bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl border border-accent/20">
                <BarChart3 className="w-6 h-6 text-accent mx-auto mb-2" />
                <p className="text-xs text-muted-foreground mb-1">Percentile</p>
                <p className="text-lg font-bold text-foreground">
                  {userRank ? `Top ${Math.round((userRank / 100) * 100)}%` : 'N/A'}
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-border/30 text-center">
              <p className="text-xs text-muted-foreground">
                FADE Score measures betting performance, edge, and consistency
              </p>
            </div>
          </Card>
        </TabsContent>

        {/* Tab 3: Share Options */}
        <TabsContent value="share" className="space-y-4 m-0">
          <Card className="p-6 space-y-6">
            <div className="text-center space-y-2">
              <Share2 className="w-12 h-12 mx-auto text-primary" />
              <h3 className="text-xl font-bold">Share Your Pick</h3>
              <p className="text-sm text-muted-foreground">
                Let your friends know about this bet
              </p>
            </div>

            {/* Primary Share Actions */}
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

            {/* Social Platform Grid */}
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

            {/* Live Link */}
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
        </TabsContent>
      </Tabs>
    </div>
  );
};
