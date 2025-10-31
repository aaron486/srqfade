export interface FadeRanking {
  tier: 'Heater' | 'Sharp' | 'Solid' | 'Volatile' | 'Fade Fuel';
  color: string;
  description: string;
  minScore: number;
  maxScore: number;
}

export function getFadeRanking(score: number): FadeRanking {
  if (score >= 80) {
    return {
      tier: 'Heater',
      color: 'text-primary',
      description: 'Beating the books consistently',
      minScore: 80,
      maxScore: 100
    };
  } else if (score >= 65) {
    return {
      tier: 'Sharp',
      color: 'text-primary',
      description: 'Sharp bettor',
      minScore: 65,
      maxScore: 79
    };
  } else if (score >= 50) {
    return {
      tier: 'Solid',
      color: 'text-foreground',
      description: 'Solid performance',
      minScore: 50,
      maxScore: 64
    };
  } else if (score >= 35) {
    return {
      tier: 'Volatile',
      color: 'text-muted-foreground',
      description: 'High variance',
      minScore: 35,
      maxScore: 49
    };
  } else {
    return {
      tier: 'Fade Fuel',
      color: 'text-accent',
      description: 'Opposite picks outperforming',
      minScore: 0,
      maxScore: 34
    };
  }
}
