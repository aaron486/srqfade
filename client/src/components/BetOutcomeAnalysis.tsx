import { useQuery } from '@tanstack/react-query';
import { Lightbulb, TrendingUp, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface BetOutcomeAnalysisProps {
  betId: string | number;
  eventName: string;
  selection: string;
  market: string;
  odds: number;
  status: 'win' | 'loss';
  sport: string;
}

interface AnalysisData {
  outcome: 'win' | 'loss';
  headline: string;
  whatHappened: string;
  keyFactor: string;
  insight: string;
}

export function BetOutcomeAnalysis({
  betId,
  eventName,
  selection,
  market,
  odds,
  status,
  sport
}: BetOutcomeAnalysisProps) {
  const { data: analysis, isLoading, error } = useQuery<AnalysisData>({
    queryKey: ['/api/analyze-bet-outcome', betId],
    queryFn: async () => {
      const params = new URLSearchParams({
        betId: betId.toString(),
        eventName,
        selection,
        market,
        odds: odds.toString(),
        status,
        sport
      });
      
      const response = await fetch(`/api/analyze-bet-outcome?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch analysis');
      }
      return response.json();
    },
    staleTime: Infinity, // Analysis doesn't change once generated
    gcTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
  });

  if (isLoading) {
    return (
      <div className="mt-3 p-3 rounded-lg bg-muted/30 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    );
  }

  if (error || !analysis) {
    return null; // Silently fail - analysis is a nice-to-have
  }

  const isWin = status === 'win';

  return (
    <div 
      className={`mt-3 p-3 rounded-lg border ${
        isWin 
          ? 'bg-green-500/5 border-green-500/20' 
          : 'bg-red-500/5 border-red-500/20'
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        <div className={`mt-0.5 ${isWin ? 'text-green-500' : 'text-red-500'}`}>
          <Lightbulb className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <p className="text-xs font-bold text-muted-foreground mb-1">OUTCOME ANALYSIS</p>
          <p className="text-sm font-semibold mb-2">{analysis.headline}</p>
          
          <p className="text-xs text-muted-foreground leading-relaxed mb-2">
            {analysis.whatHappened}
          </p>

          <div className="flex items-start gap-2 mt-2 p-2 rounded bg-muted/50">
            <TrendingUp className="w-3 h-3 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground mb-0.5">Key Factor</p>
              <p className="text-xs">{analysis.keyFactor}</p>
            </div>
          </div>

          {analysis.insight && (
            <div className="flex items-start gap-2 mt-2 p-2 rounded bg-muted/50">
              <AlertCircle className="w-3 h-3 mt-0.5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground mb-0.5">Takeaway</p>
                <p className="text-xs italic">{analysis.insight}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
