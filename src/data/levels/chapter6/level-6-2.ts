import type { LevelConfig } from '@/types/level'

export const level6_2: LevelConfig = {
  id: '6-2',
  chapterId: 6,
  title: '日志轮转',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '日志文件占满磁盘 — 需建立自动日志轮转',
      description: '/var/log 和应用日志目录持续膨胀，磁盘使用率已达 87%。老王的日志轮转脚本被停用后无人接替，大量过期日志堆积。需要手动清理并建立新的日志轮转机制。',
      impact: '磁盘空间不足将导致应用无法写入日志，进而引发服务异常',
      time: '10:30',
    },
    briefing: '磁盘告警又来了。老王以前写过一个很优雅的日志轮转脚本，但在脚本大清理时被停用了。我们需要重新建立日志轮转，自动压缩旧日志，保留最近 7 天的。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/logs',
  },

  skillBriefing: [
    // --- 新命令 ---
    {
      command: 'tar -czf',
      description: '打包并压缩文件 —— 归档利器（c=create, z=gzip, f=file）',
      syntax: 'tar -czf <归档名.tar.gz> <文件或目录>',
      examples: [
        { cmd: 'tar -czf backup.tar.gz *.log', desc: '把所有 .log 文件打包压缩成 backup.tar.gz' },
        { cmd: 'tar -czf logs-2024.tar.gz /var/log/app/', desc: '把整个目录打包压缩' },
        { cmd: 'tar -tzf backup.tar.gz', desc: '查看压缩包内容（不解压）' },
      ],
      isNew: true,
    },
    {
      command: 'gzip',
      description: '单文件压缩（压缩后原文件消失，生成 .gz 文件）',
      syntax: 'gzip <文件>',
      examples: [
        { cmd: 'gzip access.log', desc: '压缩 access.log → access.log.gz' },
        { cmd: 'gzip -k access.log', desc: '压缩并保留原文件（-k = keep）' },
        { cmd: 'gunzip access.log.gz', desc: '解压 .gz 文件' },
      ],
      isNew: true,
    },
    {
      command: 'date',
      description: '获取/格式化日期时间',
      syntax: 'date [+格式]',
      examples: [
        { cmd: 'date +%Y-%m-%d', desc: '输出 2024-03-20 格式的日期' },
        { cmd: 'date +%Y%m%d_%H%M%S', desc: '输出 20240320_103000 格式（适合文件名）' },
        { cmd: 'date', desc: '输出完整日期时间' },
      ],
      isNew: true,
    },
    // --- 复用命令 ---
    {
      command: 'find -mtime',
      description: '按修改时间搜索文件',
      syntax: 'find <路径> -mtime +天数',
      examples: [
        { cmd: 'find . -mtime +7 -name "*.log"', desc: '查找超过 7 天的日志文件' },
        { cmd: 'find . -mtime +7 -exec rm {} \\;', desc: '查找并删除超过 7 天的文件' },
      ],
      isNew: false,
    },
    {
      command: 'ls -la / wc -l / echo / >>',
      description: '列出文件详情 / 统计行数 / 输出文本 / 追加写入',
      syntax: 'ls -la | wc -l | echo "文本" >> 文件',
      examples: [
        { cmd: 'ls -la *.log', desc: '查看所有日志文件的详细信息' },
        { cmd: 'wc -l app.log', desc: '统计日志行数' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：/home/sre/logs/ 目录，堆积了大量过期日志
  // 包含老王被停用的日志轮转脚本（只读参考）
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/logs/': [
        'app.log', 'app.log.1', 'app.log.2', 'app.log.3',
        'access.log', 'access.log.1', 'access.log.2',
        'error.log', 'error.log.1',
        'sync.log', 'cron.log',
        'archive', 'wang_rotate_backup',
      ],
      '/home/sre/logs/archive/': [],
      '/home/sre/logs/wang_rotate_backup/': ['rotate_v2.sh', 'rotate_schedule.conf'],
    },
    files: {
      '/home/sre/logs/app.log':
        '[2024-03-20 10:00:01] INFO  Application heartbeat OK\n'
        + '[2024-03-20 10:05:00] INFO  Request processed: /api/users (200)\n'
        + '[2024-03-20 10:10:00] WARN  Slow query detected: 2.3s\n'
        + '[2024-03-20 10:15:00] INFO  Application heartbeat OK\n'
        + '[2024-03-20 10:20:00] INFO  Cache hit ratio: 87%\n'
        + '[2024-03-20 10:25:00] INFO  Application heartbeat OK\n'
        + '[2024-03-20 10:30:00] INFO  Active connections: 142',

      '/home/sre/logs/app.log.1':
        '[2024-03-13 00:00:01] INFO  Application started\n'
        + '[2024-03-13 12:00:00] INFO  Daily report generated\n'
        + '... (15000 lines) ...\n'
        + '[2024-03-19 23:59:59] INFO  End of day',

      '/home/sre/logs/app.log.2':
        '[2024-03-06 00:00:01] INFO  Application started\n'
        + '... (18000 lines) ...\n'
        + '[2024-03-12 23:59:59] INFO  End of day',

      '/home/sre/logs/app.log.3':
        '[2024-02-28 00:00:01] INFO  Application started\n'
        + '... (22000 lines) ...\n'
        + '[2024-03-05 23:59:59] INFO  End of day',

      '/home/sre/logs/access.log':
        '192.168.1.10 - - [20/Mar/2024:10:00:01] "GET /api/health HTTP/1.1" 200 15\n'
        + '192.168.1.10 - - [20/Mar/2024:10:00:05] "POST /api/login HTTP/1.1" 200 342\n'
        + '192.168.1.15 - - [20/Mar/2024:10:00:08] "GET /api/users HTTP/1.1" 200 1205\n'
        + '192.168.1.22 - - [20/Mar/2024:10:00:12] "GET /static/app.js HTTP/1.1" 304 0\n'
        + '192.168.1.10 - - [20/Mar/2024:10:00:15] "PUT /api/users/1001 HTTP/1.1" 200 89',

      '/home/sre/logs/access.log.1':
        '... (45000 lines of access logs from Mar 06-19) ...',

      '/home/sre/logs/access.log.2':
        '... (52000 lines of access logs from Feb 20 - Mar 05) ...',

      '/home/sre/logs/error.log':
        '[2024-03-20 08:15:00] ERROR Connection pool exhausted\n'
        + '[2024-03-20 09:30:00] ERROR Timeout connecting to Redis\n'
        + '[2024-03-20 10:00:00] WARN  Retry succeeded after 2 attempts',

      '/home/sre/logs/error.log.1':
        '[2024-03-01 00:00:00] ERROR Database connection lost\n'
        + '... (8000 lines of errors from Mar 01-19) ...',

      '/home/sre/logs/sync.log':
        '[2024-03-20 03:00:01] Sync task started\n'
        + '[2024-03-20 03:00:15] Sync completed: 1205 records\n'
        + '[2024-03-20 03:00:16] Next sync: 2024-03-21 03:00',

      '/home/sre/logs/cron.log':
        '[2024-03-20 00:00:00] CRON healthcheck.sh OK\n'
        + '[2024-03-20 00:05:00] CRON healthcheck.sh OK\n'
        + '[2024-03-20 01:00:00] CRON monitor.sh OK\n'
        + '[2024-03-20 02:00:00] CRON backup.sh OK\n'
        + '[2024-03-20 03:00:00] CRON sync.sh OK',

      // 老王被停用的日志轮转脚本
      '/home/sre/logs/wang_rotate_backup/rotate_v2.sh':
        '#!/bin/bash\n'
        + '# 日志轮转脚本 v2.0\n'
        + '# Author: wang (老王)\n'
        + '# Created: 2023-07-10\n'
        + '# Status: DISABLED (2024-02-01 脚本清理时停用)\n'
        + '#\n'
        + '# 这个脚本的设计很精巧：\n'
        + '# 1. 按日期命名压缩包，方便回溯\n'
        + '# 2. 保留最近 7 天日志，超过的自动压缩归档\n'
        + '# 3. 超过 30 天的归档自动删除\n'
        + '# 4. 每次操作记录到轮转日志\n'
        + '#\n'
        + '# 老王备注："日志轮转看似简单，但做好不容易。\n'
        + '#           关键是要让它可追溯、可回滚。"\n'
        + '\n'
        + 'LOG_DIR="/home/sre/logs"\n'
        + 'ARCHIVE_DIR="$LOG_DIR/archive"\n'
        + 'ROTATE_LOG="$LOG_DIR/rotate.log"\n'
        + 'DATE=$(date +%Y%m%d)\n'
        + '\n'
        + 'mkdir -p $ARCHIVE_DIR\n'
        + '\n'
        + '# Step 1: 压缩超过 7 天的日志\n'
        + 'find $LOG_DIR -name "*.log.*" -mtime +7 -exec gzip {} \\;\n'
        + '\n'
        + '# Step 2: 移动压缩文件到归档目录\n'
        + 'mv $LOG_DIR/*.gz $ARCHIVE_DIR/ 2>/dev/null\n'
        + '\n'
        + '# Step 3: 删除超过 30 天的归档\n'
        + 'find $ARCHIVE_DIR -name "*.gz" -mtime +30 -delete\n'
        + '\n'
        + '# Step 4: 记录操作日志\n'
        + 'echo "[$DATE] Rotation completed. Archive: $(ls $ARCHIVE_DIR | wc -l) files" >> $ROTATE_LOG\n',

      '/home/sre/logs/wang_rotate_backup/rotate_schedule.conf':
        '# 轮转计划配置\n'
        + '# Author: wang\n'
        + '# 原始 cron: 0 1 * * * (每天凌晨 1 点)\n'
        + '# 停用原因: 2024-02 脚本审计后暂停所有老王的脚本\n'
        + '#\n'
        + '# 注：这个脚本本身没问题，是被"一刀切"停掉的\n'
        + '# 建议：审查后重新启用或重写\n'
        + '\n'
        + 'rotate_interval=daily\n'
        + 'keep_days=7\n'
        + 'archive_days=30\n'
        + 'compress_method=gzip\n'
        + 'log_file=/home/sre/logs/rotate.log\n',
    },
    metadata: {
      '/home/sre/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '4.2K', modified: 'Mar 20 10:30',
      },
      '/home/sre/logs/app.log.1': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '85M', modified: 'Mar 19 23:59',
      },
      '/home/sre/logs/app.log.2': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '102M', modified: 'Mar 12 23:59',
      },
      '/home/sre/logs/app.log.3': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '128M', modified: 'Mar  5 23:59',
      },
      '/home/sre/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'sre',
        size: '1.2K', modified: 'Mar 20 10:30',
      },
      '/home/sre/logs/access.log.1': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'sre',
        size: '210M', modified: 'Mar 19 23:59',
      },
      '/home/sre/logs/access.log.2': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'sre',
        size: '245M', modified: 'Mar  5 23:59',
      },
      '/home/sre/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '890', modified: 'Mar 20 10:00',
      },
      '/home/sre/logs/error.log.1': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '45M', modified: 'Mar 19 23:59',
      },
      '/home/sre/logs/sync.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '256', modified: 'Mar 20 03:00',
      },
      '/home/sre/logs/cron.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '1.8K', modified: 'Mar 20 03:00',
      },
      '/home/sre/logs/wang_rotate_backup/rotate_v2.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '680', modified: 'Jul 10 15:00',
      },
      '/home/sre/logs/wang_rotate_backup/rotate_schedule.conf': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '320', modified: 'Jul 10 15:00',
      },
    },
  },

  // ============================================================
  // 六个步骤：日志轮转实操
  //
  // 步骤 0: ls -la 查看日志文件大小           — 确认问题 (REUSED)
  // 步骤 1: tar -czf 压缩旧日志              — 学习归档 (NEW)
  // 步骤 2: find -mtime +7 找到过期日志       — 定位目标 (REUSED)
  // 步骤 3: find -exec rm 安全删除            — 清理空间 (REUSED)
  // 步骤 4: echo + date 写入轮转日志          — 记录操作 (NEW: date)
  // 步骤 5: ls + wc 验证清理效果              — 确认结果 (REUSED)
  // ============================================================
  steps: [
    // --- 步骤 0: 查看日志文件大小 ---
    {
      id: 0,
      objective: '用 ls -la 查看日志目录，了解磁盘占用情况',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-la'] },
        { command: 'ls', requiredFlags: ['-lh'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['/home/sre/logs'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['.'] },
      ],
      outputs: {
        'default':
          'total 815M\n'
          + 'drwxr-xr-x  4 sre   sre   4.0K Mar 20 10:30 .\n'
          + 'drwxr-xr-x  8 sre   sre   4.0K Mar 20 09:00 ..\n'
          + '-rw-r--r--  1 nginx sre    1.2K Mar 20 10:30 access.log\n'
          + '-rw-r--r--  1 nginx sre    210M Mar 19 23:59 access.log.1\n'
          + '-rw-r--r--  1 nginx sre    245M Mar  5 23:59 access.log.2\n'
          + '-rw-r--r--  1 app   sre    4.2K Mar 20 10:30 app.log\n'
          + '-rw-r--r--  1 app   sre     85M Mar 19 23:59 app.log.1\n'
          + '-rw-r--r--  1 app   sre    102M Mar 12 23:59 app.log.2\n'
          + '-rw-r--r--  1 app   sre    128M Mar  5 23:59 app.log.3\n'
          + 'drwxr-xr-x  2 sre   sre    4.0K Mar 20 09:00 archive\n'
          + '-rw-r--r--  1 root  sre    1.8K Mar 20 03:00 cron.log\n'
          + '-rw-r--r--  1 app   sre    890  Mar 20 10:00 error.log\n'
          + '-rw-r--r--  1 app   sre     45M Mar 19 23:59 error.log.1\n'
          + '-rw-r--r--  1 app   sre    256  Mar 20 03:00 sync.log\n'
          + 'drwxr-xr-x  2 wang  sre    4.0K Jul 10 15:00 wang_rotate_backup',
      },
      reusedCommands: { 'ls -la': '查看文件详细信息，包括大小' },
      successFeedback: {
        npc: 'zhang',
        text: '815MB 的日志！access.log.1 就有 210M，access.log.2 有 245M...这些 .1 .2 .3 都是旧日志的轮转副本，但没人压缩也没人清理。难怪磁盘要满了。',
      },
      errorFeedback: {
        generic: '用 ls -la 查看当前目录的所有文件和它们的大小。',
      },
    },

    // --- 步骤 1: tar -czf 压缩旧日志 (NEW) ---
    {
      id: 1,
      objective: '用 tar 把旧日志打包压缩：tar -czf archive/logs-$(date +%Y%m%d).tar.gz *.log.1 *.log.2 *.log.3',
      correctAnswers: [
        { command: 'tar', requiredFlags: ['-czf'], fullPattern: /tar\s+-czf\s+.*\.tar\.gz\s+.*\.log/ },
        { command: 'tar', fullPattern: /tar\s+.*czf.*archive.*tar\.gz.*\*\.log/ },
      ],
      bonusAnswers: [
        { command: 'tar', fullPattern: /tar\s+-czf\s+.*\$\(date.*\).*\.tar\.gz/ },
      ],
      outputs: {
        'default':
          '(打包压缩中...)\n'
          + 'app.log.1\n'
          + 'app.log.2\n'
          + 'app.log.3\n'
          + 'access.log.1\n'
          + 'access.log.2\n'
          + 'error.log.1\n'
          + '\n'
          + '归档完成: archive/logs-20240320.tar.gz (62M)\n'
          + '原始大小: 815M → 压缩后: 62M (压缩率 92%)',
      },
      newCommands: ['tar -czf'],
      successFeedback: {
        npc: 'xiaomei',
        text: '815M 压缩成 62M？！压缩率 92%！日志里大量重复文本，所以压缩效果特别好。',
      },
      errorFeedback: {
        generic: 'tar -czf 是"创建(c)、压缩(z)、输出到文件(f)"。试试 tar -czf archive/logs-$(date +%Y%m%d).tar.gz *.log.1 *.log.2 *.log.3',
      },
    },

    // --- 步骤 2: find -mtime +7 查找过期日志 (REUSED) ---
    {
      id: 2,
      objective: '用 find 找出超过 7 天的旧日志文件',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-mtime', '+7'] },
        { command: 'find', requiredArgs: ['.', '-name', '"*.log.*"', '-mtime', '+7'] },
        { command: 'find', fullPattern: /find\s+\.\s+.*-mtime\s+\+7/ },
        { command: 'find', fullPattern: /find\s+\/home\/sre\/logs\s+.*-mtime\s+\+7/ },
      ],
      outputs: {
        'default':
          './app.log.2       (Mar 12 — 8 天前)\n'
          + './app.log.3       (Mar  5 — 15 天前)\n'
          + './access.log.2    (Mar  5 — 15 天前)\n'
          + './error.log.1     (Mar 19 — 当前，不足 7 天)\n'
          + '\n'
          + '注：error.log.1 修改于 Mar 19，不满足 +7 天条件，不在列表中',
      },
      reusedCommands: { 'find -mtime': '按修改时间搜索文件' },
      successFeedback: {
        npc: 'zhang',
        text: 'app.log.2、app.log.3、access.log.2 都超过 7 天了。这些文件已经打包归档过了，可以安全删除。注意 error.log.1 才 1 天，不会被选中——find -mtime +7 很精确。',
      },
      errorFeedback: {
        generic: 'find . -mtime +7 可以找出修改时间超过 7 天的文件。+7 表示"大于 7 天"。',
      },
    },

    // --- 步骤 3: find -exec rm 安全删除 (REUSED) ---
    {
      id: 3,
      objective: '安全删除超过 7 天的旧日志：find . -name "*.log.*" -mtime +7 -exec rm {} \\;',
      correctAnswers: [
        { command: 'find', fullPattern: /find\s+\.\s+.*-mtime\s+\+7.*-exec\s+rm\s+\{\}\s*\\?;/ },
        { command: 'find', fullPattern: /find\s+\.\s+.*-mtime\s+\+7.*-delete/ },
        { command: 'find', fullPattern: /find\s+\.\s+.*-name\s+.*log.*-mtime\s+\+7.*(-exec\s+rm|-delete)/ },
      ],
      outputs: {
        'default':
          '已删除: ./app.log.2 (102M)\n'
          + '已删除: ./app.log.3 (128M)\n'
          + '已删除: ./access.log.2 (245M)\n'
          + '\n'
          + '释放空间: 475M',
      },
      reusedCommands: {
        'find -exec': '找到文件并执行操作',
        'rm': '删除文件',
      },
      successFeedback: {
        npc: 'zhang',
        text: '释放了 475M！find -exec rm 是"查找并删除"的标准用法。注意我们用 -name "*.log.*" 限定只删日志轮转文件，避免误删当前日志。',
      },
      errorFeedback: {
        generic: '用 find 配合 -exec rm 删除。语法：find . -name "*.log.*" -mtime +7 -exec rm {} \\;  或者更简洁的 find . -mtime +7 -delete',
      },
    },

    // --- 步骤 4: echo + date 写入轮转日志 (NEW: date) ---
    {
      id: 4,
      objective: '用 echo 和 date 命令记录操作日志：echo "[$(date +%Y-%m-%d)] 日志轮转完成" >> rotate.log',
      correctAnswers: [
        { command: 'echo', fullPattern: /echo\s+.*\$\(date.*\).*>>\s*rotate\.log/ },
        { command: 'echo', fullPattern: /echo\s+.*date.*轮转.*>>\s*rotate\.log/ },
      ],
      bonusAnswers: [
        { command: 'echo', fullPattern: /echo\s+.*>>\s*rotate\.log/ },
      ],
      outputs: {
        'default':
          '(已追加到 rotate.log)\n'
          + '\n'
          + '$ cat rotate.log\n'
          + '[2024-03-20] 日志轮转完成，压缩归档 6 个文件，释放 475M 空间',
      },
      newCommands: ['date'],
      successFeedback: {
        npc: 'zhang',
        text: '$(date +%Y-%m-%d) 会把当前日期插入到字符串中。每次轮转都记录操作日志——老王的脚本里也是这么做的，这是好习惯。',
      },
      errorFeedback: {
        generic: 'date 命令输出日期。用 $() 嵌入到 echo 中：echo "[$(date +%Y-%m-%d)] 日志轮转完成" >> rotate.log',
      },
    },

    // --- 步骤 5: 验证清理效果 ---
    {
      id: 5,
      objective: '用 ls -la 和 wc 验证清理效果',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-la'] },
        { command: 'ls', requiredFlags: ['-lh'] },
        { command: 'wc', requiredFlags: ['-l'], requiredArgs: ['*.log'] },
      ],
      bonusAnswers: [
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['archive/'] },
      ],
      outputs: {
        'default':
          'total 342M\n'
          + 'drwxr-xr-x  4 sre   sre   4.0K Mar 20 10:35 .\n'
          + 'drwxr-xr-x  8 sre   sre   4.0K Mar 20 09:00 ..\n'
          + '-rw-r--r--  1 nginx sre    1.2K Mar 20 10:30 access.log\n'
          + '-rw-r--r--  1 nginx sre    210M Mar 19 23:59 access.log.1\n'
          + '-rw-r--r--  1 app   sre    4.2K Mar 20 10:30 app.log\n'
          + '-rw-r--r--  1 app   sre     85M Mar 19 23:59 app.log.1\n'
          + 'drwxr-xr-x  2 sre   sre    4.0K Mar 20 10:32 archive\n'
          + '-rw-r--r--  1 root  sre    1.8K Mar 20 03:00 cron.log\n'
          + '-rw-r--r--  1 app   sre    890  Mar 20 10:00 error.log\n'
          + '-rw-r--r--  1 app   sre     45M Mar 19 23:59 error.log.1\n'
          + '-rw-r--r--  1 sre   sre    128  Mar 20 10:35 rotate.log\n'
          + '-rw-r--r--  1 app   sre    256  Mar 20 03:00 sync.log\n'
          + 'drwxr-xr-x  2 wang  sre    4.0K Jul 10 15:00 wang_rotate_backup\n'
          + '\n'
          + '磁盘使用: 815M → 342M (节省 58%)',
      },
      reusedCommands: {
        'ls': '列出文件验证清理结果',
        'wc': '统计行数/文件数',
      },
      successFeedback: {
        npc: 'xiaomei',
        text: '从 815M 降到 342M！而且归档在 archive 目录里，需要的话还能解压查看。比直接删安全多了！',
      },
      errorFeedback: {
        generic: '用 ls -la 查看清理后的文件列表，确认旧文件已被删除、归档已生成。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[DISK ALERT] /home/sre/logs 使用率 87%，建议立即清理过期日志' },
      { npc: 'zhang', text: '磁盘又告警了。老王的日志轮转脚本被停用后，没人接手这个工作。日志文件疯长。' },
      { npc: 'chen', text: '我在 wang_rotate_backup 目录下找到了老王原来的轮转脚本。虽然被停用了，但写得确实不错。' },
      { npc: 'zhang', text: '先手动清理一次，然后我们参考老王的思路建立新的日志轮转机制。今天学三个新工具：tar 压缩、gzip 压缩、date 日期命令。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: 'tar 是 Tape Archive 的缩写，最早用来往磁带上写备份的。-c 是 create 创建，-z 是用 gzip 压缩，-f 是指定文件名。记住 czf 三连。' },
        { npc: 'xiaomei', text: '可以用 $(date +%Y%m%d) 自动生成带日期的文件名，这样每天的归档不会重名！' },
      ],
      3: [
        { npc: 'zhang', text: 'find -exec 是"查找并执行"的利器。{} 代表找到的每个文件，\\; 表示命令结束。也可以用 -delete 更简洁，但 -exec rm 更通用。' },
      ],
      4: [
        { npc: 'zhang', text: 'date 命令的格式化很灵活：%Y 年份、%m 月份、%d 日期、%H 小时、%M 分钟、%S 秒。根据需要组合。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '手动轮转完成。tar 压缩、find 清理、date 记录——这套流程以后要定时自动运行。' },
      { npc: 'chen', text: '我看了老王的 rotate_v2.sh，说实话写得真的很优雅。分层处理、自动归档、操作记录...他连配置文件都准备好了。' },
      { npc: 'xiaomei', text: '这个脚本本身没问题，是被"一刀切"停掉的。配置文件里的注释写着"建议审查后重新启用"。' },
      { npc: 'zhang', text: '老王的技术遗产有好有坏。监控设计、日志轮转是好的，应该继承。数据外泄那些是坏的，已经清除了。取其精华，去其糟粕。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-6-2-rotate-disabled',
      title: '被冤枉停用的日志轮转',
      content: '老王的日志轮转脚本 rotate_v2.sh 在 2024-02 的脚本审计中被"一刀切"停用。配置文件注释："这个脚本本身没问题，是被一刀切停掉的"。这暗示团队在清理老王脚本时可能过度反应，误伤了一些有价值的工具。',
      triggerCommand: 'cat wang_rotate_backup/rotate_schedule.conf',
      hidden: false,
    },
    {
      id: 'clue-6-2-wang-craft',
      title: '老王的技术哲学',
      content: '老王在轮转脚本中留下备注："日志轮转看似简单，但做好不容易。关键是要让它可追溯、可回滚。"这种严谨的设计哲学与他在方舟系统中的监控设计一脉相承。他是真正的技术匠人，但遗憾的是走上了歧路。',
      triggerCommand: 'cat wang_rotate_backup/rotate_v2.sh',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat wang_rotate_backup/rotate_v2.sh',
      response:
        '#!/bin/bash\n'
        + '# 日志轮转脚本 v2.0 — Author: wang\n'
        + '# Status: DISABLED\n'
        + '...\n'
        + '# 老王备注："日志轮转看似简单，但做好不容易。"\n'
        + '\n...这个脚本的设计确实精巧：分层处理、自动归档、操作记录，面面俱到。',
      npcReaction: {
        npc: 'chen',
        text: '看到最后那行备注了吗？"关键是要让它可追溯、可回滚"——讽刺的是，他自己的数据外泄操作也是精心设计成"不可追溯"的。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'tar -tzf archive/logs-20240320.tar.gz',
      response:
        'app.log.1\n'
        + 'app.log.2\n'
        + 'app.log.3\n'
        + 'access.log.1\n'
        + 'access.log.2\n'
        + 'error.log.1',
      npcReaction: {
        npc: 'xiaomei',
        text: 'tar -tzf 可以查看压缩包内容但不解压！t=list, z=gzip, f=file。记住了！',
      },
      achievement: 'archive-inspector',
      xpBonus: 20,
    },
    {
      trigger: 'gzip -l archive/logs-20240320.tar.gz',
      response:
        '  compressed  uncompressed  ratio  uncompressed_name\n'
        + '    65011712     855638016  92.4%  archive/logs-20240320.tar',
      npcReaction: {
        npc: 'zhang',
        text: 'gzip -l 可以查看压缩统计信息。92.4% 的压缩率，日志文件就是这么好压缩。',
      },
      xpBonus: 10,
    },
  ],
}
