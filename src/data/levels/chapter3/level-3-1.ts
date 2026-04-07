import type { LevelConfig } from '@/types/level'

export const level3_1: LevelConfig = {
  id: '3-1',
  chapterId: 3,
  title: 'Permission Denied',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: '部署脚本权限异常 — 无法执行',
      description: '多个部署脚本报 Permission denied，文件权限被篡改，部署流水线完全中断。',
      impact: '生产环境部署阻塞，紧急修复无法上线',
      time: '09:15',
    },
    briefing: '早上刚到工位，部署流水线全线报错。脚本文件权限被改得乱七八糟，有的变成 000，有的变成 777。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/project',
  },

  skillBriefing: [
    {
      command: 'chmod',
      description: '修改文件权限 —— 控制谁能读、写、执行文件',
      syntax: 'chmod <权限> <文件名>',
      examples: [
        { cmd: 'chmod +x deploy.sh', desc: '给脚本添加执行权限' },
        { cmd: 'chmod 644 app.conf', desc: '设置为 owner 读写, 其他人只读 (rw-r--r--)' },
        { cmd: 'chmod 755 deploy.sh', desc: '设置为 owner 全权限, 其他人读+执行 (rwxr-xr-x)' },
      ],
      isNew: true,
    },
    {
      command: 'chown',
      description: '修改文件的所有者和所属组',
      syntax: 'chown <用户>:<组> <文件名>',
      examples: [
        { cmd: 'chown sre:sre deploy.sh', desc: '将文件所有者和组都改为 sre' },
        { cmd: 'chown root:root config.yml', desc: '将文件所有者和组都改为 root' },
      ],
      isNew: true,
    },
    {
      command: 'ls -la',
      description: '查看文件详细信息，包含权限列',
      syntax: 'ls -la [路径]',
      examples: [
        { cmd: 'ls -la scripts/', desc: '查看 scripts 目录下所有文件的权限详情' },
      ],
      isNew: false,
    },
    {
      command: 'find -perm',
      description: '按权限搜索文件',
      syntax: 'find <路径> -perm <权限>',
      examples: [
        { cmd: 'find . -perm 000', desc: '找出所有权限为 000（完全无权限）的文件' },
        { cmd: 'find . -perm 777', desc: '找出所有权限为 777（完全开放）的文件' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/project/': ['scripts', 'config', 'logs', 'src'],
      '/home/sre/project/scripts/': ['deploy.sh', 'rollback.sh', 'healthcheck.sh', 'backup.sh'],
      '/home/sre/project/config/': ['app.conf', 'nginx.conf', 'db.conf', '.env'],
      '/home/sre/project/logs/': ['deploy.log'],
      '/home/sre/project/src/': ['app.js', 'server.js'],
    },
    files: {
      '/home/sre/project/scripts/deploy.sh':
        '#!/bin/bash\n# Deploy script - CloudPioneer v3.2\n# Last modified by: wang (老王)\nset -e\n\necho "Starting deployment..."\ncd /opt/cloudpioneer\ngit pull origin main\nnpm install --production\npm2 restart all\necho "Deployment complete."',
      '/home/sre/project/scripts/rollback.sh':
        '#!/bin/bash\n# Rollback script\n# Last modified by: wang (老王)\nset -e\n\nVERSION=$1\necho "Rolling back to version $VERSION..."\ncd /opt/cloudpioneer\ngit checkout $VERSION\nnpm install --production\npm2 restart all',
      '/home/sre/project/scripts/healthcheck.sh':
        '#!/bin/bash\n# Health check\ncurl -sf http://localhost:3000/health || exit 1',
      '/home/sre/project/scripts/backup.sh':
        '#!/bin/bash\n# Backup script\n# Last modified by: wang (老王)\ntar -czf /backup/cloudpioneer-$(date +%Y%m%d).tar.gz /opt/cloudpioneer/data',
      '/home/sre/project/config/app.conf':
        'server.port=3000\nserver.host=0.0.0.0\nlog.level=info\ndb.host=192.168.1.200\ndb.pool.max=10\n# Modified by wang, 2023-11-28',
      '/home/sre/project/config/nginx.conf':
        'server {\n    listen 80;\n    server_name cloudpioneer.internal;\n    location / {\n        proxy_pass http://127.0.0.1:3000;\n    }\n}',
      '/home/sre/project/config/db.conf':
        'host=192.168.1.200\nport=5432\nuser=cloudpioneer\npassword=CP_db_2023!\npool_max=10\n# Last updated by wang',
      '/home/sre/project/config/.env':
        'NODE_ENV=production\nAPI_KEY=sk-cp-xxxxxxxxxxxx\nSECRET=cloudpioneer_secret_2023',
      '/home/sre/project/logs/deploy.log':
        '[2024-01-15 09:10:02] Deploy triggered by CI/CD\n[2024-01-15 09:10:03] Running deploy.sh...\n[2024-01-15 09:10:03] ERROR: Permission denied: ./scripts/deploy.sh\n[2024-01-15 09:10:03] Deploy FAILED\n[2024-01-15 09:10:05] Notifying on-call: sre-team',
    },
    metadata: {
      '/home/sre/project/scripts/deploy.sh': {
        permissions: '----------', owner: 'wang', group: 'sre',
        size: '245', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/scripts/rollback.sh': {
        permissions: '----------', owner: 'wang', group: 'sre',
        size: '198', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/scripts/healthcheck.sh': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '78', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/scripts/backup.sh': {
        permissions: '----------', owner: 'wang', group: 'sre',
        size: '130', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/config/app.conf': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '156', modified: 'Nov 28 15:30',
      },
      '/home/sre/project/config/nginx.conf': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '142', modified: 'Oct  5 10:00',
      },
      '/home/sre/project/config/db.conf': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '98', modified: 'Nov 28 15:30',
      },
      '/home/sre/project/config/.env': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '85', modified: 'Nov 28 15:30',
      },
      '/home/sre/project/logs/deploy.log': {
        permissions: '-rw-r--r--', owner: 'ci', group: 'sre',
        size: '312', modified: 'Jan 15 09:10',
      },
    },
  },

  steps: [
    {
      id: 0,
      objective: '查看 scripts/ 目录下的文件权限',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['scripts/'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['scripts'] },
        { command: 'ls', requiredFlags: ['-l', '-a'], requiredArgs: ['scripts/'] },
        { command: 'ls', requiredFlags: ['-al'], requiredArgs: ['scripts/'] },
      ],
      outputs: {
        'default': 'total 16\ndrwxr-xr-x  6 sre  sre  4096 Jan 14 03:00 .\ndrwxr-xr-x  6 sre  sre  4096 Jan 15 09:00 ..\n----------  1 wang sre   245 Jan 14 03:00 deploy.sh\n----------  1 wang sre   198 Jan 14 03:00 rollback.sh\n-rwxrwxrwx  1 wang sre    78 Jan 14 03:00 healthcheck.sh\n----------  1 wang sre   130 Jan 14 03:00 backup.sh',
      },
      reusedCommands: { 'ls': '加 -la 查看权限详情（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '看到了吗？deploy.sh、rollback.sh、backup.sh 的权限都变成了 ----------（000），完全不可访问！而 healthcheck.sh 变成了 rwxrwxrwx（777），谁都能改。权限全乱了。',
      },
      errorFeedback: {
        generic: '先用 ls -la 看看 scripts/ 目录里文件的权限情况。',
        specific: {
          'ls scripts/': '加上 -la 参数才能看到权限信息。',
        },
      },
    },
    {
      id: 1,
      objective: '给 deploy.sh 添加执行权限',
      correctAnswers: [
        { command: 'chmod', requiredArgs: ['+x', 'scripts/deploy.sh'] },
        { command: 'chmod', requiredArgs: ['+x', 'deploy.sh'] },
        { command: 'chmod', requiredArgs: ['755', 'scripts/deploy.sh'] },
        { command: 'chmod', requiredArgs: ['755', 'deploy.sh'] },
      ],
      outputs: {
        'default': '',
      },
      newCommands: ['chmod'],
      successFeedback: {
        npc: 'zhang',
        text: 'chmod +x 就是给文件加上可执行权限。脚本必须有执行权限才能运行。不过 +x 只加执行位，更严谨的做法是用数字模式。',
      },
      errorFeedback: {
        generic: '用 chmod 命令给 deploy.sh 添加执行权限。chmod +x 或 chmod 755 都可以。',
      },
    },
    {
      id: 2,
      objective: '把 app.conf 的权限设置为 644（owner 读写，其他人只读）',
      correctAnswers: [
        { command: 'chmod', requiredArgs: ['644', 'config/app.conf'] },
        { command: 'chmod', requiredArgs: ['644', 'app.conf'] },
      ],
      outputs: {
        'default': '',
      },
      reusedCommands: { 'chmod': '用数字模式精确设置权限（进阶）' },
      successFeedback: {
        npc: 'zhang',
        text: '644 是配置文件的标准权限：owner 可以读写（6=rw），组用户和其他人只读（4=r）。记住：6=rw, 5=rx, 4=r, 7=rwx。',
      },
      errorFeedback: {
        generic: '配置文件不需要执行权限，用 chmod 644 设置为 rw-r--r--。',
      },
    },
    {
      id: 3,
      objective: '再次查看 scripts/ 权限，确认修改生效',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['scripts/'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['scripts'] },
        { command: 'ls', requiredFlags: ['-l'], requiredArgs: ['scripts/'] },
        { command: 'ls', requiredFlags: ['-al'], requiredArgs: ['scripts/'] },
      ],
      outputs: {
        'default': 'total 16\ndrwxr-xr-x  6 sre  sre  4096 Jan 14 03:00 .\ndrwxr-xr-x  6 sre  sre  4096 Jan 15 09:00 ..\n-rwxr-xr-x  1 wang sre   245 Jan 15 09:20 deploy.sh\n----------  1 wang sre   198 Jan 14 03:00 rollback.sh\n-rwxrwxrwx  1 wang sre    78 Jan 14 03:00 healthcheck.sh\n----------  1 wang sre   130 Jan 14 03:00 backup.sh',
      },
      reusedCommands: { 'ls': '验证权限修改是否生效（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: 'deploy.sh 的权限恢复正常了。但注意看 owner 列 —— 这些文件的所有者都是 wang（老王）。需要改成 sre。',
      },
      errorFeedback: {
        generic: '再用 ls -la scripts/ 看一下权限有没有改好。',
      },
    },
    {
      id: 4,
      objective: '把 deploy.sh 的所有者和组改为 sre',
      correctAnswers: [
        { command: 'chown', requiredArgs: ['sre:sre', 'scripts/deploy.sh'] },
        { command: 'chown', requiredArgs: ['sre:sre', 'deploy.sh'] },
      ],
      outputs: {
        'default': '',
      },
      newCommands: ['chown'],
      successFeedback: {
        npc: 'zhang',
        text: 'chown 用来改文件的所有者。sre:sre 表示所有者和组都改成 sre。文件属于谁很重要 —— 决定了谁有 owner 级别的权限。',
      },
      errorFeedback: {
        generic: '用 chown 命令修改文件所有者。格式是 chown 用户:组 文件名。',
      },
    },
    {
      id: 5,
      objective: '在项目目录中查找所有权限为 000 的文件',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-perm', '000'] },
        { command: 'find', requiredArgs: ['.'], requiredFlags: ['-perm'], optionalFlags: ['000'] },
        { command: 'find', requiredArgs: ['/home/sre/project', '-perm', '000'] },
      ],
      outputs: {
        'default': './scripts/rollback.sh\n./scripts/backup.sh',
      },
      reusedCommands: { 'find': '用 -perm 按权限搜索文件（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '还有两个脚本权限是 000。find -perm 可以按权限精确查找，排查权限问题时非常有用。你注意到没？所有被改权限的文件，最后修改者都是 wang...',
      },
      errorFeedback: {
        generic: '用 find 命令加 -perm 参数查找特定权限的文件。',
        specific: {
          'find . -perm 777': '这是找 777 权限的，我们要找 000 权限的文件。',
        },
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '🚨 [CloudPioneer 部署系统] 部署失败：scripts/deploy.sh: Permission denied' },
      { npc: 'zhang', text: '部署全挂了！脚本文件权限被改了。赶紧看看怎么回事。' },
      { npc: 'xiaomei', text: '张哥！我的构建脚本也跑不了了！build.sh 也是 Permission denied！' },
      { npc: 'zhang', text: '先别慌，一个一个来。先看看权限被改成什么样了。' },
    ],
    stepDialogs: {
      2: [
        { npc: 'xiaomei', text: '配置文件为什么不能设 777？方便大家都能改啊。' },
        { npc: 'zhang', text: '777 意味着任何人都能读写执行，安全隐患太大了。配置文件一般用 644，脚本用 755。' },
      ],
      4: [
        { npc: 'zhang', text: '注意了，这些文件的 owner 都是 wang —— 也就是老王。' },
        { npc: 'xiaomei', text: '老王走之前改的？还是他的脚本自动改的？' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '权限暂时恢复了。但问题是 —— 谁把权限改成这样的？' },
      { npc: 'zhang', text: '所有被改的文件，最后修改时间都是 1 月 14 日凌晨 3 点，修改者都是 wang。' },
      { npc: 'xiaomei', text: '凌晨 3 点？老王那时候还在公司吗？' },
      { npc: 'zhang', text: '不太可能是手动改的。更像是某个脚本批量操作的。先记下这个线索，继续排查其他问题。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-3-1-perm-change',
      title: '批量权限变更',
      content: '所有被篡改权限的文件最后修改时间均为 1月14日凌晨 3:00，修改者为 wang。疑似自动化脚本所为。',
      triggerCommand: 'find . -perm 000',
      hidden: false,
    },
    {
      id: 'clue-3-1-owner-wang',
      title: '文件所有者异常',
      content: '部署相关的关键文件所有者全部是 wang（老王），不符合团队规范（应为 sre）。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'chmod 777 config/.env',
      response: '⚠️ 警告：.env 文件包含 API 密钥和密码，设置 777 权限会让所有人都能读取！\n这正是安全事故的根源之一。',
      npcReaction: { npc: 'zhang', text: '千万别给 .env 设 777！里面有 API 密钥，这是安全红线！' },
      xpBonus: 15,
    },
    {
      trigger: 'cat config/.env',
      response: 'NODE_ENV=production\nAPI_KEY=sk-cp-xxxxxxxxxxxx\nSECRET=cloudpioneer_secret_2023\n\n--- 生产环境的密钥... 老王也没做好密钥管理 ---',
      npcReaction: { npc: 'chen', text: '密钥明文存在 .env 里？上线三年了居然没人提过？' },
      xpBonus: 10,
    },
  ],
}
