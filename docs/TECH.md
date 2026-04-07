Terminal Quest — 技术设计文档
基于 PRD v2.0 / v2.1 / v2.2，本文档定义系统架构、核心模块设计、数据结构、接口规范和开发规范。
---
1. 技术栈总览
层面	技术选型	版本	说明
框架	Vue 3	^3.5	Composition API + <script setup>
语言	TypeScript	^5.5	严格模式
构建	Vite	^6.x	开发/构建/预览
状态管理	Pinia	^2.2	持久化插件存 LocalStorage
路由	Vue Router	^4.4	hash 模式（兼容静态部署）
样式	TailwindCSS	^4.x	深色主题 + 自定义终端配色
终端模拟	Xterm.js	^5.x	命令输入/输出展示
音效	Howler.js	^2.2	键盘音/告警/通关/BGM
单元测试	Vitest	^2.x	覆盖核心引擎
E2E 测试	Playwright	^1.48	关键通关流程
代码规范	ESLint + Prettier	—	Vue 官方推荐规则集
i18n	vue-i18n	^10.x	预留架构，MVP 仅中文
---
2. 项目结构
terminal-quest/
├── public/
│   ├── sounds/                  # 音效资源
│   │   ├── keystroke.mp3        # 键盘输入音
│   │   ├── alert.mp3            # 告警音
│   │   ├── success.mp3          # 通关音
│   │   ├── error.mp3            # 错误输入音
│   │   ├── levelup.mp3          # 升级音
│   │   ├── clue.mp3             # 发现线索音
│   │   └── bgm-tension.mp3     # 背景音乐
│   └── favicon.ico
├── src/
│   ├── main.ts                  # 应用入口
│   ├── App.vue                  # 根组件
│   │
│   ├── router/
│   │   └── index.ts             # 路由定义
│   │
│   ├── stores/                  # Pinia 状态管理
│   │   ├── player.ts            # 玩家状态（等级、XP、成就）
│   │   ├── progress.ts          # 关卡进度与存档
│   │   ├── codex.ts             # 命令图鉴
│   │   ├── story.ts             # 剧情/暗线进度
│   │   └── settings.ts          # 用户设置（音量、语言等）
│   │
│   ├── engine/                  # 核心游戏引擎（纯逻辑，无 UI）
│   │   ├── commandParser.ts     # 命令解析器
│   │   ├── commandMatcher.ts    # 命令匹配引擎
│   │   ├── virtualFS.ts         # 虚拟文件系统
│   │   ├── levelRunner.ts       # 关卡流程控制
│   │   ├── hintSystem.ts        # 提示系统
│   │   ├── incidentLevel.ts     # 事故等级引擎
│   │   ├── ratingCalculator.ts  # 评级计算
│   │   └── analytics.ts         # 简单埋点
│   │
│   ├── data/                    # 关卡与游戏数据（TS 常量）
│   │   ├── levels/
│   │   │   ├── chapter1/
│   │   │   │   ├── level-1-1.ts
│   │   │   │   ├── level-1-2.ts
│   │   │   │   ├── level-1-3.ts
│   │   │   │   └── level-1-4.ts
│   │   │   ├── chapter2/
│   │   │   │   └── ...
│   │   │   └── index.ts         # 汇总导出所有关卡
│   │   ├── commands.ts          # 命令数据库（图鉴用）
│   │   ├── npcs.ts              # NPC 数据和通用对话
│   │   ├── achievements.ts      # 成就定义
│   │   └── story-clues.ts       # 暗线线索数据
│   │
│   ├── composables/             # Vue 组合式函数
│   │   ├── useTerminal.ts       # 终端交互逻辑
│   │   ├── useSound.ts          # 音效控制
│   │   ├── useTypewriter.ts     # 打字机效果
│   │   └── useTimer.ts          # 计时器
│   │
│   ├── components/
│   │   ├── terminal/
│   │   │   ├── GameTerminal.vue     # 终端主组件（封装 Xterm.js）
│   │   │   └── TerminalOutput.vue   # 输出行组件
│   │   ├── panels/
│   │   │   ├── AlertPanel.vue       # 告警信息面板
│   │   │   ├── TaskPanel.vue        # 任务目标面板
│   │   │   └── HintButton.vue       # 提示按钮
│   │   ├── npc/
│   │   │   ├── NPCDialog.vue        # NPC 对话气泡
│   │   │   └── NPCAvatar.vue        # NPC 头像（Emoji）
│   │   ├── settlement/
│   │   │   ├── SettlementScreen.vue  # 结算屏主组件
│   │   │   ├── RatingDisplay.vue     # 评级展示
│   │   │   ├── XPBar.vue             # 经验条动画
│   │   │   ├── CommandCards.vue      # 新解锁命令卡片
│   │   │   └── SkillReview.vue       # 技能进阶展示
│   │   ├── transition/
│   │   │   ├── ChapterTransition.vue # 章节过渡动画
│   │   │   ├── TypewriterText.vue    # 打字机文字
│   │   │   └── MiniQuiz.vue          # 小美复习小测
│   │   ├── map/
│   │   │   ├── LevelMap.vue          # 关卡地图（迷雾地图）
│   │   │   ├── LevelNode.vue         # 关卡节点
│   │   │   └── ChapterHeader.vue     # 章节标题
│   │   ├── codex/
│   │   │   ├── CodexGrid.vue         # 图鉴网格
│   │   │   └── CommandDetail.vue     # 命令详情卡
│   │   └── common/
│   │       ├── ProgressBar.vue       # 通用进度条
│   │       ├── IncidentMeter.vue     # 事故等级条
│   │       └── SoundToggle.vue       # 音效开关
│   │
│   ├── views/
│   │   ├── HomeView.vue         # 首页大厅
│   │   ├── LevelView.vue        # 关卡游戏页
│   │   ├── CodexView.vue        # 命令图鉴页
│   │   ├── AchievementsView.vue # 成就页
│   │   ├── StoryView.vue        # 剧情回顾页
│   │   └── SettingsView.vue     # 设置页
│   │
│   ├── i18n/
│   │   ├── index.ts             # i18n 初始化
│   │   └── locales/
│   │       └── zh-CN.ts         # 中文语言包
│   │
│   ├── styles/
│   │   ├── terminal.css         # 终端主题样式
│   │   └── animations.css       # 全局动画
│   │
│   └── types/
│       ├── level.ts             # 关卡类型定义
│       ├── command.ts           # 命令类型定义
│       ├── player.ts            # 玩家类型定义
│       └── npc.ts               # NPC 类型定义
│
├── tests/
│   ├── unit/
│   │   ├── engine/
│   │   │   ├── commandParser.test.ts
│   │   │   ├── commandMatcher.test.ts
│   │   │   ├── virtualFS.test.ts
│   │   │   └── levelRunner.test.ts
│   │   └── stores/
│   │       ├── player.test.ts
│   │       └── progress.test.ts
│   └── e2e/
│       ├── chapter1.spec.ts     # 第一章通关流程
│       └── chapter2.spec.ts     # 第二章通关流程
│
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── playwright.config.ts
├── package.json
└── README.md
---
3. 核心类型定义
3.1 关卡数据结构
// src/types/level.ts

/** 关卡类型 */
type LevelType =
  | 'standard'      // 标准排查
  | 'reverse'       // 倒叙推理
  | 'timed'         // 限时抢修
  | 'teaching'      // 教学关（小美求教）
  | 'branching'     // 对比抉择
  | 'freeform'      // 自由挑战

/** 关卡定义 */
interface LevelConfig {
  id: string                      // "1-1", "2-3" 等
  chapterId: number               // 所属章节
  title: string                   // 关卡标题
  type: LevelType                 // 关卡类型
  
  // 场景
  scene: {
    alert: AlertConfig            // 告警信息
    briefing: string              // 事故简述
    hostname: string              // 终端主机名 (如 "cloudpioneer-srv01")
    initialPath: string           // 初始工作目录
  }
  
  // 虚拟文件系统
  virtualFS: VirtualFileSystem
  
  // 步骤
  steps: LevelStep[]
  
  // NPC 对话
  dialogs: {
    opening: NPCLine[]            // 关卡开始时的对话
    stepDialogs: Record<number, NPCLine[]>  // 各步骤间的对话
    closing: NPCLine[]            // 通关后对话
  }
  
  // 剧情线索
  storyClues?: StoryClue[]        // 本关可发现的暗线线索
  
  // 彩蛋
  easterEggs?: EasterEgg[]
  
  // 速通配置（第一章用）
  speedRunConfig?: {
    skipMap: Record<number, number>  // { 步骤N: 可跳到步骤M } 如果玩家提前输入了后面的命令
  }
}

/** 告警配置 */
interface AlertConfig {
  level: 'P3' | 'P2' | 'P1' | 'P0'
  title: string
  description: string
  impact: string
  time: string
}

/** 虚拟文件系统 */
interface VirtualFileSystem {
  /** 目录结构：key 为路径, value 为子项名称列表 */
  directories: Record<string, string[]>
  
  /** 文件内容：key 为完整路径, value 为文件内容 */
  files: Record<string, string>
  
  /** 文件元数据：权限、大小、修改时间等 */
  metadata: Record<string, FileMetadata>
}

interface FileMetadata {
  permissions: string     // "-rw-r--r--"
  owner: string           // "root"
  group: string           // "staff"
  size: string            // "4.2K"
  modified: string        // "Jan  2 03:00"
}

/** 关卡步骤 */
interface LevelStep {
  id: number
  objective: string               // 任务目标描述
  
  // 命令匹配
  correctAnswers: CommandPattern[] // 正确答案（推进任务）
  bonusAnswers?: CommandPattern[]  // 超纲解法（额外加分）
  
  // 命令输出
  outputs: Record<string, string>  // { "命令模式": "模拟输出" }
  
  // 该步骤新教的命令
  newCommands?: string[]
  // 该步骤复用的旧命令及进阶说明
  reusedCommands?: Record<string, string>  // { "grep": "正则提取模式（进阶）" }
  
  // 步骤完成后的 NPC 反馈
  successFeedback?: NPCLine
  
  // 错误反馈模板
  errorFeedback?: {
    generic: string                         // 通用错误提示
    specific?: Record<string, string>       // { "错误命令": "针对性提示" }
  }
}

/** 命令匹配模式 */
interface CommandPattern {
  command: string                  // 命令名 "grep"
  requiredFlags?: string[]         // 必须包含的标志 ["-r", "-n"]
  requiredArgs?: string[]          // 必须包含的参数 ["ERROR"]
  optionalFlags?: string[]         // 可选标志
  argPattern?: RegExp              // 参数的正则匹配
  fullPattern?: RegExp             // 完整命令的正则匹配（兜底）
  pipeNext?: CommandPattern        // 管道的下一个命令
}

/** NPC 对话行 */
interface NPCLine {
  npc: 'zhang' | 'xiaomei' | 'chen' | 'system'
  text: string
  condition?: 'speed_run' | 'first_try' | 'hint_used' | 'replay'  // 显示条件
}

/** 暗线线索 */
interface StoryClue {
  id: string
  title: string
  content: string
  /** 在哪个命令的输出中出现 */
  triggerCommand?: string
  /** 是否隐藏（需要主动探索才能发现） */
  hidden: boolean
}

/** 彩蛋 */
interface EasterEgg {
  trigger: string           // 触发命令 "rm -rf /"
  response: string          // 彩蛋响应内容
  npcReaction?: NPCLine     // NPC 反应
  achievement?: string      // 关联成就 ID
  xpBonus: number           // 额外经验
}
3.2 命令数据结构
// src/types/command.ts

/** 命令图鉴条目 */
interface CommandEntry {
  name: string                // "grep"
  category: CommandCategory
  shortDesc: string           // "在文件中搜索文本"
  syntax: string              // "grep [选项] '模式' 文件"
  commonFlags: FlagEntry[]    // 常用参数列表
  examples: CommandExample[]  // 用法示例
  firstLearnedAt: string      // 首次学到的关卡 "2-1"
  skillLevels: SkillLevel[]   // 技能进阶轨迹
}

type CommandCategory =
  | 'file'          // 文件操作
  | 'search'        // 搜索过滤
  | 'permission'    // 权限管理
  | 'process'       // 进程管理
  | 'network'       // 网络操作
  | 'text'          // 文本处理
  | 'pipe'          // 管道与重定向
  | 'script'        // 脚本与自动化
  | 'system'        // 系统监控

interface FlagEntry {
  flag: string        // "-r"
  desc: string        // "递归搜索子目录"
  learnedAt: string   // 哪关学到的
}

interface CommandExample {
  command: string     // "grep -rn 'ERROR' /var/log/"
  desc: string        // "在日志目录中递归搜索 ERROR 并显示行号"
}

/** 技能进阶轨迹 */
interface SkillLevel {
  level: number       // 1, 2, 3...
  desc: string        // "基础搜索" → "正则提取" → "管道组合"
  learnedAt: string   // "2-1"
}
3.3 玩家数据结构
// src/types/player.ts

/** 玩家存档（持久化到 LocalStorage） */
interface SaveData {
  version: number              // 存档版本号（用于迁移）
  
  player: {
    level: number              // 1-8
    xp: number
    title: string              // "实习运维" 等
  }
  
  progress: {
    currentLevelId: string     // 当前关卡 "2-3"
    currentStep: number        // 当前步骤索引
    
    completedLevels: Record<string, LevelResult>
    
    /** 章节完成状态 */
    chaptersCompleted: number[]
  }
  
  codex: {
    unlockedCommands: string[]
    /** 每个命令的当前技能等级 */
    commandSkillLevels: Record<string, number>
    /** 用户个人笔记 */
    userNotes: Record<string, string>
  }
  
  story: {
    cluesFound: string[]
    /** 已触发的彩蛋 */
    easterEggsFound: string[]
  }
  
  achievements: string[]
  
  settings: {
    masterVolume: number       // 0-1
    bgmVolume: number          // 0-1
    sfxVolume: number          // 0-1
    locale: string             // "zh-CN"
  }
  
  analytics: AnalyticsData
}

interface LevelResult {
  rating: 'S' | 'A' | 'B' | 'C'
  bestXP: number
  hintsUsed: number
  errorsCount: number
  timeSpent: number            // 秒
  completedAt: number          // 时间戳
  solutionPath: string[]       // 玩家输入的命令序列
}

/** 简单埋点数据 */
interface AnalyticsData {
  totalPlayTime: number        // 累计游戏时长（秒）
  sessionsCount: number        // 游戏次数
  levelAttempts: Record<string, number>  // 每关尝试次数
  hintUsageRate: number        // 提示使用率
  averageRating: number        // 平均评级（S=4,A=3,B=2,C=1）
  commandUsageCount: Record<string, number>  // 各命令使用次数
  /** 卡关最久的关卡 */
  hardestLevels: Array<{ levelId: string; attempts: number }>
}
---
4. 核心引擎设计
4.1 命令解析器（commandParser.ts）
将用户输入的原始字符串解析为结构化对象。
interface ParsedCommand {
  raw: string              // 原始输入
  command: string           // 命令名 "grep"
  flags: string[]           // 标志位 ["-r", "-n"]
  args: string[]            // 参数 ["ERROR", "/var/log/"]
  pipes: ParsedCommand[]    // 管道后的命令
  redirects: Redirect[]     // 重定向
}

interface Redirect {
  type: '>' | '>>' | '<'
  target: string
}

/**
 * 解析流程：
 * 1. 按 | 分割管道
 * 2. 每段按空格分词（处理引号内空格）
 * 3. 识别 - 或 -- 开头的标志位
 * 4. 识别 > >> < 重定向
 * 5. 合并连写标志（-rn → -r + -n）
 * 6. 剩余部分为参数
 */
function parseCommand(input: string): ParsedCommand
边界处理：
• 引号内的空格不分割：grep "hello world" → args: ["hello world"]
• 连写标志拆分：grep -rn → flags: ["-r", "-n"]
• 多余空格忽略：grep   -r   ERROR 正常解析
• 转义字符保留：grep "ERROR\|WARN" 保留反斜杠
4.2 命令匹配引擎（commandMatcher.ts）
将解析后的命令与关卡定义的 CommandPattern 进行匹配。
type MatchResult =
  | { type: 'correct'; stepId: number; output: string; isBonus: boolean }
  | { type: 'reasonable'; output: string; hint: string }
  | { type: 'easter_egg'; egg: EasterEgg }
  | { type: 'error'; message: string }

/**
 * 三层匹配逻辑（按优先级）：
 *
 * 第1层：正确答案匹配
 *   - 命令名完全匹配
 *   - requiredFlags 全部存在（忽略顺序）
 *   - requiredArgs 全部存在（忽略顺序，忽略引号差异）
 *   - 如果有 pipeNext，递归匹配管道链
 *   - bonusAnswers 单独标记（isBonus = true）
 *
 * 第2层：合理探索匹配
 *   - 命令在 always_available 列表中（ls/cd/pwd/cat/head/tail/clear）
 *   - 根据虚拟文件系统生成合理输出
 *
 * 第3层：彩蛋匹配
 *   - 原始输入与 easterEggs[].trigger 匹配
 *
 * 全部不匹配：返回 error + 友好提示
 */
function matchCommand(
  parsed: ParsedCommand,
  step: LevelStep,
  level: LevelConfig
): MatchResult
匹配宽松规则：
• ls -la 和 ls -al 和 ls -l -a 等价
• grep "ERROR" 和 grep 'ERROR' 和 grep ERROR 等价
• 路径末尾有无 / 等价：/var/log 和 /var/log/
• 大小写敏感（命令名和参数都区分大小写，与真实终端一致）
4.3 虚拟文件系统（virtualFS.ts）
模拟终端环境，为"合理探索"命令生成输出。
class VirtualFS {
  private fs: VirtualFileSystem
  private cwd: string    // 当前工作目录

  constructor(config: VirtualFileSystem, initialPath: string)

  /** 解析 ls 命令 */
  ls(path?: string, flags?: string[]): string
  
  /** 解析 cd 命令 */
  cd(path: string): { success: boolean; newPath: string; error?: string }
  
  /** 解析 cat/head/tail 命令 */
  readFile(path: string, mode: 'cat' | 'head' | 'tail', lines?: number): string
  
  /** 解析 pwd 命令 */
  pwd(): string
  
  /** 解析 find 命令（简化版） */
  find(path: string, name?: string, size?: string): string
  
  /** 路径解析（相对路径→绝对路径） */
  resolvePath(input: string): string
  
  /** 检查路径是否存在 */
  exists(path: string): boolean
}
ls 输出模拟：
• ls → 列出当前目录子项名称
• ls -l → 带权限、大小、时间的详细列表（从 metadata 读取）
• ls -la → 包含 . 开头的隐藏文件
• ls -lh → 大小用 K/M/G 显示
• ls -lt → 按修改时间排序
4.4 关卡流程控制（levelRunner.ts）
控制关卡的完整生命周期。
class LevelRunner {
  private level: LevelConfig
  private currentStep: number
  private vfs: VirtualFS
  private incidentLevel: IncidentLevel
  private startTime: number
  private commandHistory: string[]
  private hintsUsed: number
  private errorsCount: number

  constructor(level: LevelConfig)

  /** 初始化关卡 */
  start(): LevelStartEvent

  /** 处理玩家命令输入 */
  handleInput(raw: string): InputResult

  /** 请求提示 */
  requestHint(): HintResult

  /** 获取当前状态 */
  getState(): LevelState

  /** 检查是否通关 */
  isComplete(): boolean

  /** 生成结算数据 */
  getSettlement(): SettlementData
}

interface InputResult {
  output: string                    // 终端显示的输出
  stepAdvanced: boolean             // 是否推进到下一步
  newStep?: number                  // 新步骤 ID
  npcDialog?: NPCLine              // 触发的 NPC 对话
  clueFound?: StoryClue            // 发现的线索
  easterEgg?: EasterEgg            // 触发的彩蛋
  incidentChange?: 'P3' | 'P2' | 'P1' | 'P0'  // 事故等级变化
  speedSkip?: number               // 速通跳过到步骤N（第一章用）
}

interface SettlementData {
  rating: 'S' | 'A' | 'B' | 'C'
  xpEarned: number
  timeSpent: number
  newCommands: CommandEntry[]
  reusedCommands: Array<{ name: string; advancement: string }>
  cluesFound: StoryClue[]
  easterEggsFound: EasterEgg[]
  npcComments: NPCLine[]
}
速通检测逻辑（第一章专用）：
/**
 * 当玩家在步骤 N 输入了步骤 M（M > N）的正确命令时：
 * 1. 检查 speedRunConfig.skipMap 是否定义了 N → M 的跳转
 * 2. 如果是，跳过中间步骤，直接前进到步骤 M
 * 3. NPC 对话切换为速通版（condition: 'speed_run'）
 * 4. 记录速通标记，用于结算时判断隐藏成就
 */
4.5 事故等级引擎（incidentLevel.ts）
class IncidentLevel {
  private level: 'P3' | 'P2' | 'P1' | 'P0'
  private consecutiveErrors: number

  /** 记录一次错误输入 */
  recordError(): IncidentChange | null

  /** 重置连续错误计数（玩家答对后） */
  resetErrors(): void

  /** 获取当前等级 */
  getLevel(): string

  /** 获取当前等级的惩罚效果 */
  getPenalty(): PenaltyEffect
}

/** 升级触发条件：连续错误 3/5/8 次 */
/** P2: 增加1个额外排查步骤 */
/** P1: 经验值减半 + 老陈介入对话 */
/** P0: 评级锁定为C */
4.6 提示系统（hintSystem.ts）
class HintSystem {
  private hintsUsed: number       // 0-3
  private errorsSinceLastHint: number

  /** 获取当前可用提示 */
  getAvailableHint(step: LevelStep): HintResult | null

  /** 消耗一次提示 */
  useHint(step: LevelStep): HintResult
}

interface HintResult {
  level: 1 | 2 | 3
  content: string
  xpPenalty: number       // 30 / 60 / 80
  npcHint?: NPCLine       // 配套 NPC 对话
}

/**
 * Lv.1: 命令类别提示 "试试搜索类命令"      -30 XP
 * Lv.2: 命令名+框架 "grep [选项] '关键词' 文件"  -60 XP
 * Lv.3: 完整答案 "grep -rn 'ERROR' /var/log/"  -80 XP
 *
 * 自动触发：连续输错 4/6/8 次时，NPC 主动给出对应等级的暗示
 * （与手动点击提示共用计数器，不重复扣分）
 */
4.7 评级计算器（ratingCalculator.ts）
function calculateRating(data: {
  hintsUsed: number
  errorsCount: number
  hasBonus: boolean          // 是否用了超纲解法
  hasEasterEgg: boolean      // 是否发现彩蛋
  incidentLevel: string      // 最终事故等级
}): { rating: 'S' | 'A' | 'B' | 'C'; xpMultiplier: number }

/**
 * S 级: 0 提示 + 错误 ≤ 2 + (超纲解法 || 彩蛋)  → 1.3x
 * A 级: 0 提示 + 错误 ≤ 5                        → 1.0x
 * B 级: 提示 ≤ 2                                 → 0.7x
 * C 级: 提示 = 3 || 事故等级 = P0                 → 0.4x
 */
4.8 简单埋点（analytics.ts）
class Analytics {
  private data: AnalyticsData

  /** 记录事件 */
  track(event: AnalyticsEvent): void

  /** 获取统计数据 */
  getStats(): AnalyticsData

  /** 导出到控制台（开发用） */
  dump(): void
}

type AnalyticsEvent =
  | { type: 'level_start'; levelId: string }
  | { type: 'level_complete'; levelId: string; rating: string; timeSpent: number }
  | { type: 'level_fail'; levelId: string; step: number; command: string }
  | { type: 'hint_used'; levelId: string; hintLevel: number }
  | { type: 'command_used'; command: string }
  | { type: 'easter_egg_found'; eggId: string }
  | { type: 'session_start' }
  | { type: 'session_end'; duration: number }

/**
 * 存储到 LocalStorage 的 analytics key
 * 控制台可通过 window.__TQ_ANALYTICS__.dump() 查看
 */
---
5. 状态管理设计（Pinia Stores）
5.1 playerStore
// src/stores/player.ts

export const usePlayerStore = defineStore('player', () => {
  const level = ref(1)
  const xp = ref(0)
  const title = computed(() => TITLES[level.value])

  /** XP 阈值表 */
  const XP_THRESHOLDS = [0, 500, 1500, 3500, 6000, 9000, 13000, 18000]

  function addXP(amount: number) { /* 加经验 + 检查升级 */ }
  function checkLevelUp(): boolean { /* 是否触发升级 */ }
})
5.2 progressStore
// src/stores/progress.ts

export const useProgressStore = defineStore('progress', () => {
  const currentLevelId = ref('1-1')
  const currentStep = ref(0)
  const completedLevels = ref<Record<string, LevelResult>>({})
  const chaptersCompleted = ref<number[]>([])

  /** 当前关卡是否已解锁 */
  function isUnlocked(levelId: string): boolean { /* 线性解锁判断 */ }
  
  /** 完成关卡 */
  function completeLevel(levelId: string, result: LevelResult) { /* 存结果 + 解锁下一关 */ }
  
  /** 获取下一关 ID */
  function getNextLevelId(currentId: string): string | null { /* 线性顺序 */ }

  /** 当前进度百分比 */
  const progressPercent = computed(() => /* 已完成关数 / 总关数 * 100 */)
}, {
  persist: true    // pinia-plugin-persistedstate 自动存 LocalStorage
})
5.3 codexStore / storyStore
结构类似，管理命令图鉴和剧情线索的解锁状态，均启用持久化。
---
6. 关键组件设计
6.1 GameTerminal（终端组件）
基于 Xterm.js 封装，是游戏的核心交互组件。
// src/components/terminal/GameTerminal.vue

interface GameTerminalProps {
  hostname: string           // 显示的主机名
  initialPath: string        // 初始路径
  disabled?: boolean         // 是否禁止输入（NPC对话/结算时）
}

interface GameTerminalEmits {
  (e: 'command', raw: string): void    // 用户提交命令
}

/**
 * 内部逻辑：
 * 1. 初始化 Xterm.js 实例，配置主题和字体
 * 2. 渲染 prompt: "hostname:path$ "
 * 3. 监听键盘输入，Enter 时 emit('command', raw)
 * 4. 暴露 write(text) 方法供外部写入输出
 * 5. 暴露 clear() 方法
 * 6. 支持 history（上下箭头翻历史命令）
 * 7. 每次按键触发键盘音效
 */
Xterm.js 配置：
const terminalOptions: ITerminalOptions = {
  theme: {
    background: '#0d1117',      // GitHub Dark 背景色
    foreground: '#c9d1d9',      // 浅灰文字
    cursor: '#58a6ff',          // 蓝色光标
    selectionBackground: '#264f78',
    black: '#0d1117',
    red: '#ff7b72',             // 错误/告警
    green: '#3fb950',           // 成功
    yellow: '#d29922',          // 警告
    blue: '#58a6ff',            // 信息
    magenta: '#bc8cff',         // 线索高亮
    cyan: '#39d353',            // 命令高亮
    white: '#c9d1d9',
  },
  fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
  fontSize: 14,
  lineHeight: 1.4,
  cursorBlink: true,
  cursorStyle: 'block',
  scrollback: 1000,
}
6.2 LevelView（关卡页面）
关卡页面是核心视图，编排所有子组件的交互。
┌─────────────────────────────────────────────────┐
│  Header: 关卡标题 + 等级 + XP + 事故等级条       │
├──────────────────────┬──────────────────────────┤
│                      │  AlertPanel (可折叠)      │
│                      ├──────────────────────────┤
│   GameTerminal       │  TaskPanel               │
│   (Xterm.js)         │  - 步骤列表 ✓/☐/○        │
│                      │  - 当前步骤高亮           │
│                      ├──────────────────────────┤
│                      │  HintButton              │
│                      │  "💡 提示 (剩余N次)"      │
├──────────────────────┴──────────────────────────┤
│  Footer: 进度条 + 计时器 + 音效开关              │
└─────────────────────────────────────────────────┘

覆盖层（按需显示）：
  - NPCDialog 浮层（对话气泡）
  - SettlementScreen 全屏覆盖（通关结算）
  - ChapterTransition 全屏覆盖（章节过渡）
  - MiniQuiz 弹窗（小美复习题，可选）
组件间数据流：
用户输入命令
  → GameTerminal emit('command')
  → LevelView 调用 levelRunner.handleInput()
  → 根据 InputResult：
      ├── output → 写入 GameTerminal
      ├── stepAdvanced → 更新 TaskPanel
      ├── npcDialog → 显示 NPCDialog
      ├── clueFound → 更新 storyStore + 播放线索音效
      ├── easterEgg → 播放彩蛋动画
      ├── incidentChange → 更新 IncidentMeter
      └── isComplete() → 显示 SettlementScreen
6.3 SettlementScreen（结算屏）
三段式渐进展示：
/**
 * 阶段1（立即）：评级 + XP（带数字滚动动画）
 * 阶段2（0.5s 后）：新命令卡片逐张飞入 + 技能进阶闪烁
 * 阶段3（1.5s 后）：线索进度 + NPC 评价淡入
 * 
 * 任意阶段可点击"继续"跳过后续动画
 */
6.4 LevelMap（迷雾地图）
/**
 * 渲染逻辑：
 * - 已完成章节：全部节点可见，显示评级
 * - 当前章节：已完成节点可见，当前节点闪烁，后续节点模糊
 * - 下一章节：只显示"???"和模糊轮廓
 * - 更远章节：完全隐藏，不渲染 DOM
 * 
 * 进度条显示百分比而非关数
 */
---
7. 音效系统
7.1 音效管理器
// src/composables/useSound.ts

const SOUNDS = {
  keystroke: 'sounds/keystroke.mp3',
  alert: 'sounds/alert.mp3',
  success: 'sounds/success.mp3',
  error: 'sounds/error.mp3',
  levelup: 'sounds/levelup.mp3',
  clue: 'sounds/clue.mp3',
  bgm: 'sounds/bgm-tension.mp3',
} as const

export function useSound() {
  /** 播放一次性音效 */
  function play(sound: keyof typeof SOUNDS): void
  
  /** 播放/暂停 BGM */
  function toggleBGM(): void
  
  /** 设置音量 */
  function setVolume(type: 'master' | 'bgm' | 'sfx', value: number): void
}
7.2 音效触发时机
事件	音效	说明
每次按键	keystroke	短促打字音，增强终端沉浸感
关卡开始/告警出现	alert	紧张的告警声
命令正确	success	短促确认音
命令错误	error	低沉提示音
通关	success (加长版)	庆祝音效
升级	levelup	等级提升专属音效
发现线索	clue	神秘的提示音
关卡进行中	bgm	循环播放，可静音
---
8. 路由设计
// src/router/index.ts

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/level/:id', name: 'level', component: LevelView },
  { path: '/codex', name: 'codex', component: CodexView },
  { path: '/achievements', name: 'achievements', component: AchievementsView },
  { path: '/story', name: 'story', component: StoryView },
  { path: '/settings', name: 'settings', component: SettingsView },
]

/**
 * 路由守卫：
 * - /level/:id 需要检查该关卡是否已解锁（progressStore.isUnlocked）
 * - 未解锁跳转回首页并提示
 */
---
9. 关卡数据示例
以下为关卡 1-1 的完整数据结构示例，作为后续关卡的编写模板。
// src/data/levels/chapter1/level-1-1.ts

import type { LevelConfig } from '@/types/level'

export const level1_1: LevelConfig = {
  id: '1-1',
  chapterId: 1,
  title: '混乱的遗产',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '新员工入职 — 环境准备',
      description: '你是 CloudPioneer 公司新入职的 SRE 工程师。前任"老王"突然离职，留下一台没有文档的工作机。',
      impact: '无直接影响，需尽快熟悉环境',
      time: '09:00',
    },
    briefing: '张哥带你到工位，打开终端。你需要先搞清楚老王留下了什么。',
    hostname: 'cloudpioneer-dev',
    initialPath: '/home/sre',
  },

  virtualFS: {
    directories: {
      '/home/sre/': ['project', 'downloads', 'Desktop', '.hidden_note'],
      '/home/sre/project/': [
        'app.conf', 'db.conf', 'deploy_backup_20231201.sh',
        'logs', 'scripts', 'tmp', 'README_FROM_WANG.txt',
      ],
      '/home/sre/project/logs/': ['app.log', 'error.log', 'access.log'],
      '/home/sre/project/scripts/': ['start.sh', 'stop.sh', 'legacy_sync.sh'],
    },
    files: {
      '/home/sre/project/README_FROM_WANG.txt':
        '如果你能看到这个文件，说明他们终于招了新人。\n祝你好运。\n—— 老王\n\nP.S. 别动 legacy_sync.sh，我有我的理由。',
      '/home/sre/.hidden_note':
        '给继任者的第一条线索：\n注意 crontab，有些任务不是每天都跑的。\n—— W',
      '/home/sre/project/app.conf': 'server.port=8080\ndb.host=localhost\ndb.port=3306\nsync.target=192.168.1.100\n',
      // ... 其他文件内容
    },
    metadata: {
      '/home/sre/project/README_FROM_WANG.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '128', modified: 'Dec  1 23:59',
      },
      '/home/sre/.hidden_note': {
        permissions: '-rw-------', owner: 'wang', group: 'sre',
        size: '96', modified: 'Dec  1 23:58',
      },
      // ... 其他文件元数据
    },
  },

  steps: [
    {
      id: 0,
      objective: '查看你当前在哪个目录',
      correctAnswers: [{ command: 'pwd' }],
      outputs: { 'pwd': '/home/sre' },
      newCommands: ['pwd'],
      successFeedback: { npc: 'zhang', text: '好，你现在在 /home/sre，这是老王之前用的工作目录。' },
      errorFeedback: { generic: '先确认一下自己在哪个目录吧，有个命令可以打印当前工作路径。' },
    },
    {
      id: 1,
      objective: '看看当前目录下有什么文件',
      correctAnswers: [
        { command: 'ls' },
        { command: 'ls', requiredFlags: ['-a'] },
        { command: 'ls', requiredFlags: ['-l'] },
        { command: 'ls', requiredFlags: ['-la'] },
      ],
      outputs: {
        'ls': 'Desktop    downloads    project',
        'ls -a': '.    ..    .hidden_note    Desktop    downloads    project',
        'ls -l': 'drwxr-xr-x  wang sre  4096  Dec  1 23:55  Desktop\ndrwxr-xr-x  wang sre  4096  Nov 20 14:30  downloads\ndrwxr-xr-x  wang sre  4096  Dec  1 23:59  project',
        'ls -la': 'drwxr-xr-x  wang sre  4096  Dec  1 23:59  .\ndrwxr-xr-x  root root 4096  Dec  1 09:00  ..\n-rw-------  wang sre    96  Dec  1 23:58  .hidden_note\ndrwxr-xr-x  wang sre  4096  Dec  1 23:55  Desktop\ndrwxr-xr-x  wang sre  4096  Nov 20 14:30  downloads\ndrwxr-xr-x  wang sre  4096  Dec  1 23:59  project',
      },
      newCommands: ['ls'],
      successFeedback: { npc: 'zhang', text: '看到那个 project 目录了吗？老王的东西应该都在里面。' },
    },
    {
      id: 2,
      objective: '查看 project 目录的详细文件列表',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-l', '-a'], requiredArgs: ['project'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['project'] },
        // 也接受先 cd 再 ls
      ],
      bonusAnswers: [
        { command: 'ls', requiredFlags: ['-la'] }  // 如果先 cd project/ 再 ls -la
      ],
      outputs: {
        'default': 'total 32\n-rw-r--r--  wang sre   256  Nov 15 10:00  app.conf\n-rw-r--r--  wang sre   128  Nov 15 10:00  db.conf\n-rwxr-xr-x  wang sre  2048  Dec  1 23:55  deploy_backup_20231201.sh\ndrwxr-xr-x  wang sre  4096  Dec  1 03:00  logs\n-rw-r--r--  wang sre   128  Dec  1 23:59  README_FROM_WANG.txt\ndrwxr-xr-x  wang sre  4096  Nov 20 14:30  scripts\ndrwxr-xr-x  wang sre  4096  Nov  1 12:00  tmp',
      },
      newCommands: [],
      reusedCommands: { 'ls': '加 -la 参数查看详情（进阶）' },
      successFeedback: { npc: 'zhang', text: '注意那个 README_FROM_WANG.txt，还有一个昨晚的部署脚本...' },
    },
    {
      id: 3,
      objective: '进入 project 目录',
      correctAnswers: [
        { command: 'cd', requiredArgs: ['project'] },
        { command: 'cd', requiredArgs: ['project/'] },
        { command: 'cd', requiredArgs: ['/home/sre/project'] },
      ],
      outputs: { 'default': '' },
      newCommands: ['cd'],
      successFeedback: null,
    },
    {
      id: 4,
      objective: '读一下老王留下的 README 文件',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['README_FROM_WANG.txt'] },
      ],
      bonusAnswers: [
        { command: 'less', requiredArgs: ['README_FROM_WANG.txt'] },
        { command: 'head', requiredArgs: ['README_FROM_WANG.txt'] },
      ],
      outputs: {
        'default': '如果你能看到这个文件，说明他们终于招了新人。\n祝你好运。\n—— 老王\n\nP.S. 别动 legacy_sync.sh，我有我的理由。',
      },
      newCommands: ['cat'],
      reusedCommands: { 'cd': '已用于进入目录', 'ls': '已用于查看文件列表' },
      successFeedback: {
        npc: 'zhang',
        text: '"别动 legacy_sync.sh"？这老王搞什么名堂...',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '欢迎加入 CloudPioneer！我是你的 Leader 张哥。' },
      { npc: 'zhang', text: '老王走得急，只说"所有东西都在这台机器上"。你先看看情况。' },
      // 速通版
      { npc: 'zhang', text: '看你动作挺快，直接开始吧。', condition: 'speed_run' },
    ],
    stepDialogs: {},
    closing: [
      { npc: 'zhang', text: '好了，你大概了解情况了。下一步把这些文件整理一下吧。' },
      { npc: 'zhang', text: '"别动 legacy_sync.sh"...我得空让老陈也看看这事。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-1-1-readme',
      title: '老王的留言',
      content: 'README 中提到不要动 legacy_sync.sh，暗示这个脚本有特殊用途。',
      hidden: false,
    },
    {
      id: 'clue-1-1-hidden',
      title: '隐藏笔记',
      content: '注意 crontab，有些任务不是每天都跑的。',
      triggerCommand: 'cat .hidden_note',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat legacy_sync.sh',
      response: '（文件内容被加密了，你看到一堆 base64 编码的字符...末尾有一行注释：# You\'re not ready yet. —— W）',
      npcReaction: { npc: 'zhang', text: '老王说了别动这个！...不过你只是看看，应该没事。' },
      xpBonus: 10,
    },
  ],

  speedRunConfig: {
    skipMap: {
      0: 2,   // 如果在步骤0就输入 ls -la，跳到步骤2
      1: 4,   // 如果在步骤1就输入 cat README...，跳到步骤4
    },
  },
}
---
10. 性能考量
关注点	方案
Xterm.js 包体积 (~200KB gzip)	路由懒加载，只在进入关卡页时加载
关卡数据体积	按章节 code-split，首屏只加载第一章
音效文件	使用 mp3 格式压缩，总体积控制在 1MB 内
LocalStorage 上限 (5-10MB)	存档数据序列化后预估 < 50KB，充裕
Xterm.js 渲染性能	scrollback 限制为 1000 行
首屏加载	首页不加载 Xterm.js 和关卡数据，关卡页按需加载
代码分割策略：
// vite.config.ts - manualChunks
{
  'xterm': ['xterm', 'xterm-addon-fit'],
  'howler': ['howler'],
  'chapter1': ['./src/data/levels/chapter1/index.ts'],
  'chapter2': ['./src/data/levels/chapter2/index.ts'],
  // ...
}
---
11. 测试策略
11.1 单元测试（Vitest）
模块	测试重点	用例数量
commandParser	解析各种格式的命令输入	~30
commandMatcher	三层匹配逻辑、边界情况	~50
virtualFS	ls/cd/cat 等命令的输出生成	~20
levelRunner	步骤推进、速通跳步、通关判定	~25
hintSystem	提示层级、扣分计算	~10
incidentLevel	事故升级条件	~10
ratingCalculator	各种条件下的评级结果	~15
stores	存档读写、经验值计算、解锁判断	~20
命令匹配测试用例示例：
describe('commandMatcher', () => {
  it('应匹配顺序不同的标志位', () => {
    // grep -rn 和 grep -nr 都匹配 pattern { command: 'grep', requiredFlags: ['-r', '-n'] }
  })

  it('应忽略引号差异', () => {
    // grep "ERROR" 和 grep 'ERROR' 和 grep ERROR 都匹配
  })

  it('应识别合理探索命令', () => {
    // 在要求 grep 的步骤输入 ls，应返回 reasonable 而非 error
  })

  it('应识别超纲解法并标记 bonus', () => {
    // 在要求 grep + sort 的步骤输入 awk 一行解决
  })

  it('应正确匹配管道链', () => {
    // grep ERROR | sort | uniq -c 匹配三段管道模式
  })
})
11.2 E2E 测试（Playwright）
流程	测试内容
新手首次通关 1-1	从首页进入 → 输入命令 → 步骤推进 → 通关结算 → 返回地图
速通第一章	用高级命令快速通关 → 验证跳步 → 验证速通成就
卡关→提示→通关	故意输错 → 触发提示 → 使用提示通关 → 验证评级为 B/C
彩蛋触发	输入彩蛋命令 → 验证响应和 NPC 反应
存档恢复	通关 1-1 → 刷新页面 → 验证进度保留
---
12. 开发规范
12.1 代码规范
• 组件使用 <script setup lang="ts"> + Composition API
• 文件命名：组件 PascalCase，其他 camelCase
• 类型定义集中在 src/types/，不在组件内定义复杂类型
• 引擎层（src/engine/）纯逻辑，不依赖 Vue/DOM，方便单元测试
12.2 Git 规范
• 分支策略：main + feature/xxx
• Commit 格式：feat: / fix: / refactor: / test: / data:（关卡数据）
• 关卡数据变更用 data: 前缀：data: add level 2-3 config
12.3 关卡数据编写规范
• 每关一个独立的 TS 文件
• 虚拟文件系统的内容要自洽（ls 输出和 cat 内容匹配）
• 每个步骤至少定义 2 种 correctAnswers（覆盖常见写法变体）
• 彩蛋不影响通关流程
• NPC 对话不超过 3 句/次
---
13. MVP 开发里程碑
阶段	交付内容	核心模块
M1	核心引擎跑通	commandParser + commandMatcher + virtualFS + 单元测试
M2	终端可交互	GameTerminal(Xterm.js) + useTerminal + useSound
M3	第一章可玩	4个关卡数据 + levelRunner + TaskPanel + AlertPanel + NPCDialog
M4	通关流程完整	SettlementScreen + progressStore + playerStore + 迷雾地图
M5	第二章 + 图鉴	4个关卡数据 + codexStore + CodexView + 管道渐进教学
M6	体验打磨	事故等级 + 速通模式 + 章节过渡动画 + 埋点 + E2E测试
---
Terminal Quest 技术设计文档 v1.0