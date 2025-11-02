import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { ShareableBetCard } from '@/components/ShareableBetCard';
import { Share2, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';


interface BetConfirmationProps {
  betDetails: {
    sport: string;
    event_name: string;
    market: string;
    selection: string;
    odds: string;
    stake_units: string;
    notes?: string;
    image_url?: string;
  };
  betType?: 'real' | 'tail' | 'fade';
  parentBetId?: string;
  onCancel: () => void;
  onSuccess: (createdBet?: any) => void;
}

const SPORTS_OPTIONS = [
  'NFL', 'NBA', 'MLB', 'NHL', 'Soccer', 'Tennis', 'Golf', 'Boxing', 'MMA', 'College Football', 'College Basketball', 'Other'
];

const MARKET_OPTIONS = [
  { value: 'ML', label: 'Moneyline' },
  { value: 'Spread', label: 'Point Spread' },
  { value: 'Total', label: 'Over/Under' },
  { value: 'Prop', label: 'Player Prop' },
  { value: 'Future', label: 'Future Bet' },
  { value: 'Parlay', label: 'Parlay' },
];

const BetConfirmation = ({ betDetails, betType = 'real', parentBetId, onCancel, onSuccess }: BetConfirmationProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdBet, setCreatedBet] = useState<any>(null);
  const [showShareCard, setShowShareCard] = useState(false);
  const [formData, setFormData] = useState({
    sport: betDetails.sport || '',
    event_name: betDetails.event_name || '',
    market: betDetails.market || '',
    selection: betDetails.selection || '',
    odds: betDetails.odds || '',
    stake_units: betDetails.stake_units || '',
    notes: betDetails.notes || '',
    image_url: betDetails.image_url || ''
  });

  // Fetch user profile data for ShareableBetCard
  const { data: profileData } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('fade_score, most_successful_sport, wins, losses')
        .eq('user_id', user.id)
        .single();

      if (!profile) return null;

      // Calculate user rank and total users
      const { count: higherRanked } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gt('fade_score', profile.fade_score || 5.0);

      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Calculate average bet size and average win amount (ONLY from real bets)
      const { data: userBets } = await supabase
        .from('bets')
        .select('stake_units, odds, status')
        .eq('user_id', user.id)
        .eq('bet_type', 'real'); // Only real bets count toward $ calculations

      let averageBetSize = null;
      let averageWinAmount = null;
      
      if (userBets && userBets.length > 0) {
        const totalStake = userBets.reduce((sum, bet) => sum + (bet.stake_units || 0), 0);
        averageBetSize = totalStake / userBets.length;

        // Calculate average win amount from winning bets (real bets only)
        const wonBets = userBets.filter(b => b.status === 'win');
        if (wonBets.length > 0) {
          const totalWinnings = wonBets.reduce((sum, b) => {
            const stake = b.stake_units || 0;
            const odds = b.odds || 0;
            const payout = odds > 0 ? stake * (odds / 100) : stake * (100 / Math.abs(odds));
            return sum + payout;
          }, 0);
          averageWinAmount = totalWinnings / wonBets.length;
        }
      }

      return {
        ...profile,
        user_rank: (higherRanked ?? 0) + 1,
        total_users: totalUsers ?? 0,
        average_bet_size: averageBetSize,
        average_win_amount: averageWinAmount,
      };
    },
    enabled: !!user?.id,
  });

  // Update form data when betDetails prop changes (e.g., from OCR)
  useEffect(() => {
    console.log('[BetConfirmation] Received betDetails:', betDetails);
    // Ensure all required fields have at least empty strings (not undefined)
    setFormData({
      sport: betDetails.sport || '',
      event_name: betDetails.event_name || '',
      market: betDetails.market || '',
      selection: betDetails.selection || '',
      odds: betDetails.odds || '',
      stake_units: betDetails.stake_units || '',
      notes: betDetails.notes || '',
      image_url: betDetails.image_url || ''
    });
  }, [betDetails]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const odds = parseFloat(formData.odds);
    const stakeUnits = parseFloat(formData.stake_units);

    if (isNaN(odds) || isNaN(stakeUnits) || stakeUnits <= 0) {
      toast({
        title: 'Invalid Input',
        description: 'Please enter valid odds and stake amounts.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Insert bet and get the created bet data (story is auto-created by database trigger)
      const { data: newBet, error: betError } = await supabase
        .from('bets')
        .insert([
          {
            user_id: user.id,
            sport: formData.sport,
            event_name: formData.event_name,
            market: formData.market,
            selection: formData.selection,
            odds: odds,
            stake_units: stakeUnits,
            notes: formData.notes || null,
            image_url: formData.image_url || null,
            bet_type: betType,
            parent_bet_id: parentBetId || null,
          },
        ])
        .select()
        .single();

      if (betError) throw betError;

      // Store created bet and show success dialog
      setCreatedBet(newBet);
      setShowSuccessDialog(true);

      toast({
        title: '✅ Bet Placed!',
        description: `${formData.selection} • ${odds > 0 ? '+' : ''}${odds}`,
      });
    } catch (error: any) {
      console.error('Error creating bet:', error);
      
      // Check if it's a rate limit error
      const isRateLimit = error.message?.includes('rate limit') || 
                          error.code === 'PGRST301' ||
                          error.status === 429;
      
      toast({
        title: 'Error',
        description: isRateLimit 
          ? 'Too many requests. Please wait a moment and try again.'
          : 'Failed to place bet. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle share bet click
  const handleShareBet = () => {
    setShowSuccessDialog(false);
    setShowShareCard(true);
  };

  // Handle done click
  const handleDone = () => {
    setShowSuccessDialog(false);
    onSuccess(createdBet);
  };

  // Handle share card close
  const handleShareCardClose = () => {
    setShowShareCard(false);
    onSuccess(createdBet);
  };

  return (
    <>
      {/* Bet Confirmation Dialog */}
      <Dialog open={!showSuccessDialog && !showShareCard} onOpenChange={(open) => !open && onCancel()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Confirm Your Bet</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
        {/* Summary Card */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Sport</span>
            <span className="font-medium">{formData.sport}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Game</span>
            <span className="font-medium text-sm">{formData.event_name}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Pick</span>
            <span className="font-medium">{formData.selection}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Odds</span>
            <span className="font-semibold text-primary">
              {parseFloat(formData.odds) > 0 ? '+' : ''}{formData.odds}
            </span>
          </div>
        </div>

        {/* Only editable field: Stake */}
        <div className="space-y-2">
          <Label htmlFor="stake_units">Stake (Units) *</Label>
          <Input
            id="stake_units"
            type="number"
            step="0.5"
            min="0.5"
            value={formData.stake_units}
            onChange={(e) => handleChange('stake_units', e.target.value)}
            className="text-lg font-semibold"
            required
            autoFocus
          />
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={loading} size="lg">
            Cancel
          </Button>
          <Button type="submit" disabled={loading} size="lg" className="min-w-[140px]">
            {loading ? 'Placing...' : 'Place Bet'}
          </Button>
        </div>
        </form>
        </DialogContent>
      </Dialog>

      {/* Success Dialog with Share Option */}
      <Dialog open={showSuccessDialog} onOpenChange={(open) => !open && handleDone()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <DialogTitle className="text-center text-2xl">Bet Placed Successfully!</DialogTitle>
            <DialogDescription className="text-center">
              {createdBet && (
                <span className="font-semibold">
                  {createdBet.selection} • {createdBet.odds > 0 ? '+' : ''}{createdBet.odds}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 mt-4">
            <Button 
              onClick={handleShareBet} 
              size="lg" 
              className="w-full gap-2"
              data-testid="button-share-bet"
            >
              <Share2 className="w-5 h-5" />
              Share Your Bet
            </Button>
            <Button 
              onClick={handleDone} 
              variant="outline" 
              size="lg" 
              className="w-full"
              data-testid="button-done"
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Shareable Bet Card Dialog */}
      {showShareCard && createdBet && (
        <Dialog open={showShareCard} onOpenChange={(open) => !open && handleShareCardClose()}>
          <DialogContent className="max-w-full sm:max-w-md p-0 bg-transparent border-none">
            <ShareableBetCard
              bet={{
                id: createdBet.id,
                sport: createdBet.sport,
                event_name: createdBet.event_name,
                market: createdBet.market,
                selection: createdBet.selection,
                odds: createdBet.odds,
                stake_units: createdBet.stake_units,
                notes: createdBet.notes,
                status: 'pending'
              }}
              username={user?.user_metadata?.username || user?.email}
              fadeScore={profileData?.fade_score || 5.0}
              mostSuccessfulSport={profileData?.most_successful_sport}
              overallRank={profileData?.user_rank}
              totalUsers={profileData?.total_users}
              averageBetSize={profileData?.average_bet_size || undefined}
              averageWinAmount={profileData?.average_win_amount || undefined}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default BetConfirmation;
