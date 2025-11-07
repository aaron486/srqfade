import React, { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Plus, Upload, Receipt, Share2, Edit, LogOut } from 'lucide-react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import BetStoryViewer from './BetStoryViewer';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import BetImageUpload from './BetImageUpload';
import BetConfirmation from './BetConfirmation';
import { BetForm } from './BetForm';
import { ShareableBetCard } from './ShareableBetCard';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from '@/hooks/useRouter';

interface BetStory {
  id: string;
  betId: string;
  userId: string;
  userName: string;
  avatarUrl?: string;
  winRate?: number;
  currentStreak?: number;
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

interface UserStories {
  userId: string;
  userName: string;
  avatarUrl?: string;
  stories: BetStory[];
  hasViewed?: boolean;
}

const BetStoriesBar = () => {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [stories, setStories] = useState<BetStory[]>([]);
  const [userStories, setUserStories] = useState<UserStories[]>([]);
  const [selectedUserStories, setSelectedUserStories] = useState<UserStories | null>(null);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [showUpload, setShowUpload] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSharePick, setShowSharePick] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showManualEntryShare, setShowManualEntryShare] = useState(false);
  const [manualEntryBet, setManualEntryBet] = useState<any>(null);
  const [userBets, setUserBets] = useState<any[]>([]);
  const [selectedBetToShare, setSelectedBetToShare] = useState<any>(null);
  const [extractedBet, setExtractedBet] = useState<any>(null);
  const [showAddBetMenu, setShowAddBetMenu] = useState(false);
  const { toast } = useToast();

  const loadStories = async () => {
    if (!user) return;

    try {
      // Query bet_stories with joins - use simple column references
      const { data: betStories, error } = await supabase
        .from('bet_stories')
        .select(`
          id,
          user_id,
          bet_id,
          created_at,
          expires_at,
          bets!inner (
            sport,
            event_name,
            selection,
            odds,
            stake_units,
            notes
          )
        `)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (betStories) {
        // Fetch user profiles separately to avoid FK issues
        const userIds = Array.from(new Set(betStories.map(s => s.user_id)));
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, username, display_name, avatar_url')
          .in('user_id', userIds);

        const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

        const formattedStories: BetStory[] = betStories.map((story: any) => {
          const profile = profileMap.get(story.user_id);
          return {
            id: story.id,
            betId: story.bet_id,
            userId: story.user_id,
            userName: profile?.display_name || profile?.username || 'User',
            avatarUrl: profile?.avatar_url,
            betDetails: {
              sport: story.bets?.sport || '',
              eventName: story.bets?.event_name || '',
              selection: story.bets?.selection || '',
              odds: story.bets?.odds || 0,
              stake: story.bets?.stake_units || 0,
              notes: story.bets?.notes
            },
            timestamp: story.created_at
          };
        });

        setStories(formattedStories);
        
        // Group stories by user
        const grouped = formattedStories.reduce((acc, story) => {
          const existing = acc.find(u => u.userId === story.userId);
          if (existing) {
            existing.stories.push(story);
          } else {
            acc.push({
              userId: story.userId,
              userName: story.userName,
              avatarUrl: story.avatarUrl,
              stories: [story],
              hasViewed: false
            });
          }
          return acc;
        }, [] as UserStories[]);
        
        setUserStories(grouped);
      }
    } catch (error) {
      console.error('Error loading bet stories:', error);
    }
  };

  const loadUserBets = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', user.id)
        .eq('bet_type', 'real')
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (error) throw error;
      setUserBets(data || []);
    } catch (error) {
      console.error('Error loading user bets:', error);
    }
  };

  useEffect(() => {
    loadStories();
  }, [user]);

  const handleUserStoriesClick = (userStoriesData: UserStories, userIndex: number) => {
    setSelectedUserStories(userStoriesData);
    setCurrentStoryIndex(0);
  };

  const handleCloseStory = () => {
    setSelectedUserStories(null);
    setCurrentStoryIndex(0);
  };

  const handleNextStory = () => {
    if (!selectedUserStories) return;
    
    if (currentStoryIndex < selectedUserStories.stories.length - 1) {
      // Next story for same user
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else {
      // Move to next user's stories
      const currentUserIndex = userStories.findIndex(u => u.userId === selectedUserStories.userId);
      if (currentUserIndex < userStories.length - 1) {
        const nextUser = userStories[currentUserIndex + 1];
        setSelectedUserStories(nextUser);
        setCurrentStoryIndex(0);
      } else {
        handleCloseStory();
      }
    }
  };

  const handlePrevStory = () => {
    if (!selectedUserStories) return;
    
    if (currentStoryIndex > 0) {
      // Previous story for same user
      setCurrentStoryIndex(currentStoryIndex - 1);
    } else {
      // Move to previous user's stories
      const currentUserIndex = userStories.findIndex(u => u.userId === selectedUserStories.userId);
      if (currentUserIndex > 0) {
        const prevUser = userStories[currentUserIndex - 1];
        setSelectedUserStories(prevUser);
        setCurrentStoryIndex(prevUser.stories.length - 1);
      }
    }
  };

  const handleDeleteStory = async (storyId: string) => {
    try {
      const { error } = await supabase
        .from('bet_stories')
        .delete()
        .eq('id', storyId);

      if (error) throw error;

      // Reload stories
      await loadStories();
      
      // If viewing deleted story, close viewer
      if (selectedUserStories) {
        const updatedUser = userStories.find(u => u.userId === selectedUserStories.userId);
        if (!updatedUser || updatedUser.stories.length === 0) {
          handleCloseStory();
        } else {
          setSelectedUserStories(updatedUser);
          if (currentStoryIndex >= updatedUser.stories.length) {
            setCurrentStoryIndex(updatedUser.stories.length - 1);
          }
        }
      }
    } catch (error) {
      console.error('Error deleting story:', error);
    }
  };

  const handleBetExtracted = (betDetails: any) => {
    setExtractedBet(betDetails);
    setShowUpload(false);
    setShowConfirm(true);
  };

  const handleBetConfirmed = async (createdBet?: any) => {
    setShowConfirm(false);
    setExtractedBet(null);
    await loadStories();
    
    // Show share dialog for uploaded bet (if it's a real bet)
    if (createdBet?.id && createdBet?.bet_type === 'real') {
      const { data: betData } = await supabase
        .from('bets')
        .select('*')
        .eq('id', createdBet.id)
        .single();
      
      if (betData) {
        setManualEntryBet(betData);
        setShowManualEntryShare(true);
      }
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Stories ScrollArea with Share Pick on Right */}
      <div className="py-3 flex gap-2 items-start">
        <ScrollArea className="flex-1 whitespace-nowrap">
          <div className="flex gap-4 px-2">
            {/* Add Bet Button - Combined Upload & Manual Entry */}
            <Popover open={showAddBetMenu} onOpenChange={setShowAddBetMenu}>
              <PopoverTrigger asChild>
                <button
                  className="flex flex-col items-center gap-2 flex-shrink-0"
                  data-testid="button-add-bet"
                >
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-fade-fire/20 to-fade-ice/20 border-2 border-dashed border-primary/50 backdrop-blur-sm flex items-center justify-center hover:from-fade-fire/30 hover:to-fade-ice/30 transition-all">
                    <div className="flex flex-col items-center gap-0.5">
                      <Upload className="w-5 h-5 text-primary" />
                      <Receipt className="w-4 h-4 text-primary/70" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-fade-fire to-fade-ice rounded-full flex items-center justify-center shadow-lg">
                      <Plus className="w-3.5 h-3.5 text-white" />
                    </div>
                  </div>
                  <span className="text-xs font-bold text-primary">Add Bet</span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2" align="start">
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setShowAddBetMenu(false);
                      setShowUpload(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover-elevate transition-all text-left"
                    data-testid="button-upload-bet-slip"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-fade-fire/20 to-fade-ice/20 flex items-center justify-center">
                      <Upload className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">Upload Bet Slip</p>
                      <p className="text-xs text-muted-foreground">Screenshot OCR</p>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setShowAddBetMenu(false);
                      setShowManualEntry(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover-elevate transition-all text-left"
                    data-testid="button-manual-entry-option"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-fade-fire/20 to-fade-ice/20 flex items-center justify-center">
                      <Edit className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">Manual Entry</p>
                      <p className="text-xs text-muted-foreground">Type bet details</p>
                    </div>
                  </button>
                </div>
              </PopoverContent>
            </Popover>

            {/* User Stories - Grouped by user like Instagram */}
            {userStories.map((userStory, index) => (
              <button
                key={userStory.userId}
                onClick={() => handleUserStoriesClick(userStory, index)}
                className="flex flex-col items-center gap-2 flex-shrink-0"
              >
                <div className="relative">
                  <div className="p-[2px] rounded-full bg-gradient-to-r from-fade-fire to-fade-ice">
                    <Avatar className="w-16 h-16 ring-2 ring-background">
                      <AvatarImage src={userStory.avatarUrl} />
                      <AvatarFallback>{userStory.userName[0]}</AvatarFallback>
                    </Avatar>
                  </div>
                  {userStory.stories.length > 1 && (
                    <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-fade-fire to-fade-ice text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {userStory.stories.length}
                    </div>
                  )}
                </div>
                <span className="text-xs font-medium max-w-[70px] truncate">
                  {userStory.userName}
                </span>
              </button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {/* Share Your Pick Button - Fixed on Right Side */}
        <div className="flex-shrink-0 pr-2 flex gap-2">
          <button
            onClick={() => {
              loadUserBets();
              setShowSharePick(true);
            }}
            className="flex flex-col items-center gap-2"
            data-testid="button-share-pick"
          >
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-fade-fire to-fade-ice border-2 border-primary backdrop-blur-sm flex items-center justify-center hover:from-fade-fire/90 hover:to-fade-ice/90 transition-all shadow-lg">
              <Share2 className="w-6 h-6 text-white" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                <Receipt className="w-3.5 h-3.5 text-primary" />
              </div>
            </div>
            <span className="text-xs font-bold bg-gradient-to-r from-fade-fire to-fade-ice bg-clip-text text-transparent">Share Pick</span>
          </button>
          
          {/* Logout Button */}
          <button
            onClick={async () => {
              await signOut();
              navigate('/auth');
            }}
            className="flex flex-col items-center gap-2"
            data-testid="button-logout"
          >
            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-red-500/20 to-blue-500/20 border-2 border-white/20 backdrop-blur-sm flex items-center justify-center hover:from-red-500/30 hover:to-blue-500/30 transition-all shadow-lg">
              <LogOut className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold text-white/80">Logout</span>
          </button>
        </div>
      </div>
      {/* Story Viewer */}
      {selectedUserStories && (
        <BetStoryViewer
          story={selectedUserStories.stories[currentStoryIndex]}
          stories={selectedUserStories.stories}
          currentIndex={currentStoryIndex}
          onClose={handleCloseStory}
          onNext={handleNextStory}
          onPrevious={currentStoryIndex > 0 || userStories.findIndex(u => u.userId === selectedUserStories.userId) > 0 ? handlePrevStory : undefined}
          onDelete={handleDeleteStory}
          isOwnStory={selectedUserStories.userId === user?.id}
        />
      )}
      {/* Upload Dialog */}
      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <BetImageUpload
            onBetExtracted={handleBetExtracted}
            onCancel={() => setShowUpload(false)}
          />
        </DialogContent>
      </Dialog>
      {/* Confirmation Dialog */}
      {extractedBet && (
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <BetConfirmation
              betDetails={extractedBet}
              onCancel={() => {
                setShowConfirm(false);
                setExtractedBet(null);
              }}
              onSuccess={handleBetConfirmed}
            />
          </DialogContent>
        </Dialog>
      )}
      {/* Share Your Pick Dialog */}
      <Dialog open={showSharePick} onOpenChange={setShowSharePick}>
        <DialogContent className="w-screen h-screen max-w-none max-h-none p-0 m-0">
          <div className="h-full flex flex-col">
            <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
              <div className="flex items-center justify-between gap-4">
                <DialogTitle className="text-3xl font-black bg-gradient-to-r from-fade-fire to-fade-ice bg-clip-text text-transparent">
                  Share Your Pick
                </DialogTitle>
                {selectedBetToShare && (
                  <button
                    onClick={() => {
                      // Navigate to page 3 (Share page) for the selected bet
                      // This will be handled by the ShareableBetCard component
                      toast({
                        title: "Share",
                        description: "Click on a bet card and navigate to the Share tab to share your pick"
                      });
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-fade-fire to-fade-ice text-white font-bold hover:brightness-110 transition-all shadow-lg"
                    data-testid="button-share-pick-dialog"
                  >
                    <Share2 className="w-5 h-5" />
                    <span>Share</span>
                  </button>
                )}
              </div>
            </DialogHeader>
            {userBets.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Receipt className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-xl text-muted-foreground">No bets available to share</p>
                  <p className="text-sm text-muted-foreground mt-2">Place a bet first to share with friends</p>
                </div>
              </div>
            ) : (
              <ScrollArea className="flex-1 px-6 py-4">
                <div className="space-y-4 max-w-2xl mx-auto">
                  {userBets.map((bet) => (
                    <div key={bet.id} className="cursor-pointer" onClick={() => setSelectedBetToShare(bet)}>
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
                        last10Record={{ wins: 0, losses: 0 }}
                        winPercentageData={[]}
                      />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </DialogContent>
      </Dialog>
      {/* Manual Entry Dialog */}
      <Dialog open={showManualEntry} onOpenChange={setShowManualEntry}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manual Bet Entry</DialogTitle>
          </DialogHeader>
          <BetForm
            onCancel={() => setShowManualEntry(false)}
            onSuccess={async (createdBet: any) => {
              setShowManualEntry(false);
              await loadStories();
              
              // Fetch the full bet details to show share options
              if (createdBet?.id) {
                const { data: betData } = await supabase
                  .from('bets')
                  .select('*')
                  .eq('id', createdBet.id)
                  .single();
                
                if (betData && betData.bet_type === 'real') {
                  setManualEntryBet(betData);
                  setShowManualEntryShare(true);
                }
              }
            }}
          />
        </DialogContent>
      </Dialog>
      {/* Manual Entry Share Dialog */}
      {manualEntryBet && (
        <Dialog open={showManualEntryShare} onOpenChange={setShowManualEntryShare}>
          <DialogContent className="w-screen h-screen max-w-none max-h-none p-0 m-0">
            <div className="h-full flex flex-col">
              <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
                <DialogTitle className="text-3xl font-black bg-gradient-to-r from-fade-fire to-fade-ice bg-clip-text text-transparent">
                  Share Your Bet
                </DialogTitle>
              </DialogHeader>
              <ScrollArea className="flex-1 px-6 py-4">
                <div className="max-w-2xl mx-auto">
                  <ShareableBetCard
                    bet={{
                      id: manualEntryBet.id,
                      sport: manualEntryBet.sport,
                      event_name: manualEntryBet.event_name,
                      market: manualEntryBet.market,
                      selection: manualEntryBet.selection,
                      odds: manualEntryBet.odds,
                      stake_units: manualEntryBet.stake_units,
                      notes: manualEntryBet.notes,
                      status: manualEntryBet.status as 'win' | 'loss' | 'push' | 'pending'
                    }}
                    username={userProfile?.display_name || userProfile?.username || 'You'}
                    avatarUrl={userProfile?.avatar_url || undefined}
                    fadeScore={userProfile?.fade_score || 5.0}
                    last10Record={{ wins: 0, losses: 0 }}
                    winPercentageData={[]}
                    initialPage={2}
                  />
                </div>
              </ScrollArea>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default BetStoriesBar;
