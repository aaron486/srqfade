/**
 * Probability of Success Calculator
 * 
 * Blends sportsbook probability with user's historical win rate
 * to predict likelihood of a bet cashing.
 */

/**
 * Convert American odds to implied probability
 */
export function oddsToImpliedProbability(odds: number): number {
  if (odds > 0) {
    // Underdog: prob = 100 / (odds + 100)
    return 100 / (odds + 100);
  } else {
    // Favorite: prob = abs(odds) / (abs(odds) + 100)
    return Math.abs(odds) / (Math.abs(odds) + 100);
  }
}

/**
 * Calculate blended probability of success
 * 
 * @param odds - American odds for the bet
 * @param userWins - Total wins by user
 * @param userTotalBets - Total bets made by user
 * @returns Probability (0-1) representing chance of success
 */
export function calculateProbabilityOfSuccess(
  odds: number,
  userWins: number,
  userTotalBets: number
): number {
  // Get market's implied probability
  const marketProbability = oddsToImpliedProbability(odds);
  
  // If user has no betting history, return pure market probability
  if (userTotalBets === 0) {
    return marketProbability;
  }
  
  // Calculate user's historical win rate
  const userWinRate = userWins / userTotalBets;
  
  // Weight calculation: more bets = more trust in user's record
  // Use a sigmoid-like curve that asymptotically approaches higher user weight
  // At 0 bets: 100% market weight
  // At 10 bets: ~70% market, 30% user
  // At 50 bets: ~40% market, 60% user
  // At 100+ bets: ~25% market, 75% user
  const marketWeight = 1 / (1 + userTotalBets / 25);
  const userWeight = 1 - marketWeight;
  
  // Blend the probabilities
  const blendedProbability = (marketProbability * marketWeight) + (userWinRate * userWeight);
  
  // Clamp between 5% and 95% for realistic bounds
  return Math.max(0.05, Math.min(0.95, blendedProbability));
}

/**
 * Calculate confidence score (0-100)
 * 
 * Based on:
 * 1. Sample size - more bets = higher confidence
 * 2. Edge clarity - further from 50% = higher confidence
 * 
 * @param probability - The calculated probability of success
 * @param totalBets - Total bets user has made
 * @returns Confidence score from 0-100
 */
export function calculateConfidenceScore(
  probability: number,
  totalBets: number
): number {
  // Sample size confidence (0-1)
  // 0 bets = 0.2 confidence, 10 bets = 0.5, 50 bets = 0.8, 100+ = 0.9
  const sampleConfidence = Math.min(0.9, 0.2 + (totalBets / 125));
  
  // Edge clarity confidence (0-1)
  // Distance from 50% indicates strength of prediction
  // At 50% (coin flip) = 0 edge confidence
  // At 30% or 70% = 0.5 edge confidence
  // At 20% or 80% = 0.8 edge confidence
  // At 10% or 90% = 1.0 edge confidence
  const distanceFrom50 = Math.abs(probability - 0.5);
  const edgeConfidence = Math.min(1, distanceFrom50 * 2);
  
  // Weighted combination: 60% sample size, 40% edge clarity
  const confidence = (sampleConfidence * 0.6) + (edgeConfidence * 0.4);
  
  // Convert to 0-100 scale
  return Math.round(confidence * 100);
}

/**
 * Get color class based on probability
 */
export function getProbabilityColor(probability: number): {
  text: string;
  bg: string;
  border: string;
  glow: string;
} {
  const percentage = probability * 100;
  
  if (percentage >= 65) {
    // High probability - Green
    return {
      text: 'text-green-500',
      bg: 'bg-green-500/20',
      border: 'border-green-500/60',
      glow: 'shadow-green-500/50'
    };
  } else if (percentage >= 45) {
    // Medium probability - Yellow/Amber
    return {
      text: 'text-yellow-500',
      bg: 'bg-yellow-500/20',
      border: 'border-yellow-500/60',
      glow: 'shadow-yellow-500/50'
    };
  } else {
    // Low probability - Red
    return {
      text: 'text-red-500',
      bg: 'bg-red-500/20',
      border: 'border-red-500/60',
      glow: 'shadow-red-500/50'
    };
  }
}

/**
 * Get confidence level label
 */
export function getConfidenceLabel(confidence: number): string {
  if (confidence >= 80) return 'Very High';
  if (confidence >= 60) return 'High';
  if (confidence >= 40) return 'Medium';
  if (confidence >= 20) return 'Low';
  return 'Very Low';
}
