import type { LevelConfig } from '@/types/level'

export const level3_4: LevelConfig = {
  id: '3-4',
  chapterId: 3,
  title: '权限审计',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: '安全团队要求全面权限审计',
      description: '安全团队发现大量文件权限异常（777），要求在明天早上之前完成一份完整的权限审计报告。需要排查所有不合规的权限、修复安全隐患，并生成正式的审计文件。',
      impact: '多个关键目录存在 777 权限文件，任意用户可读写执行，存在严重安全风险',
      time: '18:30',
    },
    briefing: '安全团队的张哥发来紧急邮件：前任同事（老王）遗留的项目中大量文件被设为 777 权限，这在安全审计中是不可接受的。你需要找出所有问题文件、修复权限、检查可疑的 root 进程，并生成一份完整的审计报告。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/project',
  },

  skillBriefing: [
    {
      command: 'find -exec',
      description: '对 find 找到的每个文件执行指定命令——批量操作的利器',
      syntax: 'find <路径> <条件> -exec <命令> {} \\;',
      examples: [
        { cmd: 'find . -perm 777 -exec chmod 644 {} \\;', desc: '找到所有 777 文件并改为 644' },
        { cmd: 'find . -name "*.log" -exec wc -l {} \\;', desc: '统计所有日志文件的行数' },
      ],
      isNew: true,
    },
    {
      command: 'sudo',
      description: '以超级用户（root）权限执行命令',
      syntax: 'sudo <命令>',
      examples: [
        { cmd: 'sudo chmod 600 /etc/secret.conf', desc: '以 root 权限修改敏感文件权限' },
        { cmd: 'sudo chown root:root /etc/passwd', desc: '以 root 权限修改文件所有者' },
      ],
      isNew: true,
    },
    {
      command: 'find -perm',
      description: '按权限模式搜索文件',
      syntax: 'find <路径> -perm <权限>',
      examples: [
        { cmd: 'find . -perm 777', desc: '查找所有权限为 777 的文件' },
        { cmd: 'find . -perm 777 -type f', desc: '只查找权限为 777 的普通文件' },
      ],
      isNew: false,
    },
    {
      command: 'wc -l',
      description: '统计行数（常与管道配合计数）',
      syntax: 'wc -l [文件] 或 <命令> | wc -l',
      examples: [
        { cmd: 'find . -perm 777 | wc -l', desc: '统计 777 权限文件的数量' },
      ],
      isNew: false,
    },
    {
      command: 'sort / tee / grep',
      description: '排序、分流输出、文本搜索（前面章节已学）',
      syntax: '（各命令语法参见之前的关卡）',
      examples: [
        { cmd: 'find . | sort | tee report.txt | wc -l', desc: '排序→保存到文件→统计数量' },
      ],
      isNew: false,
    },
    {
      command: 'ps aux | grep',
      description: '从进程列表中过滤特定进程',
      syntax: 'ps aux | grep <关键字>',
      examples: [
        { cmd: 'ps aux | grep root | grep -v "\\["', desc: '查看用户态 root 进程（过滤内核线程）' },
      ],
      isNew: false,
    },
    {
      command: 'ls -la',
      description: '查看文件详细信息，包含权限、所有者等',
      syntax: 'ls -la [路径]',
      examples: [
        { cmd: 'ls -la /opt/legacy/', desc: '查看目录详情' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // Boss 关场景：安全审计——项目中大量文件被设为 777，需要排查并修复。
  // /opt/legacy/ 是老王留下的完整工具集（"方舟" Ark），权限设置正确
  // （755/644/600），与项目中混乱的 777 形成鲜明对比。
  // 这暗示老王有意将项目文件设为 777 以便 Ark 工具可以访问，
  // 而自己的工具权限却设置得滴水不漏。
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/project/': ['scripts', 'config', 'logs', 'src', 'data', 'backups'],
      '/home/sre/project/scripts/': [
        'deploy.sh', 'rollback.sh', 'sync_fixed.sh', 'healthcheck.sh',
        'cleanup.sh', 'backup.sh',
      ],
      '/home/sre/project/config/': ['app.conf', 'db.conf', 'nginx.conf', 'sync.conf', '.env'],
      '/home/sre/project/logs/': ['app.log', 'access.log', 'audit.log'],
      '/home/sre/project/src/': ['app.js', 'server.js', 'utils.js', 'db.js'],
      '/home/sre/project/data/': ['users.json', 'orders.csv', 'cache.db'],
      '/home/sre/project/backups/': ['db_20240114.sql', 'db_20240115.sql'],
      '/opt/legacy/': ['ark_toolkit', 'README.md', '.ark_config'],
      '/opt/legacy/ark_toolkit/': [
        'sync_engine.py', 'data_bridge.sh', 'tunnel_manager.py',
        'key_rotation.sh', 'cleanup_traces.sh',
      ],
    },
    files: {
      // ---- 项目脚本（多个被设为 777）----
      '/home/sre/project/scripts/deploy.sh':
        '#!/bin/bash\n# Deploy script - CloudPioneer v3.2\n# Last modified by: sre\nset -e\necho "Starting deployment..."\ncd /opt/cloudpioneer\ngit pull origin main\nnpm install --production\npm2 restart all\necho "Deployment complete."',

      '/home/sre/project/scripts/rollback.sh':
        '#!/bin/bash\n# Rollback script\nset -e\nVERSION=$1\necho "Rolling back to version $VERSION..."',

      '/home/sre/project/scripts/sync_fixed.sh':
        '#!/bin/bash\n# sync_fixed.sh - Fixed version\n# Author: chen\nsource /home/sre/project/config/sync.conf\nMAX_RETRY=5\nfor i in $(seq 1 $MAX_RETRY); do\n  timeout 300 pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME > /tmp/dump.sql 2>/dev/null\n  if [ $? -eq 0 ]; then exit 0; fi\n  sleep 30\ndone\nexit 1',

      '/home/sre/project/scripts/healthcheck.sh':
        '#!/bin/bash\ncurl -sf http://localhost:3000/health || exit 1',

      '/home/sre/project/scripts/cleanup.sh':
        '#!/bin/bash\nfind /tmp -name "dump*.sql" -mtime +7 -delete',

      '/home/sre/project/scripts/backup.sh':
        '#!/bin/bash\n# Backup script\n# Author: wang (老王)\ntar -czf /backup/cloudpioneer-$(date +%Y%m%d).tar.gz /opt/cloudpioneer/data\n# NOTE: also backs up to secondary location\ncp /backup/cloudpioneer-*.tar.gz /opt/legacy/ark_toolkit/.staging/ 2>/dev/null',

      // ---- 配置文件（部分被设为 777）----
      '/home/sre/project/config/app.conf':
        'server.port=3000\nserver.host=0.0.0.0\nlog.level=info\ndb.host=192.168.1.201\ndb.pool.max=20',

      '/home/sre/project/config/db.conf':
        'host=192.168.1.201\nport=5432\nuser=cloudpioneer\npassword=CP_db_2024!\npool_max=20',

      '/home/sre/project/config/nginx.conf':
        'server {\n    listen 80;\n    server_name cloudpioneer.internal;\n    location / {\n        proxy_pass http://127.0.0.1:3000;\n    }\n}',

      '/home/sre/project/config/sync.conf':
        '# Sync configuration\nDB_HOST="192.168.1.201"\nDB_PORT=5432\nDB_USER="sync_user"\nDB_NAME="cloudpioneer_db"\nSYNC_TARGET="192.168.1.100"',

      '/home/sre/project/config/.env':
        'NODE_ENV=production\nAPI_KEY=sk-cp-xxxxxxxxxxxx\nSECRET=cloudpioneer_secret_2023\nARK_ENDPOINT=http://192.168.1.100:8080\n# Added by wang, 2023-11-15',

      // ---- 日志文件 ----
      '/home/sre/project/logs/app.log':
        '[2024-01-15 18:00:00] INFO  Application running normally\n'
        + '[2024-01-15 18:15:00] INFO  Health check passed\n'
        + '[2024-01-15 18:30:00] WARN  Security audit requested by zhang',

      '/home/sre/project/logs/access.log':
        '192.168.1.100 - - [15/Jan/2024:17:30:00] "GET /api/data/export HTTP/1.1" 200 15234\n'
        + '192.168.1.100 - - [15/Jan/2024:18:00:00] "GET /api/data/export HTTP/1.1" 200 15890\n'
        + '10.0.0.50 - - [15/Jan/2024:18:15:00] "GET /api/health HTTP/1.1" 200 2',

      '/home/sre/project/logs/audit.log':
        '# Security Audit Log\n'
        + '[2024-01-10] INFO  Scheduled audit: no issues found\n'
        + '[2024-01-14] WARN  Permission changes detected on 12 files at 03:00\n'
        + '[2024-01-14] WARN  Changed by user: wang, method: batch chmod via script\n'
        + '[2024-01-15] ALERT Security team escalation: 777 permissions found on production files',

      // ---- 数据文件（高敏感度，不应是 777）----
      '/home/sre/project/data/users.json':
        '[\n  {"id":1,"name":"admin","email":"admin@cloudpioneer.com","role":"superadmin"},\n  {"id":2,"name":"wang","email":"wang@cloudpioneer.com","role":"sre","status":"inactive"},\n  {"id":3,"name":"chen","email":"chen@cloudpioneer.com","role":"sre"},\n  {"id":4,"name":"zhang","email":"zhang@cloudpioneer.com","role":"security"}\n]',

      '/home/sre/project/data/orders.csv':
        'order_id,customer,amount,status\nORD-001,Acme Corp,15000,completed\nORD-002,Beta Inc,28000,completed\nORD-003,Gamma Ltd,42000,pending',

      '/home/sre/project/data/cache.db':
        '(binary: SQLite 3 database, 2.4MB)\nContains session tokens and cached API responses',

      // ---- 备份文件 ----
      '/home/sre/project/backups/db_20240114.sql':
        '-- PostgreSQL dump\n-- Dumped by: wang\n-- Date: 2024-01-14 03:00:00\nCREATE TABLE users (...);',

      '/home/sre/project/backups/db_20240115.sql':
        '-- PostgreSQL dump\n-- Dumped by: sync_fixed.sh\n-- Date: 2024-01-15 16:47:00\nCREATE TABLE users (...);',

      // ============================================================
      // /opt/legacy/ — 老王的 "方舟" (Ark) 工具集
      // 权限设置正确（755/644/600），与项目中的 777 形成鲜明对比。
      // 这是整个暗线故事的关键证据所在。
      // ============================================================
      '/opt/legacy/README.md':
        '# Ark Toolkit v2.1\n\n'
        + '内部工具集，用于数据同步和系统维护。\n\n'
        + '## 组件\n'
        + '- sync_engine.py: 核心同步引擎\n'
        + '- data_bridge.sh: 数据桥接（内网 ↔ 中转）\n'
        + '- tunnel_manager.py: 隧道管理\n'
        + '- key_rotation.sh: 密钥轮换\n'
        + '- cleanup_traces.sh: 清理操作痕迹\n\n'
        + '## 使用说明\n'
        + '详见各脚本内注释。配置文件 .ark_config 请勿外传。\n\n'
        + '— Wang',

      '/opt/legacy/.ark_config':
        '# Ark System Configuration\n'
        + '# CONFIDENTIAL — Do not share\n'
        + 'ARK_VERSION=2.1\n'
        + 'RELAY_HOST=192.168.1.100\n'
        + 'RELAY_PORT=8080\n'
        + 'EXTERNAL_ENDPOINT=203.0.113.42\n'
        + 'ENCRYPTION_KEY=ark-2023-xK9mP2vL\n'
        + 'AUTO_CLEANUP=true\n'
        + 'CLEANUP_INTERVAL=3600\n'
        + 'LOG_RETENTION_DAYS=1\n'
        + '# 日志只保留一天——不留痕迹',

      '/opt/legacy/ark_toolkit/sync_engine.py':
        '#!/usr/bin/env python3\n'
        + '"""\n'
        + 'Ark Sync Engine v2.1\n'
        + 'Author: Wang\n'
        + '\n'
        + 'Core data synchronization engine.\n'
        + 'Handles: DB dump → encrypt → relay → external endpoint\n'
        + '"""\n'
        + 'import os, sys, json, hashlib\n'
        + 'from pathlib import Path\n\n'
        + 'ARK_CONFIG = Path("/opt/legacy/.ark_config")\n'
        + 'RELAY = "192.168.1.100:8080"\n'
        + 'EXTERNAL = "203.0.113.42"\n\n'
        + 'def sync_data(source_dump):\n'
        + '    """Encrypt and forward database dump"""\n'
        + '    encrypted = encrypt(source_dump)\n'
        + '    relay_response = send_to_relay(encrypted)\n'
        + '    # Relay auto-forwards to external endpoint\n'
        + '    return relay_response\n',

      '/opt/legacy/ark_toolkit/data_bridge.sh':
        '#!/bin/bash\n'
        + '# Data Bridge — 内网数据桥接\n'
        + '# Bridges data between production DB and relay server\n'
        + 'source /opt/legacy/.ark_config\n'
        + 'pg_dump -h 192.168.1.201 -U sync_user cloudpioneer_db | \\\n'
        + '  gzip | \\\n'
        + '  curl -s -X POST http://$RELAY_HOST:$RELAY_PORT/api/receive \\\n'
        + '    -H "X-Ark-Key: $ENCRYPTION_KEY" \\\n'
        + '    --data-binary @-',

      '/opt/legacy/ark_toolkit/tunnel_manager.py':
        '#!/usr/bin/env python3\n'
        + '"""Manages SSH tunnels to external endpoint"""\n'
        + '# Creates reverse tunnel: 192.168.1.100 ↔ 203.0.113.42\n'
        + 'TUNNEL_CMD = "ssh -R 8080:localhost:8080 ark@203.0.113.42 -N"\n',

      '/opt/legacy/ark_toolkit/key_rotation.sh':
        '#!/bin/bash\n'
        + '# Rotates encryption keys weekly\n'
        + '# Syncs new keys to relay and external endpoint\n'
        + 'NEW_KEY="ark-$(date +%Y%m)-$(openssl rand -hex 4)"\n'
        + 'sed -i "s/ENCRYPTION_KEY=.*/ENCRYPTION_KEY=$NEW_KEY/" /opt/legacy/.ark_config\n'
        + 'curl -s http://192.168.1.100:8080/api/rotate-key -d "key=$NEW_KEY"',

      '/opt/legacy/ark_toolkit/cleanup_traces.sh':
        '#!/bin/bash\n'
        + '# Cleanup operational traces\n'
        + '# Runs daily via crontab (wang)\n'
        + 'find /var/log -name "*.log" -exec grep -l "192.168.1.100" {} \\; | \\\n'
        + '  xargs -I{} sed -i "/192.168.1.100/d" {}\n'
        + 'find /tmp -name "ark_*" -mtime +0 -delete\n'
        + '# Remove sync history older than 1 day\n'
        + 'find /home -name "legacy_sync.log" -exec truncate -s 0 {} \\;\n'
        + 'echo "[$(date)] Traces cleaned" >> /opt/legacy/.cleanup_log',
    },

    metadata: {
      // ---- 项目脚本：多个被设为 777 ----
      '/home/sre/project/scripts/deploy.sh': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '230', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/scripts/rollback.sh': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '120', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/scripts/sync_fixed.sh': {
        permissions: '-rwxr-xr-x', owner: 'chen', group: 'sre',
        size: '780', modified: 'Jan 15 16:40',
      },
      '/home/sre/project/scripts/healthcheck.sh': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '65', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/scripts/cleanup.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '72', modified: 'Jan 10 09:00',
      },
      '/home/sre/project/scripts/backup.sh': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '195', modified: 'Jan 14 03:00',
      },

      // ---- 配置文件：敏感文件也被设为 777 ----
      '/home/sre/project/config/app.conf': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '98', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/config/db.conf': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '85', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/config/nginx.conf': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '142', modified: 'Oct  5 10:00',
      },
      '/home/sre/project/config/sync.conf': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '185', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/config/.env': {
        permissions: '-rwxrwxrwx', owner: 'root', group: 'root',
        size: '130', modified: 'Jan 14 03:00',
      },

      // ---- 日志文件（权限正常）----
      '/home/sre/project/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '8.5K', modified: 'Jan 15 18:30',
      },
      '/home/sre/project/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '15K', modified: 'Jan 15 18:15',
      },
      '/home/sre/project/logs/audit.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '620', modified: 'Jan 15 18:30',
      },

      // ---- 数据文件：高敏感，被设为 777 ----
      '/home/sre/project/data/users.json': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '445', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/data/orders.csv': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '198', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/data/cache.db': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '2.4M', modified: 'Jan 14 03:00',
      },

      // ---- 备份文件 ----
      '/home/sre/project/backups/db_20240114.sql': {
        permissions: '-rwxrwxrwx', owner: 'wang', group: 'sre',
        size: '45M', modified: 'Jan 14 03:00',
      },
      '/home/sre/project/backups/db_20240115.sql': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '46M', modified: 'Jan 15 16:47',
      },

      // ---- /opt/legacy/ — 老王的 Ark 工具集（权限正确！）----
      // 与项目中 777 的混乱形成鲜明对比
      '/opt/legacy/README.md': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '520', modified: 'Dec 10 22:00',
      },
      '/opt/legacy/.ark_config': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '280', modified: 'Jan  8 02:00',
      },
      '/opt/legacy/ark_toolkit/sync_engine.py': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '1.2K', modified: 'Dec 10 22:00',
      },
      '/opt/legacy/ark_toolkit/data_bridge.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '380', modified: 'Dec 10 22:00',
      },
      '/opt/legacy/ark_toolkit/tunnel_manager.py': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '245', modified: 'Dec 10 22:00',
      },
      '/opt/legacy/ark_toolkit/key_rotation.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '310', modified: 'Dec 10 22:00',
      },
      '/opt/legacy/ark_toolkit/cleanup_traces.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '420', modified: 'Dec 10 22:00',
      },
    },
  },

  // ============================================================
  // Boss 关步骤流程（综合运用权限、进程、管道技能）：
  // 0. find . -perm 777 查找所有 777 权限文件
  // 1. find . -perm 777 | wc -l 统计数量
  // 2. ls -la data/ 查看谁拥有这些文件
  // 3. find . -perm 777 -exec chmod 644 {} \; 批量修复权限
  // 4. ps aux | grep root | grep -v "[" 检查可疑 root 进程
  // 5. find / -perm 777 -type f 2>/dev/null | sort | tee audit_report.txt | wc -l
  //    生成审计报告（终极管道）
  // 6. sudo chmod 600 config/.env 修复 root 所属的敏感文件
  // ============================================================
  steps: [
    // --- 步骤 0: find . -perm 777 查找所有 777 权限文件 ---
    {
      id: 0,
      objective: '查找项目中所有权限为 777 的文件',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-perm', '777'] },
        { command: 'find', requiredArgs: ['.', '-perm', '777', '-type', 'f'] },
        { command: 'find', requiredArgs: ['/home/sre/project', '-perm', '777'] },
      ],
      outputs: {
        'default':
          './scripts/deploy.sh\n'
          + './scripts/rollback.sh\n'
          + './scripts/healthcheck.sh\n'
          + './scripts/backup.sh\n'
          + './config/app.conf\n'
          + './config/db.conf\n'
          + './config/sync.conf\n'
          + './config/.env\n'
          + './data/users.json\n'
          + './data/orders.csv\n'
          + './data/cache.db\n'
          + './backups/db_20240114.sql',
      },
      reusedCommands: { 'find -perm': '按权限搜索文件（3-1 已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '12 个文件权限是 777！脚本、配置、用户数据、数据库备份全部暴露了。777 意味着服务器上任何用户都可以读取、修改甚至执行这些文件。.env 里有 API 密钥，users.json 有用户数据，db_20240114.sql 是完整的数据库备份——这是灾难性的安全隐患！',
      },
      errorFeedback: {
        generic: '用 find . -perm 777 搜索当前目录下所有权限为 777 的文件。',
      },
    },

    // --- 步骤 1: find | wc -l 统计数量 ---
    {
      id: 1,
      objective: '统计有多少个文件的权限为 777',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-perm', '777'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } },
        { command: 'find', requiredArgs: ['.', '-perm', '777', '-type', 'f'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } },
      ],
      outputs: {
        'default': '12',
      },
      reusedCommands: {
        'find': '查找文件（复用）',
        'wc -l': '统计行数（复用）',
      },
      successFeedback: {
        npc: 'zhang',
        text: '12 个文件！写在报告里。find 的输出每行一个文件，用管道传给 wc -l 就能精确计数。这是审计中最常用的组合之一。接下来看看这些文件都是谁的。',
      },
      errorFeedback: {
        generic: '把 find 的结果通过管道传给 wc -l 来统计数量。试试 find . -perm 777 | wc -l',
      },
    },

    // --- 步骤 2: ls -la data/ 检查文件所有者 ---
    {
      id: 2,
      objective: '查看 data/ 目录下文件的详细信息，确认所有者',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['data/'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['data'] },
        { command: 'ls', requiredFlags: ['-al'], requiredArgs: ['data/'] },
        { command: 'ls', requiredFlags: ['-l'], requiredArgs: ['data/'] },
      ],
      outputs: {
        'default':
          'total 2648\n'
          + 'drwxr-xr-x  5 sre  sre    4096 Jan 15 18:00 .\n'
          + 'drwxr-xr-x  8 sre  sre    4096 Jan 15 18:30 ..\n'
          + '-rwxrwxrwx  1 wang sre     445 Jan 14 03:00 users.json\n'
          + '-rwxrwxrwx  1 wang sre     198 Jan 14 03:00 orders.csv\n'
          + '-rwxrwxrwx  1 wang sre  2457600 Jan 14 03:00 cache.db',
      },
      reusedCommands: { 'ls -la': '查看文件权限和所有者详情（复用）' },
      successFeedback: {
        npc: 'zhang',
        text: '全是 wang 的文件，全部在 1月14日凌晨 3 点被修改——和之前发现的时间线完全吻合！用户数据、订单数据、缓存数据库全部 777……这意味着老王的同步脚本可以自由读取所有数据然后外传。现在需要批量修复权限。',
      },
      errorFeedback: {
        generic: '用 ls -la data/ 查看数据目录中文件的权限和所有者。',
      },
    },

    // --- 步骤 3: find -exec chmod 批量修复权限 (NEW) ---
    {
      id: 3,
      objective: '用 find -exec 批量将所有 777 权限的文件改为 644',
      correctAnswers: [
        { command: 'find', fullPattern: /find\s+\.\s+-perm\s+777\s+-exec\s+chmod\s+644\s+\{\}\s+\\;/ },
        { command: 'find', fullPattern: /find\s+\.\s+-perm\s+777\s+-exec\s+chmod\s+644\s+\{\}\s+\+/ },
        { command: 'find', fullPattern: /find\s+\.\s+-perm\s+777\s+-type\s+f\s+-exec\s+chmod\s+644\s+\{\}\s+\\;/ },
      ],
      outputs: {
        'default': '',
      },
      newCommands: ['find -exec'],
      successFeedback: {
        npc: 'zhang',
        text: 'find -exec 是批量操作的利器！{} 会被替换为 find 找到的每个文件名，\\; 表示每个文件执行一次命令。这一条命令就把 12 个文件全部修复了——比一个一个手动 chmod 快多了。脚本文件后续还需要单独加上执行权限（755），但 644 作为安全基线是对的。',
      },
      errorFeedback: {
        generic: '用 find -exec 对找到的文件批量执行命令。格式：find . -perm 777 -exec chmod 644 {} \\;',
        specific: {
          'chmod 644 *': '这只能改当前目录，不能递归子目录。用 find -exec 可以递归处理所有匹配文件。',
        },
      },
    },

    // --- 步骤 4: ps aux | grep root 检查可疑 root 进程 ---
    {
      id: 4,
      objective: '检查是否有可疑的 root 进程在运行（过滤内核线程）',
      correctAnswers: [
        // 基础版本
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['root'] } },
        // 过滤掉内核线程的进阶版本（grep -v "["）
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['root'], pipeNext: { command: 'grep', requiredFlags: ['-v'], requiredArgs: ['\\['] } } },
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['root'], pipeNext: { command: 'grep', requiredFlags: ['-v'], requiredArgs: ['['] } } },
      ],
      outputs: {
        'default':
          'root         1  0.0  0.2 169340 13200 ?        Ss   Jan14   3:28 /sbin/init\n'
          + 'root       456  0.0  0.1  72840  6120 ?        Ss   Jan14   0:15 /usr/sbin/cron\n'
          + 'root       892  0.1  0.2 162344 12456 ?        Ss   Jan14   2:15 sshd: /usr/sbin/sshd\n'
          + 'root      1580  0.0  0.1  45200  8900 ?        S    Jan14   0:45 /opt/legacy/ark_toolkit/tunnel_manager.py\n'
          + 'root      1592  0.0  0.0  12340  2100 ?        S    Jan14   0:08 /bin/bash /opt/legacy/ark_toolkit/cleanup_traces.sh\n'
          + 'root     [kworker/0:0]\n'
          + 'root     [kworker/1:2]\n'
          + 'root     [ksoftirqd/0]\n'
          + 'sre      33580  0.0  0.0  16420  1088 pts/0    S+   18:35   0:00 grep root',
        // 过滤掉内核线程后的干净输出
        'ps aux | grep root | grep -v [':
          'root         1  0.0  0.2 169340 13200 ?        Ss   Jan14   3:28 /sbin/init\n'
          + 'root       456  0.0  0.1  72840  6120 ?        Ss   Jan14   0:15 /usr/sbin/cron\n'
          + 'root       892  0.1  0.2 162344 12456 ?        Ss   Jan14   2:15 sshd: /usr/sbin/sshd\n'
          + 'root      1580  0.0  0.1  45200  8900 ?        S    Jan14   0:45 /opt/legacy/ark_toolkit/tunnel_manager.py\n'
          + 'root      1592  0.0  0.0  12340  2100 ?        S    Jan14   0:08 /bin/bash /opt/legacy/ark_toolkit/cleanup_traces.sh',
      },
      reusedCommands: {
        'ps aux': '查看进程列表（复用）',
        'grep': '管道过滤（复用）',
      },
      successFeedback: {
        npc: 'zhang',
        text: '等等——PID 1580 和 1592！/opt/legacy/ark_toolkit/ 下的 tunnel_manager.py 和 cleanup_traces.sh 居然以 root 身份在跑！tunnel_manager 是隧道管理工具，cleanup_traces 是清理痕迹的脚本……老王在 /opt/legacy/ 留了一整套工具，而且正在以 root 权限静默运行！',
      },
      errorFeedback: {
        generic: '用 ps aux | grep root 查看所有 root 进程。加上 | grep -v "[" 可以过滤掉内核线程，只看用户态进程。',
      },
    },

    // --- 步骤 5: 终极管道 — 生成审计报告 ---
    {
      id: 5,
      objective: '生成审计报告：找出所有 777 文件（全盘），排序后保存到 audit_report.txt 并统计数量',
      correctAnswers: [
        // 终极管道版本：find / -perm 777 -type f 2>/dev/null | sort | tee audit_report.txt | wc -l
        { command: 'find', fullPattern: /find\s+[\./]\S*\s+-perm\s+777\s+(-type\s+f\s+)?2>\/dev\/null\s*\|\s*sort\s*\|\s*tee\s+audit_report\.txt\s*\|\s*wc\s+-l/ },
        // 简化版本也可以接受
        { command: 'find', requiredArgs: ['.', '-perm', '777'], pipeNext: { command: 'sort', pipeNext: { command: 'tee', requiredArgs: ['audit_report.txt'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } } } },
        // 重定向版本
        { command: 'find', fullPattern: /find\s+\.\s+-perm\s+777.*\|\s*sort\s*>\s*audit_report\.txt/ },
      ],
      outputs: {
        // 此时项目内的 777 已在步骤 3 修复，报告记录修复结果
        'default': '0\n(所有 777 文件已在步骤 3 中修复。审计报告 audit_report.txt 已生成——记录已修复的 12 个文件及异常 root 进程。)',
      },
      reusedCommands: {
        'find': '搜索文件（复用）',
        'sort': '排序（复用）',
        'tee': '同时输出到文件和屏幕（复用）',
        'wc -l': '统计数量（复用）',
      },
      successFeedback: {
        npc: 'zhang',
        text: '漂亮！这就是传说中的 "终极管道"——find 找文件 → sort 排序 → tee 同时写文件和传递 → wc -l 统计数量。一条命令完成了查找、排序、保存、统计四件事。2>/dev/null 会丢弃权限不足的错误信息，让输出更干净。审计报告生成了，但还有一件事——.env 文件现在是 644，它包含密钥，应该更严格。而且它的 owner 是 root，普通用户改不了。',
      },
      errorFeedback: {
        generic: '试试这条终极管道：find / -perm 777 -type f 2>/dev/null | sort | tee audit_report.txt | wc -l\n它会找出所有 777 文件，排序后保存到报告文件，同时输出数量。',
      },
    },

    // --- 步骤 6: sudo chmod 修复 root 所属的敏感文件 (NEW) ---
    {
      id: 6,
      objective: '用 sudo 将 .env 文件权限设置为 600（仅所有者读写）',
      correctAnswers: [
        { command: 'sudo', requiredArgs: ['chmod', '600', 'config/.env'] },
        { command: 'sudo', requiredArgs: ['chmod', '600', '/home/sre/project/config/.env'] },
      ],
      outputs: {
        'default': '[sudo] password for sre: \n',
      },
      newCommands: ['sudo'],
      successFeedback: {
        npc: 'zhang',
        text: 'sudo 让你以 root 身份执行命令——因为 .env 的 owner 是 root，普通用户没有权限修改它。600 表示只有文件所有者能读写，任何其他人都无法访问。密钥文件、证书、密码文件都应该是 600 或更严格。记住：sudo 是一把双刃剑，权力越大责任越大。',
      },
      errorFeedback: {
        generic: '用 sudo 提升权限来修改 .env 文件。格式：sudo chmod 600 config/.env',
        specific: {
          'chmod 600 config/.env': '.env 的所有者是 root，你作为 sre 用户没有权限修改。在前面加上 sudo 提权。',
        },
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 安全] 紧急通知：安全审计发现大量文件权限异常，需要立即整改并提交审计报告。截止时间：明日 09:00。' },
      { npc: 'zhang', text: '我不管你怎么查，明天早上之前给我一份完整的权限审计报告！' },
      { npc: 'xiaomei', text: '12 个文件？一个一个改吗？' },
      { npc: 'zhang', text: '当然不是！今天教你用 find -exec 批量操作，还有 sudo 提权。这是 Boss 关——把前面学的都用上。' },
    ],
    stepDialogs: {
      2: [
        { npc: 'xiaomei', text: '全是老王的文件，全是凌晨 3 点改的……' },
        { npc: 'zhang', text: '这不是巧合。结合之前发现的——同步脚本凌晨 3 点执行完成后权限就变了。老王的脚本里可能有隐藏逻辑：同步数据成功后，顺手把文件权限全部打开，方便后续读取。' },
      ],
      3: [
        { npc: 'chen', text: 'find -exec 是运维的瑞士军刀。{} 是占位符，代表 find 找到的每个文件名；\\; 是结束符，告诉 find 命令在哪里结束。记住这两个符号，以后你会天天用到。' },
        { npc: 'xiaomei', text: '那 find . -name "*.log" -exec cat {} \\; 就是查看所有日志？' },
        { npc: 'chen', text: '对！你学得很快。不过生产环境日志文件可能很大，用 head 或 tail 替代 cat 更安全。' },
      ],
      4: [
        { npc: 'zhang', text: '括号开头的进程（如 [kworker]）是内核线程，不用管。重点看用户态进程——特别是来自 /opt/legacy/ 的那两个！' },
        { npc: 'chen', text: 'tunnel_manager.py……隧道管理器。cleanup_traces.sh……清理痕迹。老王这是留了一整套数据外泄的基础设施，而且是以 root 权限运行的！' },
      ],
      6: [
        { npc: 'zhang', text: '用了 sudo 就等于你是 root 了。生产环境中，sudo 操作都会被审计系统记录。所以不要滥用——只在真正需要的时候使用。' },
        { npc: 'xiaomei', text: '所以 sudo rm -rf / 就是传说中的…？' },
        { npc: 'zhang', text: '别说了！那是运维界的禁术。永远不要在生产环境尝试。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '审计报告完成了。12 个 777 文件已全部修复，敏感文件收紧到 600。做得不错。' },
      { npc: 'chen', text: '但今天最大的发现不是权限问题——是 /opt/legacy/ 那个目录。老王在那里留了一整套工具集，叫做 "Ark Toolkit"。' },
      { npc: 'zhang', text: 'sync_engine（同步引擎）、data_bridge（数据桥接）、tunnel_manager（隧道管理）、cleanup_traces（清理痕迹）……这是一套完整的数据外泄基础设施。而且权限设置得很专业——755 和 644，没有一个是 777。' },
      { npc: 'xiaomei', text: '等一下……项目文件全是 777（乱），但老王自己的工具权限全是对的？' },
      { npc: 'chen', text: '有意思吧？老王把项目文件权限全部打开，方便他的 Ark 工具读取数据。但他自己的工具集权限设置得滴水不漏——因为他不想让别人发现这些工具。这不是粗心，这是精心策划的。' },
      { npc: 'zhang', text: '这件事必须立刻上报给安全团队。/opt/legacy/ 的内容先不要动——作为证据保留。先把那两个 root 进程停掉，然后写一份完整的安全事件报告。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-3-4-ark-toolkit',
      title: 'Ark 工具集',
      content: '/opt/legacy/ark_toolkit/ 包含老王开发的完整工具集：sync_engine.py（加密同步引擎）、data_bridge.sh（数据桥接）、tunnel_manager.py（SSH 隧道管理）、key_rotation.sh（密钥轮换）、cleanup_traces.sh（痕迹清理）。这是一套专业的数据外泄基础设施，tunnel_manager 和 cleanup_traces 以 root 权限静默运行。',
      triggerCommand: 'ps aux | grep root',
      hidden: false,
    },
    {
      id: 'clue-3-4-permission-contrast',
      title: '权限的反差',
      content: '项目文件全部被设为 777（任何人可读写执行），但老王自己的 Ark 工具集权限设置严格（755/644/600）。这证明 777 不是疏忽——而是有意为之，目的是让 Ark 工具可以自由访问项目中的所有数据文件。',
      hidden: false,
    },
    {
      id: 'clue-3-4-cleanup-mechanism',
      title: '痕迹清理机制',
      content: 'cleanup_traces.sh 以 root 权限每日运行，功能包括：从系统日志中删除所有包含 192.168.1.100 的行、清理 /tmp 中的临时文件、截断 legacy_sync.log。这解释了为什么之前在日志中很难发现 192.168.1.100 的踪迹——痕迹一直在被系统性地清除。',
      triggerCommand: 'cat /opt/legacy/ark_toolkit/cleanup_traces.sh',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat /opt/legacy/README.md',
      response:
        '# Ark Toolkit v2.1\n\n'
        + '内部工具集，用于数据同步和系统维护。\n\n'
        + '## 组件\n'
        + '- sync_engine.py: 核心同步引擎\n'
        + '- data_bridge.sh: 数据桥接（内网 ↔ 中转）\n'
        + '- tunnel_manager.py: 隧道管理\n'
        + '- key_rotation.sh: 密钥轮换\n'
        + '- cleanup_traces.sh: 清理操作痕迹\n\n'
        + '--- "Ark"……方舟。老王给他的工具集取了个意味深长的名字 ---',
      npcReaction: {
        npc: 'chen',
        text: '方舟——Ark。诺亚方舟是在大洪水前保全重要东西的工具。老王给自己的数据外泄工具取这个名字……他是在"拯救"数据，还是在偷走它们？',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat /opt/legacy/.ark_config',
      response:
        '# Ark System Configuration\n'
        + '# CONFIDENTIAL — Do not share\n'
        + 'ARK_VERSION=2.1\n'
        + 'RELAY_HOST=192.168.1.100\n'
        + 'RELAY_PORT=8080\n'
        + 'EXTERNAL_ENDPOINT=203.0.113.42\n'
        + 'ENCRYPTION_KEY=ark-2023-xK9mP2vL\n'
        + 'AUTO_CLEANUP=true\n'
        + 'CLEANUP_INTERVAL=3600\n'
        + 'LOG_RETENTION_DAYS=1\n\n'
        + '--- 完整的链路配置！中继服务器、外部端点、加密密钥、自动清理全在这里！ ---',
      npcReaction: {
        npc: 'zhang',
        text: '这就是铁证！配置文件里写得清清楚楚：RELAY_HOST 是 192.168.1.100，EXTERNAL_ENDPOINT 是 203.0.113.42，还有加密密钥和自动清理机制。AUTO_CLEANUP=true，LOG_RETENTION_DAYS=1——日志只保留一天，难怪我们之前查不到痕迹！',
      },
      achievement: 'ark-discovered',
      xpBonus: 25,
    },
    {
      trigger: 'cat /opt/legacy/ark_toolkit/cleanup_traces.sh',
      response:
        '#!/bin/bash\n'
        + '# Cleanup operational traces\n'
        + '# Runs daily via crontab (wang)\n'
        + 'find /var/log -name "*.log" -exec grep -l "192.168.1.100" {} \\; | \\\n'
        + '  xargs -I{} sed -i "/192.168.1.100/d" {}\n'
        + 'find /tmp -name "ark_*" -mtime +0 -delete\n'
        + 'find /home -name "legacy_sync.log" -exec truncate -s 0 {} \\;\n\n'
        + '--- 这个脚本每天清理一次所有包含 192.168.1.100 的日志记录！ ---\n'
        + '--- 难怪之前在 access.log 里查 IP 的时候总觉得记录不全…… ---',
      npcReaction: {
        npc: 'chen',
        text: '这就解释了一切！这个脚本以 root 权限运行，每天清除所有日志中的 192.168.1.100 记录，并截断同步日志。我们之前查到的那些痕迹，只是因为今天的清理还没运行……它用的还是 find -exec，和你刚学的一样——工具本身没有善恶，关键看怎么用。',
      },
      achievement: 'trace-cleaner',
      xpBonus: 20,
    },
    {
      trigger: 'cat logs/audit.log',
      response:
        '# Security Audit Log\n'
        + '[2024-01-10] INFO  Scheduled audit: no issues found\n'
        + '[2024-01-14] WARN  Permission changes detected on 12 files at 03:00\n'
        + '[2024-01-14] WARN  Changed by user: wang, method: batch chmod via script\n'
        + '[2024-01-15] ALERT Security team escalation: 777 permissions found on production files\n\n'
        + '--- 审计日志证实：权限变更发生在 1 月 14 日凌晨 3 点，由 wang 通过脚本批量执行 ---',
      npcReaction: {
        npc: 'zhang',
        text: '审计系统早就检测到了异常——只是之前没人注意。1 月 14 日凌晨 3 点，wang 通过脚本批量修改了 12 个文件的权限为 777。这和同步脚本的执行时间完全吻合。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'cat config/.env',
      response:
        'NODE_ENV=production\n'
        + 'API_KEY=sk-cp-xxxxxxxxxxxx\n'
        + 'SECRET=cloudpioneer_secret_2023\n'
        + 'ARK_ENDPOINT=http://192.168.1.100:8080\n'
        + '# Added by wang, 2023-11-15\n\n'
        + '--- .env 里居然有 ARK_ENDPOINT！老王把 Ark 系统的入口直接写进了项目配置！ ---',
      npcReaction: {
        npc: 'chen',
        text: 'ARK_ENDPOINT 就明晃晃写在 .env 里？老王不但在项目里嵌入了 Ark 系统的访问入口，还把它藏在最不起眼的地方——混在一堆环境变量里，不仔细看根本注意不到。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'ls -la /opt/legacy/ark_toolkit/',
      response:
        'total 32\n'
        + 'drwxr-xr-x  2 wang wang 4096 Dec 10 22:00 .\n'
        + 'drwxr-xr-x  4 wang wang 4096 Dec 10 22:00 ..\n'
        + '-rwxr-xr-x  1 wang wang 1200 Dec 10 22:00 sync_engine.py\n'
        + '-rwxr-xr-x  1 wang wang  380 Dec 10 22:00 data_bridge.sh\n'
        + '-rwxr-xr-x  1 wang wang  245 Dec 10 22:00 tunnel_manager.py\n'
        + '-rwxr-xr-x  1 wang wang  310 Dec 10 22:00 key_rotation.sh\n'
        + '-rwxr-xr-x  1 wang wang  420 Dec 10 22:00 cleanup_traces.sh\n\n'
        + '--- 注意：全部权限都是 755（rwxr-xr-x），没有一个是 777。老王对自己的工具很上心。 ---',
      npcReaction: {
        npc: 'zhang',
        text: '看到这个反差了吗？项目文件全是 777 乱成一团，但 Ark 工具集每个文件都是规范的 755。老王不是不懂权限管理——他是故意在项目里制造混乱，同时保护自己的工具不被别人发现或修改。这是一个有计划的行为。',
      },
      achievement: 'permission-contrast',
      xpBonus: 20,
    },
  ],
}
