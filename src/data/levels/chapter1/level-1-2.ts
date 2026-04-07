import type { LevelConfig } from '@/types/level'

export const level1_2: LevelConfig = {
  id: '1-2',
  chapterId: 1,
  title: '日志里的秘密',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '应用异常 — 日志排查',
      description: '监控系统报告昨晚有服务异常，需要检查日志找出问题。',
      impact: '部分请求超时，暂不影响核心业务',
      time: '09:30',
    },
    briefing: '张哥让你看看昨晚的日志，找出错误信息。',
    hostname: 'cloudpioneer-dev',
    initialPath: '/home/sre/project',
  },

  skillBriefing: [
    {
      command: 'cd',
      description: '切换工作目录',
      syntax: 'cd <目录名>',
      examples: [
        { cmd: 'cd logs', desc: '进入 logs 子目录' },
        { cmd: 'cd ..', desc: '返回上一级' },
      ],
      isNew: false,
    },
    {
      command: 'ls',
      description: '列出目录内容',
      syntax: 'ls [选项] [路径]',
      examples: [
        { cmd: 'ls', desc: '查看当前目录文件' },
        { cmd: 'ls -l', desc: '显示文件详细信息（大小、时间等）' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件的完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat error.log', desc: '查看错误日志全部内容' },
      ],
      isNew: false,
    },
    {
      command: 'tail',
      description: '查看文件的最后几行，非常适合查看最新的日志',
      syntax: 'tail [选项] <文件名>',
      examples: [
        { cmd: 'tail app.log', desc: '查看 app.log 最后 10 行' },
        { cmd: 'tail -n 20 app.log', desc: '查看最后 20 行' },
      ],
      isNew: true,
    },
    {
      command: 'head',
      description: '查看文件的开头几行',
      syntax: 'head [选项] <文件名>',
      examples: [
        { cmd: 'head app.log', desc: '查看 app.log 开头 10 行' },
        { cmd: 'head -n 5 app.log', desc: '只看开头 5 行' },
      ],
      isNew: true,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/project/': [
        'app.conf', 'db.conf', 'deploy_backup_20231201.sh',
        'logs', 'scripts', 'tmp', 'README_FROM_WANG.txt',
      ],
      '/home/sre/project/logs/': ['app.log', 'error.log', 'access.log'],
    },
    files: {
      '/home/sre/project/logs/app.log':
        '[2023-12-01 02:00:00] INFO  Scheduled task started\n[2023-12-01 02:00:01] INFO  Processing batch #1421\n[2023-12-01 02:30:00] INFO  Batch #1421 completed\n[2023-12-01 03:00:01] INFO  Application restarted\n[2023-12-01 03:00:05] INFO  Connecting to database...\n[2023-12-01 03:01:12] WARN  Slow query detected: 3200ms\n[2023-12-01 03:02:00] WARN  Memory usage: 85%\n[2023-12-01 03:05:00] ERROR Connection pool exhausted\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout\n[2023-12-01 03:05:02] ERROR Request /api/sync returned 500\n[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used\n[2023-12-01 03:15:00] INFO  Auto-recovery triggered\n[2023-12-01 03:15:05] INFO  Service restored',
      '/home/sre/project/logs/error.log':
        '[2023-12-01 03:05:00] ERROR Connection pool exhausted - max connections: 10\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout after 30s\n[2023-12-01 03:05:02] ERROR Request /api/sync returned 500 - upstream unreachable\n[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used\n[2023-12-01 03:10:01] ERROR Log rotation failed: permission denied',
      '/home/sre/project/logs/access.log':
        '192.168.1.50 - - [01/Dec/2023:02:00:01] "GET /api/health" 200\n192.168.1.50 - - [01/Dec/2023:03:00:01] "GET /api/health" 200\n192.168.1.50 - - [01/Dec/2023:03:01:10] "POST /api/sync" 500\n192.168.1.100 - - [01/Dec/2023:03:05:00] "GET /api/data" 504\n192.168.1.100 - - [01/Dec/2023:03:05:01] "GET /api/data" 504\n192.168.1.50 - - [01/Dec/2023:03:15:05] "GET /api/health" 200',
    },
    metadata: {
      '/home/sre/project/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '15K', modified: 'Dec  1 03:15',
      },
      '/home/sre/project/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '4.2K', modified: 'Dec  1 03:10',
      },
      '/home/sre/project/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '8.5K', modified: 'Dec  1 03:05',
      },
    },
  },

  steps: [
    {
      id: 0,
      objective: '进入 logs 目录',
      correctAnswers: [
        { command: 'cd', requiredArgs: ['logs'] },
        { command: 'cd', requiredArgs: ['logs/'] },
        { command: 'cd', requiredArgs: ['./logs'] },
      ],
      outputs: { 'default': '' },
      newCommands: [],
      reusedCommands: { 'cd': '进入子目录（复用）' },
      successFeedback: null,
      errorFeedback: { generic: '用 cd 进入 logs 目录。' },
    },
    {
      id: 1,
      objective: '查看 logs 目录下有哪些日志文件',
      correctAnswers: [
        { command: 'ls' },
        { command: 'ls', requiredFlags: ['-l'] },
        { command: 'ls', requiredFlags: ['-l', '-a'] },
      ],
      outputs: {
        'ls': 'access.log  app.log  error.log',
        'ls -l': '-rw-r--r--  app sre  8.5K  Dec  1 03:05  access.log\n-rw-r--r--  app sre   15K  Dec  1 03:15  app.log\n-rw-r--r--  app sre  4.2K  Dec  1 03:10  error.log',
        'default': 'access.log  app.log  error.log',
      },
      newCommands: [],
      reusedCommands: { 'ls': '查看目录内容（复用）' },
      successFeedback: { npc: 'zhang', text: '三个日志文件。先看看 error.log，错误信息应该都在里面。' },
      errorFeedback: { generic: '先看看这个目录里有什么文件。' },
    },
    {
      id: 2,
      objective: '查看 error.log 的内容',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['error.log'] },
      ],
      bonusAnswers: [
        { command: 'less', requiredArgs: ['error.log'] },
        { command: 'tail', requiredArgs: ['error.log'] },
      ],
      outputs: {
        'default': '[2023-12-01 03:05:00] ERROR Connection pool exhausted - max connections: 10\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout after 30s\n[2023-12-01 03:05:02] ERROR Request /api/sync returned 500 - upstream unreachable\n[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used\n[2023-12-01 03:10:01] ERROR Log rotation failed: permission denied',
      },
      newCommands: [],
      reusedCommands: { 'cat': '查看文件内容（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '连接池耗尽、请求超时、磁盘空间告警...昨晚确实出了不少问题。app.log 里可能有更多细节。',
      },
      errorFeedback: { generic: '用 cat 命令查看 error.log 的内容。' },
    },
    {
      id: 3,
      objective: '查看 app.log 的最后几行，看看最近发生了什么',
      correctAnswers: [
        { command: 'tail', requiredArgs: ['app.log'] },
        { command: 'tail', requiredFlags: ['-n'], requiredArgs: ['app.log'] },
      ],
      bonusAnswers: [
        { command: 'cat', requiredArgs: ['app.log'] },
      ],
      outputs: {
        'default': '[2023-12-01 03:05:00] ERROR Connection pool exhausted\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout\n[2023-12-01 03:05:02] ERROR Request /api/sync returned 500\n[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used\n[2023-12-01 03:15:00] INFO  Auto-recovery triggered\n[2023-12-01 03:15:05] INFO  Service restored',
      },
      newCommands: ['tail'],
      successFeedback: {
        npc: 'zhang',
        text: '还好最后自动恢复了。不过 03:00 那次重启很可疑...你用 head 看看日志开头有没有线索。',
      },
      errorFeedback: { generic: '有个命令可以只查看文件的最后几行，很适合看最近的日志。' },
    },
    {
      id: 4,
      objective: '用 head 命令查看 app.log 的开头部分',
      correctAnswers: [
        { command: 'head', requiredArgs: ['app.log'] },
        { command: 'head', requiredFlags: ['-n'], requiredArgs: ['app.log'] },
      ],
      outputs: {
        'default': '[2023-12-01 02:00:00] INFO  Scheduled task started\n[2023-12-01 02:00:01] INFO  Processing batch #1421\n[2023-12-01 02:30:00] INFO  Batch #1421 completed\n[2023-12-01 03:00:01] INFO  Application restarted\n[2023-12-01 03:00:05] INFO  Connecting to database...\n[2023-12-01 03:01:12] WARN  Slow query detected: 3200ms\n[2023-12-01 03:02:00] WARN  Memory usage: 85%\n[2023-12-01 03:05:00] ERROR Connection pool exhausted\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout\n[2023-12-01 03:05:02] ERROR Request /api/sync returned 500',
      },
      newCommands: ['head'],
      reusedCommands: { 'tail': '刚学会查看文件尾部' },
      successFeedback: {
        npc: 'zhang',
        text: '02:00 有个定时任务在跑，03:00 应用被重启了...这些信息很重要。记住 head 和 tail，以后排查日志经常用到。',
      },
      errorFeedback: { generic: 'head 命令可以查看文件的开头部分，和 tail 正好相反。' },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[监控告警] 应用服务昨晚 03:00-03:15 出现异常，请排查。' },
      { npc: 'zhang', text: '看到了吧？昨晚有告警。你去 logs 目录查查日志，看看到底发生了什么。' },
    ],
    stepDialogs: {},
    closing: [
      { npc: 'zhang', text: '不错，你已经掌握了基本的日志查看技巧。下一步我们需要更精确地搜索日志内容。' },
      { npc: 'xiaomei', text: '新同事好厉害，我到现在还记不住 head 和 tail 的区别...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-1-2-restart',
      title: '可疑的重启',
      content: '应用在凌晨 3 点被重启，但没有人工操作记录，可能是自动化脚本触发的。',
      hidden: false,
    },
    {
      id: 'clue-1-2-sync',
      title: '神秘的 sync 接口',
      content: '/api/sync 请求返回 500，且上游不可达。这个 sync 接口在和谁通信？',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat access.log',
      response: '192.168.1.50 - - [01/Dec/2023:02:00:01] "GET /api/health" 200\n192.168.1.50 - - [01/Dec/2023:03:00:01] "GET /api/health" 200\n192.168.1.50 - - [01/Dec/2023:03:01:10] "POST /api/sync" 500\n192.168.1.100 - - [01/Dec/2023:03:05:00] "GET /api/data" 504\n192.168.1.100 - - [01/Dec/2023:03:05:01] "GET /api/data" 504\n192.168.1.50 - - [01/Dec/2023:03:15:05] "GET /api/health" 200\n\n--- 你注意到 192.168.1.100 这个 IP 了吗？看起来是老王配置文件里的 sync.target... ---',
      xpBonus: 15,
    },
  ],

  speedRunConfig: {
    skipMap: {
      0: 2,
    },
  },
}
