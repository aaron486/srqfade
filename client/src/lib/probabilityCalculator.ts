/**
 * Probability of Success Calculator
 * 
 * Calculates how likely a user's pick is to succeed based on:
 * 1. Sportsbook odds (market baseline)
 * 2. User's historical accuracy
 * 3. Weighted blend that learns over time
 */

/**
 * Convert American odds to implied probability
 */
export function oddsToImpliedProbability(odds: number): number {
  if (odds > 0) {
    // Underdog: probability = 100 / (odds + 100)
    return 100 / (odds + 100);
  } else {
    // Favorite: probability = |odds| / (|odds| + 100)
    return Math.abs(odds) / (Math.abs(odds) + 100);
  }
}

/**
 * Calculate blended probability based on market odds + user track record
 * 
 * @param odds - American odds for the bet
 * @param userWins - Total wins by the user
 * @param userTotalBets - Total bets by the user
 * @returns Blended probability (0-1)
 */
export function calculateBlendedProbability(
  odds: number,
  userWins: number,
  userTotalBets: number
): number {
  // Step 1: Get market's implied probability
  const marketProbability = oddsToImpliedProbability(odds);
  
  // Step 2: Calculate user's historical win rate
  const userWinRate = userTotalBets > 0 ? userWins / userTotalBets : 0.5;
  
  // Step 3: Determine weights based on sample size
  // More bets = trust user more, fewer bets = trust market more
  const minBetsForFullTrust = 50; // After 50 bets, fully trust user's record
  const userWeight = Math.min(userTotalBets / minBetsForFullTrust, 0.7); // Cap at 70% user influence
  const marketWeight = 1 - userWeight;
  
  // Step 4: Blend the probabilities
  const blendedProbability = (marketProbability * marketWeight) + (userWinRate * userWeight);
  
  // Clamp between 5% and 95% for sanity
  return Math.max(0.05, Math.min(0.95, blendedProbability));
}

/**
 * Calculate confidence score (0-100) for the prediction
 * 
 * Confidence comes from:
 * 1. Sample size: More bets = more reliable
 * 2. Edge clarity: Further from 50% = stronger signal
 * 
 * @param blendedProbability - The calculated probability
 * @param userTotalBets - Total bets by the user
 * @returns Confidence score 0-100
 */
export function calculateConfidenceScore(
  blendedProbability: number,
  userTotalBets: number
): number {
  // Factor 1: Sample size confidence (0-50 points)
  // Reaches ~45 points at 100 bets
  const sampleSizeConfidence = Math.min(50, (userTotalBets / 100) * 45);
  
  // Factor 2: Edge clarity confidence (0-50 points)
  // How far from 50% coin flip? Stronger edges = higher confidence
  const distanceFrom50 = Math.abs(blendedProbability - 0.5);
  const edgeClarityConfidence = distanceFrom50 * 100; // 0-50 points max
  
  // Combine both factors
  const totalConfidence = sampleSizeConfidence + edgeClarityConfidence;
  
  // Return 0-100 scale
  return Math.round(Math.max(0, Math.min(100, totalConfidence)));
}

/**
 * Get a descriptive label for the confidence level
 */
export function getConfidenceLabel(confidence: number): string {
  if (confidence >= 80) return 'Very High';
  if (confidence >= 60) return 'High';
  if (confidence >= 40) return 'Moderate';
  if (confidence >= 20) return 'Low';
  return 'Very Low';
}

/**
 * Get color class for probability display
 */
export function getProbabilityColor(probability: number): {
  text: string;
  bg: string;
  border: string;
} {
  const percentage = probability * 100;
  
  if (percentage >= 65) {
    return {
      text: 'text-green-500',
      bg: 'bg-green-500/10',
      border: 'border-green-500/30'
    };
  } else if (percentage >= 55) {
    return {
      text: 'text-yellow-500',
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/30'
    };
  } else if (percentage >= 45) {
    return {
      text: 'text-orange-500',
      bg: 'bg-orange-500/10',
      border: 'border-orange-500/30'
    };
  } else {
    return {
      text: 'text-red-500',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30'
    };
  }
}

/**
 * Main function to get complete probability analysis
 */
export function analyzeBetProbability(
  odds: number,
  userWins: number,
  userTotalBets: number
) {
  const marketProbability = oddsToImpliedProbability(odds);
  const blendedProbability = calculateBlendedProbability(odds, userWins, userTotalBets);
  const confidence = calculateConfidenceScore(blendedProbability, userTotalBets);
  const colors = getProbabilityColor(blendedProbability);
  
  return {
    marketProbability: Math.round(marketProbability * 100),
    predictedProbability: Math.round(blendedProbability * 100),
    confidence,
    confidenceLabel: getConfidenceLabel(confidence),
    colors,
    // Debug info
    userWinRate: userTotalBets > 0 ? Math.round((userWins / userTotalBets) * 100) : 50,
    sampleSize: userTotalBets
  };
}
