import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { calculateUserAnalytics, type BetRecord, type UserAnalytics } from '@/lib/analytics';

export interface UseUserAnalyticsOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

/**
 * Fetch and calculate comprehensive user analytics
 * 
 * This hook fetches a user's betting history from Supabase and calculates
 * all analytics metrics (win rates, sport stats, trends, etc.) with caching
 * via TanStack Query.
 * 
 * @param userId - The user ID to fetch analytics for
 * @param options - Query options (enabled, refetchInterval, etc.)
 * @returns Analytics data, loading state, and error state
 */
export function useUserAnalytics(
  userId: string | undefined,
  fadeScore: number = 0,
  options: UseUserAnalyticsOptions = {}
) {
  return useQuery<UserAnalytics>({
    queryKey: ['userAnalytics', userId],
    queryFn: async () => {
      if (!userId) {
        throw new Error('User ID is required');
      }

      // Fetch all bets for the user
      const { data: bets, error } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', userId)
        .order('placed_at', { ascending: false });

      if (error) {
        console.error('[useUserAnalytics] Error fetching bets:', error);
        throw error;
      }

      // Calculate analytics from betting history
      // fadeScore is used for FADE Score history approximation
      const analytics = calculateUserAnalytics(bets || [], fadeScore);

      return analytics;
    },
    enabled: !!userId && (options.enabled !== false),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchInterval: options.refetchInterval,
  });
}
