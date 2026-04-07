/** 关卡类型 */
export type LevelType =
  | 'standard'      // 标准排查
  | 'reverse'       // 倒叙推理
  | 'timed'         // 限时抢修
  | 'teaching'      // 教学关（小美求教）
  | 'branching'     // 对比抉择
  | 'freeform'      // 自由挑战

/** 关卡定义 */
export interface LevelConfig {
  id: string                      // "1-1", "2-3" 等
  chapterId: number               // 所属章节
  title: string                   // 关卡标题
  type: LevelType                 // 关卡类型

  // 场景
  scene: {
    alert: AlertConfig            // 告警信息
    briefing: string              // 事故简述
    hostname: string              // 终端主机名
    initialPath: string           // 初始工作目录
  }

  // 技能说明（关卡开始前展示）
  skillBriefing: SkillBriefing[]

  // 虚拟文件系统
  virtualFS: VirtualFileSystem

  // 步骤
  steps: LevelStep[]

  // NPC 对话
  dialogs: {
    opening: NPCLine[]
    stepDialogs: Record<number, NPCLine[]>
    closing: NPCLine[]
  }

  // 剧情线索
  storyClues?: StoryClue[]

  // 彩蛋
  easterEggs?: EasterEgg[]

  // 速通配置（第一章用）
  speedRunConfig?: {
    skipMap: Record<number, number>
  }
}

/** 技能说明条目 */
export interface SkillBriefing {
  command: string           // 命令名 "ls"
  description: string       // 简要说明 "列出目录中的文件和子目录"
  syntax: string            // 用法格式 "ls [选项] [路径]"
  examples: Array<{         // 用法示例
    cmd: string             // "ls -la"
    desc: string            // "显示所有文件的详细信息（含隐藏文件）"
  }>
  isNew: boolean            // 是否为本关新学命令（true=新学, false=复习）
}

/** 告警配置 */
export interface AlertConfig {
  level: 'P3' | 'P2' | 'P1' | 'P0'
  title: string
  description: string
  impact: string
  time: string
}

/** 虚拟文件系统 */
export interface VirtualFileSystem {
  directories: Record<string, string[]>
  files: Record<string, string>
  metadata: Record<string, FileMetadata>
}

export interface FileMetadata {
  permissions: string     // "-rw-r--r--"
  owner: string
  group: string
  size: string
  modified: string        // "Jan  2 03:00"
}

/** 关卡步骤 */
export interface LevelStep {
  id: number
  objective: string

  correctAnswers: CommandPattern[]
  bonusAnswers?: CommandPattern[]

  outputs: Record<string, string>

  newCommands?: string[]
  reusedCommands?: Record<string, string>

  successFeedback?: NPCLine | null
  errorFeedback?: {
    generic: string
    specific?: Record<string, string>
  }
}

/** 命令匹配模式 */
export interface CommandPattern {
  command: string
  requiredFlags?: string[]
  requiredArgs?: string[]
  optionalFlags?: string[]
  argPattern?: RegExp
  fullPattern?: RegExp
  pipeNext?: CommandPattern
}

/** NPC 对话行 */
export interface NPCLine {
  npc: 'zhang' | 'xiaomei' | 'chen' | 'system'
  text: string
  condition?: 'speed_run' | 'first_try' | 'hint_used' | 'replay'
}

/** 暗线线索 */
export interface StoryClue {
  id: string
  title: string
  content: string
  triggerCommand?: string
  hidden: boolean
}

/** 彩蛋 */
export interface EasterEgg {
  trigger: string
  response: string
  npcReaction?: NPCLine
  achievement?: string
  xpBonus: number
}
