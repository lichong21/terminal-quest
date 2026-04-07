import type { LevelConfig } from '@/types/level'

export const level1_4: LevelConfig = {
  id: '1-4',
  chapterId: 1,
  title: '整理战场',
  type: 'teaching',

  scene: {
    alert: {
      level: 'P3',
      title: '环境整理 — 文件操作',
      description: '小美在整理前端项目文件时遇到了困难，向你求教文件操作命令。',
      impact: '无直接影响，学习文件操作命令',
      time: '11:00',
    },
    briefing: '小美想学文件操作，你教她 cp、mv、mkdir 等命令。顺便整理一下老王的遗留文件。',
    hostname: 'cloudpioneer-dev',
    initialPath: '/home/sre/project',
  },

  skillBriefing: [
    {
      command: 'mkdir',
      description: '创建新目录（Make Directory）',
      syntax: 'mkdir <目录名>',
      examples: [
        { cmd: 'mkdir backup', desc: '在当前位置创建 backup 目录' },
        { cmd: 'mkdir -p a/b/c', desc: '递归创建多层目录' },
      ],
      isNew: true,
    },
    {
      command: 'cp',
      description: '复制文件或目录（Copy）',
      syntax: 'cp <源文件> <目标位置>',
      examples: [
        { cmd: 'cp file.txt backup/', desc: '复制 file.txt 到 backup 目录' },
        { cmd: 'cp -r dir1 dir2', desc: '递归复制整个目录' },
      ],
      isNew: true,
    },
    {
      command: 'mv',
      description: '移动或重命名文件（Move）',
      syntax: 'mv <源文件> <目标位置>',
      examples: [
        { cmd: 'mv old.txt backup/', desc: '移动文件到 backup 目录' },
        { cmd: 'mv old.txt new.txt', desc: '重命名文件' },
      ],
      isNew: true,
    },
    {
      command: 'rm',
      description: '删除文件（Remove）—— 谨慎使用，删除后无法恢复',
      syntax: 'rm <文件名>',
      examples: [
        { cmd: 'rm temp.txt', desc: '删除 temp.txt' },
        { cmd: 'rm -r old_dir', desc: '递归删除目录及其内容' },
      ],
      isNew: true,
    },
    {
      command: 'ls',
      description: '列出目录内容',
      syntax: 'ls [选项] [路径]',
      examples: [
        { cmd: 'ls', desc: '查看当前目录文件' },
        { cmd: 'ls -l tmp', desc: '查看 tmp 目录的详细列表' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat notes.txt', desc: '查看 notes.txt 的内容' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/project/': [
        'app.conf', 'db.conf', 'deploy_backup_20231201.sh',
        'logs', 'scripts', 'tmp', 'README_FROM_WANG.txt',
      ],
      '/home/sre/project/tmp/': ['old_backup.tar.gz', 'test_data.csv', 'notes.txt'],
      '/home/sre/project/scripts/': ['start.sh', 'stop.sh', 'legacy_sync.sh'],
    },
    files: {
      '/home/sre/project/tmp/notes.txt': '临时笔记\n这个文件可以删除\n—— wang',
      '/home/sre/project/tmp/test_data.csv': 'id,name,value\n1,test,100\n2,demo,200',
      '/home/sre/project/README_FROM_WANG.txt':
        '如果你能看到这个文件，说明他们终于招了新人。\n祝你好运。\n—— 老王\n\nP.S. 别动 legacy_sync.sh，我有我的理由。',
    },
    metadata: {
      '/home/sre/project/tmp/old_backup.tar.gz': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '2.1M', modified: 'Oct 15 08:00',
      },
      '/home/sre/project/tmp/test_data.csv': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '64', modified: 'Nov  1 10:00',
      },
      '/home/sre/project/tmp/notes.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '48', modified: 'Nov 30 23:00',
      },
    },
  },

  steps: [
    {
      id: 0,
      objective: '创建一个 backup 目录来整理文件',
      correctAnswers: [
        { command: 'mkdir', requiredArgs: ['backup'] },
        { command: 'mkdir', requiredArgs: ['./backup'] },
      ],
      outputs: { 'default': '' },
      newCommands: ['mkdir'],
      successFeedback: {
        npc: 'xiaomei',
        text: '原来 mkdir 就能创建目录！我一直在文件管理器里右键新建...',
      },
      errorFeedback: { generic: '有个命令专门用来创建新目录。' },
    },
    {
      id: 1,
      objective: '把 deploy_backup_20231201.sh 复制到 backup 目录',
      correctAnswers: [
        { command: 'cp', requiredArgs: ['deploy_backup_20231201.sh', 'backup/'] },
        { command: 'cp', requiredArgs: ['deploy_backup_20231201.sh', 'backup'] },
        { command: 'cp', requiredArgs: ['deploy_backup_20231201.sh', './backup/'] },
      ],
      outputs: { 'default': '' },
      newCommands: ['cp'],
      successFeedback: {
        npc: 'xiaomei',
        text: 'cp 是复制！来源文件在前，目标位置在后，我记住了。',
      },
      errorFeedback: { generic: '复制文件的命令，参数是：源文件 目标位置。' },
    },
    {
      id: 2,
      objective: '把 README_FROM_WANG.txt 移动到 backup 目录',
      correctAnswers: [
        { command: 'mv', requiredArgs: ['README_FROM_WANG.txt', 'backup/'] },
        { command: 'mv', requiredArgs: ['README_FROM_WANG.txt', 'backup'] },
      ],
      outputs: { 'default': '' },
      newCommands: ['mv'],
      reusedCommands: { 'cp': '刚学会文件复制' },
      successFeedback: {
        npc: 'xiaomei',
        text: 'mv 是移动！和 cp 的区别就是原文件会消失。还能用来改名是吗？',
      },
      errorFeedback: { generic: '移动文件的命令，用法和复制很像。' },
    },
    {
      id: 3,
      objective: '查看 tmp 目录下有什么旧文件',
      correctAnswers: [
        { command: 'ls', requiredArgs: ['tmp'] },
        { command: 'ls', requiredArgs: ['tmp/'] },
        { command: 'ls', requiredFlags: ['-l'], requiredArgs: ['tmp'] },
      ],
      outputs: {
        'ls tmp': 'notes.txt  old_backup.tar.gz  test_data.csv',
        'ls -l tmp': '-rw-r--r--  wang sre    48  Nov 30 23:00  notes.txt\n-rw-r--r--  wang sre  2.1M  Oct 15 08:00  old_backup.tar.gz\n-rw-r--r--  wang sre    64  Nov  1 10:00  test_data.csv',
        'default': 'notes.txt  old_backup.tar.gz  test_data.csv',
      },
      newCommands: [],
      reusedCommands: { 'ls': '查看指定目录内容（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '这些都是老王的临时文件，先看看 notes.txt 里写了什么再决定怎么处理。',
      },
      errorFeedback: { generic: '看看 tmp 目录里有什么文件。' },
    },
    {
      id: 4,
      objective: '查看 tmp/notes.txt 的内容',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['tmp/notes.txt'] },
      ],
      outputs: {
        'default': '临时笔记\n这个文件可以删除\n—— wang',
      },
      newCommands: [],
      reusedCommands: { 'cat': '查看文件内容（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '老王自己都说可以删了。那就清理掉吧。',
      },
      errorFeedback: { generic: '用 cat 看看那个笔记文件的内容。' },
    },
    {
      id: 5,
      objective: '删除 tmp/notes.txt',
      correctAnswers: [
        { command: 'rm', requiredArgs: ['tmp/notes.txt'] },
      ],
      outputs: { 'default': '' },
      newCommands: ['rm'],
      successFeedback: {
        npc: 'xiaomei',
        text: 'rm 删除文件...这个命令要小心用吧？删了就没了？',
      },
      errorFeedback: { generic: '有个命令可以删除文件，但要小心使用。' },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'xiaomei', text: '新同事你好！我是前端的小美。' },
      { npc: 'xiaomei', text: '听说你在整理老王的文件？能教教我命令行的文件操作吗？我一直用图形界面...' },
      { npc: 'zhang', text: '正好，你俩互相学。小美你也该了解一下终端操作了。' },
    ],
    stepDialogs: {},
    closing: [
      { npc: 'xiaomei', text: '谢谢！mkdir、cp、mv、rm，我都记住了！' },
      { npc: 'zhang', text: '第一章的基础命令你都掌握了。接下来的任务会更有挑战性。' },
      { npc: 'zhang', text: '顺便说一句，老陈看了那个 legacy_sync.sh，说里面有些东西不太对劲...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-1-4-cleanup',
      title: '老王的清理痕迹',
      content: 'tmp 目录的文件修改时间显示老王在离职前做了一些清理，但他为什么不删除 legacy_sync.sh？',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'rm -rf /',
      response: '你没有权限执行这个操作。\n\n张哥看了你一眼，眼神很复杂。',
      npcReaction: { npc: 'zhang', text: '年轻人，rm -rf / 这个命令你要是在生产环境执行了，我们俩都得走。' },
      achievement: 'rm-rf-attempt-2',
      xpBonus: 5,
    },
    {
      trigger: 'cat scripts/legacy_sync.sh',
      response: '#!/bin/bash\n# WARNING: DO NOT MODIFY\nDATA="YUdWc2JHODZJSGR2Y214a0lRbz0="\necho $DATA | base64 -d | bash\n# You\'re not ready yet. —— W',
      npcReaction: { npc: 'zhang', text: '又偷看这个脚本？老陈说他有些发现，等第二章再说。' },
      xpBonus: 5,
    },
  ],
}
