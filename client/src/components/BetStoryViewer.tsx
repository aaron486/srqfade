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

      {/* Premium Glassmorphic Bet Card */}
      <div className="max-w-md w-full mx-6 cursor-default relative" onClick={(e) => e.stopPropagation()}>
        {/* Background Energy Burst */}
        <div 
          className="absolute inset-0 -z-10 rounded-3xl blur-3xl opacity-30"
          style={{
            background: 'radial-gradient(circle at 50% 40%, rgba(255, 12, 0, 0.4), rgba(0, 96, 255, 0.4), transparent 70%)'
          }}
        />

        {/* Main Glass Card */}
        <div 
          className="relative overflow-hidden rounded-3xl border shadow-2xl"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(24px)',
            borderColor: 'rgba(255, 255, 255, 0.1)',
            boxShadow: '0 40px 120px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
          }}
        >
          {/* Animated Gradient Sheen */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              background: 'linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.2) 45%, rgba(255, 255, 255, 0.4) 50%, rgba(255, 255, 255, 0.2) 55%, transparent 100%)',
              animation: 'shimmer 3s infinite linear',
              transform: 'translateX(-100%)',
            }}
          />

          <div className="p-6 space-y-6">
            {/* BAND 1: Social Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 ring-2 ring-white/20 ring-offset-2 ring-offset-black/50">
                    <AvatarImage src={story.avatarUrl} />
                    <AvatarFallback className="bg-gradient-to-br from-fade-fire to-fade-ice text-white font-bold">
                      {story.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-base text-white tracking-tight">{story.userName}</h3>
                    <p className="text-xs text-white/60 uppercase tracking-wider font-medium">{timeAgo(story.timestamp)}</p>
                  </div>
                </div>
                <Badge 
                  className="bg-gradient-to-r from-fade-fire/20 to-fade-ice/20 text-white border-white/30 font-bold text-xs px-3 py-1 backdrop-blur-sm uppercase tracking-wider"
                >
                  {story.betDetails.sport}
                </Badge>
              </div>
              
              {/* Gradient Hairline */}
              <div 
                className="h-px w-full"
                style={{
                  background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.5) 0%, rgba(0, 96, 255, 0.5) 100%)'
                }}
              />
            </div>

            {/* BAND 2: Hero Selection Panel */}
            <div className="space-y-4">
              {/* Event Name */}
              <div className="text-center">
                <p className="text-xs text-white/50 uppercase tracking-widest font-semibold mb-1">Event</p>
                <p className="text-sm text-white/90 font-medium">{story.betDetails.eventName}</p>
              </div>

              {/* Trophy Selection Podium */}
              <div 
                className="relative p-6 rounded-2xl overflow-hidden"
                style={{
                  background: 'linear-gradient(145deg, #1B1B1F 0%, #0E0E12 100%)',
                  boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.5), 0 8px 32px rgba(0, 0, 0, 0.4)'
                }}
              >
                {/* Fire-to-Ice Border Glow */}
                <div 
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 12, 0, 0.3), rgba(0, 96, 255, 0.3))',
                    mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    maskComposite: 'exclude',
                    padding: '1px'
                  }}
                />

                {/* Mini Avatar Medallion */}
                <div className="flex justify-center mb-4">
                  <Avatar className="h-10 w-10 ring-2 ring-white/30 shadow-lg">
                    <AvatarImage src={story.avatarUrl} />
                    <AvatarFallback className="bg-gradient-to-br from-fade-fire to-fade-ice text-white text-xs font-bold">
                      {story.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Odds Badge with Gradient */}
                <div className="text-center mb-4">
                  <div 
                    className="inline-block px-6 py-3 rounded-xl"
                    style={{
                      background: 'linear-gradient(135deg, rgba(0, 96, 255, 0.2), rgba(0, 96, 255, 0.1))',
                      boxShadow: '0 0 20px rgba(0, 96, 255, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                    }}
                  >
                    <p 
                      className="font-black tracking-tight"
                      style={{
                        fontSize: '2rem',
                        background: 'linear-gradient(135deg, #0060FF 0%, #00A3FF 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        filter: 'drop-shadow(0 0 8px rgba(0, 96, 255, 0.5))'
                      }}
                    >
                      {formatOdds(story.betDetails.odds)}
                    </p>
                  </div>
                </div>

                {/* Selection Text */}
                <div className="text-center space-y-2">
                  <p className="text-xl font-bold text-white leading-tight">
                    {story.betDetails.selection}
                  </p>
                  <p className="text-xs text-white/50 uppercase tracking-wider font-medium">
                    {story.userName}'s Pick
                  </p>
                </div>

                {/* Notes Ribbon */}
                {story.betDetails.notes && (
                  <div 
                    className="mt-4 p-3 rounded-lg backdrop-blur-sm"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}
                  >
                    <p className="text-xs text-white/70 italic text-center">
                      "{story.betDetails.notes}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* BAND 3: Action Rail */}
            <div className="space-y-4">
              {/* Stake Capsule */}
              <div 
                className="p-4 rounded-xl backdrop-blur-sm"
                style={{
                  background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.1), rgba(0, 96, 255, 0.1))',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60 font-semibold uppercase tracking-wide">Stake</span>
                  <span className="text-2xl font-black text-white">${story.betDetails.stake}</span>
                </div>
              </div>

              {/* TAIL/FADE CTA Buttons */}
              {!isOwnStory && (
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    className="h-14 p-0 overflow-hidden relative group"
                    onClick={handleTail}
                    data-testid="button-tail-story"
                    style={{
                      boxShadow: '0 4px 16px rgba(255, 12, 0, 0.3)'
                    }}
                  >
                    <img src={tailButtonUrl} alt="TAIL" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                    <div 
                      className="absolute inset-0 bg-gradient-to-t from-fade-fire/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </Button>
                  <Button
                    variant="outline"
                    className="h-14 p-0 overflow-hidden relative group border-2"
                    onClick={handleFade}
                    data-testid="button-fade-story"
                    style={{
                      borderColor: 'rgba(0, 96, 255, 0.5)',
                      boxShadow: '0 4px 16px rgba(0, 96, 255, 0.3)'
                    }}
                  >
                    <img src={fadeButtonUrl} alt="FADE" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                    <div 
                      className="absolute inset-0 bg-gradient-to-t from-fade-ice/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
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
