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
    enabled: isExpanded && !!market,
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
    <div className="space-y-2">
      {/* Tap to Expand Button */}
      <Button
        variant="ghost"
        size="sm"
        className="w-full flex items-center justify-between p-3 h-auto hover-elevate active-elevate-2"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid={`button-toggle-analytics-${gameId}`}
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-fade-ice" />
          <span className="text-sm font-semibold">AI Bet Analysis</span>
          {analysis && !isExpanded && (
            <Badge variant={badge.variant} className="text-xs">
              {badge.text}
            </Badge>
          )}
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </Button>

      {/* Analytics Card - Expanded State */}
      {isExpanded && (
        <Card className="border-fade-ice/20 bg-gradient-to-br from-background to-fade-ice/5">
          <CardContent className="p-4 space-y-4">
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
