/** 玩家存档（持久化到 LocalStorage） */
export interface SaveData {
  version: number

  player: {
    level: number
    xp: number
    title: string
  }

  progress: {
    currentLevelId: string
    currentStep: number
    completedLevels: Record<string, LevelResult>
    chaptersCompleted: number[]
  }

  codex: {
    unlockedCommands: string[]
    commandSkillLevels: Record<string, number>
    userNotes: Record<string, string>
  }

  story: {
    cluesFound: string[]
    easterEggsFound: string[]
  }

  achievements: string[]

  settings: {
    masterVolume: number
    bgmVolume: number
    sfxVolume: number
    locale: string
  }

  analytics: AnalyticsData
}

export interface LevelResult {
  rating: 'S' | 'A' | 'B' | 'C'
  bestXP: number
  hintsUsed: number
  errorsCount: number
  timeSpent: number
  completedAt: number
  solutionPath: string[]
}

/** 简单埋点数据 */
export interface AnalyticsData {
  totalPlayTime: number
  sessionsCount: number
  levelAttempts: Record<string, number>
  hintUsageRate: number
  averageRating: number
  commandUsageCount: Record<string, number>
  hardestLevels: Array<{ levelId: string; attempts: number }>
}

export type AnalyticsEvent =
  | { type: 'level_start'; levelId: string }
  | { type: 'level_complete'; levelId: string; rating: string; timeSpent: number }
  | { type: 'level_fail'; levelId: string; step: number; command: string }
  | { type: 'hint_used'; levelId: string; hintLevel: number }
  | { type: 'command_used'; command: string }
  | { type: 'easter_egg_found'; eggId: string }
  | { type: 'session_start' }
  | { type: 'session_end'; duration: number }
