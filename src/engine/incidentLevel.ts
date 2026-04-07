import type { NPCLine } from '@/types/level'

export type IncidentGrade = 'P3' | 'P2' | 'P1' | 'P0'

export interface IncidentChange {
  from: IncidentGrade
  to: IncidentGrade
  npcReaction: NPCLine
}

export interface PenaltyEffect {
  extraSteps: number
  xpMultiplier: number
  ratingLocked?: 'C'
}

const ESCALATION_THRESHOLDS: Record<IncidentGrade, number> = {
  P3: 3,   // 3 consecutive errors → P2
  P2: 5,   // 5 consecutive errors → P1
  P1: 8,   // 8 consecutive errors → P0
  P0: Infinity,
}

const ESCALATION_MAP: Record<IncidentGrade, IncidentGrade | null> = {
  P3: 'P2',
  P2: 'P1',
  P1: 'P0',
  P0: null,
}

const ESCALATION_NPC_LINES: Record<string, NPCLine> = {
  'P3→P2': { npc: 'zhang', text: '情况有点不对劲了...你再看看，注意别影响到其他服务。' },
  'P2→P1': { npc: 'chen', text: '数据库那边也开始告警了，你那边到底什么情况？' },
  'P1→P0': { npc: 'system', text: '[严重告警] 多个服务不可用，请立即处理！全员待命。' },
}

export class IncidentLevel {
  private level: IncidentGrade = 'P3'
  private consecutiveErrors = 0

  recordError(): IncidentChange | null {
    this.consecutiveErrors++

    const threshold = ESCALATION_THRESHOLDS[this.level]
    if (this.consecutiveErrors >= threshold) {
      const nextLevel = ESCALATION_MAP[this.level]
      if (nextLevel) {
        const from = this.level
        this.level = nextLevel
        this.consecutiveErrors = 0
        const key = `${from}→${nextLevel}`
        return {
          from,
          to: nextLevel,
          npcReaction: ESCALATION_NPC_LINES[key],
        }
      }
    }
    return null
  }

  resetErrors() {
    this.consecutiveErrors = 0
  }

  getLevel(): IncidentGrade {
    return this.level
  }

  getConsecutiveErrors(): number {
    return this.consecutiveErrors
  }

  getPenalty(): PenaltyEffect {
    switch (this.level) {
      case 'P3':
        return { extraSteps: 0, xpMultiplier: 1.0 }
      case 'P2':
        return { extraSteps: 1, xpMultiplier: 1.0 }
      case 'P1':
        return { extraSteps: 1, xpMultiplier: 0.5 }
      case 'P0':
        return { extraSteps: 2, xpMultiplier: 0.3, ratingLocked: 'C' }
    }
  }
}
