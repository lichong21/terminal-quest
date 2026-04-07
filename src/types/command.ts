/** 命令图鉴条目 */
export interface CommandEntry {
  name: string
  category: CommandCategory
  shortDesc: string
  syntax: string
  commonFlags: FlagEntry[]
  examples: CommandExample[]
  firstLearnedAt: string
  skillLevels: SkillLevel[]
}

export type CommandCategory =
  | 'file'
  | 'search'
  | 'permission'
  | 'process'
  | 'network'
  | 'text'
  | 'pipe'
  | 'script'
  | 'system'

export interface FlagEntry {
  flag: string
  desc: string
  learnedAt: string
}

export interface CommandExample {
  command: string
  desc: string
}

export interface SkillLevel {
  level: number
  desc: string
  learnedAt: string
}
