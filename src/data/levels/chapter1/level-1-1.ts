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

  skillBriefing: [
    {
      command: 'pwd',
      description: '显示你当前所在的目录路径（Print Working Directory）',
      syntax: 'pwd',
      examples: [
        { cmd: 'pwd', desc: '输出当前目录，例如 /home/sre' },
      ],
      isNew: true,
    },
    {
      command: 'ls',
      description: '列出当前目录下的文件和子目录',
      syntax: 'ls [选项] [路径]',
      examples: [
        { cmd: 'ls', desc: '列出当前目录内容' },
        { cmd: 'ls -l', desc: '详细列表（权限、大小、时间）' },
        { cmd: 'ls -a', desc: '显示隐藏文件（以 . 开头的文件）' },
        { cmd: 'ls -la', desc: '详细列表 + 隐藏文件' },
      ],
      isNew: true,
    },
    {
      command: 'cd',
      description: '切换工作目录（Change Directory）',
      syntax: 'cd <目录名>',
      examples: [
        { cmd: 'cd project', desc: '进入 project 子目录' },
        { cmd: 'cd ..', desc: '返回上一级目录' },
        { cmd: 'cd /home/sre', desc: '跳转到绝对路径' },
      ],
      isNew: true,
    },
    {
      command: 'cat',
      description: '查看文件的完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat readme.txt', desc: '显示 readme.txt 的全部内容' },
      ],
      isNew: true,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/': ['project', 'downloads', 'Desktop', '.hidden_note'],
      '/home/sre/project/': [
        'app.conf', 'db.conf', 'deploy_backup_20231201.sh',
        'logs', 'scripts', 'tmp', 'README_FROM_WANG.txt',
      ],
      '/home/sre/project/logs/': ['app.log', 'error.log', 'access.log'],
      '/home/sre/project/scripts/': ['start.sh', 'stop.sh', 'legacy_sync.sh'],
      '/home/sre/project/tmp/': [],
      '/home/sre/downloads/': [],
      '/home/sre/Desktop/': [],
    },
    files: {
      '/home/sre/project/README_FROM_WANG.txt':
        '如果你能看到这个文件，说明他们终于招了新人。\n祝你好运。\n—— 老王\n\nP.S. 别动 legacy_sync.sh，我有我的理由。',
      '/home/sre/.hidden_note':
        '给继任者的第一条线索：\n注意 crontab，有些任务不是每天都跑的。\n—— W',
      '/home/sre/project/app.conf':
        'server.port=8080\ndb.host=localhost\ndb.port=3306\nsync.target=192.168.1.100\nlog.level=INFO',
      '/home/sre/project/db.conf':
        'host=localhost\nport=3306\nuser=root\npassword=P@ssw0rd_2023\ndatabase=cloudpioneer_prod',
      '/home/sre/project/deploy_backup_20231201.sh':
        '#!/bin/bash\n# Emergency deploy backup\n# Created by wang at 23:55\ntar -czf /tmp/backup_$(date +%Y%m%d).tar.gz /opt/app/\necho "Backup done"',
      '/home/sre/project/logs/app.log':
        '[2023-12-01 03:00:01] INFO  Application started\n[2023-12-01 03:00:05] INFO  Connecting to database...\n[2023-12-01 03:01:12] WARN  Slow query detected: 3200ms\n[2023-12-01 03:05:00] ERROR Connection pool exhausted\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout',
      '/home/sre/project/logs/error.log':
        '[2023-12-01 03:05:00] ERROR Connection pool exhausted - max connections: 10\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout after 30s\n[2023-12-01 03:10:00] ERROR Disk space warning: /var/log 92% used',
      '/home/sre/project/logs/access.log':
        '192.168.1.50 - - [01/Dec/2023:03:00:01] "GET /api/health" 200\n192.168.1.50 - - [01/Dec/2023:03:01:10] "POST /api/sync" 500\n192.168.1.100 - - [01/Dec/2023:03:05:00] "GET /api/data" 504',
      '/home/sre/project/scripts/start.sh':
        '#!/bin/bash\ncd /opt/app && java -jar app.jar &',
      '/home/sre/project/scripts/stop.sh':
        '#!/bin/bash\npkill -f "java -jar app.jar"',
      '/home/sre/project/scripts/legacy_sync.sh':
        '#!/bin/bash\n# WARNING: DO NOT MODIFY\n# Base64 encoded payload\nDATA="YUdWc2JHODZJSGR2Y214a0lRbz0="\necho $DATA | base64 -d | bash\n# You\'re not ready yet. —— W',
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
      '/home/sre/project/app.conf': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '256', modified: 'Nov 15 10:00',
      },
      '/home/sre/project/db.conf': {
        permissions: '-rw-------', owner: 'wang', group: 'sre',
        size: '128', modified: 'Nov 15 10:00',
      },
      '/home/sre/project/deploy_backup_20231201.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '2048', modified: 'Dec  1 23:55',
      },
      '/home/sre/project/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '15K', modified: 'Dec  1 03:05',
      },
      '/home/sre/project/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '4.2K', modified: 'Dec  1 03:10',
      },
      '/home/sre/project/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '8.5K', modified: 'Dec  1 03:05',
      },
      '/home/sre/project/scripts/start.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '64', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/scripts/stop.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '48', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/scripts/legacy_sync.sh': {
        permissions: '-rwx------', owner: 'wang', group: 'wang',
        size: '512', modified: 'Nov 30 02:00',
      },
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
        { command: 'ls', requiredFlags: ['-l', '-a'] },
      ],
      outputs: {
        'ls': 'Desktop    downloads    project',
        'ls -a': '.    ..    .hidden_note    Desktop    downloads    project',
        'ls -l': 'drwxr-xr-x  wang sre  4096  Dec  1 23:55  Desktop\ndrwxr-xr-x  wang sre  4096  Nov 20 14:30  downloads\ndrwxr-xr-x  wang sre  4096  Dec  1 23:59  project',
        'ls -la': 'drwxr-xr-x  wang sre  4096  Dec  1 23:59  .\ndrwxr-xr-x  root root 4096  Dec  1 09:00  ..\n-rw-------  wang sre    96  Dec  1 23:58  .hidden_note\ndrwxr-xr-x  wang sre  4096  Dec  1 23:55  Desktop\ndrwxr-xr-x  wang sre  4096  Nov 20 14:30  downloads\ndrwxr-xr-x  wang sre  4096  Dec  1 23:59  project',
        'default': 'Desktop    downloads    project',
      },
      newCommands: ['ls'],
      successFeedback: { npc: 'zhang', text: '看到那个 project 目录了吗？老王的东西应该都在里面。' },
      errorFeedback: { generic: '用一个命令列出当前目录的内容试试？' },
    },
    {
      id: 2,
      objective: '进入 project 目录',
      correctAnswers: [
        { command: 'cd', requiredArgs: ['project'] },
        { command: 'cd', requiredArgs: ['project/'] },
        { command: 'cd', requiredArgs: ['./project'] },
        { command: 'cd', requiredArgs: ['/home/sre/project'] },
      ],
      outputs: { 'default': '' },
      newCommands: ['cd'],
      successFeedback: null,
      errorFeedback: { generic: '用 cd 命令进入一个目录，后面跟目录名就行。' },
    },
    {
      id: 3,
      objective: '查看 project 目录下的详细文件列表',
      correctAnswers: [
        { command: 'ls' },
        { command: 'ls', requiredFlags: ['-l'] },
        { command: 'ls', requiredFlags: ['-l', '-a'] },
      ],
      outputs: {
        'ls': 'app.conf  db.conf  deploy_backup_20231201.sh  logs  README_FROM_WANG.txt  scripts  tmp',
        'ls -l': 'total 32\n-rw-r--r--  wang sre   256  Nov 15 10:00  app.conf\n-rw-------  wang sre   128  Nov 15 10:00  db.conf\n-rwxr-xr-x  wang sre  2048  Dec  1 23:55  deploy_backup_20231201.sh\ndrwxr-xr-x  wang sre  4096  Dec  1 03:00  logs\n-rw-r--r--  wang sre   128  Dec  1 23:59  README_FROM_WANG.txt\ndrwxr-xr-x  wang sre  4096  Nov 20 14:30  scripts\ndrwxr-xr-x  wang sre  4096  Nov  1 12:00  tmp',
        'default': 'app.conf  db.conf  deploy_backup_20231201.sh  logs  README_FROM_WANG.txt  scripts  tmp',
      },
      newCommands: [],
      reusedCommands: { 'ls': '在新目录下查看文件列表（复用）' },
      successFeedback: { npc: 'zhang', text: '注意那个 README_FROM_WANG.txt，还有一个昨晚的部署脚本...' },
      errorFeedback: { generic: '列出当前目录的文件看看有什么。' },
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
        { command: 'more', requiredArgs: ['README_FROM_WANG.txt'] },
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
      errorFeedback: { generic: '有个命令可以查看文件的完整内容，试试看。' },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '欢迎加入 CloudPioneer！我是你的 Leader 张哥。' },
      { npc: 'zhang', text: '老王走得急，只说"所有东西都在这台机器上"。你先看看情况。' },
      { npc: 'zhang', text: '看你动作挺快，直接开始吧。', condition: 'speed_run' },
    ],
    stepDialogs: {},
    closing: [
      { npc: 'zhang', text: '好了，你大概了解情况了。环境还挺乱的。' },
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
      response: '#!/bin/bash\n# WARNING: DO NOT MODIFY\n# Base64 encoded payload\nDATA="YUdWc2JHODZJSGR2Y214a0lRbz0="\necho $DATA | base64 -d | bash\n# You\'re not ready yet. —— W',
      npcReaction: { npc: 'zhang', text: '老王说了别动这个！...不过你只是看看，应该没事。' },
      xpBonus: 10,
    },
    {
      trigger: 'rm -rf /',
      response: '你没有权限执行这个操作。\n\n...还好，差点就出大事了。',
      npcReaction: { npc: 'zhang', text: '你干啥呢？！这可是生产机器！' },
      achievement: 'rm-rf-survivor',
      xpBonus: 5,
    },
  ],

  speedRunConfig: {
    skipMap: {
      0: 2,   // pwd step, if player directly does ls, skip to step 2
      1: 4,   // ls step, if player directly does cat README, skip to step 4
    },
  },
}
