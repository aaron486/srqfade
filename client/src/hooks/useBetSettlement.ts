import { useEffect, useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface BetSettlementOptions {
  enableAutoPolling?: boolean; // Only one instance should enable auto-polling
}

export const useBetSettlement = (options: BetSettlementOptions = {}) => {
  const { enableAutoPolling = false } = options;
  const { toast } = useToast();
  const [hasPendingBets, setHasPendingBets] = useState(false);

  // Check if user has pending bets
  const checkPendingBets = useCallback(async () => {
    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return false;

      const { count } = await supabase
        .from('bets')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', data.user.id)
        .eq('status', 'pending');

      const pending = (count || 0) > 0;
      setHasPendingBets(pending);
      return pending;
    } catch {
      return false;
    }
  }, []);

  const settleBets = useCallback(async (showToast = false) => {
    try {
      console.log('[BetSettlement] Calling backend settle-bets with fuzzy matching...');
      
      const response = await fetch('/api/settle-bets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Settlement failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      console.log('[BetSettlement] settle-bets response:', {
        settled: data.settled,
        gamesChecked: data.gamesChecked,
        betsProcessed: data.betsProcessed,
        results: data.results
      });

      if (showToast && data.settled > 0) {
        toast({
          title: "Bets Settled",
          description: `${data.settled} bet(s) have been automatically settled.`,
        });
      }

      // Recheck pending bets after settlement
      await checkPendingBets();

      return { success: true, settled: data.settled || 0, data };
    } catch (error) {
      console.error('[BetSettlement] Error in bet settlement:', error);
      throw error; // Propagate error for proper error handling
    }
  }, [toast, checkPendingBets]);

  useEffect(() => {
    // Only run auto-polling if explicitly enabled (Dashboard only)
    if (!enableAutoPolling) {
      console.log('[BetSettlement] Auto-polling NOT enabled');
      return;
    }

    console.log('[BetSettlement] Auto-polling ENABLED - starting settlement system');

    // Initial check
    const init = async () => {
      console.log('[BetSettlement] Running initial check...');
      const pending = await checkPendingBets();
      console.log('[BetSettlement] Initial pending bets check:', pending);
      
      // Run immediate settlement check on mount
      try {
        console.log('[BetSettlement] Calling settle-bets function...');
        const result = await settleBets(false);
        console.log('[BetSettlement] Settlement result:', result);
      } catch (error) {
        // Silently fail on automatic checks
        console.error('[BetSettlement] Auto-settlement failed:', error);
      }
    };

    init();

    // Poll every 2 minutes, but only if there are pending bets
    const interval = setInterval(async () => {
      console.log('[BetSettlement] Polling interval triggered');
      const pending = await checkPendingBets();
      console.log('[BetSettlement] Pending bets:', pending);
      
      if (pending) {
        try {
          console.log('[BetSettlement] Calling settle-bets function...');
          const result = await settleBets(false);
          console.log('[BetSettlement] Settlement result:', result);
        } catch (error) {
          // Silently fail on automatic checks
          console.error('[BetSettlement] Auto-settlement failed:', error);
        }
      } else {
        console.log('[BetSettlement] No pending bets, skipping settlement');
      }
    }, 120000); // 2 minutes

    return () => {
      console.log('[BetSettlement] Cleaning up polling interval');
      clearInterval(interval);
    };
  }, [enableAutoPolling, settleBets, checkPendingBets]);

  return { settleBets, hasPendingBets };
};
