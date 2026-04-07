import { describe, it, expect } from 'vitest'
import { matchCommand, ALWAYS_AVAILABLE } from '@/engine/commandMatcher'
import { parseCommand } from '@/engine/commandParser'
import type { LevelStep, LevelConfig } from '@/types/level'

// Minimal level config for testing
const mockLevel: LevelConfig = {
  id: '1-1',
  chapterId: 1,
  title: 'Test',
  type: 'standard',
  scene: {
    alert: { level: 'P3', title: '', description: '', impact: '', time: '' },
    briefing: '',
    hostname: 'test',
    initialPath: '/home',
  },
  virtualFS: { directories: {}, files: {}, metadata: {} },
  steps: [],
  dialogs: { opening: [], stepDialogs: {}, closing: [] },
  easterEggs: [
    { trigger: 'rm -rf /', response: 'Nice try!', xpBonus: 5 },
  ],
}

const mockStep: LevelStep = {
  id: 0,
  objective: 'Search for errors',
  correctAnswers: [
    { command: 'grep', requiredArgs: ['ERROR', 'app.log'] },
  ],
  bonusAnswers: [
    { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['ERROR', 'app.log'] },
  ],
  outputs: {
    'default': 'ERROR found on line 5',
  },
  errorFeedback: {
    generic: 'Try using grep to search.',
  },
}

describe('commandMatcher', () => {
  it('should match correct answer', () => {
    const parsed = parseCommand('grep ERROR app.log')
    const result = matchCommand(parsed, mockStep, mockLevel)
    expect(result.type).toBe('correct')
    if (result.type === 'correct') {
      expect(result.isBonus).toBe(false)
    }
  })

  it('should match bonus answer when not matching correct answer', () => {
    // Create a step where bonus requires different args than correct
    const step: LevelStep = {
      ...mockStep,
      correctAnswers: [
        { command: 'cat', requiredArgs: ['app.log'] },
      ],
      bonusAnswers: [
        { command: 'less', requiredArgs: ['app.log'] },
      ],
    }
    const parsed = parseCommand('less app.log')
    const result = matchCommand(parsed, step, mockLevel)
    expect(result.type).toBe('correct')
    if (result.type === 'correct') {
      expect(result.isBonus).toBe(true)
    }
  })

  it('should match flags in any order', () => {
    const step: LevelStep = {
      ...mockStep,
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-l', '-a'] },
      ],
    }
    const parsed1 = parseCommand('ls -la')
    const parsed2 = parseCommand('ls -al')
    const parsed3 = parseCommand('ls -a -l')
    expect(matchCommand(parsed1, step, mockLevel).type).toBe('correct')
    expect(matchCommand(parsed2, step, mockLevel).type).toBe('correct')
    expect(matchCommand(parsed3, step, mockLevel).type).toBe('correct')
  })

  it('should be quote-insensitive for args', () => {
    const parsed1 = parseCommand('grep "ERROR" app.log')
    const parsed2 = parseCommand("grep 'ERROR' app.log")
    const parsed3 = parseCommand('grep ERROR app.log')
    expect(matchCommand(parsed1, mockStep, mockLevel).type).toBe('correct')
    expect(matchCommand(parsed2, mockStep, mockLevel).type).toBe('correct')
    expect(matchCommand(parsed3, mockStep, mockLevel).type).toBe('correct')
  })

  it('should recognize reasonable exploration commands', () => {
    const parsed = parseCommand('ls -la')
    const result = matchCommand(parsed, mockStep, mockLevel, 'file1  file2')
    expect(result.type).toBe('reasonable')
    if (result.type === 'reasonable') {
      expect(result.output).toBe('file1  file2')
    }
  })

  it('should match easter eggs', () => {
    const parsed = parseCommand('rm -rf /')
    const result = matchCommand(parsed, mockStep, mockLevel)
    expect(result.type).toBe('easter_egg')
  })

  it('should return error for unknown commands', () => {
    const parsed = parseCommand('docker ps')
    const result = matchCommand(parsed, mockStep, mockLevel)
    expect(result.type).toBe('error')
    if (result.type === 'error') {
      expect(result.message).toBe('Try using grep to search.')
    }
  })

  it('should be path-trailing-slash insensitive', () => {
    const step: LevelStep = {
      ...mockStep,
      correctAnswers: [
        { command: 'cd', requiredArgs: ['project'] },
      ],
    }
    const parsed1 = parseCommand('cd project')
    const parsed2 = parseCommand('cd project/')
    expect(matchCommand(parsed1, step, mockLevel).type).toBe('correct')
    expect(matchCommand(parsed2, step, mockLevel).type).toBe('correct')
  })
})
