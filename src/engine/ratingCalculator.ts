export type Rating = 'S' | 'A' | 'B' | 'C'

export interface RatingInput {
  hintsUsed: number
  errorsCount: number
  hasBonus: boolean
  hasEasterEgg: boolean
  incidentLevel: string
}

export interface RatingResult {
  rating: Rating
  xpMultiplier: number
}

/**
 * S: 0 hints + errors <= 2 + (bonus || easter egg)  → 1.3x
 * A: 0 hints + errors <= 5                           → 1.0x
 * B: hints <= 2                                      → 0.7x
 * C: hints = 3 || incident = P0                      → 0.4x
 */
export function calculateRating(input: RatingInput): RatingResult {
  const { hintsUsed, errorsCount, hasBonus, hasEasterEgg, incidentLevel } = input

  // P0 locks rating to C
  if (incidentLevel === 'P0') {
    return { rating: 'C', xpMultiplier: 0.4 }
  }

  // 3 hints → C
  if (hintsUsed >= 3) {
    return { rating: 'C', xpMultiplier: 0.4 }
  }

  // S: no hints, few errors, and bonus/easter egg
  if (hintsUsed === 0 && errorsCount <= 2 && (hasBonus || hasEasterEgg)) {
    return { rating: 'S', xpMultiplier: 1.3 }
  }

  // A: no hints, moderate errors
  if (hintsUsed === 0 && errorsCount <= 5) {
    return { rating: 'A', xpMultiplier: 1.0 }
  }

  // B: used some hints
  if (hintsUsed <= 2) {
    return { rating: 'B', xpMultiplier: 0.7 }
  }

  return { rating: 'C', xpMultiplier: 0.4 }
}
