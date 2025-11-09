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
      const { data, error } = await supabase.functions.invoke('settle-bets');
      
      if (error) {
        console.error('Error settling bets:', error);
        throw error; // Propagate error for manual triggers
      }

      if (showToast && data?.settled > 0) {
        toast({
          title: "Bets Settled",
          description: `${data.settled} bet(s) have been automatically settled.`,
        });
      }

      // Recheck pending bets after settlement
      await checkPendingBets();

      return { success: true, settled: data?.settled || 0 };
    } catch (error) {
      console.error('Error in bet settlement:', error);
      throw error; // Propagate error for proper error handling
    }
  }, [toast, checkPendingBets]);

  useEffect(() => {
    // Only run auto-polling if explicitly enabled (Dashboard only)
    if (!enableAutoPolling) return;

    // Initial check
    const init = async () => {
      await checkPendingBets();
      // Run immediate settlement check on mount
      try {
        await settleBets(false);
      } catch (error) {
        // Silently fail on automatic checks
        console.error('Auto-settlement failed:', error);
      }
    };

    init();

    // Poll every 2 minutes, but only if there are pending bets
    const interval = setInterval(async () => {
      const pending = await checkPendingBets();
      if (pending) {
        try {
          await settleBets(false);
        } catch (error) {
          // Silently fail on automatic checks
          console.error('Auto-settlement failed:', error);
        }
      }
    }, 120000); // 2 minutes

    return () => {
      clearInterval(interval);
    };
  }, [enableAutoPolling, settleBets, checkPendingBets]);

  return { settleBets, hasPendingBets };
};
