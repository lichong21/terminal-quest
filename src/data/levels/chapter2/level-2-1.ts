import type { LevelConfig } from '@/types/level'

export const level2_1: LevelConfig = {
  id: '2-1',
  chapterId: 2,
  title: 'ERROR 风暴',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '日志 ERROR 激增 — 需定位错误源头',
      description: '凌晨告警！日志中出现大量 ERROR。监控显示过去 1 小时内错误率从 0.1% 飙升至 12%，需要从海量日志中找到错误源头。',
      impact: '服务部分请求失败，用户侧偶现超时',
      time: '03:15',
    },
    briefing: '凌晨 3 点被告警叫醒，打开终端一看——日志里全是 ERROR。你需要用 grep 从海量日志中抽丝剥茧，找到错误的源头。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/project',
  },

  skillBriefing: [
    {
      command: 'grep',
      description: '在文件中搜索匹配指定模式的行（Global Regular Expression Print）',
      syntax: 'grep [选项] "模式" <文件名>',
      examples: [
        { cmd: 'grep "ERROR" app.log', desc: '搜索 app.log 中包含 ERROR 的所有行' },
        { cmd: 'grep -n "ERROR" app.log', desc: '搜索并显示匹配行的行号' },
        { cmd: 'grep -r "ERROR" logs/', desc: '在 logs/ 目录下递归搜索所有文件' },
        { cmd: 'grep "03:00.*ERROR" app.log', desc: '搜索同时匹配时间和错误的行（正则）' },
      ],
      isNew: true,
    },
    {
      command: 'cd',
      description: '切换工作目录（Change Directory）',
      syntax: 'cd <目录名>',
      examples: [
        { cmd: 'cd logs', desc: '进入 logs 子目录' },
        { cmd: 'cd ..', desc: '返回上一级目录' },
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
    {
      command: 'tail',
      description: '查看文件的末尾内容',
      syntax: 'tail [-n 行数] <文件名>',
      examples: [
        { cmd: 'tail -20 app.log', desc: '查看日志最后 20 行' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件的完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat report.txt', desc: '查看报告文件内容' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 构造大量真实感的日志条目，ERROR 混杂在正常日志中，
  // 关键线索：ERROR 日志指向 legacy_sync.sh 脚本
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/project/': ['logs', 'scripts', 'config', 'src', 'tmp'],
      '/home/sre/project/logs/': [
        'app.log',
        'error.log',
        'access.log',
        'sync.log',
        'cron.log',
      ],
      '/home/sre/project/scripts/': ['start.sh', 'stop.sh', 'legacy_sync.sh', 'healthcheck.sh'],
      '/home/sre/project/config/': ['app.conf', 'db.conf'],
      '/home/sre/project/src/': ['app.js', 'server.js'],
      '/home/sre/project/tmp/': ['error_report.bak'],
    },

    files: {
      // ---- 主应用日志：大量 ERROR 混杂在正常日志中 ----
      '/home/sre/project/logs/app.log':
        '[2024-01-15 02:55:01] INFO  Application heartbeat OK\n'
        + '[2024-01-15 02:55:30] INFO  Scheduled job: cleanup_tmp started\n'
        + '[2024-01-15 02:55:32] INFO  cleanup_tmp completed, removed 3 files\n'
        + '[2024-01-15 03:00:01] INFO  Cron triggered: /home/sre/project/scripts/legacy_sync.sh\n'
        + '[2024-01-15 03:00:02] WARN  legacy_sync.sh: target host 192.168.1.100 slow response (2800ms)\n'
        + '[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
        + '[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
        + '[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
        + '[2024-01-15 03:00:06] ERROR java.net.ConnectException: Connection refused (Connection refused)\n'
        + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncClient.connect(SyncClient.java:142)\n'
        + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncTask.run(SyncTask.java:89)\n'
        + '[2024-01-15 03:00:08] WARN  Connection pool: 8/10 connections in use\n'
        + '[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
        + '[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
        + '[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
        + '[2024-01-15 03:00:15] INFO  Retry attempt 1/3 for sync task\n'
        + '[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
        + '[2024-01-15 03:00:20] INFO  Retry attempt 2/3 for sync task\n'
        + '[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
        + '[2024-01-15 03:00:25] INFO  Retry attempt 3/3 for sync task\n'
        + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
        + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
        + '[2024-01-15 03:01:00] INFO  Application heartbeat OK\n'
        + '[2024-01-15 03:05:00] WARN  Disk usage /var/log: 89%\n'
        + '[2024-01-15 03:10:00] INFO  Application heartbeat OK\n'
        + '[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
        + '[2024-01-15 03:10:02] ERROR Cascade failure: 3 dependent services report unhealthy\n'
        + '[2024-01-15 03:15:00] INFO  Application heartbeat OK\n'
        + '[2024-01-15 03:15:01] WARN  Error rate exceeded threshold: 12.3% (threshold: 5%)\n'
        + '[2024-01-15 03:15:02] INFO  Alert P3 triggered: ERROR_RATE_HIGH',

      // ---- 错误日志：只记录 ERROR 级别 ----
      '/home/sre/project/logs/error.log':
        '[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
        + '[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
        + '[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
        + '[2024-01-15 03:00:06] ERROR java.net.ConnectException: Connection refused (Connection refused)\n'
        + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncClient.connect(SyncClient.java:142)\n'
        + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncTask.run(SyncTask.java:89)\n'
        + '[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
        + '[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
        + '[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
        + '[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
        + '[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
        + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
        + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
        + '[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
        + '[2024-01-15 03:10:02] ERROR Cascade failure: 3 dependent services report unhealthy',

      // ---- 访问日志 ----
      '/home/sre/project/logs/access.log':
        '192.168.1.50 - - [15/Jan/2024:02:55:01] "GET /api/health" 200 15ms\n'
        + '192.168.1.50 - - [15/Jan/2024:03:00:01] "GET /api/health" 200 12ms\n'
        + '192.168.1.52 - - [15/Jan/2024:03:00:05] "POST /api/sync" 500 5002ms\n'
        + '192.168.1.53 - - [15/Jan/2024:03:00:06] "GET /api/users" 503 30ms\n'
        + '192.168.1.54 - - [15/Jan/2024:03:00:08] "GET /api/data" 504 30000ms\n'
        + '192.168.1.50 - - [15/Jan/2024:03:00:10] "GET /api/health" 503 45ms\n'
        + '192.168.1.55 - - [15/Jan/2024:03:00:11] "POST /api/orders" 503 22ms\n'
        + '192.168.1.50 - - [15/Jan/2024:03:05:00] "GET /api/health" 200 18ms\n'
        + '192.168.1.52 - - [15/Jan/2024:03:10:01] "POST /api/sync" 500 5001ms\n'
        + '192.168.1.50 - - [15/Jan/2024:03:15:00] "GET /api/health" 200 20ms',

      // ---- 同步任务专用日志：关键线索文件 ----
      '/home/sre/project/logs/sync.log':
        '[2024-01-15 03:00:01] [legacy_sync] Task started by cron (schedule: 0 3 * * *)\n'
        + '[2024-01-15 03:00:01] [legacy_sync] Script: /home/sre/project/scripts/legacy_sync.sh\n'
        + '[2024-01-15 03:00:01] [legacy_sync] Config: sync.target=192.168.1.100, sync.port=3306\n'
        + '[2024-01-15 03:00:02] [legacy_sync] Connecting to target database...\n'
        + '[2024-01-15 03:00:05] [legacy_sync] ERROR: Connection refused - 192.168.1.100:3306\n'
        + '[2024-01-15 03:00:05] [legacy_sync] ERROR: Target host may be down or firewall blocking port 3306\n'
        + '[2024-01-15 03:00:06] [legacy_sync] WARNING: This script was written by wang, last modified 2023-11-30\n'
        + '[2024-01-15 03:00:06] [legacy_sync] WARNING: No error handling for connection failures\n'
        + '[2024-01-15 03:00:26] [legacy_sync] ERROR: All 3 retries failed. Exiting with code 1.\n'
        + '[2024-01-15 03:00:26] [legacy_sync] NOTE: legacy_sync.sh has no circuit breaker - failures cascade to main app',

      // ---- cron 日志 ----
      '/home/sre/project/logs/cron.log':
        '[2024-01-15 02:55:00] CRON: cleanup_tmp executed successfully (exit 0)\n'
        + '[2024-01-15 03:00:00] CRON: legacy_sync.sh triggered (schedule: 0 3 * * *)\n'
        + '[2024-01-15 03:00:26] CRON: legacy_sync.sh exited with code 1 (FAILURE)\n'
        + '[2024-01-15 03:10:00] CRON: legacy_sync.sh retry triggered by watchdog\n'
        + '[2024-01-15 03:10:02] CRON: legacy_sync.sh exited with code 1 (FAILURE)',

      // ---- 脚本文件 ----
      '/home/sre/project/scripts/legacy_sync.sh':
        '#!/bin/bash\n'
        + '# Data sync script - CloudPioneer\n'
        + '# Author: wang (老王)\n'
        + '# Created: 2023-06-15\n'
        + '# Last modified: 2023-11-30\n'
        + '# WARNING: DO NOT MODIFY - 老王\n'
        + '#\n'
        + '# 同步生产数据到备份库\n'
        + '# 目标: 192.168.1.100:3306\n'
        + '# 定时: 每天凌晨 3 点 (crontab: 0 3 * * *)\n'
        + '\n'
        + 'TARGET_HOST="192.168.1.100"\n'
        + 'TARGET_PORT=3306\n'
        + 'MAX_RETRY=3\n'
        + '\n'
        + 'sync_data() {\n'
        + '  mysql -h $TARGET_HOST -P $TARGET_PORT -u sync_user -p\'Sync@2023\' \\\n'
        + '    -e "SELECT 1" > /dev/null 2>&1\n'
        + '  # TODO: 实际同步逻辑被老王删掉了，只留了连接测试\n'
        + '}\n'
        + '\n'
        + 'for i in $(seq 1 $MAX_RETRY); do\n'
        + '  sync_data && exit 0\n'
        + '  echo "Retry $i failed"\n'
        + '  sleep 5\n'
        + 'done\n'
        + '\n'
        + 'echo "FATAL - all retries exhausted"\n'
        + 'exit 1',

      '/home/sre/project/scripts/start.sh':
        '#!/bin/bash\ncd /opt/app && java -jar app.jar &',
      '/home/sre/project/scripts/stop.sh':
        '#!/bin/bash\npkill -f "java -jar app.jar"',
      '/home/sre/project/scripts/healthcheck.sh':
        '#!/bin/bash\ncurl -sf http://localhost:8080/api/health || exit 1',

      '/home/sre/project/config/app.conf':
        'server.port=8080\ndb.host=localhost\ndb.port=3306\nsync.target=192.168.1.100\nsync.port=3306\nlog.level=INFO\nerror.rate.threshold=5',
      '/home/sre/project/config/db.conf':
        'host=localhost\nport=3306\nuser=root\npassword=P@ssw0rd_2023\ndatabase=cloudpioneer_prod',

      // 玩家将在步骤 7 创建此文件（grep 输出重定向），这里放旧版备份做参考
      '/home/sre/project/tmp/error_report.bak':
        '# Old error report from 2023-12-01\n[2023-12-01 03:05:00] ERROR Connection pool exhausted\n[2023-12-01 03:05:01] ERROR Failed to process request: timeout\n-- 上次也是 legacy_sync.sh 引起的 --',
    },

    metadata: {
      '/home/sre/project/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '48K', modified: 'Jan 15 03:15',
      },
      '/home/sre/project/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '12K', modified: 'Jan 15 03:10',
      },
      '/home/sre/project/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '8.5K', modified: 'Jan 15 03:15',
      },
      '/home/sre/project/logs/sync.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.1K', modified: 'Jan 15 03:00',
      },
      '/home/sre/project/logs/cron.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '1.4K', modified: 'Jan 15 03:10',
      },
      '/home/sre/project/scripts/legacy_sync.sh': {
        permissions: '-rwx------', owner: 'wang', group: 'wang',
        size: '512', modified: 'Nov 30 02:00',
      },
      '/home/sre/project/scripts/start.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '64', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/scripts/stop.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '48', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/scripts/healthcheck.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '72', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/config/app.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '256', modified: 'Nov 15 10:00',
      },
      '/home/sre/project/config/db.conf': {
        permissions: '-rw-------', owner: 'sre', group: 'sre',
        size: '128', modified: 'Nov 15 10:00',
      },
      '/home/sre/project/tmp/error_report.bak': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '180', modified: 'Dec  1 10:00',
      },
    },
  },

  // ============================================================
  // 七个步骤：从 cd 进入日志目录到最终用 grep 输出重定向保存报告
  // grep 是本关新命令，cd/ls/tail/cat 为复用
  // ============================================================
  steps: [
    // --- 步骤 0: cd 进入日志目录 ---
    {
      id: 0,
      objective: '进入日志目录，看看有哪些日志文件',
      correctAnswers: [
        { command: 'cd', requiredArgs: ['logs'] },
        { command: 'cd', requiredArgs: ['logs/'] },
        { command: 'cd', requiredArgs: ['./logs'] },
        { command: 'cd', requiredArgs: ['/home/sre/project/logs'] },
      ],
      outputs: { 'default': '' },
      reusedCommands: { 'cd': '进入子目录（第一章已学）' },
      successFeedback: null,
      errorFeedback: { generic: '先 cd 进入 logs 目录，日志文件都在那里。' },
    },

    // --- 步骤 1: ls -la 查看日志文件 ---
    {
      id: 1,
      objective: '查看日志目录下有哪些文件',
      correctAnswers: [
        { command: 'ls' },
        { command: 'ls', requiredFlags: ['-l'] },
        { command: 'ls', requiredFlags: ['-la'] },
        { command: 'ls', requiredFlags: ['-l', '-a'] },
      ],
      outputs: {
        'ls': 'access.log  app.log  cron.log  error.log  sync.log',
        'ls -l': 'total 72\n-rw-r--r--  1 app  sre  8.5K Jan 15 03:15 access.log\n-rw-r--r--  1 app  sre   48K Jan 15 03:15 app.log\n-rw-r--r--  1 root sre  1.4K Jan 15 03:10 cron.log\n-rw-r--r--  1 app  sre   12K Jan 15 03:10 error.log\n-rw-r--r--  1 app  sre  2.1K Jan 15 03:00 sync.log',
        'ls -la': 'total 72\ndrwxr-xr-x  2 app  sre  4096 Jan 15 03:15 .\ndrwxr-xr-x  6 sre  sre  4096 Jan 15 09:00 ..\n-rw-r--r--  1 app  sre  8.5K Jan 15 03:15 access.log\n-rw-r--r--  1 app  sre   48K Jan 15 03:15 app.log\n-rw-r--r--  1 root sre  1.4K Jan 15 03:10 cron.log\n-rw-r--r--  1 app  sre   12K Jan 15 03:10 error.log\n-rw-r--r--  1 app  sre  2.1K Jan 15 03:00 sync.log',
        'default': 'access.log  app.log  cron.log  error.log  sync.log',
      },
      reusedCommands: { 'ls': '查看文件列表（第一章已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '好几个日志文件，app.log 最大有 48K。先看最新的日志末尾，了解一下当前情况。',
      },
      errorFeedback: { generic: '用 ls 看看当前目录下有哪些日志文件。' },
    },

    // --- 步骤 2: tail -20 查看最新日志 ---
    {
      id: 2,
      objective: '用 tail 看看 app.log 最后 20 行，了解最新情况',
      correctAnswers: [
        { command: 'tail', requiredFlags: ['-20'], requiredArgs: ['app.log'] },
        { command: 'tail', requiredFlags: ['-n', '20'], requiredArgs: ['app.log'] },
        { command: 'tail', requiredArgs: ['app.log'] },
      ],
      outputs: {
        'default':
          '[2024-01-15 03:00:08] WARN  Connection pool: 8/10 connections in use\n'
          + '[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
          + '[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
          + '[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
          + '[2024-01-15 03:00:15] INFO  Retry attempt 1/3 for sync task\n'
          + '[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + '[2024-01-15 03:00:20] INFO  Retry attempt 2/3 for sync task\n'
          + '[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + '[2024-01-15 03:00:25] INFO  Retry attempt 3/3 for sync task\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
          + '[2024-01-15 03:01:00] INFO  Application heartbeat OK\n'
          + '[2024-01-15 03:05:00] WARN  Disk usage /var/log: 89%\n'
          + '[2024-01-15 03:10:00] INFO  Application heartbeat OK\n'
          + '[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
          + '[2024-01-15 03:10:02] ERROR Cascade failure: 3 dependent services report unhealthy\n'
          + '[2024-01-15 03:15:00] INFO  Application heartbeat OK\n'
          + '[2024-01-15 03:15:01] WARN  Error rate exceeded threshold: 12.3% (threshold: 5%)\n'
          + '[2024-01-15 03:15:02] INFO  Alert P3 triggered: ERROR_RATE_HIGH',
      },
      reusedCommands: { 'tail': '查看文件末尾（第一章已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '满屏的 ERROR... 看到 legacy_sync.sh 了吗？又是这个脚本。我们需要精确搜索一下到底有多少 ERROR。',
      },
      errorFeedback: {
        generic: '用 tail 命令查看 app.log 的最后几行。tail -20 可以看最后 20 行。',
      },
    },

    // --- 步骤 3: grep "ERROR" 基础搜索（NEW） ---
    {
      id: 3,
      objective: '从 app.log 中搜索所有包含 ERROR 的行',
      correctAnswers: [
        { command: 'grep', requiredArgs: ['ERROR', 'app.log'] },
        { command: 'grep', requiredArgs: ['"ERROR"', 'app.log'] },
      ],
      outputs: {
        'default':
          '[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
          + '[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
          + '[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
          + '[2024-01-15 03:00:06] ERROR java.net.ConnectException: Connection refused (Connection refused)\n'
          + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncClient.connect(SyncClient.java:142)\n'
          + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncTask.run(SyncTask.java:89)\n'
          + '[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
          + '[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
          + '[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
          + '[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + '[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
          + '[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
          + '[2024-01-15 03:10:02] ERROR Cascade failure: 3 dependent services report unhealthy',
      },
      newCommands: ['grep'],
      successFeedback: {
        npc: 'zhang',
        text: '15 条 ERROR！grep 会把文件中所有匹配的行都找出来。不过这些行在日志的什么位置？加个 -n 看看行号。',
      },
      errorFeedback: {
        generic: 'grep 可以搜索文件中包含特定文字的行。试试 grep "ERROR" app.log',
        specific: {
          'grep error app.log': 'Linux 区分大小写，ERROR 要大写。试试 grep "ERROR" app.log',
        },
      },
    },

    // --- 步骤 4: grep -n 显示行号（NEW） ---
    {
      id: 4,
      objective: '搜索 ERROR 并显示行号，方便定位',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['ERROR', 'app.log'] },
        { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['"ERROR"', 'app.log'] },
      ],
      outputs: {
        'default':
          '6:[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
          + '7:[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
          + '8:[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
          + '9:[2024-01-15 03:00:06] ERROR java.net.ConnectException: Connection refused (Connection refused)\n'
          + '10:[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncClient.connect(SyncClient.java:142)\n'
          + '11:[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncTask.run(SyncTask.java:89)\n'
          + '13:[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
          + '14:[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
          + '15:[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
          + '17:[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + '19:[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + '21:[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + '22:[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
          + '26:[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
          + '27:[2024-01-15 03:10:02] ERROR Cascade failure: 3 dependent services report unhealthy',
      },
      newCommands: ['grep -n'],
      successFeedback: {
        npc: 'zhang',
        text: '有行号就好定位了。看第 6 行，第一个 ERROR 就出现在 03:00:05——凌晨 3 点整触发的！这不就是 crontab 定时任务的时间吗？',
      },
      errorFeedback: {
        generic: '加上 -n 参数让 grep 显示行号。试试 grep -n "ERROR" app.log',
      },
    },

    // --- 步骤 5: grep 高级正则搜索特定时间段（NEW 进阶） ---
    {
      id: 5,
      objective: '搜索凌晨 3 点整（03:00）这个时间段的 ERROR，缩小范围',
      correctAnswers: [
        { command: 'grep', requiredArgs: ['03:00.*ERROR', 'app.log'] },
        { command: 'grep', requiredArgs: ['"03:00.*ERROR"', 'app.log'] },
        // 也接受先写 ERROR 再匹配时间的写法
        { command: 'grep', requiredArgs: ['ERROR.*03:00', 'app.log'] },
      ],
      bonusAnswers: [
        // 带行号的进阶写法
        { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['03:00.*ERROR', 'app.log'] },
      ],
      outputs: {
        'default':
          '[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
          + '[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
          + '[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
          + '[2024-01-15 03:00:06] ERROR java.net.ConnectException: Connection refused (Connection refused)\n'
          + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncClient.connect(SyncClient.java:142)\n'
          + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncTask.run(SyncTask.java:89)\n'
          + '[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
          + '[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
          + '[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
          + '[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + '[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted',
      },
      reusedCommands: { 'grep': '用正则表达式精确匹配时间+错误（进阶用法）' },
      successFeedback: {
        npc: 'zhang',
        text: '这就是正则表达式的威力！"03:00.*ERROR" 表示 03:00 后面跟任意字符再跟 ERROR。13 条里有 8 条直接提到 legacy_sync.sh——源头就是它！但其他日志文件里会不会也有线索？',
      },
      errorFeedback: {
        generic: '用正则搜索特定时间段的 ERROR。grep "03:00.*ERROR" app.log 表示搜索 03:00 和 ERROR 同时出现的行。',
        specific: {
          'grep "03:00" app.log': '只搜 03:00 会包含 INFO 和 WARN，试试 grep "03:00.*ERROR" 精确匹配。',
        },
      },
    },

    // --- 步骤 6: grep -r 递归搜索整个 logs 目录（NEW） ---
    {
      id: 6,
      objective: '在整个 logs 目录下递归搜索 legacy_sync 关键字，看看所有日志怎么说',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['legacy_sync', '.'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['"legacy_sync"', '.'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['legacy_sync', '/home/sre/project/logs'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['legacy_sync', '/home/sre/project/logs/'] },
        // 也接受 -rn 组合
        { command: 'grep', requiredFlags: ['-rn'], requiredArgs: ['legacy_sync', '.'] },
      ],
      outputs: {
        // 递归搜索结果，文件名:匹配行 格式
        'default':
          './app.log:[2024-01-15 03:00:01] INFO  Cron triggered: /home/sre/project/scripts/legacy_sync.sh\n'
          + './app.log:[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
          + './app.log:[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
          + './app.log:[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + './app.log:[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + './app.log:[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + './app.log:[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
          + './app.log:[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
          + './error.log:[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
          + './error.log:[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
          + './error.log:[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + './error.log:[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + './error.log:[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + './error.log:[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
          + './error.log:[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
          + './sync.log:[2024-01-15 03:00:01] [legacy_sync] Task started by cron (schedule: 0 3 * * *)\n'
          + './sync.log:[2024-01-15 03:00:01] [legacy_sync] Script: /home/sre/project/scripts/legacy_sync.sh\n'
          + './sync.log:[2024-01-15 03:00:01] [legacy_sync] Config: sync.target=192.168.1.100, sync.port=3306\n'
          + './sync.log:[2024-01-15 03:00:05] [legacy_sync] ERROR: Connection refused - 192.168.1.100:3306\n'
          + './sync.log:[2024-01-15 03:00:06] [legacy_sync] WARNING: This script was written by wang, last modified 2023-11-30\n'
          + './sync.log:[2024-01-15 03:00:06] [legacy_sync] WARNING: No error handling for connection failures\n'
          + './sync.log:[2024-01-15 03:00:26] [legacy_sync] ERROR: All 3 retries failed. Exiting with code 1.\n'
          + './sync.log:[2024-01-15 03:00:26] [legacy_sync] NOTE: legacy_sync.sh has no circuit breaker - failures cascade to main app\n'
          + './cron.log:[2024-01-15 03:00:00] CRON: legacy_sync.sh triggered (schedule: 0 3 * * *)\n'
          + './cron.log:[2024-01-15 03:00:26] CRON: legacy_sync.sh exited with code 1 (FAILURE)\n'
          + './cron.log:[2024-01-15 03:10:00] CRON: legacy_sync.sh retry triggered by watchdog\n'
          + './cron.log:[2024-01-15 03:10:02] CRON: legacy_sync.sh exited with code 1 (FAILURE)',
      },
      newCommands: ['grep -r'],
      successFeedback: {
        npc: 'zhang',
        text: 'grep -r 递归搜索太好用了！四个日志文件全指向同一个罪魁祸首：legacy_sync.sh。sync.log 里还写了"No error handling for connection failures"——老王写的脚本没有容错机制！把结果保存下来，我们要写报告。',
      },
      errorFeedback: {
        generic: '用 grep -r 可以递归搜索目录下所有文件。试试 grep -r "legacy_sync" .',
        specific: {
          'grep legacy_sync *.log': '这样只搜索当前目录。用 -r 参数可以递归搜索所有子目录。',
        },
      },
    },

    // --- 步骤 7: grep 输出重定向保存报告 + cat 验证 ---
    {
      id: 7,
      objective: '把 ERROR 搜索结果保存到报告文件 error_report.txt，然后用 cat 确认内容',
      correctAnswers: [
        // grep 重定向到文件（使用 fullPattern 匹配重定向语法）
        { command: 'grep', requiredArgs: ['ERROR', 'app.log'], fullPattern: /grep\s+(-n\s+)?"?ERROR"?\s+app\.log\s*>\s*error_report\.txt/ },
        { command: 'grep', requiredArgs: ['ERROR', 'app.log'], fullPattern: /grep\s+"?ERROR"?\s+app\.log\s*>\s*\.\.\/error_report\.txt/ },
      ],
      bonusAnswers: [
        // 带 -n 的进阶写法
        { command: 'grep', requiredFlags: ['-n'], requiredArgs: ['ERROR', 'app.log'], fullPattern: /grep\s+-n\s+"?ERROR"?\s+app\.log\s*>\s*error_report\.txt/ },
      ],
      outputs: {
        'default': '',
        // cat 验证输出（步骤验证器在检测到 cat error_report.txt 时展示）
        'cat error_report.txt':
          '[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
          + '[2024-01-15 03:00:05] ERROR legacy_sync.sh: sync_data() failed - cannot reach target DB\n'
          + '[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
          + '[2024-01-15 03:00:06] ERROR java.net.ConnectException: Connection refused (Connection refused)\n'
          + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncClient.connect(SyncClient.java:142)\n'
          + '[2024-01-15 03:00:07] ERROR   at com.cloudpioneer.sync.SyncTask.run(SyncTask.java:89)\n'
          + '[2024-01-15 03:00:10] ERROR Connection pool exhausted - all 10 connections busy\n'
          + '[2024-01-15 03:00:10] ERROR Failed to process incoming request: pool timeout after 5000ms\n'
          + '[2024-01-15 03:00:11] ERROR Request /api/users returned 503 Service Unavailable\n'
          + '[2024-01-15 03:00:16] ERROR legacy_sync.sh: Retry 1 failed - Connection refused\n'
          + '[2024-01-15 03:00:21] ERROR legacy_sync.sh: Retry 2 failed - Connection refused\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: Retry 3 failed - giving up\n'
          + '[2024-01-15 03:00:26] ERROR legacy_sync.sh: FATAL - all retries exhausted, data sync aborted\n'
          + '[2024-01-15 03:10:01] ERROR legacy_sync.sh: scheduled retry - Connection refused to 192.168.1.100:3306\n'
          + '[2024-01-15 03:10:02] ERROR Cascade failure: 3 dependent services report unhealthy',
      },
      reusedCommands: { 'cat': '查看文件内容验证保存结果（第一章已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '报告保存好了。> 是输出重定向，把命令结果写入文件而不是显示在屏幕上。这是 SRE 的基本功——排查问题要留痕。',
      },
      errorFeedback: {
        generic: '用 > 可以把命令输出保存到文件。试试 grep "ERROR" app.log > error_report.txt，然后 cat error_report.txt 验证。',
        specific: {
          'grep "ERROR" app.log >> error_report.txt': '>> 是追加，> 是覆盖写入。这里用 > 就行。',
        },
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 监控] P3 告警：错误率超过阈值 (12.3% > 5%)，触发时间 03:15' },
      { npc: 'zhang', text: '被告警叫醒了？我也是。日志里一堆 ERROR，你赶紧上去看看。' },
      { npc: 'zhang', text: '上次那个定时任务的事你查了吗？这次不会又是老王的遗产吧？' },
    ],
    stepDialogs: {
      // 步骤 3：第一次使用 grep 时的引导
      3: [
        { npc: 'zhang', text: '光用眼睛在几千行日志里找 ERROR 太慢了。grep 就是干这个的——从文件里搜索你想要的内容。' },
        { npc: 'xiaomei', text: '张哥，grep 是什么的缩写啊？' },
        { npc: 'zhang', text: 'Global Regular Expression Print。翻译过来就是"用正则表达式全局搜索并打印"。记住这个命令，以后天天用。' },
      ],
      // 步骤 5：正则表达式进阶
      5: [
        { npc: 'zhang', text: 'ERROR 太多了，直接搜会眼花。我们可以用正则缩小范围——比如只看凌晨 3 点那一分钟的。' },
        { npc: 'xiaomei', text: '"03:00.*ERROR" 里的 .* 是什么意思？' },
        { npc: 'zhang', text: '. 表示任意单个字符，* 表示重复零次或多次。合起来 .* 就是"中间有什么都行"。' },
      ],
      // 步骤 6：递归搜索时的提示
      6: [
        { npc: 'zhang', text: '一个日志文件不够。真正的排查要跨文件搜索，看看不同日志对同一事件怎么记录的。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '证据确凿了。所有 ERROR 都指向 legacy_sync.sh——老王写的数据同步脚本。' },
      { npc: 'zhang', text: '这脚本每天凌晨 3 点跑，连接 192.168.1.100 的数据库做同步。目标机器挂了它就疯狂报错，还没有熔断机制，把连接池都打满了。' },
      { npc: 'xiaomei', text: '所以错误的源头不是我们的应用，是这个同步脚本把资源耗光了？' },
      { npc: 'zhang', text: '对。下一步得去看看这个 legacy_sync.sh 到底干了什么。老王说"别动它"，但现在它在搞破坏，不查不行了。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-2-1-error-source',
      title: 'ERROR 风暴的源头',
      content: '所有 ERROR 日志最终指向 legacy_sync.sh 脚本。该脚本由 wang（老王）编写，每天凌晨 3:00 由 crontab 触发，连接 192.168.1.100:3306 做数据同步。目标主机不可达时脚本无容错机制，导致连接池耗尽、服务雪崩。',
      triggerCommand: 'grep -r legacy_sync .',
      hidden: false,
    },
    {
      id: 'clue-2-1-sync-target',
      title: '神秘的同步目标',
      content: 'legacy_sync.sh 的同步目标是 192.168.1.100:3306。这个 IP 在 app.conf 中也有配置（sync.target），但没有人知道这台机器是什么、归谁管。',
      hidden: false,
    },
    {
      id: 'clue-2-1-no-circuit-breaker',
      title: '缺失的熔断机制',
      content: 'sync.log 中明确记录：legacy_sync.sh has no circuit breaker - failures cascade to main app。老王的脚本没有熔断保护，失败会级联影响主应用。',
      triggerCommand: 'cat sync.log',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat ../scripts/legacy_sync.sh',
      response:
        '#!/bin/bash\n'
        + '# Data sync script - CloudPioneer\n'
        + '# Author: wang (老王)\n'
        + '# Created: 2023-06-15\n'
        + '# Last modified: 2023-11-30\n'
        + '# WARNING: DO NOT MODIFY - 老王\n'
        + '#\n'
        + '# TODO: 实际同步逻辑被老王删掉了，只留了连接测试\n'
        + '\n'
        + '...这个脚本连真正的同步逻辑都没有，只是在测连接？',
      npcReaction: { npc: 'zhang', text: '老王说别动这个脚本，结果脚本里连正经逻辑都没写？这人到底在搞什么...' },
      xpBonus: 15,
    },
    {
      trigger: 'grep -r password .',
      response:
        './cron.log: (no match)\n'
        + '...等等，你在找密码？\n'
        + '提示：db.conf 里可能有你感兴趣的东西，但现在不是时候。',
      npcReaction: { npc: 'zhang', text: '搜密码？你这思路倒是挺...安全审计的。不过现在先把 ERROR 的事处理了。' },
      achievement: 'security-mindset',
      xpBonus: 10,
    },
    {
      trigger: 'grep -c ERROR app.log',
      response: '15',
      npcReaction: { npc: 'zhang', text: '不错，grep -c 可以直接数匹配行数。15 条 ERROR，够写一份不错的故障报告了。' },
      xpBonus: 10,
    },
  ],
}
