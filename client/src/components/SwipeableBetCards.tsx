import { useState, useRef, TouchEvent } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { ChevronLeft, ChevronRight, TrendingUp, Plus, Minus } from 'lucide-react';
import fadeLogoUrl from '@assets/Fade Black_1761882235365.png';
import tailButtonUrl from '@assets/Firefly_make this say tail 526738_1762073775545.png';

interface BetCard {
  id: string;
  gameId: string;
  sport: string;
  sportTitle: string;
  awayTeam: string;
  homeTeam: string;
  commenceTime: string;
  betType: 'Moneyline' | 'Spread' | 'Total';
  selection: string;
  odds: number;
  description: string;
  alternateSelection: string;
  alternateOdds: number;
  point?: number;
  isLive?: boolean;
  scores?: {
    away: number;
    home: number;
  };
  teamLogo?: string;
}

interface SwipeableBetCardsProps {
  betCards: BetCard[];
  onTail: (card: BetCard, stake: number) => Promise<void>;
  onFade: (card: BetCard, stake: number) => Promise<void>;
}

const formatOdds = (odds: number) => {
  return odds > 0 ? `+${odds}` : `${odds}`;
};

const calculateReturn = (odds: number, stake: number) => {
  if (odds > 0) {
    return stake + (stake * (odds / 100));
  } else {
    return stake + (stake / (Math.abs(odds) / 100));
  }
};

const getSportIcon = (sport: string) => {
  const icons: Record<string, string> = {
    'NFL': '🏈',
    'NBA': '🏀',
    'NHL': '🏒',
    'MLB': '⚾',
    'Soccer': '⚽',
    'NCAAF': '🏈',
    'NCAAB': '🏀'
  };
  return icons[sport] || '🎯';
};

const getTeamLogo = (teamName: string, sport: string) => {
  return `https://a.espncdn.com/combiner/i?img=/i/teamlogos/${sport === 'NFL' ? 'nfl' : sport === 'NBA' ? 'nba' : sport === 'NHL' ? 'nhl' : 'mlb'}/500/${teamName.replace(/\s+/g, '_')}.png&w=80&h=80&transparent=true`;
};

export const SwipeableBetCards = ({ betCards, onTail, onFade }: SwipeableBetCardsProps) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [stakeAmounts, setStakeAmounts] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const minSwipeDistance = 50;

  const getStakeAmount = (cardId: string) => stakeAmounts[cardId] || 10;

  const updateStakeAmount = (cardId: string, newAmount: number) => {
    if (newAmount >= 1) {
      setStakeAmounts(prev => ({ ...prev, [cardId]: newAmount }));
    }
  };

  const handleTouchStart = (e: TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe && currentPage < betCards.length - 1) {
      setCurrentPage(currentPage + 1);
    }
    if (isRightSwipe && currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextCard = () => {
    if (isProcessing) return; // Prevent navigation while processing
    if (currentPage < betCards.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPreviousCard = () => {
    if (isProcessing) return; // Prevent navigation while processing
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleTailClick = async () => {
    if (isProcessing) return;
    const card = betCards[currentPage];
    const stake = getStakeAmount(card.id);
    
    setIsProcessing(true);
    try {
      await onTail(card, stake);
      // Auto-advance to next card using functional state update
      setTimeout(() => {
        setCurrentPage(prev => Math.min(prev + 1, betCards.length - 1));
        setIsProcessing(false);
      }, 500);
    } catch (error) {
      setIsProcessing(false);
    }
  };

  const handleFadeClick = async () => {
    if (isProcessing) return;
    const card = betCards[currentPage];
    const stake = getStakeAmount(card.id);
    
    setIsProcessing(true);
    try {
      await onFade(card, stake);
      // Auto-advance to next card using functional state update
      setTimeout(() => {
        setCurrentPage(prev => Math.min(prev + 1, betCards.length - 1));
        setIsProcessing(false);
      }, 500);
    } catch (error) {
      setIsProcessing(false);
    }
  };

  if (betCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <p className="text-muted-foreground text-lg mb-2">No games available</p>
        <p className="text-sm text-muted-foreground">Check back soon for upcoming games</p>
      </div>
    );
  }

  const currentCard = betCards[currentPage];
  const stakeAmount = getStakeAmount(currentCard.id);

  return (
    <div className="flex flex-col h-full">
      {/* Card Counter */}
      <div className="flex-shrink-0 px-4 pt-4 pb-2">
        <div className="text-center">
          <Badge variant="outline" className="bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 text-white border-0 text-sm font-black px-4 py-1.5">
            BET {currentPage + 1} OF {betCards.length}
          </Badge>
        </div>
      </div>

      {/* Navigation Arrows */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 pb-2">
        <button
          onClick={goToPreviousCard}
          disabled={currentPage === 0}
          className={`p-2 rounded-full transition-all ${
            currentPage === 0
              ? 'opacity-30 cursor-not-allowed'
              : 'hover:bg-white/10 active:scale-95'
          }`}
          data-testid="button-previous-bet"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Swipe or tap arrows to browse</p>
        </div>

        <button
          onClick={goToNextCard}
          disabled={currentPage === betCards.length - 1}
          className={`p-2 rounded-full transition-all ${
            currentPage === betCards.length - 1
              ? 'opacity-30 cursor-not-allowed'
              : 'hover:bg-white/10 active:scale-95'
          }`}
          data-testid="button-next-bet"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Swipeable Container */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div 
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${currentPage * 100}%)` }}
        >
          {betCards.map((card) => (
            <div 
              key={card.id}
              className="w-full h-full flex-shrink-0 px-4"
            >
              <Card className="flex flex-col h-full relative overflow-y-auto border-0 bg-black text-white rounded-3xl shadow-2xl">
                <CardContent className="relative p-6 space-y-5 z-10 flex-1 overflow-y-auto">
                  {/* Live Badge */}
                  {card.isLive && (
                    <div className="absolute top-4 right-4 z-20">
                      <Badge className="bg-red-500 text-white font-black px-3 py-1 animate-pulse">
                        🔴 LIVE
                      </Badge>
                    </div>
                  )}

                  {/* Sport Icon & Game Info */}
                  <div className="text-center space-y-2">
                    <div className="text-5xl">{getSportIcon(card.sportTitle)}</div>
                    <h3 className="text-lg font-bold text-muted-foreground">{card.sportTitle}</h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(card.commenceTime).toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>

                  {/* Teams */}
                  <div className="space-y-2">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">MATCHUP</p>
                      <p className="font-bold text-lg">{card.awayTeam} @ {card.homeTeam}</p>
                    </div>
                    
                    {card.isLive && card.scores && (
                      <div className="flex items-center justify-center gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                        <span className="text-xs font-bold text-red-500">LIVE SCORE</span>
                        <span className="text-2xl font-black text-foreground">
                          {card.scores.away} - {card.scores.home}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="h-px bg-gradient-to-r from-border/50 via-border to-border/50"></div>

                  {/* Bet Type */}
                  <div className="text-center">
                    <p className="text-xs font-semibold text-muted-foreground tracking-wider mb-2">BET TYPE</p>
                    <h2 className="text-3xl font-black tracking-tight mb-2">{card.betType.toUpperCase()}</h2>
                    <span className="text-4xl font-black text-blue-400">{formatOdds(card.odds)}</span>
                  </div>

                  <div className="h-px bg-gradient-to-r from-border/50 via-border to-border/50"></div>

                  {/* Selection Card */}
                  <div className="bg-black/40 rounded-xl p-5 border border-border/20">
                    <div className="flex items-center gap-3">
                      {card.teamLogo ? (
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                          <img 
                            src={card.teamLogo} 
                            alt={card.selection}
                            className="w-10 h-10 object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.parentElement!.innerHTML = `<div class="w-6 h-6 text-2xl">${getSportIcon(card.sportTitle)}</div>`;
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-slate-700/50 flex items-center justify-center text-2xl flex-shrink-0">
                          {getSportIcon(card.sportTitle)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-xl mb-1">{card.selection}</h4>
                        <p className="text-xs text-blue-400 mb-2">{card.description}</p>
                        <p className="text-sm text-muted-foreground">{card.betType}</p>
                      </div>
                    </div>
                  </div>

                  {/* Stake & Return */}
                  <div className="bg-slate-800/30 rounded-xl p-4">
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground tracking-wider mb-2">STAKE</p>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => updateStakeAmount(card.id, stakeAmount - 1)}
                            data-testid={`button-decrease-stake-${card.id}`}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <p className="text-2xl font-black w-16 text-center">${stakeAmount}</p>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => updateStakeAmount(card.id, stakeAmount + 1)}
                            data-testid={`button-increase-stake-${card.id}`}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <TrendingUp className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      <div className="text-right">
                        <p className="text-xs font-semibold text-muted-foreground tracking-wider mb-2">RETURN</p>
                        <p className="text-2xl font-black">${calculateReturn(card.odds, stakeAmount).toFixed(2)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-center text-muted-foreground">
                      Potential profit: ${(calculateReturn(card.odds, stakeAmount) - stakeAmount).toFixed(2)}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button
                      size="lg"
                      className={`h-16 bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 hover:from-blue-600 hover:via-purple-600 hover:to-red-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg ${card.isLive ? 'animate-pulse' : ''}`}
                      onClick={handleFadeClick}
                      disabled={isProcessing}
                      data-testid={`button-fade-${card.id}`}
                    >
                      <img src={fadeLogoUrl} alt="FADE" className="h-8 invert brightness-0" />
                    </Button>
                    <Button
                      size="lg"
                      className={`h-16 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 hover:from-red-600 hover:via-purple-600 hover:to-blue-600 text-white font-black text-lg tracking-widest transition-all active:scale-95 border-2 border-white/20 shadow-lg ${card.isLive ? 'animate-pulse' : ''}`}
                      onClick={handleTailClick}
                      disabled={isProcessing}
                      data-testid={`button-tail-${card.id}`}
                    >
                      <img src={tailButtonUrl} alt="TAIL" className="h-full w-auto px-4" />
                    </Button>
                  </div>

                  {/* Skip Info */}
                  {currentPage < betCards.length - 1 && (
                    <p className="text-xs text-center text-muted-foreground pt-2">
                      Tap TAIL or FADE to place bet and advance to next card
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
