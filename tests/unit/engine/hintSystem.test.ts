import { describe, it, expect } from 'vitest'
import { HintSystem } from '@/engine/hintSystem'
import type { LevelStep } from '@/types/level'

const mockStep: LevelStep = {
  id: 0,
  objective: 'Search for errors',
  correctAnswers: [
    { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['ERROR', 'app.log'] },
  ],
  outputs: { default: 'ERROR found' },
  errorFeedback: { generic: 'Try grep' },
}

describe('HintSystem', () => {
  it('should start at hint level 1', () => {
    const hs = new HintSystem()
    expect(hs.getAvailableHintLevel()).toBe(1)
    expect(hs.getHintsUsed()).toBe(0)
  })

  it('should generate level 1 hint with category', () => {
    const hs = new HintSystem()
    const hint = hs.useHint(mockStep)
    expect(hint.level).toBe(1)
    expect(hint.xpPenalty).toBe(30)
    expect(hint.content).toContain('搜索')
    expect(hint.npcHint?.npc).toBe('xiaomei')
  })

  it('should generate level 2 hint with command name', () => {
    const hs = new HintSystem()
    hs.useHint(mockStep) // level 1
    const hint = hs.useHint(mockStep) // level 2
    expect(hint.level).toBe(2)
    expect(hint.xpPenalty).toBe(60)
    expect(hint.content).toContain('grep')
    expect(hint.npcHint?.npc).toBe('zhang')
  })

  it('should generate level 3 hint with full answer', () => {
    const hs = new HintSystem()
    hs.useHint(mockStep) // level 1
    hs.useHint(mockStep) // level 2
    const hint = hs.useHint(mockStep) // level 3
    expect(hint.level).toBe(3)
    expect(hint.xpPenalty).toBe(80)
    expect(hint.content).toContain('grep')
    expect(hint.content).toContain('-n')
    expect(hint.content).toContain('ERROR')
    expect(hint.content).toContain('app.log')
    expect(hint.npcHint?.npc).toBe('chen')
  })

  it('should cap at hint level 3', () => {
    const hs = new HintSystem()
    hs.useHint(mockStep)
    hs.useHint(mockStep)
    hs.useHint(mockStep)
    expect(hs.getAvailableHintLevel()).toBe(3)
    const hint = hs.useHint(mockStep) // still level 3
    expect(hint.level).toBe(3)
    expect(hs.getHintsUsed()).toBe(3)
  })

  it('should return null for errors below auto-hint threshold', () => {
    const hs = new HintSystem()
    for (let i = 0; i < 3; i++) {
      expect(hs.recordError(mockStep)).toBeNull()
    }
  })

  it('should auto-hint at 4 consecutive errors (level 1)', () => {
    const hs = new HintSystem()
    let autoHint = null
    for (let i = 0; i < 4; i++) {
      autoHint = hs.recordError(mockStep)
    }
    expect(autoHint).not.toBeNull()
    expect(autoHint!.level).toBe(1)
  })

  it('should auto-hint at 6 consecutive errors (level 2)', () => {
    const hs = new HintSystem()
    // First trigger level 1 auto-hint at error 4
    for (let i = 0; i < 4; i++) {
      hs.recordError(mockStep)
    }
    // Errors 5 and 6 should trigger level 2
    let autoHint = hs.recordError(mockStep) // error 5
    expect(autoHint).toBeNull()
    autoHint = hs.recordError(mockStep) // error 6
    expect(autoHint).not.toBeNull()
    expect(autoHint!.level).toBe(2)
  })

  it('should reset error counter on resetErrors', () => {
    const hs = new HintSystem()
    hs.recordError(mockStep)
    hs.recordError(mockStep)
    hs.resetErrors()
    // Should need 4 more errors for auto-hint, not 2
    expect(hs.recordError(mockStep)).toBeNull()
    expect(hs.recordError(mockStep)).toBeNull()
    expect(hs.recordError(mockStep)).toBeNull()
    expect(hs.recordError(mockStep)).not.toBeNull()
  })

  it('should handle unknown command categories gracefully', () => {
    const step: LevelStep = {
      ...mockStep,
      correctAnswers: [{ command: 'unknown_cmd' }],
    }
    const hs = new HintSystem()
    const hint = hs.useHint(step)
    expect(hint.level).toBe(1)
    expect(hint.content).toBeTruthy()
  })
})
