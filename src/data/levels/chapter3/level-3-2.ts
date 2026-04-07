import type { LevelConfig } from '@/types/level'

export const level3_2: LevelConfig = {
  id: '3-2',
  chapterId: 3,
  title: 'CPU 失控',
  type: 'standard',

  scene: {
    alert: {
      level: 'P1',
      title: '服务器 CPU 100% — 用户投诉大量涌入',
      description: '监控系统告警：cloudpioneer-srv01 服务器 CPU 持续 100%，所有服务响应超时。用户投诉数量急剧上升，需要立即定位并处理失控进程。',
      impact: '全部在线用户受影响，页面加载超时，API 响应延迟超过 30 秒',
      time: '14:32',
    },
    briefing: '下午两点半，监控大屏一片红色——服务器 CPU 飙到 100%，用户端全部卡死。你需要找出是哪个进程在吃 CPU，搞清楚原因，然后干掉它。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'top',
      description: '实时查看系统资源使用和进程状态（类似任务管理器）',
      syntax: 'top',
      examples: [
        { cmd: 'top', desc: '打开实时进程监控（按 q 退出）' },
        { cmd: 'top -bn1', desc: '批处理模式输出一次快照（脚本中常用）' },
      ],
      isNew: true,
    },
    {
      command: 'ps aux',
      description: '查看当前所有进程的快照（Process Status）',
      syntax: 'ps aux',
      examples: [
        { cmd: 'ps aux', desc: '列出所有进程的详细信息' },
        { cmd: 'ps aux | grep nginx', desc: '配合 grep 过滤特定进程' },
      ],
      isNew: true,
    },
    {
      command: 'kill',
      description: '向进程发送信号（默认终止进程）',
      syntax: 'kill [信号] <PID>',
      examples: [
        { cmd: 'kill 12345', desc: '终止 PID 为 12345 的进程（发送 SIGTERM）' },
        { cmd: 'kill -9 12345', desc: '强制杀死进程（发送 SIGKILL，进程无法忽略）' },
      ],
      isNew: true,
    },
    {
      command: 'tail -f',
      description: '实时跟踪文件末尾的新增内容（follow 模式）',
      syntax: 'tail -f <文件名>',
      examples: [
        { cmd: 'tail -f app.log', desc: '实时查看日志文件的新增行' },
        { cmd: 'tail -f app.log | grep ERROR', desc: '实时过滤错误日志' },
      ],
      isNew: true,
    },
    {
      command: 'grep',
      description: '在文件或管道中搜索匹配指定模式的行',
      syntax: 'grep [选项] "模式" [文件]',
      examples: [
        { cmd: 'ps aux | grep python', desc: '从进程列表中过滤 python 相关进程' },
        { cmd: 'ps aux | grep python | grep -v grep', desc: '过滤掉 grep 自身' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat script.sh', desc: '查看脚本内容' },
      ],
      isNew: false,
    },
    {
      command: 'tail',
      description: '查看文件末尾内容',
      syntax: 'tail [-n 行数] <文件名>',
      examples: [
        { cmd: 'tail -20 app.log', desc: '查看文件最后 20 行' },
      ],
      isNew: false,
    },
    {
      command: 'ls',
      description: '列出目录中的文件和子目录',
      syntax: 'ls [选项] [路径]',
      examples: [
        { cmd: 'ls -la', desc: '显示详细列表含隐藏文件' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 模拟 CPU 失控场景：老王写的 legacy_sync.sh 因为目标数据库
  // (192.168.1.200) 连接不上进入了死循环，疯狂重试导致 CPU 100%。
  // 该脚本通过 cron 每小时执行，但这次数据库迁移后 IP 变了，
  // 脚本连不上就一直 retry，没有退出机制。
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/': ['project', 'scripts', 'logs', '.ssh'],
      '/home/sre/project/': ['src', 'config', 'logs'],
      '/home/sre/scripts/': ['legacy_sync.sh', 'healthcheck.sh', 'monitor.sh'],
      '/home/sre/logs/': ['syslog', 'app.log', 'legacy_sync.log', 'cron.log'],
      '/home/sre/project/config/': ['app.conf', 'db.conf'],
    },
    files: {
      // ---- 老王的数据同步脚本：没有超时和退出机制的死循环 ----
      '/home/sre/scripts/legacy_sync.sh':
        '#!/bin/bash\n'
        + '# legacy_sync.sh — 数据同步脚本\n'
        + '# Author: wang (老王)\n'
        + '# Last modified: 2023-12-15\n'
        + '# 说明：同步本地数据到备份数据库\n'
        + '# TODO: 加上超时机制（老王注释：下次再说吧）\n'
        + '\n'
        + 'DB_HOST="192.168.1.200"\n'
        + 'DB_PORT=5432\n'
        + 'DB_USER="sync_user"\n'
        + 'SYNC_TARGET="192.168.1.100"  # 中转服务器\n'
        + '\n'
        + 'while true; do\n'
        + '  echo "[$(date)] Attempting to connect to $DB_HOST:$DB_PORT..." >> /home/sre/logs/legacy_sync.log\n'
        + '  pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER cloudpioneer_db 2>/dev/null\n'
        + '  if [ $? -eq 0 ]; then\n'
        + '    echo "[$(date)] Sync successful" >> /home/sre/logs/legacy_sync.log\n'
        + '    # 同步到中转服务器\n'
        + '    curl -s http://$SYNC_TARGET:8080/api/receive -d @/tmp/dump.sql\n'
        + '    break\n'
        + '  else\n'
        + '    echo "[$(date)] Connection failed, retrying..." >> /home/sre/logs/legacy_sync.log\n'
        + '    # 注意：没有 sleep，没有重试次数限制，没有超时\n'
        + '    # 老王："数据库应该很快就能恢复，不用加延迟"\n'
        + '  fi\n'
        + 'done',

      '/home/sre/scripts/healthcheck.sh':
        '#!/bin/bash\n# Health check script\ncurl -sf http://localhost:3000/health || exit 1\necho "OK"',

      '/home/sre/scripts/monitor.sh':
        '#!/bin/bash\n# Simple monitoring script\n# Author: sre-team\nwhile true; do\n  cpu=$(top -bn1 | grep "Cpu(s)" | awk \'{print $2}\')\n  echo "[$(date)] CPU: $cpu%" >> /home/sre/logs/syslog\n  sleep 60\ndone',

      // ---- 同步脚本的日志：疯狂重试的记录 ----
      '/home/sre/logs/legacy_sync.log':
        '[2024-01-15 14:00:01] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:00:01] Connection failed, retrying...\n'
        + '[2024-01-15 14:00:01] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:00:01] Connection failed, retrying...\n'
        + '[2024-01-15 14:00:01] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:00:01] Connection failed, retrying...\n'
        + '[2024-01-15 14:00:02] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:00:02] Connection failed, retrying...\n'
        + '[2024-01-15 14:00:02] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:00:02] Connection failed, retrying...\n'
        + '... (每秒数百次重试，日志已达 2GB)\n'
        + '[2024-01-15 14:32:15] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:32:15] Connection failed, retrying...\n'
        + '[2024-01-15 14:32:15] Attempting to connect to 192.168.1.200:5432...\n'
        + '[2024-01-15 14:32:15] Connection failed, retrying...',

      '/home/sre/logs/syslog':
        '[2024-01-15 13:58:00] CPU: 12%\n'
        + '[2024-01-15 13:59:00] CPU: 15%\n'
        + '[2024-01-15 14:00:00] CPU: 45%\n'
        + '[2024-01-15 14:01:00] CPU: 78%\n'
        + '[2024-01-15 14:02:00] CPU: 95%\n'
        + '[2024-01-15 14:03:00] CPU: 99%\n'
        + '[2024-01-15 14:05:00] CPU: 100%\n'
        + '[2024-01-15 14:10:00] CPU: 100%\n'
        + '[2024-01-15 14:15:00] CPU: 100%\n'
        + '[2024-01-15 14:20:00] CPU: 100%\n'
        + '[2024-01-15 14:25:00] CPU: 100%\n'
        + '[2024-01-15 14:30:00] CPU: 100%',

      '/home/sre/logs/app.log':
        '[2024-01-15 14:00:05] INFO  Application running normally\n'
        + '[2024-01-15 14:01:30] WARN  Response time degraded: avg 2500ms (threshold: 500ms)\n'
        + '[2024-01-15 14:02:00] WARN  Response time degraded: avg 5800ms\n'
        + '[2024-01-15 14:03:00] ERROR Request timeout: GET /api/users (30000ms)\n'
        + '[2024-01-15 14:03:01] ERROR Request timeout: POST /api/orders (30000ms)\n'
        + '[2024-01-15 14:05:00] ERROR Multiple request timeouts detected\n'
        + '[2024-01-15 14:10:00] WARN  Health check failing: connection pool exhausted\n'
        + '[2024-01-15 14:15:00] ERROR Service degraded: 95% of requests timing out\n'
        + '[2024-01-15 14:32:00] ALERT P1 triggered: SERVER_CPU_CRITICAL',

      '/home/sre/logs/cron.log':
        '[2024-01-15 13:00:00] CRON: Running /home/sre/scripts/legacy_sync.sh (scheduled by wang)\n'
        + '[2024-01-15 13:00:00] CRON: Job started, PID 28491\n'
        + '[2024-01-15 14:00:01] CRON: Running /home/sre/scripts/legacy_sync.sh (scheduled by wang)\n'
        + '[2024-01-15 14:00:01] CRON: Job started, PID 31247\n'
        + '# 注意：13:00 的任务从未正常退出，14:00 又启动了一个新的实例\n'
        + '# 两个 legacy_sync.sh 同时在跑！',

      '/home/sre/project/config/app.conf':
        'server.port=3000\nserver.host=0.0.0.0\nlog.level=info\ndb.host=192.168.1.201\ndb.pool.max=10\n# DB migrated from 192.168.1.200 to 192.168.1.201 on Jan 14',

      '/home/sre/project/config/db.conf':
        '# Database configuration\n'
        + '# Updated: 2024-01-14 (database migration)\n'
        + 'host=192.168.1.201  # NEW address after migration\n'
        + '# OLD: host=192.168.1.200\n'
        + 'port=5432\n'
        + 'user=cloudpioneer\n'
        + 'password=CP_db_2024!\n'
        + 'pool_max=20',
    },

    metadata: {
      '/home/sre/scripts/legacy_sync.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '620', modified: 'Dec 15 18:30',
      },
      '/home/sre/scripts/healthcheck.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '82', modified: 'Jan  5 10:00',
      },
      '/home/sre/scripts/monitor.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '185', modified: 'Jan  5 10:00',
      },
      '/home/sre/logs/legacy_sync.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '2.1G', modified: 'Jan 15 14:32',
      },
      '/home/sre/logs/syslog': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '4.8K', modified: 'Jan 15 14:30',
      },
      '/home/sre/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '12K', modified: 'Jan 15 14:32',
      },
      '/home/sre/logs/cron.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '580', modified: 'Jan 15 14:00',
      },
      '/home/sre/project/config/app.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '148', modified: 'Jan 14 22:00',
      },
      '/home/sre/project/config/db.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '195', modified: 'Jan 14 22:00',
      },
    },
  },

  // ============================================================
  // 步骤流程：
  // 0. top 查看系统资源 → 发现 CPU 100%，legacy_sync.sh 占大头
  // 1. ps aux 查看所有进程
  // 2. ps aux | grep legacy_sync 过滤 → 发现两个实例
  // 3. cat legacy_sync.sh 查看脚本内容 → 发现死循环设计
  // 4. kill 31247 终止失控进程
  // 5. tail -f logs/app.log | grep -v timeout 验证恢复
  // ============================================================
  steps: [
    // --- 步骤 0: top 查看系统资源概况 (NEW) ---
    {
      id: 0,
      objective: '用 top 查看当前系统资源使用情况，找出占用 CPU 最高的进程',
      correctAnswers: [
        { command: 'top' },
        { command: 'top', requiredFlags: ['-bn1'] },
      ],
      outputs: {
        'default':
          'top - 14:32:45 up 128 days,  3:22,  2 users,  load average: 8.72, 7.95, 5.31\n'
          + 'Tasks: 142 total,   3 running, 138 sleeping,   0 stopped,   1 zombie\n'
          + '%Cpu(s): 99.7 us,  0.2 sy,  0.0 ni,  0.0 id,  0.0 wa,  0.0 hi,  0.1 si\n'
          + 'MiB Mem :   7856.2 total,    234.5 free,   6891.3 used,    730.4 buff/cache\n'
          + 'MiB Swap:   2048.0 total,   1024.0 free,   1024.0 used.    612.8 avail Mem\n'
          + '\n'
          + '  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n'
          + '31247 wang      20   0   45672  12340   3456 R  89.3   0.2  32:15.82 bash legacy_sync.sh\n'
          + '28491 wang      20   0   44128  11280   3200 R   9.8   0.1  95:42.17 bash legacy_sync.sh\n'
          + ' 1024 app       20   0  985432 245120  18432 S   0.3   3.1   8:22.05 node server.js\n'
          + '  892 root      20   0  162344  12456   8720 S   0.1   0.2   2:15.33 sshd\n'
          + ' 1180 sre       20   0   42320   8540   3120 S   0.0   0.1   0:45.12 bash monitor.sh\n'
          + '    1 root      20   0  169340  13200   8448 S   0.0   0.2   3:28.90 systemd',
      },
      newCommands: ['top'],
      successFeedback: {
        npc: 'zhang',
        text: '看到了吗？CPU 99.7%！load average 8.72 都爆表了。PID 31247 和 28491 这两个进程吃掉了 99% 的 CPU——都是 legacy_sync.sh！老王写的同步脚本居然同时跑了两个实例！',
      },
      errorFeedback: {
        generic: '用 top 命令查看系统资源使用情况和进程列表。',
      },
    },

    // --- 步骤 1: ps aux 查看所有进程 (NEW) ---
    {
      id: 1,
      objective: '用 ps aux 查看所有进程的完整列表',
      correctAnswers: [
        { command: 'ps', requiredArgs: ['aux'] },
      ],
      outputs: {
        'default':
          'USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n'
          + 'root         1  0.0  0.2 169340 13200 ?        Ss   Jan14   3:28 /sbin/init\n'
          + 'root       456  0.0  0.1  72840  6120 ?        Ss   Jan14   0:15 /usr/sbin/cron\n'
          + 'root       892  0.1  0.2 162344 12456 ?        Ss   Jan14   2:15 sshd: /usr/sbin/sshd\n'
          + 'app       1024  0.3  3.1 985432 245120 ?       Sl   Jan14   8:22 node /opt/cloudpioneer/server.js\n'
          + 'sre       1180  0.0  0.1  42320  8540 ?        S    Jan14   0:45 bash /home/sre/scripts/monitor.sh\n'
          + 'postgres  1350  0.0  1.2 389200 95600 ?        Ss   Jan14   1:30 /usr/lib/postgresql/14/bin/postgres\n'
          + 'wang     28491  9.8  0.1  44128 11280 ?        R    13:00  95:42 bash /home/sre/scripts/legacy_sync.sh\n'
          + 'wang     31247 89.3  0.2  45672 12340 ?        R    14:00  32:15 bash /home/sre/scripts/legacy_sync.sh\n'
          + 'sre      32001  0.0  0.0  21540  4356 pts/0    Ss   14:30   0:00 -bash\n'
          + 'sre      32150  0.0  0.0  37248  3420 pts/0    R+   14:32   0:00 ps aux',
      },
      newCommands: ['ps'],
      successFeedback: {
        npc: 'zhang',
        text: 'ps aux 列出了所有进程。注意看 %CPU 列——28491 占了 9.8%，31247 占了 89.3%！两个都是 wang 用户跑的 legacy_sync.sh。STAT 列 R 表示正在运行。用管道 + grep 可以更精确地筛选。',
      },
      errorFeedback: {
        generic: '用 ps aux 查看所有进程。a = 所有用户，u = 详细格式，x = 包含没有终端的进程。',
      },
    },

    // --- 步骤 2: ps aux | grep legacy_sync（管道过滤）---
    {
      id: 2,
      objective: '用 ps aux | grep 过滤出 legacy_sync 相关的进程',
      correctAnswers: [
        // 基础版本
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['legacy_sync'] } },
        // 加上 grep -v grep 的进阶版本
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['legacy_sync'], pipeNext: { command: 'grep', requiredFlags: ['-v'], requiredArgs: ['grep'] } } },
      ],
      outputs: {
        'default':
          'wang     28491  9.8  0.1  44128 11280 ?        R    13:00  95:42 bash /home/sre/scripts/legacy_sync.sh\n'
          + 'wang     31247 89.3  0.2  45672 12340 ?        R    14:00  32:15 bash /home/sre/scripts/legacy_sync.sh\n'
          + 'sre      32155  0.0  0.0  16420  1088 pts/0    S+   14:32   0:00 grep legacy_sync',
        'ps aux | grep legacy_sync | grep -v grep':
          'wang     28491  9.8  0.1  44128 11280 ?        R    13:00  95:42 bash /home/sre/scripts/legacy_sync.sh\n'
          + 'wang     31247 89.3  0.2  45672 12340 ?        R    14:00  32:15 bash /home/sre/scripts/legacy_sync.sh',
      },
      reusedCommands: { 'grep': '配合 ps aux 管道过滤进程（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '两个 legacy_sync.sh 进程！PID 28491 是 13:00 启动的，31247 是 14:00 启动的——都是 cron 定时任务触发的。13 点那个跑了快两个小时还没结束，14 点又启动了一个新的！看看这个脚本到底写了什么。',
      },
      errorFeedback: {
        generic: '用管道 | 把 ps aux 的输出传给 grep，过滤特定进程。试试 ps aux | grep legacy_sync',
        specific: {
          'grep legacy_sync': 'grep 需要从 ps aux 的输出中搜索。用管道连接：ps aux | grep legacy_sync',
        },
      },
    },

    // --- 步骤 3: cat 查看脚本内容 (REUSED) ---
    {
      id: 3,
      objective: '查看 legacy_sync.sh 脚本的内容，找出问题原因',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['scripts/legacy_sync.sh'] },
        { command: 'cat', requiredArgs: ['/home/sre/scripts/legacy_sync.sh'] },
      ],
      outputs: {
        'default':
          '#!/bin/bash\n'
          + '# legacy_sync.sh — 数据同步脚本\n'
          + '# Author: wang (老王)\n'
          + '# Last modified: 2023-12-15\n'
          + '# 说明：同步本地数据到备份数据库\n'
          + '# TODO: 加上超时机制（老王注释：下次再说吧）\n'
          + '\n'
          + 'DB_HOST="192.168.1.200"\n'
          + 'DB_PORT=5432\n'
          + 'DB_USER="sync_user"\n'
          + 'SYNC_TARGET="192.168.1.100"  # 中转服务器\n'
          + '\n'
          + 'while true; do\n'
          + '  echo "[$(date)] Attempting to connect to $DB_HOST:$DB_PORT..." >> /home/sre/logs/legacy_sync.log\n'
          + '  pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER cloudpioneer_db 2>/dev/null\n'
          + '  if [ $? -eq 0 ]; then\n'
          + '    echo "[$(date)] Sync successful" >> /home/sre/logs/legacy_sync.log\n'
          + '    # 同步到中转服务器\n'
          + '    curl -s http://$SYNC_TARGET:8080/api/receive -d @/tmp/dump.sql\n'
          + '    break\n'
          + '  else\n'
          + '    echo "[$(date)] Connection failed, retrying..." >> /home/sre/logs/legacy_sync.log\n'
          + '    # 注意：没有 sleep，没有重试次数限制，没有超时\n'
          + '    # 老王："数据库应该很快就能恢复，不用加延迟"\n'
          + '  fi\n'
          + 'done',
      },
      reusedCommands: { 'cat': '查看脚本文件内容（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '找到原因了！while true 加上失败后直接重试——没有 sleep、没有重试上限、没有超时机制。数据库地址还是旧的 192.168.1.200，昨天数据库已经迁移到 192.168.1.201 了！连不上就疯狂循环，每秒钟重试几百次，CPU 不炸才怪。还有……你注意到 SYNC_TARGET 是 192.168.1.100 吗？就是上次那个幽灵服务器。',
      },
      errorFeedback: {
        generic: '用 cat 查看脚本文件的内容。试试 cat scripts/legacy_sync.sh',
      },
    },

    // --- 步骤 4: kill 终止失控进程 (NEW) ---
    {
      id: 4,
      objective: '终止占用 CPU 最高的失控进程（PID 31247）',
      correctAnswers: [
        { command: 'kill', requiredArgs: ['31247'] },
        { command: 'kill', requiredArgs: ['-9', '31247'] },
        { command: 'kill', requiredArgs: ['-SIGTERM', '31247'] },
        { command: 'kill', requiredArgs: ['-SIGKILL', '31247'] },
        { command: 'kill', requiredArgs: ['-15', '31247'] },
      ],
      bonusAnswers: [
        // 同时杀掉两个进程
        { command: 'kill', requiredArgs: ['28491', '31247'] },
        { command: 'kill', requiredArgs: ['31247', '28491'] },
        { command: 'kill', requiredArgs: ['-9', '28491', '31247'] },
      ],
      outputs: {
        'default': '',
        'kill 28491 31247': '',
        'kill -9 28491 31247': '',
        'kill 31247 28491': '',
      },
      newCommands: ['kill'],
      successFeedback: {
        npc: 'zhang',
        text: '进程已终止！kill 默认发送 SIGTERM（信号 15），让进程优雅退出。如果进程不响应，就用 kill -9 强制杀死——SIGKILL 信号进程无法忽略。记住：先试 kill，不行再 kill -9。另一个进程 28491 也别忘了处理。',
      },
      errorFeedback: {
        generic: '用 kill 命令加上进程 PID 来终止进程。格式：kill <PID>。刚才 top 和 ps 显示占 CPU 最高的是 PID 31247。',
        specific: {
          'kill legacy_sync.sh': 'kill 命令需要 PID（进程号），不是文件名。从 ps aux 的输出中找到 PID。占 CPU 最高的是 PID 31247。',
          'kill -9': 'kill -9 后面需要跟 PID。试试 kill -9 31247',
        },
      },
    },

    // --- 步骤 5: tail -f + grep 验证恢复 (NEW) ---
    {
      id: 5,
      objective: '用 tail -f 实时查看应用日志，确认服务是否恢复正常',
      correctAnswers: [
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['logs/app.log'] },
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['/home/sre/logs/app.log'] },
        // 带 grep 过滤的版本
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['logs/app.log'], pipeNext: { command: 'grep', requiredArgs: ['INFO'] } },
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['logs/app.log'], pipeNext: { command: 'grep', requiredArgs: ['timeout'] } },
      ],
      outputs: {
        'default':
          '[2024-01-15 14:33:01] INFO  CPU usage dropping: 45%\n'
          + '[2024-01-15 14:33:05] INFO  Response time improving: avg 800ms\n'
          + '[2024-01-15 14:33:10] INFO  Health check passed\n'
          + '[2024-01-15 14:33:30] INFO  Response time normal: avg 120ms\n'
          + '[2024-01-15 14:33:45] INFO  All services operational\n'
          + '[2024-01-15 14:34:00] INFO  CPU usage stable: 12%\n'
          + '^C (Ctrl+C to exit tail -f)',
      },
      newCommands: ['tail -f'],
      successFeedback: {
        npc: 'zhang',
        text: 'CPU 降回 12%，响应时间恢复正常！tail -f 的 -f 是 follow，实时跟踪文件新增内容——监控日志时的神器。配合 grep 可以只看你关心的关键字，比如 tail -f app.log | grep ERROR。',
      },
      errorFeedback: {
        generic: '用 tail -f 实时查看日志文件。试试 tail -f logs/app.log 来确认服务是否恢复。',
        specific: {
          'tail logs/app.log': '加上 -f 参数才能实时跟踪。tail -f logs/app.log 会持续显示新增的日志行。',
          'cat logs/app.log': 'cat 是一次性查看全部内容。用 tail -f 可以实时跟踪日志变化。',
        },
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 监控] P1 告警：cloudpioneer-srv01 CPU 使用率 100%，持续时间 32 分钟。load average: 8.72。用户投诉数：47。' },
      { npc: 'zhang', text: '服务器卡成 PPT 了！用户都在投诉！赶紧上去看看是什么进程在吃 CPU！' },
      { npc: 'xiaomei', text: '张哥，用户说页面转圈转了一分钟都打不开……' },
      { npc: 'zhang', text: '先用 top 看一眼系统状态，找到罪魁祸首！' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: 'top 是实时监控，像仪表盘一样不停刷新。ps aux 是拍一张快照——适合配合 grep 搜索特定进程。两个命令各有用处。' },
      ],
      2: [
        { npc: 'xiaomei', text: '输出里那行 grep legacy_sync 也出来了，是正常的吗？' },
        { npc: 'zhang', text: '好问题！grep 命令本身也会出现在进程列表里，因为你执行它的时候它也是一个进程。可以用 grep -v grep 把它过滤掉——这是一个经典技巧。' },
      ],
      3: [
        { npc: 'chen', text: 'while true 加上没有 sleep 的重试……老王这段代码写得太危险了。数据库连不上就无限循环，纯粹在烧 CPU。' },
        { npc: 'zhang', text: '注意看脚本里的 SYNC_TARGET——192.168.1.100，就是上次我们查出来的那台幽灵服务器。老王的脚本在往那台机器发数据。' },
      ],
      4: [
        { npc: 'zhang', text: '杀进程就像踩刹车。kill 默认发 SIGTERM，像是跟进程说"请你退出"。kill -9 发 SIGKILL，是直接拔电源——进程没有机会做任何清理工作。所以能用 kill 就别用 kill -9。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '服务恢复了。根本原因是：昨天数据库从 192.168.1.200 迁移到了 192.168.1.201，但老王的 legacy_sync.sh 还在连旧地址。连不上就死循环重试，而且 cron 每小时还会启动新实例——两个实例同时空转，CPU 直接炸了。' },
      { npc: 'chen', text: '更值得注意的是脚本里的 SYNC_TARGET 变量——192.168.1.100。这个脚本连上数据库后，会把数据 dump 发送到那台幽灵服务器。' },
      { npc: 'xiaomei', text: '等等，老王的脚本是在把我们的数据库……往那个没人知道用途的服务器上同步？' },
      { npc: 'chen', text: '是的。而且这个脚本一直在跑——只是今天因为数据库迁移连不上了才暴露出来。之前它可能已经同步了很多数据过去了。' },
      { npc: 'zhang', text: '这件事越查越深。先把 cron 里的定时任务关掉，回头还得查清楚 192.168.1.100 那台机器到底存了什么。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-3-2-sync-target',
      title: '同步目标暴露',
      content: 'legacy_sync.sh 脚本中的 SYNC_TARGET 变量指向 192.168.1.100（幽灵服务器）。脚本的设计是将数据库 dump 发送到该服务器的 8080 端口 /api/receive 接口。这与 2-3 中发现的 192.168.1.100 高频访问 /api/data/export 形成了完整的数据通道。',
      triggerCommand: 'cat scripts/legacy_sync.sh',
      hidden: false,
    },
    {
      id: 'clue-3-2-db-migration',
      title: '数据库迁移触发事故',
      content: '数据库于 1月14日从 192.168.1.200 迁移至 192.168.1.201，但老王的同步脚本硬编码了旧地址。迁移通知可能没有传达到已经离职的老王——也说明这个脚本一直游离于正常运维流程之外。',
      hidden: false,
    },
    {
      id: 'clue-3-2-cron-persistence',
      title: '持久化定时任务',
      content: 'cron.log 显示 legacy_sync.sh 被配置为每小时执行一次，以 wang 用户身份运行。即使老王已经离职，这个定时任务仍在持续运行。上一个实例未退出时，新实例又会启动，导致资源叠加消耗。',
      triggerCommand: 'cat logs/cron.log',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat logs/cron.log',
      response:
        '[2024-01-15 13:00:00] CRON: Running /home/sre/scripts/legacy_sync.sh (scheduled by wang)\n'
        + '[2024-01-15 13:00:00] CRON: Job started, PID 28491\n'
        + '[2024-01-15 14:00:01] CRON: Running /home/sre/scripts/legacy_sync.sh (scheduled by wang)\n'
        + '[2024-01-15 14:00:01] CRON: Job started, PID 31247\n'
        + '# 注意：13:00 的任务从未正常退出，14:00 又启动了一个新的实例\n'
        + '# 两个 legacy_sync.sh 同时在跑！\n'
        + '\n--- cron 定时任务还在！老王虽然走了，但他的 crontab 还活着... ---',
      npcReaction: {
        npc: 'chen',
        text: '你翻到 cron 日志了？13 点那个实例跑了快两小时还没退出，14 点又启动了新的。如果不修复，15 点还会再来一个——三个实例同时死循环，那就真的要炸了。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat project/config/db.conf',
      response:
        '# Database configuration\n'
        + '# Updated: 2024-01-14 (database migration)\n'
        + 'host=192.168.1.201  # NEW address after migration\n'
        + '# OLD: host=192.168.1.200\n'
        + 'port=5432\n'
        + 'user=cloudpioneer\n'
        + 'password=CP_db_2024!\n'
        + 'pool_max=20\n'
        + '\n--- 新的数据库地址是 .201，但老王的脚本里硬编码了 .200 ---',
      npcReaction: {
        npc: 'zhang',
        text: '看到了吗？数据库配置文件已经更新到 192.168.1.201 了，但老王的脚本不读配置文件，自己硬编码了 192.168.1.200。这就是不遵守规范的代价。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'kill -9 28491',
      response: '进程 28491 已被强制终止。\n\n--- 两个失控进程都清理干净了！不过 kill -9 是最后手段哦 ---',
      npcReaction: {
        npc: 'zhang',
        text: '好，两个都杀掉了。不过记住，生产环境尽量先用 kill（SIGTERM），给进程一个优雅退出的机会。kill -9 是核弹级操作——进程来不及关闭文件句柄、释放锁、写日志，可能会留下脏数据。',
      },
      achievement: 'double-kill',
      xpBonus: 20,
    },
  ],
}
