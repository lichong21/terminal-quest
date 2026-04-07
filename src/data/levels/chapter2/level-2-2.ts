import type { LevelConfig } from '@/types/level'

export const level2_2: LevelConfig = {
  id: '2-2',
  chapterId: 2,
  title: '磁盘告急',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: '磁盘使用率 92% — 紧急清理',
      description: '运维监控告警！服务器 /dev/sda1 磁盘使用率已达 92%，日志文件持续膨胀。若不及时清理，预计今晚将 100% 满盘导致服务宕机。',
      impact: '磁盘写满将导致数据库无法写入、应用崩溃、全站不可用',
      time: '14:30',
    },
    briefing: '下午两点半，监控大屏突然飘红——磁盘使用率 92%！日志文件疯涨，必须赶在今晚之前找出占空间的元凶并清理。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/project',
  },

  skillBriefing: [
    {
      command: 'df',
      description: '查看磁盘整体使用情况（Disk Free）',
      syntax: 'df [选项]',
      examples: [
        { cmd: 'df -h', desc: '以人类可读格式（KB/MB/GB）显示磁盘使用情况' },
        { cmd: 'df -h /home', desc: '查看 /home 所在分区的磁盘使用情况' },
      ],
      isNew: true,
    },
    {
      command: 'du',
      description: '查看目录或文件占用的磁盘空间（Disk Usage）',
      syntax: 'du [选项] [路径]',
      examples: [
        { cmd: 'du -sh *', desc: '显示当前目录下每个子目录/文件的大小汇总' },
        { cmd: 'du -sh logs/', desc: '查看 logs 目录总大小' },
      ],
      isNew: true,
    },
    {
      command: 'find',
      description: '在目录树中搜索文件（按名称、大小、时间等条件）',
      syntax: 'find <路径> [条件]',
      examples: [
        { cmd: 'find . -size +100M', desc: '查找当前目录下所有大于 100MB 的文件' },
        { cmd: 'find . -name "*.log"', desc: '查找所有 .log 文件' },
        { cmd: 'find . -size +50M -name "*.log"', desc: '查找大于 50MB 的日志文件' },
      ],
      isNew: true,
    },
    {
      command: 'rm',
      description: '删除文件或目录（Remove）',
      syntax: 'rm [选项] <文件名>',
      examples: [
        { cmd: 'rm old.log', desc: '删除文件 old.log' },
        { cmd: 'rm -i important.log', desc: '删除前交互确认' },
      ],
      isNew: true,
    },
    {
      command: 'cp',
      description: '复制文件或目录（Copy）',
      syntax: 'cp [选项] <源文件> <目标>',
      examples: [
        { cmd: 'cp data.log data.log.bak', desc: '备份文件' },
        { cmd: 'cp -r logs/ logs_backup/', desc: '递归复制整个目录' },
      ],
      isNew: false,
    },
    {
      command: 'ls',
      description: '列出目录中的文件和子目录',
      syntax: 'ls [选项] [路径]',
      examples: [
        { cmd: 'ls -lh', desc: '详细列表，文件大小以人类可读格式显示' },
      ],
      isNew: false,
    },
    {
      command: 'cd',
      description: '切换工作目录',
      syntax: 'cd <目录名>',
      examples: [
        { cmd: 'cd logs', desc: '进入 logs 子目录' },
      ],
      isNew: false,
    },
    {
      command: 'head / tail',
      description: '查看文件开头或末尾内容',
      syntax: 'head/tail [-n 行数] <文件名>',
      examples: [
        { cmd: 'head -20 app.log', desc: '查看文件前 20 行' },
        { cmd: 'tail -20 app.log', desc: '查看文件最后 20 行' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat readme.txt', desc: '查看文件内容' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 模拟磁盘告急场景：logs 目录下有巨大的日志文件，
  // build 目录有残留的构建产物，tmp 里有过期缓存。
  // 关键线索：system_monitor.log 每小时写一次，记录了奇怪的系统状态，
  // 是导致磁盘空间被占满的主要元凶。
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/project/': ['logs', 'scripts', 'config', 'src', 'build', 'tmp', 'backups'],
      '/home/sre/project/logs/': [
        'app.log',
        'app.log.1',
        'app.log.2',
        'app.log.3',
        'error.log',
        'access.log',
        'system_monitor.log',
        'sync.log',
        'debug_full.log',
      ],
      '/home/sre/project/scripts/': ['start.sh', 'stop.sh', 'legacy_sync.sh', 'monitor_cron.sh', 'cleanup.sh'],
      '/home/sre/project/config/': ['app.conf', 'db.conf', 'monitor.conf'],
      '/home/sre/project/src/': ['app.js', 'server.js', 'utils.js'],
      '/home/sre/project/build/': ['app-v1.2.0.tar.gz', 'app-v1.1.9.tar.gz', 'app-v1.1.8.tar.gz', 'node_modules.bak'],
      '/home/sre/project/tmp/': ['session_cache.dat', 'upload_tmp_032.bin', 'core.dump'],
      '/home/sre/project/backups/': ['db_backup_0112.sql.gz', 'db_backup_0105.sql.gz'],
    },

    files: {
      // ---- 主应用日志（中等大小，正常） ----
      '/home/sre/project/logs/app.log':
        '[2024-01-15 14:00:01] INFO  Application heartbeat OK\n'
        + '[2024-01-15 14:05:00] INFO  Request processed: /api/users (200, 45ms)\n'
        + '[2024-01-15 14:10:00] INFO  Application heartbeat OK\n'
        + '[2024-01-15 14:15:01] WARN  Disk usage alert: /dev/sda1 at 90%\n'
        + '[2024-01-15 14:20:00] INFO  Application heartbeat OK\n'
        + '[2024-01-15 14:25:00] WARN  Disk usage alert: /dev/sda1 at 91%\n'
        + '[2024-01-15 14:30:00] WARN  Disk usage alert: /dev/sda1 at 92%\n'
        + '[2024-01-15 14:30:01] INFO  Alert P2 triggered: DISK_USAGE_CRITICAL',

      // ---- 旧的轮转日志（可以安全删除） ----
      '/home/sre/project/logs/app.log.1':
        '[2024-01-08 00:00:01] INFO  Application heartbeat OK\n'
        + '[2024-01-08 03:00:01] INFO  Cron triggered: legacy_sync.sh\n'
        + '[2024-01-08 06:00:00] INFO  Daily report generated\n'
        + '... (7天前的旧日志，可以安全清理)',

      '/home/sre/project/logs/app.log.2':
        '[2024-01-01 00:00:01] INFO  Application heartbeat OK\n'
        + '[2024-01-01 12:00:00] INFO  New Year maintenance completed\n'
        + '... (14天前的旧日志，可以安全清理)',

      '/home/sre/project/logs/app.log.3':
        '[2023-12-25 00:00:01] INFO  Application heartbeat OK\n'
        + '[2023-12-25 10:00:00] INFO  Holiday mode activated\n'
        + '... (21天前的旧日志，可以安全清理)',

      // ---- 错误日志 ----
      '/home/sre/project/logs/error.log':
        '[2024-01-15 03:00:05] ERROR legacy_sync.sh: Connection refused to 192.168.1.100:3306\n'
        + '[2024-01-15 03:00:06] ERROR Application caught unhandled exception from sync module\n'
        + '[2024-01-15 14:30:00] ERROR Disk usage critical: 92%',

      // ---- 访问日志 ----
      '/home/sre/project/logs/access.log':
        '192.168.1.50 - - [15/Jan/2024:14:00:01] "GET /api/health" 200 15ms\n'
        + '192.168.1.52 - - [15/Jan/2024:14:05:00] "GET /api/users" 200 45ms\n'
        + '192.168.1.53 - - [15/Jan/2024:14:10:00] "POST /api/data" 200 120ms\n'
        + '192.168.1.50 - - [15/Jan/2024:14:15:00] "GET /api/health" 200 18ms\n'
        + '192.168.1.55 - - [15/Jan/2024:14:20:00] "GET /api/metrics" 200 35ms',

      // ---- 系统监控日志：元凶！每小时写大量数据，记录了奇怪的系统状态 ----
      '/home/sre/project/logs/system_monitor.log':
        '# System Monitor Log - Auto-generated by monitor_cron.sh\n'
        + '# Schedule: every hour (0 * * * *)\n'
        + '# WARNING: This log is never rotated!\n'
        + '\n'
        + '[2024-01-15 00:00:00] === HOURLY SYSTEM STATE DUMP ===\n'
        + '[2024-01-15 00:00:00] CPU: 23% | MEM: 67% | DISK: 85% | NET_IN: 12MB/s | NET_OUT: 8MB/s\n'
        + '[2024-01-15 00:00:01] PROCESS_LIST: [PID 1] init, [PID 234] java -jar app.jar, [PID 567] nginx...\n'
        + '[2024-01-15 00:00:01] FULL_NETSTAT: tcp 0 0 0.0.0.0:8080 0.0.0.0:* LISTEN ...(省略 200 行)\n'
        + '[2024-01-15 00:00:02] FULL_IOSTAT: avg-cpu: %user 12.3 %system 5.6 %iowait 2.1 ...(省略 50 行)\n'
        + '[2024-01-15 00:00:03] ANOMALY_DETECTED: Outbound connection to 203.0.113.42:4444 every 3600s\n'
        + '[2024-01-15 00:00:03] ANOMALY_DETAIL: Process legacy_sync.sh (PID 892) connecting to unknown external IP\n'
        + '[2024-01-15 00:00:04] ANOMALY_DETAIL: Data transferred: 2.3MB outbound per cycle\n'
        + '[2024-01-15 01:00:00] === HOURLY SYSTEM STATE DUMP ===\n'
        + '[2024-01-15 01:00:00] CPU: 18% | MEM: 65% | DISK: 86% | NET_IN: 8MB/s | NET_OUT: 6MB/s\n'
        + '[2024-01-15 01:00:01] PROCESS_LIST: [PID 1] init, [PID 234] java -jar app.jar...\n'
        + '[2024-01-15 01:00:03] ANOMALY_DETECTED: Outbound connection to 203.0.113.42:4444 every 3600s\n'
        + '[2024-01-15 01:00:03] ANOMALY_DETAIL: Process legacy_sync.sh (PID 892) connecting to unknown external IP\n'
        + '...(中间省略数小时的类似记录)...\n'
        + '[2024-01-15 13:00:00] === HOURLY SYSTEM STATE DUMP ===\n'
        + '[2024-01-15 13:00:00] CPU: 45% | MEM: 78% | DISK: 91% | NET_IN: 25MB/s | NET_OUT: 15MB/s\n'
        + '[2024-01-15 13:00:03] ANOMALY_DETECTED: Outbound connection to 203.0.113.42:4444 every 3600s\n'
        + '[2024-01-15 13:00:03] ANOMALY_DETAIL: Process legacy_sync.sh (PID 892) connecting to unknown external IP\n'
        + '[2024-01-15 13:00:04] ANOMALY_DETAIL: Cumulative data transferred: 31.2MB outbound today\n'
        + '[2024-01-15 14:00:00] === HOURLY SYSTEM STATE DUMP ===\n'
        + '[2024-01-15 14:00:00] CPU: 52% | MEM: 80% | DISK: 92% | NET_IN: 30MB/s | NET_OUT: 18MB/s\n'
        + '[2024-01-15 14:00:03] ANOMALY_DETECTED: Outbound connection to 203.0.113.42:4444 every 3600s\n'
        + '[2024-01-15 14:00:03] ANOMALY_DETAIL: Process legacy_sync.sh (PID 892) connecting to unknown external IP\n'
        + '[2024-01-15 14:00:04] ANOMALY_DETAIL: Cumulative data transferred: 33.5MB outbound today',

      // ---- 同步日志（延续 2-1 剧情） ----
      '/home/sre/project/logs/sync.log':
        '[2024-01-15 03:00:01] [legacy_sync] Task started by cron\n'
        + '[2024-01-15 03:00:05] [legacy_sync] ERROR: Connection refused - 192.168.1.100:3306\n'
        + '[2024-01-15 03:00:26] [legacy_sync] ERROR: All 3 retries failed. Exiting with code 1.',

      // ---- 调试日志（巨大，被遗忘的调试输出） ----
      '/home/sre/project/logs/debug_full.log':
        '# DEBUG LOG - Full trace output\n'
        + '# Created by: dev team during v1.1.8 debugging session\n'
        + '# Date: 2023-12-20\n'
        + '# NOTE: Someone forgot to turn off debug logging!\n'
        + '\n'
        + '[2023-12-20 09:00:00] DEBUG Entering function: handleRequest()\n'
        + '[2023-12-20 09:00:00] DEBUG   params: {user_id: 1234, action: "query"}\n'
        + '[2023-12-20 09:00:00] DEBUG   stack: handleRequest -> validateInput -> queryDB\n'
        + '[2023-12-20 09:00:01] DEBUG   SQL: SELECT * FROM users WHERE id=1234\n'
        + '[2023-12-20 09:00:01] DEBUG   Result: {rows: 1, time: 12ms}\n'
        + '...(省略数万行调试输出)...\n'
        + '[2023-12-20 18:00:00] DEBUG Session ended. Total debug entries: 847,293',

      // ---- 脚本文件 ----
      '/home/sre/project/scripts/start.sh':
        '#!/bin/bash\ncd /opt/app && java -jar app.jar &',

      '/home/sre/project/scripts/stop.sh':
        '#!/bin/bash\npkill -f "java -jar app.jar"',

      '/home/sre/project/scripts/legacy_sync.sh':
        '#!/bin/bash\n'
        + '# Data sync script - CloudPioneer\n'
        + '# Author: wang (老王)\n'
        + '# WARNING: DO NOT MODIFY\n'
        + 'TARGET_HOST="192.168.1.100"\n'
        + 'sync_data() {\n'
        + '  mysql -h $TARGET_HOST -P 3306 -u sync_user -e "SELECT 1" > /dev/null 2>&1\n'
        + '}\n'
        + 'sync_data || exit 1',

      // ---- 监控脚本：产出 system_monitor.log 的元凶 ----
      '/home/sre/project/scripts/monitor_cron.sh':
        '#!/bin/bash\n'
        + '# System monitor - runs every hour via cron\n'
        + '# Author: unknown (没有署名)\n'
        + '# Created: 2023-08-01\n'
        + '# Crontab: 0 * * * * /home/sre/project/scripts/monitor_cron.sh\n'
        + '#\n'
        + '# BUG: 日志从不轮转，文件会无限增长！\n'
        + '# BUG: 每次运行都会 dump 完整的 netstat 和 iostat 输出\n'
        + '#\n'
        + 'LOG="/home/sre/project/logs/system_monitor.log"\n'
        + 'echo "=== HOURLY SYSTEM STATE DUMP ===" >> $LOG\n'
        + 'echo "CPU: $(top -bn1 | head -1) | MEM: $(free -h) | DISK: $(df -h /)" >> $LOG\n'
        + 'ps aux >> $LOG        # 完整进程列表！\n'
        + 'netstat -antp >> $LOG  # 完整网络连接！\n'
        + 'iostat -x >> $LOG      # 完整磁盘IO！\n'
        + '# TODO: 加日志轮转\n'
        + '# TODO: 只记录异常而非全量数据',

      '/home/sre/project/scripts/cleanup.sh':
        '#!/bin/bash\n'
        + '# Cleanup script - NOT in crontab (nobody set it up)\n'
        + '# This script was supposed to rotate logs but was never deployed\n'
        + 'find /home/sre/project/logs -name "*.log.*" -mtime +7 -delete\n'
        + 'echo "Cleanup completed"',

      // ---- 配置文件 ----
      '/home/sre/project/config/app.conf':
        'server.port=8080\ndb.host=localhost\ndb.port=3306\nlog.level=INFO\nlog.max_size=50M\nlog.rotate=true',

      '/home/sre/project/config/db.conf':
        'host=localhost\nport=3306\nuser=root\npassword=P@ssw0rd_2023\ndatabase=cloudpioneer_prod',

      '/home/sre/project/config/monitor.conf':
        '# Monitor configuration\nmonitor.interval=3600\nmonitor.log=/home/sre/project/logs/system_monitor.log\nmonitor.rotate=false\n# ^^ rotate 被设成了 false！',

      // ---- 源码 ----
      '/home/sre/project/src/app.js':
        'const express = require("express");\nconst app = express();\n// ... application code',

      '/home/sre/project/src/server.js':
        'const app = require("./app");\napp.listen(8080);',

      '/home/sre/project/src/utils.js':
        'module.exports = { formatDate: (d) => d.toISOString() };',

      // ---- 构建产物（旧版本残留，可清理） ----
      '/home/sre/project/build/app-v1.2.0.tar.gz':
        '(binary: 当前版本构建包)',

      '/home/sre/project/build/app-v1.1.9.tar.gz':
        '(binary: 上一版本构建包，可清理)',

      '/home/sre/project/build/app-v1.1.8.tar.gz':
        '(binary: 更早版本构建包，可清理)',

      '/home/sre/project/build/node_modules.bak':
        '(binary: 有人手动备份了 node_modules，占了大量空间)',

      // ---- 临时文件 ----
      '/home/sre/project/tmp/session_cache.dat':
        '(binary: session cache data)',

      '/home/sre/project/tmp/upload_tmp_032.bin':
        '(binary: orphaned upload temp file)',

      '/home/sre/project/tmp/core.dump':
        '(binary: core dump from crash on 2024-01-10)',

      // ---- 备份文件 ----
      '/home/sre/project/backups/db_backup_0112.sql.gz':
        '(binary: database backup 2024-01-12)',

      '/home/sre/project/backups/db_backup_0105.sql.gz':
        '(binary: database backup 2024-01-05)',
    },

    // ============================================================
    // 文件元数据：大小是关键！
    // system_monitor.log (680MB) 和 debug_full.log (420MB) 是巨大文件，
    // 旧日志和构建产物也占不少空间。
    // ============================================================
    metadata: {
      '/home/sre/project/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '48K', modified: 'Jan 15 14:30',
      },
      '/home/sre/project/logs/app.log.1': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '52M', modified: 'Jan  8 23:59',
      },
      '/home/sre/project/logs/app.log.2': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '48M', modified: 'Jan  1 23:59',
      },
      '/home/sre/project/logs/app.log.3': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '45M', modified: 'Dec 25 23:59',
      },
      '/home/sre/project/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '3.2K', modified: 'Jan 15 14:30',
      },
      '/home/sre/project/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '12M', modified: 'Jan 15 14:20',
      },
      '/home/sre/project/logs/system_monitor.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '680M', modified: 'Jan 15 14:00',
      },
      '/home/sre/project/logs/sync.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.1K', modified: 'Jan 15 03:00',
      },
      '/home/sre/project/logs/debug_full.log': {
        permissions: '-rw-r--r--', owner: 'dev', group: 'sre',
        size: '420M', modified: 'Dec 20 18:00',
      },
      '/home/sre/project/scripts/start.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '64', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/scripts/stop.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '48', modified: 'Oct 10 09:00',
      },
      '/home/sre/project/scripts/legacy_sync.sh': {
        permissions: '-rwx------', owner: 'wang', group: 'wang',
        size: '256', modified: 'Nov 30 02:00',
      },
      '/home/sre/project/scripts/monitor_cron.sh': {
        permissions: '-rwxr-xr-x', owner: 'root', group: 'sre',
        size: '512', modified: 'Aug  1 10:00',
      },
      '/home/sre/project/scripts/cleanup.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '180', modified: 'Sep 15 11:00',
      },
      '/home/sre/project/config/app.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '256', modified: 'Nov 15 10:00',
      },
      '/home/sre/project/config/db.conf': {
        permissions: '-rw-------', owner: 'sre', group: 'sre',
        size: '128', modified: 'Nov 15 10:00',
      },
      '/home/sre/project/config/monitor.conf': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '145', modified: 'Aug  1 10:00',
      },
      '/home/sre/project/src/app.js': {
        permissions: '-rw-r--r--', owner: 'dev', group: 'sre',
        size: '4.2K', modified: 'Jan 10 16:00',
      },
      '/home/sre/project/src/server.js': {
        permissions: '-rw-r--r--', owner: 'dev', group: 'sre',
        size: '512', modified: 'Jan 10 16:00',
      },
      '/home/sre/project/src/utils.js': {
        permissions: '-rw-r--r--', owner: 'dev', group: 'sre',
        size: '256', modified: 'Jan  5 09:00',
      },
      '/home/sre/project/build/app-v1.2.0.tar.gz': {
        permissions: '-rw-r--r--', owner: 'ci', group: 'sre',
        size: '85M', modified: 'Jan 12 20:00',
      },
      '/home/sre/project/build/app-v1.1.9.tar.gz': {
        permissions: '-rw-r--r--', owner: 'ci', group: 'sre',
        size: '82M', modified: 'Jan  5 18:00',
      },
      '/home/sre/project/build/app-v1.1.8.tar.gz': {
        permissions: '-rw-r--r--', owner: 'ci', group: 'sre',
        size: '80M', modified: 'Dec 28 15:00',
      },
      '/home/sre/project/build/node_modules.bak': {
        permissions: '-rw-r--r--', owner: 'xiaomei', group: 'sre',
        size: '320M', modified: 'Dec 15 14:00',
      },
      '/home/sre/project/tmp/session_cache.dat': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '15M', modified: 'Jan 15 14:00',
      },
      '/home/sre/project/tmp/upload_tmp_032.bin': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '45M', modified: 'Jan  3 08:00',
      },
      '/home/sre/project/tmp/core.dump': {
        permissions: '-rw-------', owner: 'root', group: 'root',
        size: '128M', modified: 'Jan 10 03:22',
      },
      '/home/sre/project/backups/db_backup_0112.sql.gz': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '95M', modified: 'Jan 12 02:00',
      },
      '/home/sre/project/backups/db_backup_0105.sql.gz': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '92M', modified: 'Jan  5 02:00',
      },
    },
  },

  // ============================================================
  // 七个步骤：从 df -h 全局概览到最终删除旧日志
  // df, du, find -size, find -name, rm 为新命令
  // ls -lh, cd, head, tail, cp, cat 为复用命令
  // ============================================================
  steps: [
    // --- 步骤 0: df -h 查看磁盘整体情况 (NEW) ---
    {
      id: 0,
      objective: '查看服务器磁盘的整体使用情况',
      correctAnswers: [
        { command: 'df', requiredFlags: ['-h'] },
      ],
      bonusAnswers: [
        { command: 'df', requiredFlags: ['-h'], requiredArgs: ['/'] },
        { command: 'df', requiredFlags: ['-h'], requiredArgs: ['/home'] },
      ],
      outputs: {
        'default':
          'Filesystem      Size  Used Avail Use% Mounted on\n'
          + '/dev/sda1        50G   46G  4.0G  92% /\n'
          + 'tmpfs           3.9G   12M  3.9G   1% /dev/shm\n'
          + '/dev/sda2       200G   45G  155G  23% /data',
      },
      newCommands: ['df'],
      successFeedback: {
        npc: 'zhang',
        text: '92%！根分区 50G 用了 46G，只剩 4G 了。-h 参数让大小显示成人类能看懂的格式。得赶紧查是哪个目录在吃空间。',
      },
      errorFeedback: {
        generic: '用 df -h 查看磁盘使用情况。-h 表示 human-readable（人类可读格式）。',
      },
    },

    // --- 步骤 1: du -sh * 看各子目录空间占用 (NEW) ---
    {
      id: 1,
      objective: '查看当前目录下每个子目录和文件占了多少空间',
      correctAnswers: [
        { command: 'du', requiredFlags: ['-sh'], requiredArgs: ['*'] },
        { command: 'du', requiredFlags: ['-s', '-h'], requiredArgs: ['*'] },
      ],
      bonusAnswers: [
        { command: 'du', requiredFlags: ['-sh'] },
      ],
      outputs: {
        'default':
          '1.2G\tlogs\n'
          + '568M\tbuild\n'
          + '188M\ttmp\n'
          + '187M\tbackups\n'
          + '5.0K\tsrc\n'
          + '1.5K\tscripts\n'
          + '1.0K\tconfig',
      },
      newCommands: ['du'],
      successFeedback: {
        npc: 'zhang',
        text: 'logs 目录 1.2G 是大头！build 目录 568M 也不小。-s 是 summary（汇总），-h 还是那个 human-readable。先去看看 logs 里面到底什么文件这么大。',
      },
      errorFeedback: {
        generic: 'du -sh * 可以查看当前目录下每个项目的大小。-s 汇总，-h 人类可读格式。',
      },
    },

    // --- 步骤 2: find 查找超过 100MB 的大文件 (NEW) ---
    {
      id: 2,
      objective: '找出项目中所有超过 100MB 的文件',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-size', '+100M'] },
        { command: 'find', requiredArgs: ['/home/sre/project', '-size', '+100M'] },
      ],
      bonusAnswers: [
        { command: 'find', requiredArgs: ['.', '-size', '+50M'] },
      ],
      outputs: {
        'default':
          './logs/system_monitor.log\n'
          + './logs/debug_full.log\n'
          + './build/node_modules.bak\n'
          + './tmp/core.dump',
      },
      newCommands: ['find -size'],
      successFeedback: {
        npc: 'zhang',
        text: '4 个超过 100M 的文件！system_monitor.log、debug_full.log、node_modules.bak、core.dump——这些就是磁盘空间的黑洞。接下来再看看有多少 .log 文件。',
      },
      errorFeedback: {
        generic: 'find 可以按大小搜索文件。试试 find . -size +100M，意思是查找大于 100MB 的文件。',
        specific: {
          'find -size +100M': 'find 需要指定搜索路径。试试 find . -size +100M（. 表示当前目录）。',
        },
      },
    },

    // --- 步骤 3: find -name 找出所有 .log 文件 (REUSED from chapter 1) ---
    {
      id: 3,
      objective: '找出项目中所有 .log 文件',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-name', '"*.log"'] },
        { command: 'find', requiredArgs: ['.', '-name', '*.log'] },
        { command: 'find', requiredArgs: ['/home/sre/project', '-name', '"*.log"'] },
        { command: 'find', requiredArgs: ['/home/sre/project', '-name', '*.log'] },
      ],
      outputs: {
        'default':
          './logs/app.log\n'
          + './logs/error.log\n'
          + './logs/access.log\n'
          + './logs/system_monitor.log\n'
          + './logs/sync.log\n'
          + './logs/debug_full.log',
      },
      reusedCommands: { 'find -name': '按文件名搜索（第一章已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '6 个 .log 文件。注意 find 没列出 app.log.1/.2/.3——因为它们的后缀不是 .log。用 ls -lh 看看这些文件具体多大。',
      },
      errorFeedback: {
        generic: '用 find . -name "*.log" 搜索所有 .log 文件。',
      },
    },

    // --- 步骤 4: ls -lh 查看大文件详细信息 (ls 新 flag -h) ---
    {
      id: 4,
      objective: '进入 logs 目录，用 ls -lh 查看所有日志文件的详细信息',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-lh'], requiredArgs: ['logs'] },
        { command: 'ls', requiredFlags: ['-lh'], requiredArgs: ['logs/'] },
        { command: 'ls', requiredFlags: ['-l', '-h'], requiredArgs: ['logs'] },
        // 也接受 cd + ls 的方式
        { command: 'cd', requiredArgs: ['logs'] },
      ],
      outputs: {
        'default':
          'total 1.2G\n'
          + '-rw-r--r--  1 app  sre   12M Jan 15 14:20 access.log\n'
          + '-rw-r--r--  1 app  sre   48K Jan 15 14:30 app.log\n'
          + '-rw-r--r--  1 app  sre   52M Jan  8 23:59 app.log.1\n'
          + '-rw-r--r--  1 app  sre   48M Jan  1 23:59 app.log.2\n'
          + '-rw-r--r--  1 app  sre   45M Dec 25 23:59 app.log.3\n'
          + '-rw-r--r--  1 dev  sre  420M Dec 20 18:00 debug_full.log\n'
          + '-rw-r--r--  1 app  sre  3.2K Jan 15 14:30 error.log\n'
          + '-rw-r--r--  1 app  sre  2.1K Jan 15 03:00 sync.log\n'
          + '-rw-r--r--  1 root sre  680M Jan 15 14:00 system_monitor.log',
        'ls -lh': 'total 1.2G\n'
          + '-rw-r--r--  1 app  sre   12M Jan 15 14:20 access.log\n'
          + '-rw-r--r--  1 app  sre   48K Jan 15 14:30 app.log\n'
          + '-rw-r--r--  1 app  sre   52M Jan  8 23:59 app.log.1\n'
          + '-rw-r--r--  1 app  sre   48M Jan  1 23:59 app.log.2\n'
          + '-rw-r--r--  1 app  sre   45M Dec 25 23:59 app.log.3\n'
          + '-rw-r--r--  1 dev  sre  420M Dec 20 18:00 debug_full.log\n'
          + '-rw-r--r--  1 app  sre  3.2K Jan 15 14:30 error.log\n'
          + '-rw-r--r--  1 app  sre  2.1K Jan 15 03:00 sync.log\n'
          + '-rw-r--r--  1 root sre  680M Jan 15 14:00 system_monitor.log',
      },
      reusedCommands: { 'ls': '查看文件列表（新 flag -h 显示可读大小）' },
      successFeedback: {
        npc: 'zhang',
        text: '看到了吗！system_monitor.log 680M，debug_full.log 420M——光这两个就超过 1G！还有三个旧的轮转日志 app.log.1/2/3 合计 145M。先检查一下它们的内容，确认哪些可以安全删。',
      },
      errorFeedback: {
        generic: '用 ls -lh 查看 logs 目录下的文件详情。-h 参数让文件大小以 KB/MB/GB 显示。',
      },
    },

    // --- 步骤 5: head/tail 检查大文件内容，确认可以安全删除 ---
    {
      id: 5,
      objective: '检查 system_monitor.log 的内容（用 head 或 tail），确认它是什么',
      correctAnswers: [
        { command: 'head', requiredArgs: ['logs/system_monitor.log'] },
        { command: 'head', requiredArgs: ['system_monitor.log'] },
        { command: 'tail', requiredArgs: ['logs/system_monitor.log'] },
        { command: 'tail', requiredArgs: ['system_monitor.log'] },
        { command: 'head', requiredFlags: ['-20'], requiredArgs: ['logs/system_monitor.log'] },
        { command: 'head', requiredFlags: ['-n', '20'], requiredArgs: ['logs/system_monitor.log'] },
        { command: 'tail', requiredFlags: ['-20'], requiredArgs: ['logs/system_monitor.log'] },
        { command: 'tail', requiredFlags: ['-n', '20'], requiredArgs: ['logs/system_monitor.log'] },
        // 支持在 logs 目录下直接操作
        { command: 'head', requiredFlags: ['-20'], requiredArgs: ['system_monitor.log'] },
        { command: 'tail', requiredFlags: ['-20'], requiredArgs: ['system_monitor.log'] },
      ],
      outputs: {
        // head 输出（显示文件开头，包含关键的 "never rotated" 注释）
        'default':
          '# System Monitor Log - Auto-generated by monitor_cron.sh\n'
          + '# Schedule: every hour (0 * * * *)\n'
          + '# WARNING: This log is never rotated!\n'
          + '\n'
          + '[2024-01-15 00:00:00] === HOURLY SYSTEM STATE DUMP ===\n'
          + '[2024-01-15 00:00:00] CPU: 23% | MEM: 67% | DISK: 85% | NET_IN: 12MB/s | NET_OUT: 8MB/s\n'
          + '[2024-01-15 00:00:01] PROCESS_LIST: [PID 1] init, [PID 234] java -jar app.jar, [PID 567] nginx...\n'
          + '[2024-01-15 00:00:01] FULL_NETSTAT: tcp 0 0 0.0.0.0:8080 0.0.0.0:* LISTEN ...(省略 200 行)\n'
          + '[2024-01-15 00:00:02] FULL_IOSTAT: avg-cpu: %user 12.3 %system 5.6 %iowait 2.1 ...(省略 50 行)\n'
          + '[2024-01-15 00:00:03] ANOMALY_DETECTED: Outbound connection to 203.0.113.42:4444 every 3600s',
        // tail 输出（显示最新的异常检测记录）
        'tail':
          '[2024-01-15 14:00:00] === HOURLY SYSTEM STATE DUMP ===\n'
          + '[2024-01-15 14:00:00] CPU: 52% | MEM: 80% | DISK: 92% | NET_IN: 30MB/s | NET_OUT: 18MB/s\n'
          + '[2024-01-15 14:00:03] ANOMALY_DETECTED: Outbound connection to 203.0.113.42:4444 every 3600s\n'
          + '[2024-01-15 14:00:03] ANOMALY_DETAIL: Process legacy_sync.sh (PID 892) connecting to unknown external IP\n'
          + '[2024-01-15 14:00:04] ANOMALY_DETAIL: Cumulative data transferred: 33.5MB outbound today',
      },
      reusedCommands: {
        'head': '查看文件开头（第一章已学）',
        'tail': '查看文件末尾（第一章已学）',
      },
      successFeedback: {
        npc: 'zhang',
        text: '原来 system_monitor.log 是 monitor_cron.sh 每小时生成的全量系统状态转储，而且从不轮转——难怪有 680M！等等...你看到那个 ANOMALY_DETECTED 了吗？legacy_sync.sh 在连接一个外部 IP 203.0.113.42:4444？这个我们先记下来，今天先清磁盘。',
      },
      errorFeedback: {
        generic: '用 head 或 tail 查看 system_monitor.log 的内容。比如 head -20 logs/system_monitor.log。',
      },
    },

    // --- 步骤 6: cp 备份 + rm 删除旧日志 (NEW: rm) ---
    {
      id: 6,
      objective: '先备份 debug_full.log，然后删除确认安全的旧日志文件 debug_full.log',
      correctAnswers: [
        // 备份后删除
        { command: 'cp', requiredArgs: ['logs/debug_full.log', 'backups/debug_full.log.bak'] },
        { command: 'cp', requiredArgs: ['debug_full.log', '../backups/debug_full.log.bak'] },
        // 也接受直接删除（玩家可能认为调试日志不需要备份）
        { command: 'rm', requiredArgs: ['logs/debug_full.log'] },
        { command: 'rm', requiredArgs: ['debug_full.log'] },
      ],
      bonusAnswers: [
        // 带 -i 参数的谨慎删除
        { command: 'rm', requiredFlags: ['-i'], requiredArgs: ['logs/debug_full.log'] },
      ],
      outputs: {
        'cp': '',
        'rm': '',
        'default': '',
      },
      newCommands: ['rm'],
      reusedCommands: { 'cp': '备份文件（先备份再删除是好习惯）' },
      successFeedback: {
        npc: 'zhang',
        text: '做得好！SRE 铁律：删除前先备份。debug_full.log 是去年 12 月的调试日志，早该清了。接下来把轮转的旧日志也清掉，再想办法处理那个 680M 的 system_monitor.log。',
      },
      errorFeedback: {
        generic: '先用 cp 备份：cp logs/debug_full.log backups/debug_full.log.bak，然后用 rm 删除：rm logs/debug_full.log',
        specific: {
          'rm -rf logs/': '千万别删整个 logs 目录！只删确认安全的旧文件。',
          'rm *': '不要用通配符删除所有文件！只删确认安全的单个文件。',
        },
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 监控] P2 告警：磁盘使用率 92% (阈值: 85%)，分区 /dev/sda1，剩余 4.0G' },
      { npc: 'zhang', text: '磁盘快满了！92% 了！再不清理今晚就要宕机！上次老王的 legacy_sync.sh 搞出一堆日志，这次不知道又是什么在疯狂写盘。' },
      { npc: 'xiaomei', text: '不会影响到我的前端构建吧？上次磁盘满了 npm install 直接报错，我 debug 了一下午...' },
      { npc: 'zhang', text: '先别慌。第一步，看看磁盘到底被谁占了。df 看全局，du 看细节，find 找大文件——这三板斧学会了，磁盘问题就不怕了。' },
    ],
    stepDialogs: {
      // 步骤 0：df 的意义
      0: [
        { npc: 'zhang', text: 'df 是 Disk Free 的缩写——看磁盘还有多少自由空间。加 -h 让数字变成 GB/MB，不然默认显示的是 block 数，看着头疼。' },
      ],
      // 步骤 1：du 的解释
      1: [
        { npc: 'zhang', text: 'du 是 Disk Usage——看目录用了多少空间。-s 是 summary 只看汇总，-h 还是 human-readable。这俩搭配 df 就是磁盘排查的黄金组合。' },
        { npc: 'xiaomei', text: 'df 看总量，du 看细节？' },
        { npc: 'zhang', text: '对！df 是"还剩多少"，du 是"谁吃了多少"。' },
      ],
      // 步骤 2：find -size 的介绍
      2: [
        { npc: 'zhang', text: 'find 你在第一章用过按名称搜索文件，这次用 -size 按大小搜索。+100M 表示大于 100MB 的文件。' },
      ],
      // 步骤 5：发现异常
      5: [
        { npc: 'zhang', text: '检查文件内容很重要！别闷头删，先看看里面是什么。万一是重要数据呢？' },
        { npc: 'xiaomei', text: 'node_modules.bak 是我的！上次构建出问题我备份的...已经一个月了，可以删。' },
      ],
      // 步骤 6：删除时的提醒
      6: [
        { npc: 'zhang', text: 'rm 是 Remove 的缩写。记住：Linux 下 rm 没有回收站！删了就是删了。所以先 cp 备份再 rm，这是生产环境的基本操作。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '清理掉 debug_full.log 省了 420M，加上接下来清理旧的轮转日志和 node_modules.bak，磁盘压力暂时缓解了。' },
      { npc: 'zhang', text: '但问题的根源是 system_monitor.log——这个 680M 的文件还在每小时增长！是 monitor_cron.sh 每小时 dump 完整的进程列表、netstat 和 iostat，而且从不轮转。' },
      { npc: 'xiaomei', text: '那个日志里还记了 ANOMALY_DETECTED 什么的...看着有点吓人。' },
      { npc: 'zhang', text: '没错，legacy_sync.sh 好像在定时连接一个外部 IP 203.0.113.42:4444，每小时发 2-3MB 数据出去。这不像正常行为...下一步我们得分析一下这些访问模式。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-2-2-monitor-log',
      title: '失控的监控日志',
      content: 'system_monitor.log (680MB) 由 monitor_cron.sh 每小时生成，从不轮转。该脚本每次运行都 dump 完整的进程列表、网络连接和磁盘IO数据，是磁盘空间被吞噬的元凶。这个脚本没有作者署名，创建于 2023-08-01。',
      triggerCommand: 'head logs/system_monitor.log',
      hidden: false,
    },
    {
      id: 'clue-2-2-anomaly-outbound',
      title: '可疑的外部连接',
      content: 'system_monitor.log 中反复记录 ANOMALY_DETECTED：legacy_sync.sh (PID 892) 每小时连接外部 IP 203.0.113.42:4444，累计每天传输约 33.5MB 数据。这个 IP 不在已知的业务服务器列表中。',
      triggerCommand: 'tail logs/system_monitor.log',
      hidden: true,
    },
    {
      id: 'clue-2-2-cleanup-never-deployed',
      title: '从未部署的清理脚本',
      content: 'scripts/cleanup.sh 本应负责日志轮转清理，但从未被加入 crontab。有人写好了方案却没有执行，导致日志文件不断膨胀。',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat scripts/monitor_cron.sh',
      response:
        '#!/bin/bash\n'
        + '# System monitor - runs every hour via cron\n'
        + '# Author: unknown (没有署名)\n'
        + '# BUG: 日志从不轮转，文件会无限增长！\n'
        + '# BUG: 每次运行都会 dump 完整的 netstat 和 iostat 输出\n'
        + '\n'
        + '...这个脚本没有署名，是谁写的？而且为什么要记录这么详细的系统状态？',
      npcReaction: {
        npc: 'zhang',
        text: '这个监控脚本没有署名？挺奇怪的。我们团队的脚本都有 Author 行。而且它记录得也太详细了——完整的 netstat 输出？这不像是运维用的常规监控...',
      },
      achievement: 'mystery-monitor',
      xpBonus: 15,
    },
    {
      trigger: 'cat scripts/cleanup.sh',
      response:
        '#!/bin/bash\n'
        + '# Cleanup script - NOT in crontab (nobody set it up)\n'
        + '# This script was supposed to rotate logs but was never deployed\n'
        + 'find /home/sre/project/logs -name "*.log.*" -mtime +7 -delete\n'
        + '\n'
        + '...这个清理脚本写好了却从没用过？',
      npcReaction: {
        npc: 'zhang',
        text: '有人写好了日志清理脚本却没加进 crontab？经典的"写了不部署"。等这次火灭了我一定把它加上。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'du -sh logs/system_monitor.log',
      response: '680M\tlogs/system_monitor.log',
      npcReaction: {
        npc: 'xiaomei',
        text: '一个日志文件 680M？！我们整个前端项目打包完才 85M 啊...',
      },
      xpBonus: 5,
    },
  ],
}
