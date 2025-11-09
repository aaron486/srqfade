import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from '@/hooks/useRouter';
import { supabase } from '@/integrations/supabase/client';
import { Navigation } from '@/components/Navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, TrendingUp, TrendingDown, Clock, RefreshCw, Trash2 } from 'lucide-react';
import { BetForm } from '@/components/BetForm';
import { useToast } from '@/hooks/use-toast';
import { useBetSettlement } from '@/hooks/useBetSettlement';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Bet {
  id: string;
  sport: string;
  event_name: string;
  market: string;
  selection: string;
  odds: number;
  stake_units: number;
  status: string;
  notes?: string;
  placed_at: string;
  resolved_at?: string;
}

const Bets = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { settleBets } = useBetSettlement();
  const [bets, setBets] = useState<Bet[]>([]);
  const [showBetForm, setShowBetForm] = useState(false);
  const [loadingBets, setLoadingBets] = useState(true);
  const [checkingResults, setCheckingResults] = useState(false);
  const [betToDelete, setBetToDelete] = useState<string | null>(null);
  const [deletingBet, setDeletingBet] = useState(false);

  useEffect(() => {
    if (loading) return;
    
    if (!user) {
      navigate('/auth');
      return;
    }

    loadUserBets();
    
    // Subscribe to real-time bet updates
    const channel = supabase
      .channel('user-bets-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bets',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Bet updated:', payload);
          loadUserBets(); // Reload all bets when any bet changes
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, loading]);

  const loadUserBets = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', user.id)
        .order('placed_at', { ascending: false });

      if (error) throw error;
      setBets(data || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to load bets',
        variant: 'destructive',
      });
    } finally {
      setLoadingBets(false);
    }
  };

  const handleBetCreated = () => {
    setShowBetForm(false);
    loadUserBets();
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'win':
        return 'default';
      case 'loss':
        return 'destructive';
      case 'push':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'win':
        return <TrendingUp className="w-4 h-4" />;
      case 'loss':
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const formatOdds = (odds: number) => {
    return odds > 0 ? `+${odds}` : `${odds}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filterBetsByStatus = (status: string) => {
    if (status === 'all') return bets;
    return bets.filter(bet => bet.status === status);
  };

  const handleCheckResults = async () => {
    setCheckingResults(true);
    try {
      const result = await settleBets(false); // Don't show toast from hook, handle here
      if (result.settled > 0) {
        toast({
          title: 'Bets Settled',
          description: `${result.settled} bet(s) have been settled`,
        });
      } else {
        toast({
          title: 'No Updates',
          description: 'All bets are up to date',
        });
      }
    } catch (error) {
      console.error('Settlement error:', error);
      toast({
        title: 'Error',
        description: 'Failed to check results. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCheckingResults(false);
    }
  };

  const handleDeleteBet = async (betId: string) => {
    setDeletingBet(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast({
          title: 'Error',
          description: 'You must be logged in to delete bets',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch(`/api/bets/${betId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete bet');
      }

      toast({
        title: 'Bet Deleted',
        description: 'Your bet has been deleted successfully',
      });

      // Reload bets
      loadUserBets();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete bet',
        variant: 'destructive',
      });
    } finally {
      setDeletingBet(false);
      setBetToDelete(null);
    }
  };

  if (loading || loadingBets) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Bets</h1>
            <p className="text-muted-foreground">Track your betting performance</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleCheckResults}
              disabled={checkingResults}
              data-testid="button-check-results"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${checkingResults ? 'animate-spin' : ''}`} />
              {checkingResults ? 'Checking...' : 'Check Results'}
            </Button>
            <Button onClick={() => setShowBetForm(true)} data-testid="button-place-bet">
              <Plus className="w-4 h-4 mr-2" />
              Place Bet
            </Button>
          </div>
        </div>

        {showBetForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Place New Bet</CardTitle>
            </CardHeader>
            <CardContent>
              <BetForm 
                onCancel={() => setShowBetForm(false)}
                onSuccess={handleBetCreated}
              />
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All ({bets.length})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({filterBetsByStatus('pending').length})
            </TabsTrigger>
            <TabsTrigger value="win">
              Won ({filterBetsByStatus('win').length})
            </TabsTrigger>
            <TabsTrigger value="loss">
              Lost ({filterBetsByStatus('loss').length})
            </TabsTrigger>
            <TabsTrigger value="push">
              Push ({filterBetsByStatus('push').length})
            </TabsTrigger>
          </TabsList>

          {(['all', 'pending', 'win', 'loss', 'push'] as const).map((status) => (
            <TabsContent key={status} value={status} className="mt-6">
              <div className="grid gap-4">
                {filterBetsByStatus(status).length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center text-muted-foreground">
                      {status === 'all' ? 'No bets yet' : `No ${status} bets`}
                      {status === 'all' && (
                        <div className="mt-4">
                          <Button onClick={() => setShowBetForm(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Place Your First Bet
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  filterBetsByStatus(status).map((bet) => {
                    const isWin = bet.status === 'win';
                    const isLoss = bet.status === 'loss';
                    const isPending = bet.status === 'pending';
                    
                    return (
                    <div 
                      key={bet.id} 
                      className="relative animate-in fade-in slide-in-from-bottom-4 duration-500"
                    >
                      {/* Status Glow Effect */}
                      {(isWin || isLoss) && (
                        <div 
                          className="absolute inset-0 -z-10 rounded-3xl blur-3xl opacity-30"
                          style={{
                            background: isWin 
                              ? 'radial-gradient(circle at 50% 40%, rgba(0, 96, 255, 0.4), transparent 70%)'
                              : 'radial-gradient(circle at 50% 40%, rgba(255, 12, 0, 0.4), transparent 70%)'
                          }}
                        />
                      )}

                      {/* Premium Trophy Bet Card */}
                      <div 
                        className="relative overflow-hidden rounded-3xl border transition-all duration-300 hover:scale-[1.02]"
                        style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          backdropFilter: 'blur(24px)',
                          borderColor: isWin 
                            ? 'rgba(0, 96, 255, 0.5)' 
                            : isLoss 
                            ? 'rgba(255, 12, 0, 0.5)' 
                            : 'rgba(255, 255, 255, 0.1)',
                          boxShadow: isWin
                            ? '0 20px 80px rgba(0, 96, 255, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                            : isLoss
                            ? '0 20px 80px rgba(255, 12, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                            : '0 20px 80px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        {/* Shimmer Effect */}
                        <div 
                          className="absolute inset-0 pointer-events-none opacity-10"
                          style={{
                            background: 'linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.3) 45%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.3) 55%, transparent 100%)',
                            animation: 'shimmer 6s infinite linear',
                            transform: 'translateX(-100%)',
                          }}
                        />

                        <div className="p-6 space-y-4">
                          {/* Header with Status Badges & Delete Button */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge 
                                className="bg-white/10 text-white/80 border-white/20 font-bold text-xs px-3 py-1 uppercase tracking-wider"
                              >
                                {bet.sport}
                              </Badge>
                              <Badge 
                                className={`font-bold text-xs px-3 py-1 uppercase tracking-wider ${
                                  isWin
                                    ? 'bg-gradient-to-r from-fade-ice/30 to-fade-ice/20 text-fade-ice border-fade-ice/50'
                                    : isLoss
                                    ? 'bg-gradient-to-r from-fade-fire/30 to-fade-fire/20 text-fade-fire border-fade-fire/50'
                                    : 'bg-white/10 text-white/80 border-white/20'
                                }`}
                              >
                                <div className="flex items-center gap-1">
                                  {getStatusIcon(bet.status)}
                                  {bet.status.toUpperCase()}
                                </div>
                              </Badge>
                            </div>
                            
                            {/* Odds & Delete Button */}
                            <div className="flex items-center gap-3">
                              <span 
                                className="text-2xl font-black tracking-tight"
                                style={{
                                  background: isWin
                                    ? 'linear-gradient(135deg, #0060FF 0%, #4A9FFF 100%)'
                                    : isLoss
                                    ? 'linear-gradient(135deg, #FF0C00 0%, #FF6B6B 100%)'
                                    : 'linear-gradient(135deg, #FFFFFF 0%, #AAAAAA 100%)',
                                  WebkitBackgroundClip: 'text',
                                  WebkitTextFillColor: 'transparent',
                                  filter: isWin
                                    ? 'drop-shadow(0 0 8px rgba(0, 96, 255, 0.5))'
                                    : isLoss
                                    ? 'drop-shadow(0 0 8px rgba(255, 12, 0, 0.5))'
                                    : 'none'
                                }}
                              >
                                {formatOdds(bet.odds)}
                              </span>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => setBetToDelete(bet.id)}
                                className="h-8 w-8 text-white/40 hover:text-fade-fire hover:bg-fade-fire/10"
                                data-testid={`button-delete-${bet.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Gradient Hairline */}
                          <div 
                            className="h-px w-full"
                            style={{
                              background: 'linear-gradient(90deg, rgba(255, 12, 0, 0.3) 0%, rgba(0, 96, 255, 0.3) 100%)'
                            }}
                          />

                          {/* Event & Selection Info */}
                          <div className="space-y-2">
                            <h3 className="font-bold text-lg text-white tracking-tight leading-tight">
                              {bet.event_name}
                            </h3>
                            <p className="text-white/60 font-medium">
                              <span className="uppercase text-xs tracking-wider text-white/40">{bet.market}</span>
                              <span className="mx-2 text-white/30">→</span>
                              <span className="font-bold text-white/80">{bet.selection}</span>
                            </p>
                            {bet.notes && (
                              <p 
                                className="text-sm text-white/50 italic px-3 py-2 rounded-lg"
                                style={{
                                  background: 'rgba(255, 255, 255, 0.05)',
                                  borderLeft: '2px solid rgba(255, 255, 255, 0.2)'
                                }}
                              >
                                "{bet.notes}"
                              </p>
                            )}
                          </div>

                          {/* Stake & Dates Footer */}
                          <div className="flex items-center justify-between text-xs pt-3 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                            <div className="flex items-center gap-4 text-white/50 uppercase tracking-wider font-medium">
                              <span>{bet.stake_units} {bet.stake_units === 1 ? 'unit' : 'units'}</span>
                              <span>•</span>
                              <span>Placed {formatDate(bet.placed_at)}</span>
                            </div>
                            {bet.resolved_at && (
                              <span className="text-white/50 uppercase tracking-wider font-medium">
                                Resolved {formatDate(bet.resolved_at)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    );
                  })
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={!!betToDelete} onOpenChange={(open) => !open && setBetToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Bet</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this bet? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deletingBet} data-testid="button-cancel-delete">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => betToDelete && handleDeleteBet(betToDelete)}
                disabled={deletingBet}
                className="bg-fade-fire hover:bg-fade-fire/90"
                data-testid="button-confirm-delete"
              >
                {deletingBet ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default Bets;