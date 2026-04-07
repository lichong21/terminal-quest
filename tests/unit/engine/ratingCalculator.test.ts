import { describe, it, expect } from 'vitest'
import { calculateRating } from '@/engine/ratingCalculator'

describe('ratingCalculator', () => {
  it('should return S rating: 0 hints, <=2 errors, with bonus', () => {
    const result = calculateRating({
      hintsUsed: 0,
      errorsCount: 1,
      hasBonus: true,
      hasEasterEgg: false,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('S')
    expect(result.xpMultiplier).toBe(1.3)
  })

  it('should return S rating: 0 hints, 0 errors, with easter egg', () => {
    const result = calculateRating({
      hintsUsed: 0,
      errorsCount: 0,
      hasBonus: false,
      hasEasterEgg: true,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('S')
    expect(result.xpMultiplier).toBe(1.3)
  })

  it('should return A rating: 0 hints, <=5 errors, no bonus', () => {
    const result = calculateRating({
      hintsUsed: 0,
      errorsCount: 4,
      hasBonus: false,
      hasEasterEgg: false,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('A')
    expect(result.xpMultiplier).toBe(1.0)
  })

  it('should return A (not S) when 0 hints, <=2 errors but no bonus/easter egg', () => {
    const result = calculateRating({
      hintsUsed: 0,
      errorsCount: 2,
      hasBonus: false,
      hasEasterEgg: false,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('A')
  })

  it('should return B rating: 1-2 hints', () => {
    const result = calculateRating({
      hintsUsed: 1,
      errorsCount: 3,
      hasBonus: false,
      hasEasterEgg: false,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('B')
    expect(result.xpMultiplier).toBe(0.7)
  })

  it('should return B rating: 2 hints', () => {
    const result = calculateRating({
      hintsUsed: 2,
      errorsCount: 10,
      hasBonus: false,
      hasEasterEgg: false,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('B')
    expect(result.xpMultiplier).toBe(0.7)
  })

  it('should return C rating: 3 hints', () => {
    const result = calculateRating({
      hintsUsed: 3,
      errorsCount: 0,
      hasBonus: true,
      hasEasterEgg: true,
      incidentLevel: 'P3',
    })
    expect(result.rating).toBe('C')
    expect(result.xpMultiplier).toBe(0.4)
  })

  it('should return C rating when P0 incident regardless of other factors', () => {
    const result = calculateRating({
      hintsUsed: 0,
      errorsCount: 0,
      hasBonus: true,
      hasEasterEgg: true,
      incidentLevel: 'P0',
    })
    expect(result.rating).toBe('C')
    expect(result.xpMultiplier).toBe(0.4)
  })

  it('should return B when 0 hints but >5 errors (falls through A)', () => {
    const result = calculateRating({
      hintsUsed: 0,
      errorsCount: 6,
      hasBonus: false,
      hasEasterEgg: false,
      incidentLevel: 'P3',
    })
    // 0 hints but >5 errors: doesn't match A (<=5), falls to hintsUsed<=2 → B
    expect(result.rating).toBe('B')
    expect(result.xpMultiplier).toBe(0.7)
  })

  it('should not be affected by P2 or P1 incident levels', () => {
    const resultP2 = calculateRating({
      hintsUsed: 0,
      errorsCount: 1,
      hasBonus: true,
      hasEasterEgg: false,
      incidentLevel: 'P2',
    })
    expect(resultP2.rating).toBe('S')

    const resultP1 = calculateRating({
      hintsUsed: 0,
      errorsCount: 3,
      hasBonus: false,
      hasEasterEgg: false,
      incidentLevel: 'P1',
    })
    expect(resultP1.rating).toBe('A')
  })
})
