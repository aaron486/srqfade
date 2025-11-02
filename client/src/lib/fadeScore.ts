/**
 * FADE Score System v2.0
 * Scale: 1.0 - 10.0
 * Based on FADE Score Thesis
 */

export interface FadeRanking {
  tier: 'Elite' | 'Sharp' | 'Hot' | 'Active' | 'Cold';
  color: string;
  description: string;
  minScore: number;
  maxScore: number;
}

export function getFadeRanking(score: number): FadeRanking {
  // Elite: 9.6 - 10.0 (Top 1%)
  if (score >= 9.6) {
    return {
      tier: 'Elite',
      color: 'text-yellow-400',
      description: 'Top 1% - Exceptional accuracy and influence',
      minScore: 9.6,
      maxScore: 10.0
    };
  }
  // Sharp: 8.6 - 9.5
  else if (score >= 8.6) {
    return {
      tier: 'Sharp',
      color: 'text-blue-400',
      description: 'Consistently beating the market',
      minScore: 8.6,
      maxScore: 9.5
    };
  }
  // Hot: 7.0 - 8.5
  else if (score >= 7.0) {
    return {
      tier: 'Hot',
      color: 'text-green-400',
      description: 'Positive ROI and strong performance',
      minScore: 7.0,
      maxScore: 8.5
    };
  }
  // Active: 4.0 - 6.9
  else if (score >= 4.0) {
    return {
      tier: 'Active',
      color: 'text-gray-400',
      description: 'Average performance, mixed results',
      minScore: 4.0,
      maxScore: 6.9
    };
  }
  // Cold: 1.0 - 3.9
  else {
    return {
      tier: 'Cold',
      color: 'text-red-400',
      description: 'Below average, losing streaks',
      minScore: 1.0,
      maxScore: 3.9
    };
  }
}

/**
 * Format score for display (one decimal place)
 */
export function formatFadeScore(score: number): string {
  return score.toFixed(1);
}
