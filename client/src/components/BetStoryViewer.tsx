import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, MessageCircle, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import fadeButtonUrl from '@assets/Fade icon button_1762396837836.png';
import tailButtonUrl from '@assets/Tail icon button (1)_1762396862503.png';
import tailFlashLogo from '@assets/Tail icon button_1762484446865.png';
import fadeFlashLogo from '@assets/Fade icon button_1762484446865.png';

interface BetStory {
  id: string;
  betId: string;
  userId: string;
  userName: string;
  avatarUrl?: string;
  betDetails: {
    sport: string;
    eventName: string;
    selection: string;
    odds: number;
    stake: number;
    notes?: string;
  };
  timestamp: string;
}

interface BetStoryViewerProps {
  story: BetStory;
  stories: BetStory[];
  currentIndex: number;
  onClose: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  onDelete: (storyId: string) => Promise<void>;
  isOwnStory: boolean;
}

const BetStoryViewer = ({ 
  story, 
  stories, 
  currentIndex, 
  onClose, 
  onNext, 
  onPrevious,
  onDelete,
  isOwnStory 
}: BetStoryViewerProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [flashColor, setFlashColor] = useState<'blue' | 'red' | null>(null);
  const STORY_DURATION = 5000; // 5 seconds

  // Reset progress when story changes
  useEffect(() => {
    setProgress(0);
    setIsPaused(false);
  }, [story.id]);

  // Auto-progress timer
  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (onNext) onNext();
          return 0;
        }
        return prev + (100 / (STORY_DURATION / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [onNext, isPaused, story.id]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && onNext) onNext();
      if (e.key === 'ArrowLeft' && onPrevious) onPrevious();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrevious]);

  const handleDelete = async () => {
    if (window.confirm('Delete this story? This cannot be undone.')) {
      setIsPaused(true);
      await onDelete(story.id);
      toast({
        title: "Story Deleted",
        description: "Your story has been removed",
      });
    }
  };

  const formatOdds = (odds: number) => {
    return odds > 0 ? `+${odds}` : odds;
  };

  const timeAgo = (timestamp: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const handleTail = async () => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to tail bets',
        variant: 'destructive',
      });
      return;
    }
    setIsPaused(true);
    
    // Trigger TAIL flash animation (red)
    setFlashColor('red');
    
    try {
      console.log('[BetStoryViewer] Starting tail bet creation...', {
        userId: user.id,
        betId: story.betId,
        userName: story.userName
      });
      
      // Create tail bet directly
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: story.betDetails.sport,
            event_name: story.betDetails.eventName,
            market: 'ML',
            selection: story.betDetails.selection,
            odds: story.betDetails.odds,
            stake_units: story.betDetails.stake,
            notes: `Tailing ${story.userName}'s pick`,
            bet_type: 'tail',
            parent_bet_id: story.betId,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('[BetStoryViewer] Supabase error:', error);
        setFlashColor(null); // Clear flash on error
        throw error;
      }

      console.log('[BetStoryViewer] Tail bet created successfully:', newBet);

      toast({
        title: 'Tailed!',
        description: `Successfully tailed ${story.userName}'s pick`,
      });
      
      // Flash animation completes, then close story
      setTimeout(() => {
        setFlashColor(null);
        onClose();
      }, 800);
    } catch (error) {
      console.error('[BetStoryViewer] Error creating tail bet:', error);
      setFlashColor(null); // Clear flash on error
      toast({
        title: 'Error',
        description: 'Failed to tail this bet. Please try again.',
        variant: 'destructive',
      });
      setIsPaused(false);
    }
  };

  const handleFade = async () => {
    if (!user) {
      toast({
        title: 'Sign in required',
        description: 'You need to be signed in to fade bets',
        variant: 'destructive',
      });
      return;
    }
    setIsPaused(true);
    
    // Trigger FADE flash animation (blue)
    setFlashColor('blue');
    
    try {
      console.log('[BetStoryViewer] Starting fade bet creation...', {
        userId: user.id,
        betId: story.betId,
        userName: story.userName
      });
      
      // Calculate inverted odds for fade
      const invertedOdds = story.betDetails.odds > 0 
        ? -story.betDetails.odds 
        : Math.abs(story.betDetails.odds);
      
      console.log('[BetStoryViewer] Creating fade bet with odds:', {
        original: story.betDetails.odds,
        inverted: invertedOdds
      });
      
      // Create fade bet directly
      const { data: newBet, error } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: story.betDetails.sport,
            event_name: story.betDetails.eventName,
            market: 'ML',
            selection: `Against: ${story.betDetails.selection}`,
            odds: invertedOdds,
            stake_units: story.betDetails.stake,
            notes: `Fading ${story.userName}'s pick`,
            bet_type: 'fade',
            parent_bet_id: story.betId,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error('[BetStoryViewer] Supabase error:', error);
        setFlashColor(null); // Clear flash on error
        throw error;
      }

      console.log('[BetStoryViewer] Fade bet created successfully:', newBet);

      toast({
        title: 'Faded!',
        description: `Successfully faded ${story.userName}'s pick`,
      });
      
      // Flash animation completes, then close story
      setTimeout(() => {
        setFlashColor(null);
        onClose();
      }, 800);
    } catch (error) {
      console.error('[BetStoryViewer] Error creating fade bet:', error);
      setFlashColor(null); // Clear flash on error
      toast({
        title: 'Error',
        description: 'Failed to fade this bet. Please try again.',
        variant: 'destructive',
      });
      setIsPaused(false);
    }
  };

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center cursor-pointer"
      onClick={handleBackgroundClick}
    >
      {/* Story Indicators */}
      <div className="absolute top-2 left-4 right-4 flex gap-1 z-20">
        {stories.map((_, idx) => (
          <div
            key={idx}
            className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
          >
            {idx === currentIndex && (
              <div
                className="h-full bg-white transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            )}
            {idx < currentIndex && (
              <div className="h-full bg-white w-full" />
            )}
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-6 left-4 right-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10 border-2 border-white">
            <AvatarImage src={story.avatarUrl} />
            <AvatarFallback>{story.userName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-white font-semibold text-sm">{story.userName}</p>
            <p className="text-white/70 text-xs">{timeAgo(story.timestamp)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isOwnStory && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="text-white hover:bg-red-500/20 bg-black/30 backdrop-blur-sm"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white hover:bg-white/20 bg-black/30 backdrop-blur-sm"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Navigation */}
      {onPrevious && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onPrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 z-10"
        >
          <ChevronLeft className="h-8 w-8" />
        </Button>
      )}
      {onNext && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 z-10"
        >
          <ChevronRight className="h-8 w-8" />
        </Button>
      )}

      {/* Bet Details Card - Games Tab Style */}
      <div className="max-w-md w-full mx-4 cursor-default" onClick={(e) => e.stopPropagation()}>
        <Card>
          <CardContent className="p-4 space-y-4">
            {/* Header - Friend Info */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={story.avatarUrl} />
                  <AvatarFallback className="bg-gradient-to-br from-accent to-primary text-white text-sm">
                    {story.userName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-lg text-white">{story.userName}</h3>
                  <p className="text-xs text-white/70">{timeAgo(story.timestamp)}</p>
                </div>
              </div>
              <Badge variant="outline" className="font-bold text-white border-white/30">
                {story.betDetails.sport}
              </Badge>
            </div>

            {/* Event Info */}
            <div className="p-2 rounded-lg bg-muted/30">
              <p className="font-semibold text-white">{story.betDetails.eventName}</p>
            </div>

            {/* Selection Section - Similar to Spread/Totals Market */}
            <div className="pt-3 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-bold text-white border-white/30">PICK</Badge>
                </div>
                <span className="text-xl font-black text-fade-ice">{formatOdds(story.betDetails.odds)}</span>
              </div>
              
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={story.avatarUrl} />
                    <AvatarFallback className="bg-gradient-to-br from-accent to-primary text-white text-xs">
                      {story.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-bold text-white">{story.betDetails.selection}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  {story.userName}'s pick
                </p>
                
                {/* Notes */}
                {story.betDetails.notes && (
                  <p className="text-xs text-muted-foreground mb-3 italic">
                    "{story.betDetails.notes}"
                  </p>
                )}
                
                {/* Stake Info */}
                <div className="p-2 rounded-md bg-gradient-to-r from-fade-fire/10 to-fade-ice/10 border border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Stake:</span>
                    <span className="font-bold text-white">${story.betDetails.stake}</span>
                  </div>
                </div>

                {/* Tail/Fade Buttons - Same style as Games */}
                {!isOwnStory && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      className="h-12 p-0 overflow-hidden"
                      onClick={handleTail}
                      data-testid="button-tail-story"
                    >
                      <img src={tailButtonUrl} alt="TAIL" className="h-full w-full object-cover" />
                    </Button>
                    <Button
                      variant="outline"
                      className="h-12 p-0 overflow-hidden"
                      onClick={handleFade}
                      data-testid="button-fade-story"
                    >
                      <img src={fadeButtonUrl} alt="FADE" className="h-full w-full object-cover" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Flash Animation - Same as Games Tab */}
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
                background: flashColor === 'blue' ? '#0060FF' : '#FF0C00',
                opacity: 0.6,
                animation: 'pulse 800ms ease-in-out'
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
          </div>
        </div>
      )}

    </div>
  );
};

export default BetStoryViewer;
