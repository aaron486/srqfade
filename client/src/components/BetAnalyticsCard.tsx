import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Info, Sparkles } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface BetAnalyticsCardProps {
  gameId: string;
  sport: string;
  homeTeam: string;
  awayTeam: string;
  market?: {
    type: 'spread' | 'totals';
    selection: string;
    odds: number;
    point?: number;
  };
}

interface BetAnalysis {
  recommendation: 'value' | 'fair' | 'avoid';
  confidence: number;
  keyFactors: string[];
  riskLevel: 'low' | 'medium' | 'high';
  summary: string;
  valueAssessment: string;
}

export const BetAnalyticsCard = ({ gameId, sport, homeTeam, awayTeam, market }: BetAnalyticsCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { data: analysis, isLoading, error } = useQuery<BetAnalysis>({
    queryKey: ['/api/analyze-bet', gameId, market?.type, market?.selection],
    enabled: !!market,
    queryFn: async () => {
      if (!market) return null;
      
      const params = new URLSearchParams({
        gameId,
        sport,
        homeTeam,
        awayTeam,
        type: market.type,
        selection: market.selection,
        odds: market.odds.toString(),
        ...(market.point && { point: market.point.toString() })
      });

      const response = await fetch(`/api/analyze-bet?${params.toString()}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to analyze bet');
      }

      return response.json();
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const getRecommendationColor = (recommendation?: string) => {
    switch (recommendation) {
      case 'value':
        return 'text-fade-ice';
      case 'fair':
        return 'text-yellow-500';
      case 'avoid':
        return 'text-fade-fire';
      default:
        return 'text-muted-foreground';
    }
  };

  const getRecommendationBadge = (recommendation?: string) => {
    switch (recommendation) {
      case 'value':
        return { text: 'VALUE BET', variant: 'default' as const, icon: TrendingUp };
      case 'fair':
        return { text: 'FAIR ODDS', variant: 'secondary' as const, icon: Info };
      case 'avoid':
        return { text: 'HIGH RISK', variant: 'destructive' as const, icon: TrendingDown };
      default:
        return { text: 'ANALYZING', variant: 'outline' as const, icon: Info };
    }
  };

  const badge = getRecommendationBadge(analysis?.recommendation);
  const BadgeIcon = badge.icon;

  return (
    <div className="mt-3">
      {/* Premium AI Analysis Card - Collapsed State */}
      {!isExpanded && (
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full text-left relative overflow-hidden rounded-xl border-2 border-fade-ice/30 bg-gradient-to-br from-fade-ice/10 via-background to-fade-ice/5 p-4 hover-elevate active-elevate-2 transition-all group"
          data-testid={`button-toggle-analytics-${gameId}`}
        >
          {/* Glow effect */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-fade-ice/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className="relative space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-fade-ice/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-fade-ice" />
                </div>
                <span className="text-sm font-black text-fade-ice">AI BET ANALYSIS</span>
              </div>
              <ChevronDown className="w-5 h-5 text-muted-foreground group-hover:text-fade-ice transition-colors" />
            </div>

            {/* Preview Data */}
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-fade-ice"></div>
                <p className="text-xs text-muted-foreground">Analyzing bet...</p>
              </div>
            ) : analysis ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant={badge.variant} className="text-xs font-bold px-2 py-1">
                    <BadgeIcon className="w-3 h-3 mr-1" />
                    {badge.text}
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Confidence:</span>
                    <span className="text-sm font-black text-fade-ice">{analysis.confidence}%</span>
                  </div>
                </div>
                <span className="text-xs text-fade-ice font-semibold">Tap to view full analysis</span>
              </div>
            ) : error ? (
              <p className="text-xs text-destructive">Analysis unavailable</p>
            ) : (
              <p className="text-xs text-muted-foreground">Click to generate AI analysis</p>
            )}
          </div>
        </button>
      )}

      {/* Analytics Card - Expanded State */}
      {isExpanded && (
        <Card className="border-2 border-fade-ice/30 bg-gradient-to-br from-background to-fade-ice/5 shadow-lg shadow-fade-ice/10">
          <CardContent className="p-4 space-y-4">
            {/* Close Button */}
            <div className="flex items-center justify-between pb-3 border-b">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-fade-ice/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-fade-ice" />
                </div>
                <span className="text-sm font-black text-fade-ice">AI BET ANALYSIS</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsExpanded(false)}
                className="h-8 w-8 rounded-lg"
                data-testid={`button-close-analytics-${gameId}`}
              >
                <ChevronUp className="w-4 h-4" />
              </Button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-center space-y-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-fade-ice mx-auto"></div>
                  <p className="text-xs text-muted-foreground">Analyzing bet...</p>
                </div>
              </div>
            ) : analysis ? (
              <>
                {/* The Moment - Hero Section */}
                <div className="text-center space-y-2 pb-4 border-b">
                  <Badge variant={badge.variant} className="text-sm px-3 py-1">
                    <BadgeIcon className="w-4 h-4 mr-1" />
                    {badge.text}
                  </Badge>
                  <h3 className={`text-2xl font-black ${getRecommendationColor(analysis.recommendation)}`}>
                    {market?.selection}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {homeTeam} vs {awayTeam}
                  </p>
                </div>

                {/* Summary */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <Info className="w-4 h-4 text-fade-ice" />
                    Quick Take
                  </h4>
                  <p className="text-sm leading-relaxed">{analysis.summary}</p>
                </div>

                {/* Value Assessment */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-fade-ice" />
                    Value Assessment
                  </h4>
                  <p className="text-sm leading-relaxed">{analysis.valueAssessment}</p>
                </div>

                {/* Key Factors */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold">Key Factors</h4>
                  <ul className="space-y-1">
                    {analysis.keyFactors.map((factor, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-fade-ice mt-0.5">•</span>
                        <span>{factor}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Risk & Confidence */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Confidence</p>
                    <p className="text-2xl font-black text-fade-ice">{analysis.confidence}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Risk Level</p>
                    <Badge 
                      variant={analysis.riskLevel === 'low' ? 'default' : analysis.riskLevel === 'medium' ? 'secondary' : 'destructive'}
                      className="text-xs uppercase"
                    >
                      {analysis.riskLevel}
                    </Badge>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-muted-foreground text-center pt-2 border-t">
                  AI analysis for informational purposes only. Bet responsibly.
                </p>
              </>
            ) : error ? (
              <div className="text-center py-8 space-y-2">
                <p className="text-sm font-medium text-destructive">
                  Unable to generate analysis
                </p>
                <p className="text-xs text-muted-foreground">
                  {error instanceof Error ? error.message : 'Please try again later.'}
                </p>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">
                  Unable to generate analysis. Please try again.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
