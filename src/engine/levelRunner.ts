import type { LevelConfig, LevelStep, NPCLine, StoryClue, EasterEgg } from '@/types/level'
import { parseCommand } from './commandParser'
import { matchCommand, ALWAYS_AVAILABLE } from './commandMatcher'
import { VirtualFS } from './virtualFS'
import { HintSystem } from './hintSystem'
import { IncidentLevel } from './incidentLevel'
import { calculateRating } from './ratingCalculator'

export interface LevelStartEvent {
  alert: LevelConfig['scene']['alert']
  briefing: string
  openingDialogs: NPCLine[]
}

export interface InputResult {
  output: string
  stepAdvanced: boolean
  newStep?: number
  npcDialog?: NPCLine
  clueFound?: StoryClue
  easterEgg?: EasterEgg
  incidentChange?: 'P3' | 'P2' | 'P1' | 'P0'
  speedSkip?: number
}

export interface SettlementData {
  rating: 'S' | 'A' | 'B' | 'C'
  xpEarned: number
  timeSpent: number
  newCommands: Array<{ name: string; shortDesc: string }>
  reusedCommands: Array<{ name: string; advancement: string }>
  cluesFound: Array<{ title: string }>
  easterEggsFound: EasterEgg[]
  npcComments: NPCLine[]
}

export class LevelRunner {
  private level: LevelConfig
  private currentStep: number
  private vfs: VirtualFS
  private hintSystem: HintSystem
  private incidentLevel: IncidentLevel
  private startTime: number
  private commandHistory: string[]
  private errorsCount: number
  private hasBonus: boolean
  private easterEggsFound: EasterEgg[]
  private cluesFound: StoryClue[]

  constructor(level: LevelConfig) {
    this.level = level
    this.currentStep = 0
    this.vfs = new VirtualFS(level.virtualFS, level.scene.initialPath)
    this.hintSystem = new HintSystem()
    this.incidentLevel = new IncidentLevel()
    this.startTime = Date.now()
    this.commandHistory = []
    this.errorsCount = 0
    this.hasBonus = false
    this.easterEggsFound = []
    this.cluesFound = []
  }

  start(): LevelStartEvent {
    return {
      alert: this.level.scene.alert,
      briefing: this.level.scene.briefing,
      openingDialogs: this.level.dialogs.opening.filter(
        l => !l.condition || l.condition === 'first_try'
      ),
    }
  }

  handleInput(raw: string): InputResult {
    this.commandHistory.push(raw)
    const trimmed = raw.trim()

    // Handle clear specially
    if (trimmed === 'clear') {
      return { output: '', stepAdvanced: false }
    }

    const parsed = parseCommand(trimmed)
    const step = this.level.steps[this.currentStep]
    if (!step) {
      return { output: 'All steps completed.', stepAdvanced: false }
    }

    // Generate VFS output for reasonable commands
    let vfsOutput: string | undefined
    if (ALWAYS_AVAILABLE.includes(parsed.command)) {
      vfsOutput = this.executeVFSCommand(parsed.command, parsed.flags, parsed.args)
    }

    // Try matching against all remaining steps (for speed run)
    const speedResult = this.trySpeedRun(parsed, step)
    if (speedResult) return speedResult

    const result = matchCommand(parsed, step, this.level, vfsOutput)

    switch (result.type) {
      case 'correct': {
        this.hintSystem.resetErrors()
        this.incidentLevel.resetErrors()

        if (result.isBonus) {
          this.hasBonus = true
        }

        // Check for story clues
        const clue = this.checkClues(trimmed)

        // Advance step
        this.currentStep++
        const npcDialog = step.successFeedback || undefined

        return {
          output: result.output,
          stepAdvanced: true,
          newStep: this.currentStep,
          npcDialog: npcDialog ?? undefined,
          clueFound: clue ?? undefined,
        }
      }

      case 'reasonable': {
        // Handle cd specially - update VFS cwd
        if (parsed.command === 'cd' && parsed.args.length > 0) {
          const cdResult = this.vfs.cd(parsed.args[0])
          return {
            output: cdResult.success ? '' : (cdResult.error || ''),
            stepAdvanced: false,
          }
        }
        return {
          output: result.output,
          stepAdvanced: false,
        }
      }

      case 'easter_egg': {
        this.easterEggsFound.push(result.egg)
        return {
          output: result.egg.response,
          stepAdvanced: false,
          easterEgg: result.egg,
          npcDialog: result.egg.npcReaction ?? undefined,
        }
      }

      case 'error': {
        this.errorsCount++
        const incidentChange = this.incidentLevel.recordError()
        const autoHint = this.hintSystem.recordError(step)

        let output = result.message
        if (autoHint) {
          output += `\n\n[提示] ${autoHint.content}`
        }

        return {
          output,
          stepAdvanced: false,
          incidentChange: incidentChange?.to,
          npcDialog: incidentChange?.npcReaction ?? autoHint?.npcHint ?? undefined,
        }
      }
    }
  }

  private trySpeedRun(parsed: ReturnType<typeof parseCommand>, _currentStep: LevelStep): InputResult | null {
    if (!this.level.speedRunConfig) return null

    const skipMap = this.level.speedRunConfig.skipMap
    if (!(this.currentStep in skipMap)) return null

    const targetStepId = skipMap[this.currentStep]
    const targetStep = this.level.steps.find(s => s.id === targetStepId)
    if (!targetStep) return null

    // Check if the input matches the target step
    const result = matchCommand(parsed, targetStep, this.level)
    if (result.type === 'correct') {
      this.currentStep = targetStepId + 1
      return {
        output: result.output,
        stepAdvanced: true,
        newStep: this.currentStep,
        speedSkip: targetStepId,
        npcDialog: { npc: 'zhang', text: '不错，看来你有基础。我们跳过一些简单的步骤。' },
      }
    }

    return null
  }

  private executeVFSCommand(command: string, flags: string[], args: string[]): string {
    switch (command) {
      case 'ls':
        return this.vfs.ls(args[0], flags)
      case 'pwd':
        return this.vfs.pwd()
      case 'cat':
        return args[0] ? this.vfs.readFile(args[0], 'cat') : 'cat: missing operand'
      case 'head':
        return args[0] ? this.vfs.readFile(args[0], 'head') : 'head: missing operand'
      case 'tail':
        return args[0] ? this.vfs.readFile(args[0], 'tail') : 'tail: missing operand'
      case 'whoami':
        return 'sre'
      case 'echo':
        return args.join(' ')
      default:
        return ''
    }
  }

  private checkClues(command: string): StoryClue | null {
    if (!this.level.storyClues) return null
    for (const clue of this.level.storyClues) {
      if (clue.triggerCommand && command.includes(clue.triggerCommand)) {
        if (!this.cluesFound.find(c => c.id === clue.id)) {
          this.cluesFound.push(clue)
          return clue
        }
      }
    }
    // Also add non-hidden, non-trigger clues automatically when reaching relevant steps
    for (const clue of this.level.storyClues) {
      if (!clue.hidden && !clue.triggerCommand && !this.cluesFound.find(c => c.id === clue.id)) {
        this.cluesFound.push(clue)
        return clue
      }
    }
    return null
  }

  requestHint() {
    const step = this.level.steps[this.currentStep]
    if (!step) return null
    return this.hintSystem.useHint(step)
  }

  getState() {
    return {
      currentStep: this.currentStep,
      totalSteps: this.level.steps.length,
      incidentLevel: this.incidentLevel.getLevel(),
      hintsUsed: this.hintSystem.getHintsUsed(),
      errorsCount: this.errorsCount,
      timeElapsed: Math.floor((Date.now() - this.startTime) / 1000),
    }
  }

  isComplete(): boolean {
    return this.currentStep >= this.level.steps.length
  }

  getSettlement(): SettlementData {
    const timeSpent = Math.floor((Date.now() - this.startTime) / 1000)
    const ratingResult = calculateRating({
      hintsUsed: this.hintSystem.getHintsUsed(),
      errorsCount: this.errorsCount,
      hasBonus: this.hasBonus,
      hasEasterEgg: this.easterEggsFound.length > 0,
      incidentLevel: this.incidentLevel.getLevel(),
    })

    // Collect new commands from all steps
    const newCommands: Array<{ name: string; shortDesc: string }> = []
    const reusedCommands: Array<{ name: string; advancement: string }> = []
    const seenNew = new Set<string>()
    const seenReused = new Set<string>()

    for (const step of this.level.steps) {
      if (step.newCommands) {
        for (const cmd of step.newCommands) {
          if (!seenNew.has(cmd)) {
            seenNew.add(cmd)
            newCommands.push({ name: cmd, shortDesc: this.getCommandDesc(cmd) })
          }
        }
      }
      if (step.reusedCommands) {
        for (const [cmd, desc] of Object.entries(step.reusedCommands)) {
          if (!seenReused.has(cmd)) {
            seenReused.add(cmd)
            reusedCommands.push({ name: cmd, advancement: desc })
          }
        }
      }
    }

    // Base XP for level
    const baseXP = 100
    const bonusXP = this.easterEggsFound.reduce((sum, e) => sum + e.xpBonus, 0)
    const hintPenalty = this.hintSystem.getHintsUsed() * 30
    const xpEarned = Math.max(
      Math.round((baseXP + bonusXP - hintPenalty) * ratingResult.xpMultiplier),
      10
    )

    // NPC closing comments
    const npcComments = this.level.dialogs.closing.filter(
      l => !l.condition || l.condition === 'first_try'
    )

    return {
      rating: ratingResult.rating,
      xpEarned,
      timeSpent,
      newCommands,
      reusedCommands,
      cluesFound: this.cluesFound.map(c => ({ title: c.title })),
      easterEggsFound: this.easterEggsFound,
      npcComments,
    }
  }

  private getCommandDesc(cmd: string): string {
    const descs: Record<string, string> = {
      pwd: '显示当前目录路径',
      ls: '列出目录内容',
      cd: '切换工作目录',
      cat: '查看文件内容',
      head: '查看文件开头',
      tail: '查看文件尾部',
      grep: '搜索文本内容',
      mkdir: '创建目录',
      cp: '复制文件/目录',
      mv: '移动/重命名文件',
      rm: '删除文件',
      find: '查找文件',
      chmod: '修改文件权限',
      ps: '查看进程',
      kill: '终止进程',
      sort: '排序文本',
      uniq: '去除重复行',
      wc: '统计行数/字数',
    }
    return descs[cmd] || cmd
  }
}
