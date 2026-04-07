import type { LevelConfig } from '@/types/level'

export const level1_3: LevelConfig = {
  id: '1-3',
  chapterId: 1,
  title: '大海捞针',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '精确搜索 — 定位错误根因',
      description: '日志文件很长，需要用搜索命令精确定位问题。',
      impact: '需要找出错误的根本原因',
      time: '10:00',
    },
    briefing: '张哥说日志太多了，让你学会用 grep 精确搜索关键信息。',
    hostname: 'cloudpioneer-dev',
    initialPath: '/home/sre/project/logs',
  },

  skillBriefing: [
    {
      command: 'grep',
      description: '在文件中搜索包含指定文字的行 —— 运维最常用的命令之一',
      syntax: 'grep [选项] "关键词" <文件名>',
      examples: [
        { cmd: 'grep ERROR app.log', desc: '找出 app.log 中包含 ERROR 的所有行' },
        { cmd: 'grep -n ERROR app.log', desc: '搜索并显示行号' },
        { cmd: 'grep -c ERROR app.log', desc: '只统计匹配了多少行' },
        { cmd: 'grep -i error app.log', desc: '忽略大小写搜索' },
      ],
      isNew: true,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat error.log', desc: '查看错误日志' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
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
      objective: '在 app.log 中搜索所有 ERROR 信息',
      correctAnswers: [
        { command: 'grep', requiredArgs: ['ERROR', 'app.log'] },
        { command: 'grep', requiredArgs: ['"ERROR"', 'app.log'] },
        { command: 'grep', requiredArgs: ["'ERROR'", 'app.log'] },
      ],
      outputs: {
        'default': '[2023-12-01 03:05:00] ERROR Connection pool exhausted\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout\n[2023-12-01 03:05:02] ERROR Request /api/sync returned 500\n[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used',
      },
      newCommands: ['grep'],
      successFeedback: {
        npc: 'zhang',
        text: 'grep 是最常用的搜索命令。你看，一下就把所有 ERROR 行都过滤出来了。',
      },
      errorFeedback: {
        generic: '有个很强大的搜索命令，可以在文件中查找包含特定文字的行。',
        specific: {
          'cat app.log': '用 cat 可以看全部内容，但我们只想看 ERROR 行。试试搜索命令？',
        },
      },
    },
    {
      id: 1,
      objective: '用 grep -n 搜索 ERROR，显示行号',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['ERROR', 'app.log'] },
      ],
      outputs: {
        'default': '8:[2023-12-01 03:05:00] ERROR Connection pool exhausted\n9:[2023-12-01 03:05:01] ERROR Failed to process request: timeout\n10:[2023-12-01 03:05:02] ERROR Request /api/sync returned 500\n11:[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used',
      },
      newCommands: [],
      reusedCommands: { 'grep': '加 -n 参数显示行号（进阶）' },
      successFeedback: {
        npc: 'zhang',
        text: '加了 -n 就能看到行号，方便定位。所有错误都集中在第 8-11 行，03:05 那个时间段。',
      },
      errorFeedback: { generic: '给 grep 加一个参数让它显示匹配行的行号。' },
    },
    {
      id: 2,
      objective: '搜索 app.log 中的 WARN 信息，看看有没有预警',
      correctAnswers: [
        { command: 'grep', requiredArgs: ['WARN', 'app.log'] },
        { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['WARN', 'app.log'] },
      ],
      outputs: {
        'default': '[2023-12-01 03:01:12] WARN  Slow query detected: 3200ms\n[2023-12-01 03:02:00] WARN  Memory usage: 85%',
      },
      newCommands: [],
      reusedCommands: { 'grep': '搜索不同关键词（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '慢查询 3200ms，内存占用 85%...在 ERROR 之前就有预警信号了。老王的系统怕是早就有隐患。',
      },
      errorFeedback: { generic: '再用 grep 搜索一下 WARN 关键词。' },
    },
    {
      id: 3,
      objective: '统计 app.log 中 ERROR 出现了多少次',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-c'], requiredArgs: ['ERROR', 'app.log'] },
      ],
      outputs: {
        'default': '4',
      },
      newCommands: [],
      reusedCommands: { 'grep': '加 -c 参数统计匹配次数（进阶）' },
      successFeedback: {
        npc: 'zhang',
        text: '4 次 ERROR。grep 的 -c 参数可以直接统计匹配行数，很实用。',
      },
      errorFeedback: { generic: 'grep 有个参数可以只显示匹配行的数量，而不是内容。' },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '日志文件动不动就几千行，一行一行看太慢了。' },
      { npc: 'zhang', text: '今天教你一个神器 —— grep，从大量文本中精确搜索关键信息。' },
    ],
    stepDialogs: {},
    closing: [
      { npc: 'zhang', text: 'grep 是运维的瑞士军刀，记住它。以后你会天天用到。' },
      { npc: 'xiaomei', text: '张哥，我也想学 grep！每次找日志都靠 Ctrl+F...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-1-3-slow-query',
      title: '慢查询',
      content: '3200ms 的慢查询可能和老王的数据库配置有关，db.conf 里的连接池设置需要检查。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'grep password ../db.conf',
      response: 'password=P@ssw0rd_2023\n\n--- 密码居然是明文存储的？老王的安全意识... ---',
      npcReaction: { npc: 'chen', text: '什么？密码明文？我就说老王那数据库迟早出事！' },
      xpBonus: 20,
    },
  ],
}
