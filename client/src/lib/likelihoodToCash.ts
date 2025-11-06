/**
 * Likelihood to Cash Calculator
 * 
 * Calculates the probability of a bet succeeding by blending:
 * 1. Market probability (from sportsbook odds)
 * 2. User's historical accuracy (win rate)
 * 
 * Weighted by sample size - more history = more trust in user's skill
 */

interface LikelihoodResult {
  probability: number; // 0-100: predicted chance to hit
  confidence: number; // 0-100: how reliable this prediction is
  marketProbability: number; // what the odds suggest
  userWinRate: number; // user's historical win rate
  sampleSize: number; // total bets in user's history
}

/**
 * Convert American odds to implied probability
 */
function oddsToImpliedProbability(odds: number): number {
  if (odds > 0) {
    // Underdog: prob = 100 / (odds + 100)
    return (100 / (odds + 100)) * 100;
  } else {
    // Favorite: prob = |odds| / (|odds| + 100)
    return (Math.abs(odds) / (Math.abs(odds) + 100)) * 100;
  }
}

/**
 * Calculate confidence score based on sample size and edge clarity
 */
function calculateConfidence(
  sampleSize: number,
  probability: number
): number {
  // Component 1: Sample size confidence (0-70 points)
  // More bets = more confidence in user's skill
  // Uses logarithmic scale: 1 bet = 10%, 10 bets = 35%, 50 bets = 55%, 100+ bets = 70%
  const sampleConfidence = Math.min(70, Math.log10(sampleSize + 1) * 30);
  
  // Component 2: Edge clarity (0-30 points)
  // Distance from 50% = stronger signal
  // 50% = 0 points, 60% = 15 points, 70%+ = 30 points
  const edgeDistance = Math.abs(probability - 50);
  const edgeConfidence = Math.min(30, edgeDistance * 1.5);
  
  return Math.round(sampleConfidence + edgeConfidence);
}

/**
 * Calculate likelihood to cash with confidence score
 * 
 * @param odds - American odds (e.g., -150, +200)
 * @param userWins - Total wins in user's history
 * @param userTotalBets - Total bets in user's history
 * @returns Likelihood result with probability and confidence
 */
export function calculateLikelihoodToCash(
  odds: number,
  userWins: number,
  userTotalBets: number
): LikelihoodResult {
  // Step 1: Get market's implied probability
  const marketProbability = oddsToImpliedProbability(odds);
  
  // Step 2: Calculate user's historical win rate
  const userWinRate = userTotalBets > 0 
    ? (userWins / userTotalBets) * 100 
    : 50; // Default to 50% if no history
  
  // Step 3: Determine weighting based on sample size
  // Small sample (0-10 bets): Trust market 80-90%
  // Medium sample (10-50 bets): Trust market 50-80%
  // Large sample (50+ bets): Trust market 30-50%
  // The more bets a user has, the more we trust their skill vs the market
  const marketWeight = Math.max(0.3, Math.min(0.9, 0.9 - (userTotalBets / 100)));
  const userWeight = 1 - marketWeight;
  
  // Step 4: Blend probabilities
  const blendedProbability = (marketProbability * marketWeight) + (userWinRate * userWeight);
  
  // Step 5: Calculate confidence
  const confidence = calculateConfidence(userTotalBets, blendedProbability);
  
  return {
    probability: Math.round(blendedProbability * 10) / 10, // Round to 1 decimal
    confidence,
    marketProbability: Math.round(marketProbability * 10) / 10,
    userWinRate: Math.round(userWinRate * 10) / 10,
    sampleSize: userTotalBets,
  };
}

/**
 * Get color styling based on probability
 */
export function getLikelihoodColors(probability: number) {
  if (probability >= 65) {
    return {
      gradient: 'from-green-500/20 to-green-500/5',
      border: 'border-green-500/60',
      text: 'text-green-500',
      glow: 'shadow-green-500/30',
    };
  } else if (probability >= 55) {
    return {
      gradient: 'from-blue-500/20 to-blue-500/5',
      border: 'border-blue-500/60',
      text: 'text-blue-500',
      glow: 'shadow-blue-500/30',
    };
  } else if (probability >= 45) {
    return {
      gradient: 'from-yellow-500/20 to-yellow-500/5',
      border: 'border-yellow-500/60',
      text: 'text-yellow-500',
      glow: 'shadow-yellow-500/30',
    };
  } else {
    return {
      gradient: 'from-red-500/20 to-red-500/5',
      border: 'border-red-500/60',
      text: 'text-red-500',
      glow: 'shadow-red-500/30',
    };
  }
}

/**
 * Get confidence label
 */
export function getConfidenceLabel(confidence: number): string {
  if (confidence >= 80) return 'Very High';
  if (confidence >= 60) return 'High';
  if (confidence >= 40) return 'Moderate';
  if (confidence >= 20) return 'Low';
  return 'Very Low';
}

/**
 * Generate a written synopsis about why this pick is likely/unlikely to cash
 * Example: "@kingaaron is hitting CBB at 56% rate.. that being said, this ones a toss up. Early season college basketball games on the road can go either way"
 */
export function generateLikelihoodSynopsis(
  likelihood: LikelihoodResult,
  odds: number,
  sport: string,
  username: string,
  eventName?: string
): string {
  const { probability, marketProbability, userWinRate, sampleSize } = likelihood;
  
  // Determine if user is above/below market expectations
  const userVsMarket = userWinRate - marketProbability;
  const isAboveMarket = userVsMarket > 5;
  const isBelowMarket = userVsMarket < -5;
  
  // Build the synopsis - conversational and user-specific
  let synopsis = '';
  
  // Part 1: User's sport-specific track record
  if (sampleSize === 0) {
    synopsis += `@${username} is new to ${sport} betting. `;
  } else if (sampleSize < 10) {
    synopsis += `@${username} is ${sampleSize} bet${sampleSize === 1 ? '' : 's'} deep in ${sport}, hitting at ${userWinRate.toFixed(0)}% rate. `;
  } else {
    synopsis += `@${username} is hitting ${sport} at ${userWinRate.toFixed(0)}% rate. `;
  }
  
  // Part 2: The assessment
  if (probability >= 65) {
    synopsis += `Strong play here - ${probability}% chance to cash. `;
  } else if (probability >= 55) {
    synopsis += `Solid edge on this one at ${probability}%. `;
  } else if (probability >= 45) {
    synopsis += `That being said, this one's a toss up. `;
  } else {
    synopsis += `This one's risky though - only ${probability}% to hit. `;
  }
  
  // Part 3: Contextual insights based on sport and situation
  const sportContexts: Record<string, string[]> = {
    'NBA': [
      'NBA games can swing on injuries and rest days.',
      'Back-to-backs and travel schedules matter.',
      'Star players can take over in crunch time.',
    ],
    'CBB': [
      'Early season college basketball games on the road can go either way.',
      'College games are unpredictable - home court advantage is huge.',
      'Tournament time brings intensity and upsets.',
    ],
    'NFL': [
      'NFL spreads are tight - any given Sunday.',
      'Weather and home field can flip the script.',
      'Division games always play closer than expected.',
    ],
    'MLB': [
      'Baseball is a grind - pitching matchups tell the story.',
      'Day games after night games can catch teams flat.',
      'Weather and ballpark factors matter more than you think.',
    ],
    'NHL': [
      'Hockey is chaos - goalies can steal games.',
      'Back-to-back games take a toll on goalies.',
      'Home ice advantage is real in the NHL.',
    ],
    'CFB': [
      'College football chaos - upsets happen every week.',
      'Rivalry games throw spreads out the window.',
      'Conference play brings different intensity.',
    ],
  };
  
  // Add sport-specific context
  const contexts = sportContexts[sport] || ['Line moves and market action tell a story.'];
  const randomContext = contexts[Math.floor(Math.random() * contexts.length)];
  synopsis += randomContext;
  
  return synopsis;
}
