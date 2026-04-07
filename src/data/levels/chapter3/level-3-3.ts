import type { LevelConfig } from '@/types/level'

export const level3_3: LevelConfig = {
  id: '3-3',
  chapterId: 3,
  title: '后台任务失踪',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: '数据同步后台任务中断 — 需要稳定运行',
      description: '在上一关清理了失控的 legacy_sync.sh 后，团队需要重新启动一个经过修复的数据同步任务。但这次需要让它在后台稳定运行，即使终端断开也不能中断。',
      impact: '数据同步中断超过 4 小时，备份数据库与生产库数据不一致',
      time: '16:45',
    },
    briefing: '失控进程处理完了，但数据同步本身是必要的业务流程——只是不能再用老王那种野蛮的方式跑了。老陈修复了脚本加上了超时和重试限制，现在需要你用正确的方式把它在后台稳定运行起来。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: '&',
      description: '在命令末尾加 & 符号，让命令在后台运行',
      syntax: '<命令> &',
      examples: [
        { cmd: './sync.sh &', desc: '在后台运行脚本' },
        { cmd: 'python3 server.py &', desc: '后台启动 Python 服务' },
      ],
      isNew: true,
    },
    {
      command: 'jobs',
      description: '查看当前终端的后台任务列表',
      syntax: 'jobs',
      examples: [
        { cmd: 'jobs', desc: '列出所有后台任务及其状态' },
        { cmd: 'jobs -l', desc: '同时显示任务的 PID' },
      ],
      isNew: true,
    },
    {
      command: 'bg / fg',
      description: 'bg 将挂起的任务放到后台继续运行，fg 将后台任务调回前台',
      syntax: 'bg [%任务号] / fg [%任务号]',
      examples: [
        { cmd: 'bg %1', desc: '将 1 号任务放到后台继续运行' },
        { cmd: 'fg %1', desc: '将 1 号任务调回前台' },
      ],
      isNew: true,
    },
    {
      command: 'nohup',
      description: '让命令不受终端挂断信号（SIGHUP）影响，终端关闭后任务仍继续运行',
      syntax: 'nohup <命令> &',
      examples: [
        { cmd: 'nohup ./sync.sh &', desc: '后台运行脚本，终端关闭后也不会停止' },
        { cmd: 'nohup python3 app.py > app.log 2>&1 &', desc: '后台运行并重定向输出到日志' },
      ],
      isNew: true,
    },
    {
      command: 'ps aux | grep',
      description: '从进程列表中过滤特定进程',
      syntax: 'ps aux | grep <关键字>',
      examples: [
        { cmd: 'ps aux | grep sync', desc: '查找包含 sync 关键字的进程' },
      ],
      isNew: false,
    },
    {
      command: 'tail -f',
      description: '实时跟踪文件末尾的新增内容',
      syntax: 'tail -f <文件名>',
      examples: [
        { cmd: 'tail -f nohup.out', desc: '实时查看 nohup 的输出日志' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat nohup.out', desc: '查看 nohup 输出内容' },
      ],
      isNew: false,
    },
    {
      command: 'echo >>',
      description: '追加内容到文件（不覆盖原有内容）',
      syntax: 'echo "内容" >> <文件名>',
      examples: [
        { cmd: 'echo "task started" >> ops.log', desc: '在日志文件末尾追加一行记录' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：修复后的同步脚本 sync_fixed.sh（老陈修改版）需要在后台
  // 稳定运行。通过这个场景教学后台任务管理：&、jobs、bg/fg、nohup。
  // 关键线索：nohup.out 中发现同步任务持续在往 192.168.1.100 发数据。
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/': ['project', 'scripts', 'logs', '.ssh'],
      '/home/sre/project/': ['scripts', 'config', 'logs', 'src', 'ops'],
      '/home/sre/project/scripts/': ['sync_fixed.sh', 'healthcheck.sh', 'cleanup.sh'],
      '/home/sre/project/config/': ['app.conf', 'db.conf', 'sync.conf'],
      '/home/sre/project/logs/': ['app.log', 'sync.log'],
      '/home/sre/project/ops/': ['runbook.md', 'ops.log'],
    },
    files: {
      // ---- 老陈修复后的同步脚本：加了超时、重试限制和 sleep ----
      '/home/sre/project/scripts/sync_fixed.sh':
        '#!/bin/bash\n'
        + '# sync_fixed.sh — 修复版数据同步脚本\n'
        + '# Author: chen (老陈) based on wang\'s legacy_sync.sh\n'
        + '# Modified: 2024-01-15\n'
        + '# 修复内容：\n'
        + '#   1. 读取配置文件而非硬编码\n'
        + '#   2. 加入重试次数限制（最多 5 次）\n'
        + '#   3. 每次重试 sleep 30 秒\n'
        + '#   4. 加入超时机制（timeout 300s）\n'
        + '#   5. 保留原有的同步目标（待确认后再修改）\n'
        + '\n'
        + 'source /home/sre/project/config/sync.conf\n'
        + 'MAX_RETRY=5\n'
        + 'RETRY_INTERVAL=30\n'
        + 'TIMEOUT=300\n'
        + '\n'
        + 'for i in $(seq 1 $MAX_RETRY); do\n'
        + '  echo "[$(date)] Attempt $i/$MAX_RETRY: connecting to $DB_HOST:$DB_PORT..."\n'
        + '  timeout $TIMEOUT pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME > /tmp/dump.sql 2>/dev/null\n'
        + '  if [ $? -eq 0 ]; then\n'
        + '    echo "[$(date)] Dump successful, syncing to $SYNC_TARGET..."\n'
        + '    curl -s --connect-timeout 30 http://$SYNC_TARGET:8080/api/receive -d @/tmp/dump.sql\n'
        + '    echo "[$(date)] Sync complete."\n'
        + '    exit 0\n'
        + '  else\n'
        + '    echo "[$(date)] Connection failed, waiting ${RETRY_INTERVAL}s before retry..."\n'
        + '    sleep $RETRY_INTERVAL\n'
        + '  fi\n'
        + 'done\n'
        + 'echo "[$(date)] ERROR: All $MAX_RETRY attempts failed. Giving up."\n'
        + 'exit 1',

      '/home/sre/project/scripts/healthcheck.sh':
        '#!/bin/bash\n# Health check\ncurl -sf http://localhost:3000/health || exit 1\necho "Health check passed at $(date)"',

      '/home/sre/project/scripts/cleanup.sh':
        '#!/bin/bash\n# Cleanup temp files older than 7 days\nfind /tmp -name "dump*.sql" -mtime +7 -delete\necho "[$(date)] Cleanup complete"',

      // ---- 同步配置文件 ----
      '/home/sre/project/config/sync.conf':
        '# Sync configuration\n'
        + '# WARNING: SYNC_TARGET 仍指向 192.168.1.100（待安全团队审查后修改）\n'
        + 'DB_HOST="192.168.1.201"\n'
        + 'DB_PORT=5432\n'
        + 'DB_USER="sync_user"\n'
        + 'DB_NAME="cloudpioneer_db"\n'
        + 'SYNC_TARGET="192.168.1.100"  # TODO: 待确认此目标的合法性',

      '/home/sre/project/config/app.conf':
        'server.port=3000\nserver.host=0.0.0.0\nlog.level=info\ndb.host=192.168.1.201\ndb.pool.max=20',

      '/home/sre/project/config/db.conf':
        'host=192.168.1.201\nport=5432\nuser=cloudpioneer\npassword=CP_db_2024!\npool_max=20',

      '/home/sre/project/logs/app.log':
        '[2024-01-15 16:30:00] INFO  Application running normally, CPU: 12%\n'
        + '[2024-01-15 16:35:00] INFO  Health check passed\n'
        + '[2024-01-15 16:40:00] INFO  All services operational\n'
        + '[2024-01-15 16:45:00] INFO  Sync task requested by ops team',

      '/home/sre/project/logs/sync.log':
        '# Historical sync records\n'
        + '[2024-01-14 02:00:00] Sync completed successfully (legacy_sync.sh)\n'
        + '[2024-01-14 03:00:00] Sync completed successfully (legacy_sync.sh)\n'
        + '# 注意：01-14 凌晨 3 点之后同步脚本同时修改了大量文件权限（见 3-1 线索）\n'
        + '[2024-01-15 13:00:00] Sync started but never completed (CPU incident)',

      '/home/sre/project/ops/runbook.md':
        '# SRE Runbook\n\n'
        + '## 数据同步任务\n'
        + '1. 确认数据库可连接\n'
        + '2. 使用 nohup 在后台运行同步脚本\n'
        + '3. 检查 nohup.out 确认输出正常\n'
        + '4. 记录操作到 ops.log\n\n'
        + '## 注意事项\n'
        + '- 不要直接在前台运行长时间任务，终端断开任务就死了\n'
        + '- 使用 nohup 确保任务不受 SIGHUP 影响\n'
        + '- 老王以前都是直接 ./script.sh & 就完事了，但这样终端关了任务也会停\n',

      '/home/sre/project/ops/ops.log':
        '[2024-01-15 14:32] sre: killed legacy_sync.sh (PID 28491, 31247) - CPU incident\n'
        + '[2024-01-15 14:35] sre: CPU usage back to normal\n'
        + '[2024-01-15 16:40] chen: sync_fixed.sh ready for deployment',

      // ---- nohup.out：运行后才会出现的文件 ----
      // 这个文件在 nohup 步骤后作为输出显示
    },

    metadata: {
      '/home/sre/project/scripts/sync_fixed.sh': {
        permissions: '-rwxr-xr-x', owner: 'chen', group: 'sre',
        size: '780', modified: 'Jan 15 16:40',
      },
      '/home/sre/project/scripts/healthcheck.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '95', modified: 'Jan  5 10:00',
      },
      '/home/sre/project/scripts/cleanup.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '110', modified: 'Jan 10 09:00',
      },
      '/home/sre/project/config/sync.conf': {
        permissions: '-rw-r--r--', owner: 'chen', group: 'sre',
        size: '245', modified: 'Jan 15 16:40',
      },
      '/home/sre/project/config/app.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '98', modified: 'Jan 14 22:00',
      },
      '/home/sre/project/config/db.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '85', modified: 'Jan 14 22:00',
      },
      '/home/sre/project/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '8.5K', modified: 'Jan 15 16:45',
      },
      '/home/sre/project/logs/sync.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '420', modified: 'Jan 15 13:00',
      },
      '/home/sre/project/ops/runbook.md': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '560', modified: 'Jan 10 09:00',
      },
      '/home/sre/project/ops/ops.log': {
        permissions: '-rw-rw-r--', owner: 'sre', group: 'sre',
        size: '280', modified: 'Jan 15 16:40',
      },
    },
  },

  // ============================================================
  // 步骤流程（教学关 — 循序渐进学习后台任务管理）：
  // 0. ps aux | grep sync 确认没有残留进程
  // 1. ./project/scripts/sync_fixed.sh & 用 & 后台运行
  // 2. jobs 查看后台任务
  // 3. fg %1 调回前台 → 再 Ctrl+Z 挂起 → bg %1 恢复后台
  //    (简化为 fg 操作)
  // 4. nohup ./project/scripts/sync_fixed.sh & 用 nohup 稳定运行
  // 5. cat nohup.out 查看输出 → 发现往 192.168.1.100 发数据
  // 6. tail -f nohup.out | grep "Sync" 确认同步状态
  // 7. echo >> ops_manual.txt 记录操作
  // ============================================================
  steps: [
    // --- 步骤 0: ps aux | grep 确认没有残留进程 (REUSED) ---
    {
      id: 0,
      objective: '先确认没有之前的同步进程残留',
      correctAnswers: [
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['sync'] } },
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['legacy_sync'] } },
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['sync'], pipeNext: { command: 'grep', requiredFlags: ['-v'], requiredArgs: ['grep'] } } },
      ],
      outputs: {
        'default':
          'sre      33210  0.0  0.0  16420  1088 pts/0    S+   16:45   0:00 grep sync',
        'ps aux | grep sync | grep -v grep':
          '(no output — 没有找到任何同步进程)',
        'ps aux | grep legacy_sync':
          'sre      33210  0.0  0.0  16420  1088 pts/0    S+   16:45   0:00 grep legacy_sync',
        'ps aux | grep legacy_sync | grep -v grep':
          '(no output — 没有找到任何同步进程)',
      },
      reusedCommands: { 'ps aux | grep': '检查特定进程是否存在（复用）' },
      successFeedback: {
        npc: 'chen',
        text: '很好，之前的失控进程都清理干净了。现在可以安全地启动修复后的同步脚本了。先试试最基础的后台运行方式。',
      },
      errorFeedback: {
        generic: '用 ps aux | grep sync 确认没有之前的同步进程还在跑。',
      },
    },

    // --- 步骤 1: 用 & 在后台运行脚本 (NEW) ---
    {
      id: 1,
      objective: '用 & 符号在后台运行 sync_fixed.sh',
      correctAnswers: [
        { command: './project/scripts/sync_fixed.sh', fullPattern: /\.\/project\/scripts\/sync_fixed\.sh\s+&/ },
        { command: 'bash', fullPattern: /bash\s+project\/scripts\/sync_fixed\.sh\s+&/ },
        { command: 'project/scripts/sync_fixed.sh', fullPattern: /project\/scripts\/sync_fixed\.sh\s+&/ },
      ],
      outputs: {
        'default': '[1] 33450\n$ [2024-01-15 16:46:01] Attempt 1/5: connecting to 192.168.1.201:5432...',
      },
      newCommands: ['&'],
      successFeedback: {
        npc: 'chen',
        text: '脚本已经在后台运行了！[1] 是任务编号，33450 是 PID。注意：& 只是让命令在当前终端的后台运行——如果你关闭这个终端（SSH 断开），任务还是会被杀掉。用 jobs 命令可以查看后台任务的状态。',
      },
      errorFeedback: {
        generic: '在命令末尾加上 & 符号就能在后台运行。试试 ./project/scripts/sync_fixed.sh &',
        specific: {
          './project/scripts/sync_fixed.sh': '差一点！在末尾加上 & 就可以放到后台运行了。',
        },
      },
    },

    // --- 步骤 2: jobs 查看后台任务 (NEW) ---
    {
      id: 2,
      objective: '用 jobs 查看当前的后台任务状态',
      correctAnswers: [
        { command: 'jobs' },
        { command: 'jobs', requiredFlags: ['-l'] },
      ],
      outputs: {
        'default': '[1]+  Running                 ./project/scripts/sync_fixed.sh &',
        'jobs -l': '[1]+ 33450 Running                 ./project/scripts/sync_fixed.sh &',
      },
      newCommands: ['jobs'],
      successFeedback: {
        npc: 'chen',
        text: '状态是 Running，说明脚本正在后台正常运行。jobs 只能看到当前终端启动的后台任务——换一个终端窗口就看不到了。要看所有用户的进程，还是得用 ps aux。',
      },
      errorFeedback: {
        generic: '输入 jobs 就能看到当前终端的后台任务列表。',
      },
    },

    // --- 步骤 3: fg 将后台任务调回前台 (NEW) ---
    // 教学 bg/fg 的切换操作
    {
      id: 3,
      objective: '用 fg 把后台任务调回前台（学习前后台切换）',
      correctAnswers: [
        { command: 'fg' },
        { command: 'fg', requiredArgs: ['%1'] },
      ],
      outputs: {
        'default':
          './project/scripts/sync_fixed.sh\n'
          + '[2024-01-15 16:46:31] Attempt 1/5: connecting to 192.168.1.201:5432...\n'
          + '[2024-01-15 16:46:32] Dump successful, syncing to 192.168.1.100...\n'
          + '^Z\n'
          + '[1]+  Stopped                 ./project/scripts/sync_fixed.sh',
      },
      newCommands: ['fg'],
      successFeedback: {
        npc: 'chen',
        text: 'fg 把任务调回了前台——你能看到它的实时输出了。但问题来了：如果这是一个长时间任务，你的终端就被占住了。按 Ctrl+Z 可以暂停（Stopped），然后用 bg %1 让它在后台继续运行。不过这些方法都有一个致命缺陷——终端关了任务就没了。接下来教你用 nohup。',
      },
      errorFeedback: {
        generic: '用 fg 命令把后台任务调回前台。可以直接输入 fg 或者 fg %1（%1 是任务编号）。',
      },
    },

    // --- 步骤 4: nohup 稳定后台运行 (NEW) ---
    {
      id: 4,
      objective: '用 nohup 让同步脚本在后台稳定运行（不受终端关闭影响）',
      correctAnswers: [
        { command: 'nohup', fullPattern: /nohup\s+\.\/project\/scripts\/sync_fixed\.sh\s+&/ },
        { command: 'nohup', fullPattern: /nohup\s+bash\s+project\/scripts\/sync_fixed\.sh\s+&/ },
        { command: 'nohup', fullPattern: /nohup\s+project\/scripts\/sync_fixed\.sh\s+&/ },
        { command: 'nohup', fullPattern: /nohup\s+\.\/project\/scripts\/sync_fixed\.sh\s+>\s*\S+\s+2>&1\s+&/ },
      ],
      outputs: {
        'default':
          'nohup: ignoring input and appending output to \'nohup.out\'\n'
          + '[1] 33680',
      },
      newCommands: ['nohup'],
      successFeedback: {
        npc: 'chen',
        text: 'nohup 的意思是 "no hang up"——让进程忽略 SIGHUP 信号。SIGHUP 是终端关闭时系统发给所有子进程的信号，正常情况下收到这个信号进程就退出了。nohup 让进程免疫这个信号。输出默认写到 nohup.out 文件里。现在即使你关掉终端，任务也会继续跑。',
      },
      errorFeedback: {
        generic: '在命令前面加 nohup，末尾加 &。格式：nohup ./project/scripts/sync_fixed.sh &',
        specific: {
          'nohup ./project/scripts/sync_fixed.sh': '别忘了末尾的 &！nohup 只是让进程忽略 SIGHUP，& 才是让它在后台运行。',
        },
      },
    },

    // --- 步骤 5: cat nohup.out 查看输出（关键线索）(REUSED) ---
    {
      id: 5,
      objective: '查看 nohup.out 的内容，确认同步任务的运行状态',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['nohup.out'] },
        { command: 'tail', requiredArgs: ['nohup.out'] },
      ],
      outputs: {
        // nohup.out 中暴露了向 192.168.1.100 发送数据的事实
        'default':
          '[2024-01-15 16:47:01] Attempt 1/5: connecting to 192.168.1.201:5432...\n'
          + '[2024-01-15 16:47:05] Dump successful, syncing to 192.168.1.100...\n'
          + '[2024-01-15 16:47:08] POST http://192.168.1.100:8080/api/receive (payload: 45MB)\n'
          + '[2024-01-15 16:47:12] Response from 192.168.1.100: {"status":"received","forwarded_to":"203.0.113.42"}\n'
          + '[2024-01-15 16:47:12] Sync complete.',
      },
      reusedCommands: { 'cat': '查看 nohup 输出文件（复用）' },
      successFeedback: {
        npc: 'chen',
        text: '等等……你看到了吗？！192.168.1.100 的响应里有一个 forwarded_to 字段——203.0.113.42！那个之前在 access.log 里出现的外部 IP！这台所谓的"中转服务器"收到数据后，居然在往外网转发！',
      },
      errorFeedback: {
        generic: 'nohup 的默认输出文件是 nohup.out。用 cat nohup.out 查看任务输出。',
      },
    },

    // --- 步骤 6: tail -f nohup.out | grep 实时监控 (REUSED) ---
    {
      id: 6,
      objective: '用 tail -f 配合 grep 实时监控同步日志中的关键信息',
      correctAnswers: [
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['nohup.out'], pipeNext: { command: 'grep', requiredArgs: ['Sync'] } },
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['nohup.out'], pipeNext: { command: 'grep', requiredArgs: ['sync'] } },
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['nohup.out'], pipeNext: { command: 'grep', requiredArgs: ['forwarded'] } },
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['nohup.out'] },
      ],
      outputs: {
        'default':
          '[2024-01-15 16:47:12] Sync complete.\n'
          + '^C',
        'tail -f nohup.out | grep forwarded':
          '[2024-01-15 16:47:12] Response from 192.168.1.100: {"status":"received","forwarded_to":"203.0.113.42"}\n'
          + '^C',
      },
      reusedCommands: {
        'tail -f': '实时跟踪日志（3-2 已学）',
        'grep': '管道过滤关键字（复用）',
      },
      successFeedback: {
        npc: 'chen',
        text: 'tail -f 配合 grep 是运维监控的日常操作——实时过滤你关心的信息。现在同步任务已经完成了。但那个 forwarded_to 的发现太关键了——我们的数据正在被中转到外网。把这些操作和发现记录到 ops.log 里。',
      },
      errorFeedback: {
        generic: '用 tail -f nohup.out | grep Sync 实时监控同步状态。',
      },
    },

    // --- 步骤 7: echo >> 记录操作日志 (REUSED) ---
    {
      id: 7,
      objective: '把今天的操作记录追加到 ops_manual.txt',
      correctAnswers: [
        { command: 'echo', fullPattern: /echo\s+["'].*["']\s*>>\s*ops_manual\.txt/ },
        { command: 'echo', fullPattern: /echo\s+["'].*["']\s*>>\s*\/home\/sre\/ops_manual\.txt/ },
        { command: 'echo', fullPattern: /echo\s+["'].*["']\s*>>\s*project\/ops\/ops\.log/ },
      ],
      outputs: {
        'default': '',
      },
      reusedCommands: { 'echo >>': '追加内容到文件（复用）' },
      successFeedback: {
        npc: 'chen',
        text: '好习惯！每次操作都记录下来，方便后续追溯。运维的铁律：做了什么、什么时候做的、为什么做——全部要有记录。',
      },
      errorFeedback: {
        generic: '用 echo "记录内容" >> ops_manual.txt 追加一行操作记录。比如 echo "nohup sync_fixed.sh started" >> ops_manual.txt',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 运维] 通知：CPU 事故已解决。数据同步任务需要重新启动，请使用修复后的 sync_fixed.sh 脚本。' },
      { npc: 'chen', text: '这个同步任务以前是老王用一种特殊方式跑的，断了就很麻烦。我已经修复了脚本——加了超时和重试限制。但你需要用正确的方式在后台运行它。' },
      { npc: 'xiaomei', text: '后台运行？直接跑不就行了吗？' },
      { npc: 'chen', text: '直接在前台跑，你的终端就被占住了——而且一旦 SSH 断开，任务也跟着断了。今天我教你几种后台运行的方式，从入门到专业。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'chen', text: '& 是最简单的后台运行方式。在命令末尾加上 &，Shell 就不会等它执行完，你可以继续输入其他命令。' },
        { npc: 'xiaomei', text: '那老王以前是怎么跑的？' },
        { npc: 'chen', text: '老王就是直接 ./legacy_sync.sh &。简单粗暴，但 SSH 断了任务就死了。我们需要更可靠的方案。' },
      ],
      3: [
        { npc: 'chen', text: 'fg 和 bg 是一对搭档。fg 把任务调回前台（foreground），bg 把暂停的任务恢复到后台（background）。日常调试时很实用——先后台跑，想看输出就 fg 调回来。' },
        { npc: 'xiaomei', text: 'Ctrl+Z 是暂停，不是杀掉对吧？' },
        { npc: 'chen', text: '对！Ctrl+Z 发送 SIGTSTP 信号，进程只是暂停（Stopped），不是退出。用 bg 可以让它在后台继续运行。而 Ctrl+C 发送 SIGINT，才是中断进程。' },
      ],
      4: [
        { npc: 'chen', text: '生产环境跑长任务，nohup 是最低标准。更专业的做法是用 systemd 管理服务、用 tmux/screen 保持会话——但 nohup 是每个运维必须掌握的基础。' },
        { npc: 'zhang', text: '如果老王当年用 systemd 管理这个同步任务，而不是 crontab + 裸脚本，今天的 CPU 事故就不会发生——systemd 有自动重启次数限制和资源控制。' },
      ],
      5: [
        { npc: 'chen', text: '等一下，这个输出不对劲……' },
      ],
    },
    closing: [
      { npc: 'chen', text: '今天你学了四种后台任务管理方式：& 是最基础的后台运行；jobs/fg/bg 是前后台切换；nohup 防止终端关闭导致任务中断。记住这个递进关系。' },
      { npc: 'zhang', text: '但更重要的是 nohup.out 里的那个发现——192.168.1.100 收到我们的数据库 dump 之后，居然转发到了 203.0.113.42！' },
      { npc: 'chen', text: '也就是说，192.168.1.100 这台幽灵服务器不只是存储数据——它是一个中转站。数据从我们的服务器流出到 .100，然后被转发到外网的 203.0.113.42。这是一条完整的数据外泄通道。' },
      { npc: 'xiaomei', text: '老王……到底在干什么？' },
      { npc: 'zhang', text: '先别下结论。也许是被人利用了，也许有其他原因。但现在 SYNC_TARGET 必须先改掉——不能再往 192.168.1.100 发数据了。这件事得报给安全团队。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-3-3-data-relay',
      title: '数据中转链路',
      content: 'nohup.out 中显示 192.168.1.100 收到数据后返回 {"forwarded_to":"203.0.113.42"}。这证实了一条完整的数据外泄链路：生产数据库 → legacy_sync.sh dump → 192.168.1.100（内网中转） → 203.0.113.42（外网目标）。45MB 的数据库 dump 正在通过这条链路流出。',
      triggerCommand: 'cat nohup.out',
      hidden: false,
    },
    {
      id: 'clue-3-3-sync-target-unchanged',
      title: '同步目标未修改',
      content: 'sync.conf 中的 SYNC_TARGET 仍然指向 192.168.1.100，老陈在注释中标注了"待安全团队审查后修改"。说明团队已经意识到这个目标可能有问题，但修复版脚本为了保持业务连续性暂时保留了这个配置。',
      hidden: false,
    },
    {
      id: 'clue-3-3-legacy-pattern',
      title: '老王的运维模式',
      content: 'sync.log 记录显示 01-14 凌晨 3 点的同步任务同时修改了大量文件权限（与 3-1 中发现的权限异常时间吻合）。legacy_sync.sh 可能不只是同步数据——它还在做其他未记录的操作。',
      triggerCommand: 'cat project/logs/sync.log',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat project/config/sync.conf',
      response:
        '# Sync configuration\n'
        + '# WARNING: SYNC_TARGET 仍指向 192.168.1.100（待安全团队审查后修改）\n'
        + 'DB_HOST="192.168.1.201"\n'
        + 'DB_PORT=5432\n'
        + 'DB_USER="sync_user"\n'
        + 'DB_NAME="cloudpioneer_db"\n'
        + 'SYNC_TARGET="192.168.1.100"  # TODO: 待确认此目标的合法性\n'
        + '\n--- 老陈也注意到了 SYNC_TARGET 的问题，但还没来得及改 ---',
      npcReaction: {
        npc: 'chen',
        text: '我知道 SYNC_TARGET 有问题，但业务部门催着要数据同步。我先标了 TODO，等安全团队审查完再改。有时候运维就是在安全和业务之间走钢丝……',
      },
      xpBonus: 10,
    },
    {
      trigger: 'cat project/ops/runbook.md',
      response:
        '# SRE Runbook\n\n'
        + '## 数据同步任务\n'
        + '1. 确认数据库可连接\n'
        + '2. 使用 nohup 在后台运行同步脚本\n'
        + '3. 检查 nohup.out 确认输出正常\n'
        + '4. 记录操作到 ops.log\n\n'
        + '--- runbook 里提到了正确的流程，但老王从来不看这个文档 ---',
      npcReaction: {
        npc: 'zhang',
        text: 'Runbook 是团队辛苦写的标准操作流程，但老王那个人……从来都是按自己的方式来。文档只有大家都遵守的时候才有价值啊。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'cat project/logs/sync.log',
      response:
        '# Historical sync records\n'
        + '[2024-01-14 02:00:00] Sync completed successfully (legacy_sync.sh)\n'
        + '[2024-01-14 03:00:00] Sync completed successfully (legacy_sync.sh)\n'
        + '# 注意：01-14 凌晨 3 点之后同步脚本同时修改了大量文件权限（见 3-1 线索）\n'
        + '[2024-01-15 13:00:00] Sync started but never completed (CPU incident)\n'
        + '\n--- 1月14日凌晨3点，sync 成功后文件权限就被改了……这两件事有关联？ ---',
      npcReaction: {
        npc: 'chen',
        text: '你注意到了？1月14日凌晨 3 点同步成功，然后就出现了大规模权限变更。legacy_sync.sh 里可能有隐藏的逻辑——同步完数据后还在做别的事情。也许 3-1 里的权限问题根本不是 bug，而是有意为之……',
      },
      achievement: 'timeline-detective',
      xpBonus: 20,
    },
  ],
}
