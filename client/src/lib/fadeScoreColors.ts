/**
 * FADE Score Color Gradient System
 * Maps scores from 1.0 (freezing ice) to 10.0 (on fire)
 * with 5.0 as neutral
 */

export interface FadeScoreColor {
  background: string;
  text: string;
  glow: string;
  gradient: string;
  border: string;
  description: string;
  icon: 'snowflake' | 'thermometer' | 'trending-up' | 'flame' | 'zap';
}

/**
 * Get dynamic color scheme based on FADE Score
 * 1.0 = Freezing Ice (deep blues)
 * 5.0 = Neutral (gray/white)
 * 10.0 = On Fire (red/orange)
 */
export function getFadeScoreColors(score: number): FadeScoreColor {
  // Clamp score to valid range
  const clampedScore = Math.max(1.0, Math.min(10.0, score));
  
  // Freezing zone: 1.0 - 3.9 (Cold tier)
  if (clampedScore < 4.0) {
    const intensity = (4.0 - clampedScore) / 3.0; // 1.0 at score 1.0, 0.0 at score 4.0
    return {
      background: `rgba(59, 130, 246, ${0.1 + intensity * 0.2})`, // blue-500 with varying opacity
      text: 'text-blue-400',
      glow: `0 0 ${20 + intensity * 20}px rgba(59, 130, 246, ${0.4 + intensity * 0.4})`,
      gradient: 'from-blue-600 via-blue-500 to-cyan-400',
      border: 'border-blue-500/40',
      description: intensity > 0.66 ? 'Freezing Cold' : intensity > 0.33 ? 'Ice Cold' : 'Cold',
      icon: 'snowflake'
    };
  }
  
  // Neutral zone: 4.0 - 6.9 (Active tier)
  if (clampedScore < 7.0) {
    return {
      background: 'rgba(156, 163, 175, 0.15)', // gray-400 with slightly higher opacity
      text: 'text-foreground', // Use foreground for better contrast
      glow: '0 0 15px rgba(156, 163, 175, 0.3)',
      gradient: 'from-gray-500 via-gray-400 to-gray-300',
      border: 'border-gray-500/30',
      description: 'Neutral Temperature',
      icon: 'thermometer'
    };
  }
  
  // Warming up: 7.0 - 8.5 (Hot tier)
  if (clampedScore < 8.6) {
    const intensity = (clampedScore - 7.0) / 1.5; // 0.0 at 7.0, 1.0 at 8.5
    return {
      background: `rgba(234, 179, 8, ${0.1 + intensity * 0.15})`, // yellow-500
      text: 'text-yellow-400',
      glow: `0 0 ${15 + intensity * 15}px rgba(234, 179, 8, ${0.3 + intensity * 0.3})`,
      gradient: 'from-yellow-500 via-yellow-400 to-amber-400',
      border: 'border-yellow-500/40',
      description: intensity > 0.5 ? 'Heating Up' : 'Warming',
      icon: 'trending-up'
    };
  }
  
  // Sharp zone: 8.6 - 9.5 (Sharp tier)
  if (clampedScore < 9.6) {
    const intensity = (clampedScore - 8.6) / 0.9; // 0.0 at 8.6, 1.0 at 9.5
    return {
      background: `rgba(251, 146, 60, ${0.15 + intensity * 0.15})`, // orange-400
      text: 'text-orange-400',
      glow: `0 0 ${25 + intensity * 15}px rgba(251, 146, 60, ${0.5 + intensity * 0.3})`,
      gradient: 'from-yellow-500 via-orange-400 to-red-400',
      border: 'border-orange-500/50',
      description: intensity > 0.5 ? 'Hot' : 'Getting Hot',
      icon: 'flame'
    };
  }
  
  // Elite zone: 9.6 - 10.0 (Elite tier - ON FIRE!)
  const intensity = (clampedScore - 9.6) / 0.4; // 0.0 at 9.6, 1.0 at 10.0
  return {
    background: `rgba(239, 68, 68, ${0.2 + intensity * 0.2})`, // red-500
    text: 'text-red-400',
    glow: `0 0 ${35 + intensity * 25}px rgba(239, 68, 68, ${0.6 + intensity * 0.4})`,
    gradient: 'from-red-600 via-orange-500 to-yellow-400',
    border: 'border-red-500/60',
    description: intensity > 0.5 ? 'INFERNO' : 'On Fire',
    icon: 'zap'
  };
}

/**
 * Get temperature icon name based on score
 * Returns Lucide icon name for use with react components
 */
export function getTemperatureIconName(score: number): 'snowflake' | 'thermometer' | 'trending-up' | 'flame' | 'zap' {
  if (score < 4.0) return 'snowflake';
  if (score < 7.0) return 'thermometer';
  if (score < 8.6) return 'trending-up';
  if (score < 9.6) return 'flame';
  return 'zap';
}

/**
 * Get animated CSS class for score effects
 */
export function getFadeScoreAnimationClass(score: number): string {
  if (score >= 9.6) return 'animate-pulse'; // Elite: pulsing fire
  if (score < 2.0) return 'animate-pulse'; // Deep freeze: pulsing ice
  return ''; // No animation for middle tiers
}
