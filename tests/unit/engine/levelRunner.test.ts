import { describe, it, expect } from 'vitest'
import { LevelRunner } from '@/engine/levelRunner'
import type { LevelConfig } from '@/types/level'

const createMockLevel = (): LevelConfig => ({
  id: 'test-1',
  chapterId: 1,
  title: 'Test Level',
  type: 'standard',
  scene: {
    alert: { level: 'P3', title: 'Test Alert', description: 'Something broke', impact: 'Minor', time: '10:00' },
    briefing: 'Fix the issue',
    hostname: 'test-server',
    initialPath: '/home/user',
  },
  virtualFS: {
    directories: {
      '/home/user/': ['app.log', 'config.txt'],
    },
    files: {
      '/home/user/app.log': 'INFO started\nERROR something failed\nINFO recovered',
      '/home/user/config.txt': 'debug=true',
    },
    metadata: {},
  },
  steps: [
    {
      id: 0,
      objective: 'Check the logs',
      correctAnswers: [{ command: 'cat', requiredArgs: ['app.log'] }],
      bonusAnswers: [{ command: 'less', requiredArgs: ['app.log'] }],
      outputs: {
        'cat app.log': 'INFO started\nERROR something failed\nINFO recovered',
        default: 'INFO started\nERROR something failed\nINFO recovered',
      },
      newCommands: ['cat'],
      errorFeedback: { generic: 'Try reading the log file.' },
    },
    {
      id: 1,
      objective: 'Search for errors',
      correctAnswers: [{ command: 'grep', requiredArgs: ['ERROR', 'app.log'] }],
      outputs: {
        default: 'ERROR something failed',
      },
      newCommands: ['grep'],
      errorFeedback: { generic: 'Use grep to search.' },
    },
  ],
  dialogs: {
    opening: [{ npc: 'zhang', text: 'Welcome!' }],
    stepDialogs: {},
    closing: [{ npc: 'zhang', text: 'Good job!' }],
  },
  easterEggs: [
    { trigger: 'sudo rm -rf /', response: 'Nice try, rookie!', xpBonus: 10 },
  ],
  storyClues: [
    { id: 'clue-1', title: 'Found a clue', content: 'Old Wang was here', triggerCommand: 'cat app.log', hidden: false },
  ],
})

describe('LevelRunner', () => {
  it('should start with correct event data', () => {
    const runner = new LevelRunner(createMockLevel())
    const event = runner.start()
    expect(event.alert.level).toBe('P3')
    expect(event.briefing).toBe('Fix the issue')
    expect(event.openingDialogs).toHaveLength(1)
    expect(event.openingDialogs[0].text).toBe('Welcome!')
  })

  it('should not be complete initially', () => {
    const runner = new LevelRunner(createMockLevel())
    expect(runner.isComplete()).toBe(false)
  })

  it('should advance step on correct answer', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('cat app.log')
    expect(result.stepAdvanced).toBe(true)
    expect(result.newStep).toBe(1)
    expect(result.output).toContain('ERROR something failed')
  })

  it('should not advance step on wrong answer', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('docker ps')
    expect(result.stepAdvanced).toBe(false)
    expect(result.output).toContain('Try reading the log file.')
  })

  it('should allow exploration with always-available commands', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('ls')
    expect(result.stepAdvanced).toBe(false)
    expect(result.output).toContain('app.log')
  })

  it('should handle pwd command', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('pwd')
    expect(result.stepAdvanced).toBe(false)
    expect(result.output).toContain('/home/user')
  })

  it('should handle clear command', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('clear')
    expect(result.output).toBe('')
    expect(result.stepAdvanced).toBe(false)
  })

  it('should handle cd and update VFS path', () => {
    const level = createMockLevel()
    level.virtualFS.directories['/home/user/logs/'] = ['error.log']
    level.virtualFS.directories['/home/user/']!.push('logs')
    const runner = new LevelRunner(level)
    runner.handleInput('cd logs')
    const pwdResult = runner.handleInput('pwd')
    expect(pwdResult.output).toContain('/home/user/logs')
  })

  it('should detect easter eggs', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('sudo rm -rf /')
    expect(result.easterEgg).toBeDefined()
    expect(result.output).toBe('Nice try, rookie!')
    expect(result.stepAdvanced).toBe(false)
  })

  it('should detect story clues on matching commands', () => {
    const runner = new LevelRunner(createMockLevel())
    const result = runner.handleInput('cat app.log')
    expect(result.clueFound).toBeDefined()
    expect(result.clueFound!.title).toBe('Found a clue')
  })

  it('should complete level after all steps answered correctly', () => {
    const runner = new LevelRunner(createMockLevel())
    runner.handleInput('cat app.log')     // step 0
    runner.handleInput('grep ERROR app.log') // step 1
    expect(runner.isComplete()).toBe(true)
  })

  it('should track errors in state', () => {
    const runner = new LevelRunner(createMockLevel())
    runner.handleInput('docker ps')
    runner.handleInput('kubectl get pods')
    const state = runner.getState()
    expect(state.errorsCount).toBe(2)
    expect(state.currentStep).toBe(0)
  })

  it('should generate settlement data on completion', () => {
    const runner = new LevelRunner(createMockLevel())
    runner.handleInput('cat app.log')
    runner.handleInput('grep ERROR app.log')
    const settlement = runner.getSettlement()
    expect(settlement.rating).toBeDefined()
    expect(['S', 'A', 'B', 'C']).toContain(settlement.rating)
    expect(settlement.xpEarned).toBeGreaterThanOrEqual(10)
    expect(settlement.newCommands).toHaveLength(2)
    expect(settlement.newCommands.map(c => c.name)).toContain('cat')
    expect(settlement.newCommands.map(c => c.name)).toContain('grep')
    expect(settlement.npcComments).toHaveLength(1)
  })

  it('should return hint on requestHint', () => {
    const runner = new LevelRunner(createMockLevel())
    const hint = runner.requestHint()
    expect(hint).not.toBeNull()
    expect(hint!.level).toBe(1)
  })

  it('should report incidentChange after consecutive errors', () => {
    const runner = new LevelRunner(createMockLevel())
    let incidentChange = null
    for (let i = 0; i < 3; i++) {
      const result = runner.handleInput('wrong command')
      if (result.incidentChange) incidentChange = result.incidentChange
    }
    expect(incidentChange).toBe('P2')
  })

  it('should return "All steps completed" for input after completion', () => {
    const runner = new LevelRunner(createMockLevel())
    runner.handleInput('cat app.log')
    runner.handleInput('grep ERROR app.log')
    const result = runner.handleInput('ls')
    expect(result.output).toBe('All steps completed.')
  })

  it('should give S rating for perfect run with easter egg', () => {
    const runner = new LevelRunner(createMockLevel())
    runner.handleInput('sudo rm -rf /') // easter egg
    runner.handleInput('cat app.log')
    runner.handleInput('grep ERROR app.log')
    const settlement = runner.getSettlement()
    expect(settlement.rating).toBe('S')
    expect(settlement.xpEarned).toBeGreaterThan(100)
    expect(settlement.easterEggsFound).toHaveLength(1)
  })
})
