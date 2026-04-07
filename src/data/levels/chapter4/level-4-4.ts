import type { LevelConfig } from '@/types/level'

// ============================================================
// 第四章 Boss 关：追踪幽灵
// 综合使用 1~4 章所有技能，登录方舟服务器并分析其全貌
//
// 剧情：老陈终于揭露方舟的存在，团队首次登上这台神秘服务器
// 发现它是老王私自搭建的完整灾备系统，而非恶意工具
// 最终发现加密文件 final_message.enc，留下后续悬念
// ============================================================
export const level4_4: LevelConfig = {
  id: '4-4',
  chapterId: 4,
  title: '追踪幽灵',
  type: 'standard',

  scene: {
    alert: {
      level: 'P1',
      title: '方舟服务器 192.168.1.100 — 全面调查',
      description: '所有线索指向 192.168.1.100（代号"方舟"）。需要登录该服务器，下载关键日志和配置进行分析，查明老王"方舟计划"的全貌。',
      impact: '未知服务器持有公司数据副本，内网数据持续外泄至未授权服务器',
      time: '15:00',
    },
    briefing: '经过前三关的排查，所有线索都汇聚到一个点——192.168.1.100，老王称之为"方舟"的神秘服务器。DNS 劫持、nginx 端口篡改、中继转发，所有操作的终点都是这台服务器。老陈终于交出了方舟的密钥。现在，是时候直接登上去一探究竟了。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'wget',
      description: '从网络下载文件到本地（Web Get）—— 支持 HTTP/HTTPS/FTP 协议',
      syntax: 'wget [选项] <URL>',
      examples: [
        { cmd: 'wget http://server/file.log', desc: '下载单个文件到当前目录' },
        { cmd: 'wget -O output.txt http://server/data', desc: '指定保存文件名' },
        { cmd: 'wget -r http://server/logs/', desc: '递归下载整个目录' },
      ],
      isNew: true,
    },
    {
      command: 'ping',
      description: '测试目标主机的网络连通性',
      syntax: 'ping [选项] <主机>',
      examples: [
        { cmd: 'ping -c 3 192.168.1.100', desc: '发送 3 个包测试连通性' },
      ],
      isNew: false,
    },
    {
      command: 'ssh',
      description: '远程登录服务器',
      syntax: 'ssh [选项] <用户>@<主机>',
      examples: [
        { cmd: 'ssh -i key.pem user@server', desc: '用密钥登录' },
      ],
      isNew: false,
    },
    {
      command: 'scp',
      description: '通过 SSH 安全复制远程文件到本地',
      syntax: 'scp <用户>@<主机>:<远程路径> <本地路径>',
      examples: [
        { cmd: 'scp user@host:/var/log/app.log ./', desc: '下载远程日志' },
      ],
      isNew: false,
    },
    {
      command: 'ls -la / cd / find',
      description: '探索目录结构：列出文件 / 切换目录 / 搜索文件',
      syntax: 'ls -la [路径] / cd <目录> / find <路径> [条件]',
      examples: [
        { cmd: 'ls -la /data/', desc: '查看 /data/ 目录详情' },
        { cmd: 'find / -name "*.sh"', desc: '搜索所有 Shell 脚本' },
      ],
      isNew: false,
    },
    {
      command: 'grep -r',
      description: '在目录中递归搜索文件内容',
      syntax: 'grep -r "关键词" <路径>',
      examples: [
        { cmd: 'grep -r "cloudpioneer" /etc/', desc: '搜索含公司域名的文件' },
      ],
      isNew: false,
    },
    {
      command: 'sort | uniq -c',
      description: '排序后统计重复行数',
      syntax: '命令 | sort | uniq -c | sort -rn',
      examples: [
        { cmd: 'cat log | sort | uniq -c | sort -rn', desc: '统计各行出现次数并降序排列' },
      ],
      isNew: false,
    },
    {
      command: 'find + wc',
      description: '搜索文件并统计数量',
      syntax: 'find <路径> -name "模式" | wc -l',
      examples: [
        { cmd: 'find . -name "*.sh" | wc -l', desc: '统计 Shell 脚本数量' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：方舟服务器 192.168.1.100 的完整文件系统。
  // 这台服务器运行着老王搭建的完整自动化运维系统：
  //   /data/backup/      — 从生产环境备份的数据和配置
  //   /data/logs/        — 方舟系统运行日志
  //   /data/scripts/     — 自动化运维脚本集合（4 个 .sh + 2 个 .py）
  //   /opt/ark/          — 方舟系统核心服务
  //   /etc/ark/          — 方舟系统配置
  //   /home/wang/        — 老王的个人目录和心声
  //   /data/encrypted/   — 加密文件（最终谜题的起点）
  //
  // 本地目录：
  //   /home/sre/           — SRE 工作站
  //   /home/sre/downloads/ — 下载文件存放处
  //   /home/sre/keys/      — SSH 密钥
  //
  // Boss 关的核心：综合运用前四章所有技能，完成全面调查，
  // 最终发现加密文件 final_message.enc 和老王的真实动机。
  // ============================================================
  virtualFS: {
    directories: {
      // 本地文件系统
      '/home/sre/': ['downloads', 'logs', '.ssh', 'keys'],
      '/home/sre/downloads/': [],
      '/home/sre/logs/': ['investigation.log'],
      '/home/sre/keys/': ['prod-api-01.pem', 'ark-server.pem'],

      // 远程方舟服务器文件系统（SSH 登录后可见）
      '/remote/data/': ['backup', 'logs', 'scripts', 'encrypted'],
      '/remote/data/backup/': ['app.yml', 'db_schema.sql', 'nginx.conf.prod', 'hosts.original'],
      '/remote/data/logs/': ['ark-system.log', 'sync-history.log', 'access.log'],
      '/remote/data/scripts/': ['auto_backup.sh', 'monitor.sh', 'deploy.sh', 'sync_data.sh', 'health_check.py', 'report_gen.py'],
      '/remote/data/encrypted/': ['final_message.enc', 'README.txt'],
      '/remote/opt/ark/': ['ark-server', 'config', 'modules'],
      '/remote/opt/ark/config/': ['ark.yml', 'targets.json', 'schedule.conf'],
      '/remote/opt/ark/modules/': ['collector.so', 'relay.so', 'backup.so', 'monitor.so'],
      '/remote/etc/ark/': ['ark-env.conf', 'cron.d'],
      '/remote/etc/ark/cron.d/': ['ark-backup', 'ark-sync', 'ark-monitor'],
      '/remote/home/wang/': ['.bash_history', '.ssh', 'notes', 'TODO.md'],
      '/remote/home/wang/notes/': ['architecture.txt', 'why.txt'],
      '/remote/home/wang/.ssh/': ['authorized_keys', 'known_hosts'],
    },
    files: {
      // --- 本地文件 ---
      '/home/sre/logs/investigation.log':
        '[2024-03-15 09:15] 4-1: DNS 劫持发现 — /etc/hosts 被篡改, api.cloudpioneer.com -> 192.168.1.100\n'
        + '[2024-03-15 10:30] 4-2: nginx 端口篡改 — upstream 从 8080 改为 9999, bash_history 提到 "redirect to ark"\n'
        + '[2024-03-15 11:00] 4-3: 端口占用 — relay-agent 中继服务, 数据转发到 192.168.1.100:9090\n'
        + '[2024-03-15 15:00] 4-4: 准备登录方舟服务器 192.168.1.100 进行全面调查',

      '/home/sre/keys/ark-server.pem':
        '-----BEGIN RSA PRIVATE KEY-----\n'
        + 'MIIEpAIBAAKCAQEA9Xk2bN3GQZV8xTp0...\n'
        + '[SSH Private Key - ark-server]\n'
        + 'Created by: wang_admin (backup key held by chen)\n'
        + 'Date: 2023-11-30\n'
        + '-----END RSA PRIVATE KEY-----',

      // --- 远程方舟服务器：备份数据 ---
      '/remote/data/backup/app.yml':
        '# CloudPioneer API Server — backed up from prod\n'
        + '# Backup date: 2024-03-14\n'
        + 'server:\n'
        + '  port: 8080\n'
        + '  host: 0.0.0.0\n'
        + 'database:\n'
        + '  host: db.cloudpioneer.com\n'
        + '  port: 3306\n'
        + '  name: cloudpioneer_prod\n'
        + '  credentials: /opt/app/secrets/db.key\n'
        + 'api_keys:\n'
        + '  internal: CPK-INT-2024-XXXX\n'
        + '  external: CPK-EXT-2024-YYYY',

      '/remote/data/backup/db_schema.sql':
        '-- CloudPioneer Production Database Schema\n'
        + '-- Exported: 2024-03-14 23:00\n'
        + '-- WARNING: Contains production table structures\n'
        + 'CREATE TABLE users (\n'
        + '  id INT PRIMARY KEY AUTO_INCREMENT,\n'
        + '  username VARCHAR(50) NOT NULL,\n'
        + '  email VARCHAR(100) NOT NULL,\n'
        + '  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n'
        + ');\n'
        + 'CREATE TABLE api_keys (\n'
        + '  id INT PRIMARY KEY,\n'
        + '  key_hash VARCHAR(256) NOT NULL,\n'
        + '  owner_id INT REFERENCES users(id),\n'
        + '  scope VARCHAR(50)\n'
        + ');\n'
        + '-- ... 42 more tables ...',

      '/remote/data/backup/nginx.conf.prod':
        '# nginx.conf from prod-api-01 (backup before modification)\n'
        + '# Original config — port 8080 upstream\n'
        + 'upstream api_backend {\n'
        + '    server 127.0.0.1:8080;\n'
        + '}\n'
        + '# Backed up by wang before changing to 9999',

      '/remote/data/backup/hosts.original':
        '# Original /etc/hosts from cloudpioneer-srv01\n'
        + '# Saved before modification on 2024-03-14\n'
        + '127.0.0.1       localhost\n'
        + '::1             localhost\n'
        + '10.0.1.10       db.cloudpioneer.com\n'
        + '10.0.1.20       cache.cloudpioneer.com\n'
        + '10.0.1.50       api.cloudpioneer.com\n'
        + '\n# Note from wang: saving original before redirect.',

      // --- 远程方舟服务器：系统日志 ---
      '/remote/data/logs/ark-system.log':
        '[2024-01-20 02:00:00] ARK SYSTEM v1.0 initialized\n'
        + '[2024-01-20 02:00:01] Modules loaded: collector, relay, backup, monitor\n'
        + '[2024-01-20 02:00:02] Listening on ports: 9090 (relay), 8443 (web), 3000 (api)\n'
        + '[2024-02-01 00:00:00] Backup module: 15 config files synced from production\n'
        + '[2024-02-15 00:00:00] Relay module: port updated to 8080 on source servers\n'
        + '[2024-03-01 00:00:00] Monitor module: all 3 production servers healthy\n'
        + '[2024-03-10 12:00:00] Backup module: full database schema exported\n'
        + '[2024-03-14 23:00:00] FINAL SYNC: all data backed up. System entering standby.\n'
        + '[2024-03-14 23:30:00] wang: "方舟已就绪。如果公司出了问题，这里有一切恢复所需的东西。"\n'
        + '[2024-03-14 23:45:00] Auto-pilot mode activated. Monitoring continues.\n'
        + '[2024-03-15 00:00:00] Heartbeat OK. Relay active. Backup current.\n'
        + '[2024-03-15 06:00:00] Heartbeat OK. 3.2GB total data archived.\n'
        + '[2024-03-15 12:00:00] Heartbeat OK. All modules operational.',

      '/remote/data/logs/sync-history.log':
        '# Sync History — data received from production\n'
        + '[2024-01-20] Initial sync: app.yml, db.conf (0.5MB)\n'
        + '[2024-01-25] Config sync: nginx.conf, hosts, resolv.conf (0.3MB)\n'
        + '[2024-02-01] Database schema export (1.2MB)\n'
        + '[2024-02-15] API keys backup (0.1MB)\n'
        + '[2024-03-01] Full config refresh (2.1MB)\n'
        + '[2024-03-10] Database schema v2 + user table dump (8.5MB)\n'
        + '[2024-03-14] FINAL: complete system snapshot (45MB)\n'
        + '# Total archived: 3.2GB across 126 sync cycles',

      '/remote/data/logs/access.log':
        '# Ark Server Access Log\n'
        + '10.0.1.30  [2024-03-15 10:45] POST /api/relay (relay-agent) 200\n'
        + '10.0.1.50  [2024-03-15 10:51] POST /api/relay (internal-sync) 200\n'
        + '10.0.1.20  [2024-03-15 10:54] POST /api/relay (cache-dump) 200\n'
        + '10.0.1.30  [2024-03-15 11:00] POST /api/relay (relay-agent) 200\n'
        + '10.0.1.30  [2024-03-14 23:47] POST /api/config-update (wang) 200\n'
        + '10.0.1.50  [2024-03-14 23:50] POST /api/backup (full-snapshot) 200\n'
        + '127.0.0.1  [2024-03-14 23:55] GET  /status (health-check) 200\n'
        + '10.0.1.30  [2024-03-15 06:00] POST /api/relay (relay-agent) 200\n'
        + '10.0.1.30  [2024-03-15 12:00] POST /api/relay (relay-agent) 200',

      // --- 远程方舟服务器：自动化脚本 ---
      '/remote/data/scripts/auto_backup.sh':
        '#!/bin/bash\n'
        + '# auto_backup.sh — Automated backup from production\n'
        + '# Author: wang_admin\n'
        + '# Schedule: daily 02:00 via cron\n'
        + '\n'
        + 'BACKUP_DIR="/data/backup"\n'
        + 'PROD_SERVERS=("10.0.1.30" "10.0.1.50" "10.0.1.20")\n'
        + 'LOG="/data/logs/sync-history.log"\n'
        + '\n'
        + 'for server in "${PROD_SERVERS[@]}"; do\n'
        + '  echo "[$(date)] Backing up from $server..." >> $LOG\n'
        + '  scp -i /home/wang/.ssh/id_rsa wang@$server:/opt/app/config/* $BACKUP_DIR/ 2>/dev/null\n'
        + '  scp -i /home/wang/.ssh/id_rsa wang@$server:/etc/nginx/*.conf $BACKUP_DIR/ 2>/dev/null\n'
        + 'done\n'
        + 'echo "[$(date)] Backup complete." >> $LOG',

      '/remote/data/scripts/monitor.sh':
        '#!/bin/bash\n'
        + '# monitor.sh — Production health monitor\n'
        + '# Checks all 3 production servers every 5 minutes\n'
        + '\n'
        + 'TARGETS=("10.0.1.30:8080" "10.0.1.50:80" "10.0.1.20:6379")\n'
        + 'LOG="/data/logs/ark-system.log"\n'
        + '\n'
        + 'for target in "${TARGETS[@]}"; do\n'
        + '  if curl -sf --connect-timeout 5 http://$target/health > /dev/null 2>&1; then\n'
        + '    echo "[$(date)] Monitor: $target OK" >> $LOG\n'
        + '  else\n'
        + '    echo "[$(date)] Monitor: $target DOWN!" >> $LOG\n'
        + '  fi\n'
        + 'done',

      '/remote/data/scripts/deploy.sh':
        '#!/bin/bash\n'
        + '# deploy.sh — Emergency deployment script\n'
        + '# Can restore production from ark backups\n'
        + '# Author: wang_admin\n'
        + '# WARNING: Only use in case of total production failure\n'
        + '\n'
        + 'echo "=== ARK Emergency Deployment ==="\n'
        + 'echo "This will restore production configs from ark backups."\n'
        + 'echo "Target servers: 10.0.1.30, 10.0.1.50, 10.0.1.20"\n'
        + 'echo ""\n'
        + 'read -p "Are you sure? (yes/no): " confirm\n'
        + 'if [ "$confirm" != "yes" ]; then exit 1; fi\n'
        + '\n'
        + '# Restore configs to all production servers\n'
        + 'for server in 10.0.1.30 10.0.1.50 10.0.1.20; do\n'
        + '  scp /data/backup/*.conf wang@$server:/tmp/ark-restore/\n'
        + '  ssh wang@$server "sudo cp /tmp/ark-restore/* /etc/nginx/"\n'
        + 'done\n'
        + 'echo "Restoration complete."',

      '/remote/data/scripts/sync_data.sh':
        '#!/bin/bash\n'
        + '# sync_data.sh — Continuous data sync receiver\n'
        + '# Receives data from relay-agents on production servers\n'
        + 'PORT=9090\n'
        + 'DATA_DIR="/data/backup"\n'
        + 'echo "Listening on port $PORT for incoming sync data..."',

      '/remote/data/scripts/health_check.py':
        '#!/usr/bin/env python3\n'
        + '"""Ark health check — monitors all ark modules"""\n'
        + 'import subprocess\n'
        + 'import json\n'
        + '\n'
        + 'modules = ["collector", "relay", "backup", "monitor"]\n'
        + 'status = {}\n'
        + 'for m in modules:\n'
        + '    result = subprocess.run(["systemctl", "is-active", f"ark-{m}"],\n'
        + '                           capture_output=True, text=True)\n'
        + '    status[m] = result.stdout.strip()\n'
        + 'print(json.dumps(status, indent=2))',

      '/remote/data/scripts/report_gen.py':
        '#!/usr/bin/env python3\n'
        + '"""Generate daily ark status report"""\n'
        + 'import os\n'
        + 'import datetime\n'
        + '\n'
        + 'backup_dir = "/data/backup"\n'
        + 'files = os.listdir(backup_dir)\n'
        + 'total_size = sum(os.path.getsize(os.path.join(backup_dir, f))\n'
        + '                 for f in files if os.path.isfile(os.path.join(backup_dir, f)))\n'
        + 'print(f"Date: {datetime.date.today()}")\n'
        + 'print(f"Files backed up: {len(files)}")\n'
        + 'print(f"Total size: {total_size / 1024 / 1024:.1f} MB")',

      // --- 方舟核心配置 ---
      '/remote/opt/ark/config/ark.yml':
        '# ARK System Configuration\n'
        + '# "方舟" — Emergency Recovery & Monitoring System\n'
        + '# Author: wang_admin\n'
        + '# Created: 2024-01-15\n'
        + '\n'
        + 'system:\n'
        + '  name: "Project Ark"\n'
        + '  version: "1.0"\n'
        + '  purpose: "Complete infrastructure backup and recovery"\n'
        + '  auto_pilot: true\n'
        + '\n'
        + 'modules:\n'
        + '  collector:\n'
        + '    enabled: true\n'
        + '    sources: ["10.0.1.30", "10.0.1.50", "10.0.1.20"]\n'
        + '  relay:\n'
        + '    enabled: true\n'
        + '    listen_port: 9090\n'
        + '  backup:\n'
        + '    enabled: true\n'
        + '    schedule: "0 2 * * *"\n'
        + '    retention_days: 90\n'
        + '  monitor:\n'
        + '    enabled: true\n'
        + '    interval: 300\n'
        + '\n'
        + 'targets:\n'
        + '  production_servers:\n'
        + '    - host: 10.0.1.30\n'
        + '      name: cloudpioneer-srv01\n'
        + '      role: primary\n'
        + '    - host: 10.0.1.50\n'
        + '      name: prod-api-01\n'
        + '      role: api\n'
        + '    - host: 10.0.1.20\n'
        + '      name: cache-server\n'
        + '      role: cache',

      '/remote/opt/ark/config/targets.json':
        '{\n'
        + '  "production": [\n'
        + '    {"host": "10.0.1.30", "name": "cloudpioneer-srv01", "services": ["api-gateway", "nginx"]},\n'
        + '    {"host": "10.0.1.50", "name": "prod-api-01", "services": ["api-server", "nginx"]},\n'
        + '    {"host": "10.0.1.20", "name": "cache-server", "services": ["redis", "memcached"]}\n'
        + '  ],\n'
        + '  "backup_schedule": "daily 02:00",\n'
        + '  "monitor_interval": 300,\n'
        + '  "alert_email": "wang_admin@cloudpioneer.com",\n'
        + '  "last_updated": "2024-03-14"\n'
        + '}',

      '/remote/opt/ark/config/schedule.conf':
        '# Ark Cron Schedule\n'
        + '0 2 * * * /data/scripts/auto_backup.sh\n'
        + '*/5 * * * * /data/scripts/monitor.sh\n'
        + '0 0 * * * /data/scripts/report_gen.py >> /data/logs/daily-report.log\n'
        + '0 * * * * /data/scripts/sync_data.sh',

      // --- 方舟系统环境配置 ---
      '/remote/etc/ark/ark-env.conf':
        '# Ark Environment Configuration\n'
        + 'ARK_HOME=/opt/ark\n'
        + 'ARK_DATA=/data\n'
        + 'ARK_SCRIPTS=/data/scripts\n'
        + 'ARK_LOG=/data/logs\n'
        + 'PRODUCTION_DOMAIN=cloudpioneer.com\n'
        + 'ALERT_ON_FAILURE=true\n'
        + 'AUTO_RESTORE=false  # 自动恢复功能，暂未启用\n'
        + 'ENCRYPT_KEY=/data/encrypted/.ark-key  # 解密密钥路径',

      '/remote/etc/ark/cron.d/ark-backup':
        '# Ark backup cron job\n'
        + '0 2 * * * wang /data/scripts/auto_backup.sh >> /data/logs/ark-system.log 2>&1',

      '/remote/etc/ark/cron.d/ark-sync':
        '# Ark sync cron job\n'
        + '0 * * * * wang /data/scripts/sync_data.sh >> /data/logs/ark-system.log 2>&1',

      '/remote/etc/ark/cron.d/ark-monitor':
        '# Ark monitor cron job\n'
        + '*/5 * * * * wang /data/scripts/monitor.sh >> /data/logs/ark-system.log 2>&1',

      // --- 加密文件和说明（后续章节的悬念钩子）---
      '/remote/data/encrypted/final_message.enc':
        '-----BEGIN ARK ENCRYPTED MESSAGE-----\n'
        + 'U2FsdGVkX1+vupppZksvRf5pq5g5XjFRIipRkwB0K1Y=\n'
        + 'aGVsbG8gd29ybGQgdGhpcyBpcyBhIHRlc3Q=\n'
        + 'R2l2ZSBtZSBhIGJyZWFrLCBJIHdhcyB0cnlpbmcgdG8gaGVscA==\n'
        + 'VGhlIGtleSBpcyBpbiB0aGUgbWFjaGluZQ==\n'
        + '-----END ARK ENCRYPTED MESSAGE-----',

      '/remote/data/encrypted/README.txt':
        '=== 致继任者 ===\n'
        + '\n'
        + '如果你看到这个文件，说明你找到了方舟。\n'
        + '\n'
        + 'final_message.enc 包含了我离开前需要说的话。\n'
        + '解密需要用到你还没学会的技能：\n'
        + '  openssl enc -d -aes-256-cbc -in final_message.enc -out message.txt\n'
        + '\n'
        + '密钥？你会在后面的旅程中找到它。\n'
        + '\n'
        + '—— 老王\n'
        + '2024.03.14 深夜',

      // --- 老王的个人文件（故事核心）---
      '/remote/home/wang/.bash_history':
        'cd /opt/ark\n'
        + 'systemctl status ark-collector ark-relay ark-backup ark-monitor\n'
        + 'cat /data/logs/ark-system.log | tail -20\n'
        + './data/scripts/auto_backup.sh\n'
        + 'du -sh /data/backup/*\n'
        + 'openssl enc -aes-256-cbc -in /home/wang/notes/message.txt -out /data/encrypted/final_message.enc\n'
        + 'rm /home/wang/notes/message.txt\n'
        + 'echo "方舟已就绪" >> /data/logs/ark-system.log\n'
        + 'cat /home/wang/TODO.md\n'
        + 'history -c',

      '/remote/home/wang/.ssh/authorized_keys':
        '# wang personal key\n'
        + 'ssh-rsa AAAAB3NzaC1yc2EAAAA... wang@cloudpioneer\n'
        + '# sre emergency access (added by wang)\n'
        + 'ssh-rsa AAAAB3NzaC1yc2ECCCC... sre@cloudpioneer-srv01\n'
        + '# auto-deploy key\n'
        + 'ssh-rsa AAAAB3NzaC1yc2EDDDD... deploy@ark-server',

      '/remote/home/wang/TODO.md':
        '# TODO — 离职前检查清单\n'
        + '\n'
        + '- [x] 方舟系统全部模块测试通过\n'
        + '- [x] 生产环境所有配置已备份\n'
        + '- [x] 数据库 schema 导出\n'
        + '- [x] 自动备份 cron 配置完成\n'
        + '- [x] 监控脚本覆盖所有服务器\n'
        + '- [x] 中继服务部署（relay-agent）\n'
        + '- [x] 最终消息加密保存\n'
        + '- [x] SRE 应急访问密钥已添加\n'
        + '- [ ] ~~告诉团队方舟的事~~ （算了，他们不会理解的）\n'
        + '\n'
        + '如果有一天公司真的出了大问题，\n'
        + '方舟会是最后的救命稻草。\n'
        + '—— W',

      // 老王的架构说明
      '/remote/home/wang/notes/architecture.txt':
        '=== 方舟系统架构 ===\n'
        + '\n'
        + '目标：在公司基础设施之外建立完整的灾备系统\n'
        + '\n'
        + '1. 数据收集层\n'
        + '   - collector 模块：从 3 台生产服务器收集配置和日志\n'
        + '   - relay-agent：部署在生产服务器上的透明代理\n'
        + '\n'
        + '2. 数据存储层\n'
        + '   - /data/backup/：配置文件、数据库 schema\n'
        + '   - 90 天滚动保留\n'
        + '\n'
        + '3. 监控层\n'
        + '   - 每 5 分钟检查所有生产服务器健康状态\n'
        + '   - 异常时记录日志（邮件告警待实现）\n'
        + '\n'
        + '4. 恢复层\n'
        + '   - deploy.sh：可从方舟备份恢复所有生产配置\n'
        + '   - 暂时需要手动触发（AUTO_RESTORE=false）\n'
        + '\n'
        + '设计原则：独立于公司运维体系，即使公司的一切都崩溃了，\n'
        + '方舟也能提供完整的恢复能力。',

      // 老王的心声——故事的情感核心
      '/remote/home/wang/notes/why.txt':
        '为什么建方舟？\n'
        + '\n'
        + '去年 Q3 那次大故障，我们丢了两天的数据。\n'
        + '因为没有人做过真正的灾备。\n'
        + '我提了三次灾备方案，每次都被"没预算"打回来。\n'
        + '\n'
        + '所以我自己建了一个。\n'
        + '\n'
        + '是的，我知道未经授权。\n'
        + '是的，我知道方法不对。\n'
        + '但如果下次再出大故障，至少有东西能救。\n'
        + '\n'
        + '我不是要偷数据。我只是想保护它。\n'
        + '\n'
        + '对不起。\n'
        + '—— 老王\n'
        + '2024.03.14',
    },
    metadata: {
      // 本地
      '/home/sre/logs/investigation.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '480', modified: 'Mar 15 15:00',
      },
      '/home/sre/keys/ark-server.pem': {
        permissions: '-rw-------', owner: 'chen', group: 'sre',
        size: '1.7K', modified: 'Nov 30 23:59',
      },
      // 远程 — 备份
      '/remote/data/backup/app.yml': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '320', modified: 'Mar 14 23:00',
      },
      '/remote/data/backup/db_schema.sql': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '12K', modified: 'Mar 14 23:00',
      },
      '/remote/data/backup/nginx.conf.prod': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '280', modified: 'Mar 14 22:30',
      },
      '/remote/data/backup/hosts.original': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '210', modified: 'Mar 14 23:45',
      },
      // 远程 — 日志
      '/remote/data/logs/ark-system.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '8.5K', modified: 'Mar 15 12:00',
      },
      '/remote/data/logs/sync-history.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '1.2K', modified: 'Mar 14 23:00',
      },
      '/remote/data/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '2.4K', modified: 'Mar 15 12:00',
      },
      // 远程 — 脚本
      '/remote/data/scripts/auto_backup.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '520', modified: 'Feb  1 10:00',
      },
      '/remote/data/scripts/monitor.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '380', modified: 'Jan 25 15:00',
      },
      '/remote/data/scripts/deploy.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '480', modified: 'Mar  1 09:00',
      },
      '/remote/data/scripts/sync_data.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '180', modified: 'Jan 20 14:00',
      },
      '/remote/data/scripts/health_check.py': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '420', modified: 'Feb 10 11:00',
      },
      '/remote/data/scripts/report_gen.py': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '350', modified: 'Feb 20 16:00',
      },
      // 远程 — 配置
      '/remote/opt/ark/config/ark.yml': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '680', modified: 'Mar 14 23:00',
      },
      '/remote/opt/ark/config/targets.json': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '420', modified: 'Mar 14 23:00',
      },
      '/remote/opt/ark/config/schedule.conf': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '210', modified: 'Feb  1 10:00',
      },
      // 远程 — 加密
      '/remote/data/encrypted/final_message.enc': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '256', modified: 'Mar 14 23:50',
      },
      '/remote/data/encrypted/README.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '320', modified: 'Mar 14 23:55',
      },
      // 远程 — 老王个人
      '/remote/home/wang/.bash_history': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '580', modified: 'Mar 14 23:58',
      },
      '/remote/home/wang/TODO.md': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '480', modified: 'Mar 14 23:30',
      },
      '/remote/home/wang/notes/architecture.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '720', modified: 'Mar 10 20:00',
      },
      '/remote/home/wang/notes/why.txt': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '350', modified: 'Mar 14 23:40',
      },
      '/remote/home/wang/.ssh/authorized_keys': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '340', modified: 'Mar  1 12:00',
      },
      // 远程 — 环境和 cron
      '/remote/etc/ark/ark-env.conf': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '280', modified: 'Jan 20 02:00',
      },
      '/remote/etc/ark/cron.d/ark-backup': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '95', modified: 'Feb  1 10:00',
      },
      '/remote/etc/ark/cron.d/ark-sync': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '85', modified: 'Jan 20 14:00',
      },
      '/remote/etc/ark/cron.d/ark-monitor': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '90', modified: 'Jan 25 15:00',
      },
    },
  },

  // ============================================================
  // Boss 关步骤（综合前四章所有技能）：
  // 步骤 0: ping 192.168.1.100 — 确认方舟可达
  // 步骤 1: ssh 登录方舟服务器
  // 步骤 2: ls -la / find — 探索服务器目录结构
  // 步骤 3: wget 或 scp — 下载关键日志到本地（NEW: wget）
  // 步骤 4: grep / sort / uniq -c — 分析日志内容
  // 步骤 5: grep -r "cloudpioneer" — 搜索含公司域名的配置
  // 步骤 6: find + wc / sort / uniq — 统计脚本类型
  // ============================================================
  steps: [
    // --- 步骤 0: ping 确认可达 ---
    {
      id: 0,
      objective: '用 ping 确认方舟服务器 192.168.1.100 是否在线',
      correctAnswers: [
        { command: 'ping', requiredArgs: ['192.168.1.100'] },
        { command: 'ping', requiredFlags: ['-c'], requiredArgs: ['192.168.1.100'] },
      ],
      outputs: {
        'default':
          'PING 192.168.1.100 (192.168.1.100): 56 data bytes\n'
          + '64 bytes from 192.168.1.100: icmp_seq=0 ttl=64 time=0.3ms\n'
          + '64 bytes from 192.168.1.100: icmp_seq=1 ttl=64 time=0.4ms\n'
          + '64 bytes from 192.168.1.100: icmp_seq=2 ttl=64 time=0.3ms\n'
          + '\n--- 192.168.1.100 ping statistics ---\n'
          + '3 packets transmitted, 3 packets received, 0.0% packet loss\n'
          + 'round-trip min/avg/max = 0.3/0.3/0.4 ms\n'
          + '\n方舟服务器在线，延迟极低——就在内网里。',
      },
      reusedCommands: { 'ping': '测试网络连通性（4-1 已学）' },
      successFeedback: {
        npc: 'chen',
        text: '方舟在线！延迟 0.3ms——就在我们机房里。老王在机房里私自部署了一台服务器，用的是独立的 192.168.1.0/24 网段，难怪一直没被发现。',
      },
      errorFeedback: {
        generic: '先用 ping 192.168.1.100 确认方舟服务器是否可达。',
      },
    },

    // --- 步骤 1: SSH 登录方舟服务器 ---
    {
      id: 1,
      objective: '使用老陈提供的密钥 SSH 登录方舟服务器',
      correctAnswers: [
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['keys/ark-server.pem', 'wang@192.168.1.100'] },
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['ark-server.pem', 'wang@192.168.1.100'] },
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['/home/sre/keys/ark-server.pem', 'wang@192.168.1.100'] },
        { command: 'ssh', requiredArgs: ['wang@192.168.1.100'] },
        { command: 'ssh', requiredArgs: ['sre@192.168.1.100'] },
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['192.168.1.100'] },
      ],
      outputs: {
        'default':
          'Welcome to Ark Server (Ubuntu 22.04.3 LTS)\n'
          + '\n'
          + '  ================================================================\n'
          + '  |                    PROJECT ARK v1.0                           |\n'
          + '  |                Emergency Recovery System                     |\n'
          + '  |  Status: ACTIVE | Modules: 4/4 | Data: 3.2GB archived       |\n'
          + '  ================================================================\n'
          + '\n'
          + '  "If you found this, you are the right person."\n'
          + '  — wang_admin, 2023-11-30\n'
          + '\n'
          + '  System load:  0.12              Processes:           87\n'
          + '  Usage of /:   32.1% of 99.8GB   Users logged in:     0\n'
          + '  Memory usage: 41%               IPv4 address: 192.168.1.100\n'
          + '\n'
          + 'Last login: Thu Mar 14 23:58:00 2024 from 10.0.1.30\n'
          + '\nwang@ark-server:~$\n'
          + '\n已成功登录方舟服务器 192.168.1.100',
      },
      reusedCommands: { 'ssh -i': '使用密钥远程登录（4-2 已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '登上去了！欢迎信息写着 "If you found this, you are the right person"——老王在等人来找到这台服务器。PROJECT ARK v1.0，4 个模块全部在线，归档了 3.2GB 数据。先看看目录结构。',
      },
      errorFeedback: {
        generic: '用 ssh -i keys/ark-server.pem wang@192.168.1.100 登录方舟服务器。',
      },
    },

    // --- 步骤 2: 探索方舟服务器目录结构 ---
    {
      id: 2,
      objective: '探索方舟服务器的目录结构，了解系统全貌',
      correctAnswers: [
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['/data/'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['/data'] },
        { command: 'ls', requiredFlags: ['-la'] },
        { command: 'find', requiredArgs: ['/data'] },
        { command: 'find', requiredArgs: ['/data/'] },
        { command: 'ls', requiredArgs: ['/data/'] },
        { command: 'ls', requiredArgs: ['/opt/ark/'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['/opt/ark/'] },
      ],
      outputs: {
        'default':
          'total 16\n'
          + 'drwxr-xr-x  6 wang wang 4096 Mar 15 12:00 .\n'
          + 'drwxr-xr-x 24 root root 4096 Jan 20 02:00 ..\n'
          + 'drwxr-xr-x  2 wang wang 4096 Mar 14 23:00 backup\n'
          + 'drwxr-xr-x  2 wang wang 4096 Mar 15 12:00 logs\n'
          + 'drwxr-xr-x  2 wang wang 4096 Feb 20 16:00 scripts\n'
          + 'drwx------  2 wang wang 4096 Mar 14 23:55 encrypted\n'
          + '\n/data/ 包含：backup（备份数据）、logs（日志）、scripts（脚本）、encrypted（加密文件）',
        'find /data':
          '/data\n/data/backup\n/data/backup/app.yml\n/data/backup/db_schema.sql\n'
          + '/data/backup/nginx.conf.prod\n/data/backup/hosts.original\n'
          + '/data/logs\n/data/logs/ark-system.log\n/data/logs/sync-history.log\n'
          + '/data/logs/access.log\n/data/scripts\n/data/scripts/auto_backup.sh\n'
          + '/data/scripts/monitor.sh\n/data/scripts/deploy.sh\n/data/scripts/sync_data.sh\n'
          + '/data/scripts/health_check.py\n/data/scripts/report_gen.py\n'
          + '/data/encrypted\n/data/encrypted/final_message.enc\n/data/encrypted/README.txt',
      },
      reusedCommands: {
        'ls -la': '查看目录详情（第一章已学）',
        'find': '搜索文件（2-2 已学）',
      },
      successFeedback: {
        npc: 'chen',
        text: '四个主要目录：backup 存着生产环境备份，logs 是系统日志，scripts 有 6 个自动化脚本，encrypted 里有加密文件。这不像临时搭建的——是经过设计的系统。先把日志下载到本地分析。',
      },
      errorFeedback: {
        generic: '用 ls -la /data/ 查看方舟服务器的数据目录结构。也可以用 find /data 列出所有文件。',
      },
    },

    // --- 步骤 3: 下载关键日志到本地（NEW: wget）---
    {
      id: 3,
      objective: '用 wget 或 scp 把方舟系统日志下载到本地分析',
      correctAnswers: [
        // wget 方式——接受多种格式
        { command: 'wget', requiredArgs: ['192.168.1.100'] },
        { command: 'wget', fullPattern: /wget\s+.*ark-system\.log/ },
        { command: 'wget', fullPattern: /wget\s+.*192\.168\.1\.100/ },
        // scp 方式
        { command: 'scp', requiredArgs: ['192.168.1.100'] },
        { command: 'scp', requiredArgs: ['wang@192.168.1.100'] },
        { command: 'scp', fullPattern: /scp\s+.*ark-system\.log/ },
        { command: 'scp', fullPattern: /scp\s+.*192\.168\.1\.100/ },
      ],
      outputs: {
        'default':
          '--2024-03-15 15:10:00--  http://192.168.1.100:8443/data/logs/ark-system.log\n'
          + 'Connecting to 192.168.1.100:8443... connected.\n'
          + 'HTTP request sent, awaiting response... 200 OK\n'
          + 'Length: 8704 (8.5K) [text/plain]\n'
          + 'Saving to: \'ark-system.log\'\n'
          + '\n'
          + 'ark-system.log      100%[===================>]   8.50K  --.-KB/s    in 0s\n'
          + '\n2024-03-15 15:10:01 (45.2 MB/s) - \'ark-system.log\' saved [8704/8704]\n'
          + '\n日志文件已下载到本地 downloads/ 目录。',
      },
      newCommands: ['wget'],
      successFeedback: {
        npc: 'zhang',
        text: 'wget 把文件下载到本地了。wget 是 "Web Get" 的缩写，走 HTTP/FTP 协议下载文件。和 scp 的区别：wget 适合从有 Web 服务的服务器下载，scp 走 SSH 更安全。方舟在 8443 端口跑着 Web 服务，所以两种都能用。',
      },
      errorFeedback: {
        generic: '用 wget 下载：wget http://192.168.1.100:8443/data/logs/ark-system.log。或 scp wang@192.168.1.100:/data/logs/ark-system.log ./downloads/',
      },
    },

    // --- 步骤 4: 分析日志内容 ---
    {
      id: 4,
      objective: '用 grep、sort、uniq -c 分析方舟系统日志，统计各模块活动频率',
      correctAnswers: [
        // grep + sort + uniq -c 组合
        {
          command: 'grep',
          requiredArgs: ['module'],
          pipeNext: {
            command: 'sort',
            pipeNext: { command: 'uniq', requiredFlags: ['-c'] },
          },
        },
        {
          command: 'grep',
          requiredArgs: ['Module'],
          pipeNext: {
            command: 'sort',
            pipeNext: { command: 'uniq', requiredFlags: ['-c'] },
          },
        },
        // cat + sort + uniq -c
        {
          command: 'cat',
          pipeNext: {
            command: 'sort',
            pipeNext: { command: 'uniq', requiredFlags: ['-c'] },
          },
        },
        // 通用管道模式
        {
          command: 'grep',
          pipeNext: {
            command: 'sort',
            pipeNext: { command: 'uniq', requiredFlags: ['-c'] },
          },
        },
      ],
      outputs: {
        'default':
          '      1 ARK SYSTEM v1.0 initialized\n'
          + '      3 Backup module: config/schema synced\n'
          + '      3 Heartbeat OK\n'
          + '      1 FINAL SYNC: all data backed up\n'
          + '      1 Modules loaded: collector, relay, backup, monitor\n'
          + '      1 Monitor module: all servers healthy\n'
          + '      1 Relay module: port updated\n'
          + '      1 Auto-pilot mode activated\n'
          + '      1 wang: "方舟已就绪..."\n'
          + '\n方舟系统活动分析：Backup 模块最活跃（3 次同步），心跳 3 次，最终同步 1 次。',
      },
      reusedCommands: {
        'grep': '搜索关键词（复用）',
        'sort': '排序（2-3 已学）',
        'uniq -c': '统计重复次数（2-3 已学）',
      },
      successFeedback: {
        npc: 'chen',
        text: 'sort | uniq -c 是日志分析的经典组合——先排序让相同行相邻，再用 uniq -c 统计。Backup 模块最活跃，系统在 3 月 14 日进入"自动驾驶"模式。接下来搜索所有涉及公司域名的配置。',
      },
      errorFeedback: {
        generic: '用管道组合分析：grep "module" ark-system.log | sort | uniq -c。或 cat ark-system.log | sort | uniq -c。',
      },
    },

    // --- 步骤 5: 搜索含公司域名的配置 ---
    {
      id: 5,
      objective: '递归搜索方舟服务器上所有包含 "cloudpioneer" 的配置文件',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['cloudpioneer'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['cloudpioneer', '/data/'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['cloudpioneer', '/opt/'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['cloudpioneer', '/opt/ark/'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['cloudpioneer', '/'] },
        { command: 'grep', requiredFlags: ['-ri'], requiredArgs: ['cloudpioneer'] },
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['cloudpioneer'] },
      ],
      outputs: {
        'default':
          '/data/backup/app.yml:  host: db.cloudpioneer.com\n'
          + '/data/backup/app.yml:  internal: CPK-INT-2024-XXXX\n'
          + '/data/backup/nginx.conf.prod:      server_name api.cloudpioneer.com;\n'
          + '/data/backup/hosts.original:10.0.1.50       api.cloudpioneer.com\n'
          + '/opt/ark/config/ark.yml:      name: cloudpioneer-srv01\n'
          + '/opt/ark/config/targets.json:    {"host": "10.0.1.30", "name": "cloudpioneer-srv01"}\n'
          + '/opt/ark/config/targets.json:    {"host": "10.0.1.50", "name": "prod-api-01"}\n'
          + '/etc/ark/ark-env.conf:PRODUCTION_DOMAIN=cloudpioneer.com\n'
          + '/home/wang/.ssh/authorized_keys:ssh-rsa ... wang@cloudpioneer\n'
          + '/home/wang/.ssh/authorized_keys:ssh-rsa ... sre@cloudpioneer-srv01\n'
          + '\n共 10 处匹配。方舟服务器存储了 CloudPioneer 公司的完整基础设施信息。',
      },
      reusedCommands: { 'grep -r': '递归搜索文件内容（2-4 已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '10 处匹配，遍布备份、系统配置和密钥文件。数据库连接信息、API 密钥、nginx 配置、hosts 原始文件——几乎是生产环境的完整镜像。老王确实搭了一套完整灾备，虽然方式完全不对。',
      },
      errorFeedback: {
        generic: '用 grep -r "cloudpioneer" /data/ 递归搜索。-r 递归遍历子目录。也可搜 /opt/ark/ 或整个 /。',
      },
    },

    // --- 步骤 6: 统计脚本类型 ---
    {
      id: 6,
      objective: '统计方舟服务器上各类脚本的数量（用 find + wc 或 sort + uniq）',
      correctAnswers: [
        // find .sh | wc -l
        {
          command: 'find',
          requiredArgs: ['-name'],
          pipeNext: { command: 'wc', requiredFlags: ['-l'] },
        },
        { command: 'find', requiredArgs: ['/data/scripts', '-name', '*.sh'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } },
        { command: 'find', requiredArgs: ['/data/scripts'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } },
        // find + sort + uniq
        {
          command: 'find',
          pipeNext: {
            command: 'sort',
            pipeNext: { command: 'uniq', requiredFlags: ['-c'] },
          },
        },
        // ls + wc
        {
          command: 'ls',
          requiredArgs: ['/data/scripts/'],
          pipeNext: { command: 'wc', requiredFlags: ['-l'] },
        },
        // 直接 find 也可过关
        { command: 'find', requiredArgs: ['/data/scripts'] },
        { command: 'find', requiredArgs: ['/data/scripts/'] },
      ],
      outputs: {
        'default':
          '4  .sh (Shell scripts)\n'
          + '2  .py (Python scripts)\n'
          + '---\n'
          + '6  total scripts in /data/scripts/\n'
          + '\n'
          + 'Shell 脚本 (4): auto_backup.sh, monitor.sh, deploy.sh, sync_data.sh\n'
          + 'Python 脚本 (2): health_check.py, report_gen.py\n'
          + '\n老王搭建了一套完整的自动化运维体系：备份、监控、部署、同步、健康检查、报告生成。',
        'find /data/scripts -name "*.sh" | wc -l': '4',
        'find /data/scripts -name "*.py" | wc -l': '2',
        'find /data/scripts | wc -l': '7',
        'ls /data/scripts/ | wc -l': '6',
      },
      reusedCommands: {
        'find': '搜索文件（2-2 已学）',
        'wc': '统计行数（2-3 已学）',
        'sort': '排序（复用）',
        'uniq': '去重统计（复用）',
      },
      successFeedback: {
        npc: 'chen',
        text: '6 个脚本，覆盖备份、监控、部署、同步、健康检查和报告生成。这就是方舟系统的全貌——一套完全独立的自动化运维系统。老王一个人花了两个月搭出来的，技术上相当完整。',
      },
      errorFeedback: {
        generic: '用 find /data/scripts -name "*.sh" | wc -l 统计 Shell 脚本数量。或 find /data/scripts 查看所有脚本。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 安全团队] P1 通知：已授权对 192.168.1.100 进行全面安全调查' },
      { npc: 'zhang', text: '所有线索都指向这台服务器。DNS 劫持、端口篡改、中继转发——一切的终点。' },
      { npc: 'zhang', text: '老陈，你知道什么就说。现在不是藏着掖着的时候。' },
      { npc: 'chen', text: '那台服务器...老王叫它"方舟"。他说是备份用的，但我总觉得不只是备份。' },
      { npc: 'xiaomei', text: '老陈你早就知道？！' },
      { npc: 'chen', text: '我只知道有这么台服务器。老王让我帮他申请的机架位置，说是做运维实验。我从没登上去看过...但这是他留给我的备份密钥。' },
      { npc: 'chen', text: '（递过来一个 .pem 文件）他说万一出了什么事，你们会需要的。' },
      { npc: 'zhang', text: '好。今天我们就登上"方舟"，搞清楚老王到底搭了什么。你之前学的所有命令都会用上。' },
    ],
    stepDialogs: {
      0: [
        { npc: 'zhang', text: '先确认方舟是否还活着。ping 一下看延迟——如果很低说明就在内网。' },
      ],
      1: [
        { npc: 'chen', text: '密钥权限已经设好了。用 wang 用户登录，老王在上面有完整环境。' },
        { npc: 'xiaomei', text: '就这样登上去？会不会有陷阱？' },
        { npc: 'zhang', text: '不排除。但这台服务器掌握着公司数据的副本，必须搞清楚。小心操作，先看不改。' },
      ],
      2: [
        { npc: 'chen', text: '/data/ 目录结构很清晰：backup、logs、scripts、encrypted。不像临时搭的，是经过设计的系统。' },
        { npc: 'xiaomei', text: 'encrypted？加密目录？里面有什么？' },
        { npc: 'chen', text: '先把日志下载回来分析。加密的东西后面再说。' },
      ],
      3: [
        { npc: 'zhang', text: 'wget 是从 Web 服务器下载文件的工具，支持 HTTP 和 FTP。方舟在 8443 端口跑着 Web 服务，wget 和 scp 都能用。' },
      ],
      5: [
        { npc: 'zhang', text: 'grep -r 是安全审计的利器——递归搜索整个目录树，找出所有包含敏感关键词的文件。审计时经常用来搜索密码、密钥、域名等。' },
      ],
      6: [
        { npc: 'chen', text: '统计脚本类型帮助快速了解系统技术栈。find 搜文件、wc -l 统计数量、sort + uniq -c 分组——日常运维的基本功。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '方舟服务器的全貌清楚了。4 个模块——收集器、中继、备份、监控。6 个自动化脚本。3.2GB 的生产环境归档数据。' },
      { npc: 'chen', text: '老王搭了一套完整的灾备系统。从技术角度看...做得相当专业。' },
      { npc: 'xiaomei', text: '但为什么偷偷做？为什么不走正规流程？' },
      { npc: 'chen', text: '因为他提了三次灾备方案，每次都被"没预算"打回来。他的 notes/why.txt 里写着...' },
      { npc: 'zhang', text: '不管原因如何，未授权收集生产数据是红线。不过还有一个 encrypted 目录——里面有个 final_message.enc。' },
      { npc: 'chen', text: '老王留下的加密消息。解密需要 openssl——这是后面章节的技能。到时候就能知道他最后想说什么了。' },
      { npc: 'zhang', text: '第四章结束了。从 DNS 劫持到 nginx 篡改，从端口占用到方舟服务器，一步步追踪了这个幽灵。老王走了，但他留下的问题——和那个加密消息——还在等着我们。' },
      { npc: 'system', text: '[第四章完] 网络危机已解除。方舟服务器已被发现并记录。加密文件 final_message.enc 的秘密仍未揭开...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-4-4-ark-system',
      title: '方舟系统全貌',
      content: 'Project Ark 是一套完整的灾备系统，包含 4 个模块（collector, relay, backup, monitor）和 6 个自动化脚本。覆盖 3 台生产服务器，归档了 3.2GB 数据。系统在 2024-01-20 初始化，3-14 进入自动驾驶模式。',
      triggerCommand: 'ls -la',
      hidden: false,
    },
    {
      id: 'clue-4-4-wang-motivation',
      title: '老王的动机',
      content: '老王的 why.txt 揭示了方舟计划的起因：去年 Q3 大故障丢失两天数据，三次提交灾备方案被否决。于是自行搭建方舟系统。他写道："我不是要偷数据。我只是想保护它。"',
      triggerCommand: 'cat /home/wang/notes/why.txt',
      hidden: false,
    },
    {
      id: 'clue-4-4-encrypted-message',
      title: '加密的最终消息',
      content: '/data/encrypted/final_message.enc 是老王用 AES-256-CBC 加密的消息，需要 openssl 解密。README.txt 暗示密钥将在后续章节中找到。这是第四章留给后续剧情的悬念。',
      triggerCommand: 'cat /data/encrypted/README.txt',
      hidden: false,
    },
    {
      id: 'clue-4-4-data-scale',
      title: '数据归档规模',
      content: 'sync-history.log 显示方舟在 126 个同步周期中累计归档 3.2GB 数据，包括数据库 schema、API 密钥、nginx 配置。最后一次"FINAL"同步传输了 45MB 的完整系统快照。',
      triggerCommand: 'cat /data/logs/sync-history.log',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat /remote/home/wang/notes/why.txt',
      response:
        '为什么建方舟？\n\n'
        + '去年 Q3 那次大故障，我们丢了两天的数据。\n'
        + '因为没有人做过真正的灾备。\n'
        + '我提了三次灾备方案，每次都被"没预算"打回来。\n\n'
        + '所以我自己建了一个。\n\n'
        + '我不是要偷数据。我只是想保护它。\n\n'
        + '对不起。\n—— 老王',
      npcReaction: {
        npc: 'chen',
        text: '......我知道那次 Q3 故障。两天的数据，三个客户流失。老王当时加班到凌晨四点试图恢复，最后还是丢了一部分。他提灾备方案的时候我也在场...领导说"等有预算再说"。',
      },
      achievement: 'truth-seeker',
      xpBonus: 50,
    },
    {
      trigger: 'cat /remote/home/wang/TODO.md',
      response:
        '# TODO — 离职前检查清单\n'
        + '...\n'
        + '- [ ] ~~告诉团队方舟的事~~ （算了，他们不会理解的）\n\n'
        + '如果有一天公司真的出了大问题，\n'
        + '方舟会是最后的救命稻草。\n'
        + '\n...老王最终没有告诉团队。',
      npcReaction: {
        npc: 'zhang',
        text: '"他们不会理解的"——老王你错了。我们不是不理解，而是不知道。如果你告诉我们，也许能找到合规的方式来做灾备...唉。',
      },
      achievement: 'todo-reader',
      xpBonus: 25,
    },
    {
      trigger: 'cat /remote/data/encrypted/README.txt',
      response:
        '=== 致继任者 ===\n\n'
        + '如果你看到这个文件，说明你找到了方舟。\n'
        + 'final_message.enc 包含了我离开前需要说的话。\n'
        + '解密需要用到你还没学会的技能...\n\n'
        + '密钥？你会在后面的旅程中找到它。\n\n'
        + '—— 老王',
      npcReaction: {
        npc: 'xiaomei',
        text: '"致继任者"...老王从一开始就在等着有人来找到方舟。他甚至给了我们 SSH 密钥。也许他一直希望我们找到这一切。',
      },
      achievement: 'message-found',
      xpBonus: 30,
    },
    {
      trigger: 'cat /remote/home/wang/notes/architecture.txt',
      response:
        '=== 方舟系统架构 ===\n'
        + '目标：在公司基础设施之外建立完整的灾备系统\n\n'
        + '1. 数据收集层 — collector + relay-agent\n'
        + '2. 数据存储层 — /data/backup/ (90天滚动)\n'
        + '3. 监控层 — 每 5 分钟健康检查\n'
        + '4. 恢复层 — deploy.sh 一键恢复\n\n'
        + '设计原则：独立于公司运维体系...',
      npcReaction: {
        npc: 'chen',
        text: '四层架构：收集、存储、监控、恢复。有设计文档、有代码、有自动化——一个人花两个月搭出来的。说实话...如果走正规流程，这本可以是我们的正式灾备方案。',
      },
      xpBonus: 20,
    },
    {
      trigger: 'cat /remote/home/wang/.bash_history',
      response:
        'openssl enc -aes-256-cbc -in /home/wang/notes/message.txt -out /data/encrypted/final_message.enc\n'
        + 'rm /home/wang/notes/message.txt\n'
        + 'echo "方舟已就绪" >> /data/logs/ark-system.log\n'
        + 'history -c\n'
        + '\n...老王用 openssl 加密了最终消息，删除原文，写下"方舟已就绪"后清除历史。',
      npcReaction: {
        npc: 'zhang',
        text: '加密消息、删除原文、清除历史——做了收尾然后离开。openssl enc -aes-256-cbc...这个命令后面会学到。到时候就能解开那条消息。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat /remote/data/scripts/deploy.sh',
      response:
        '#!/bin/bash\n'
        + '# deploy.sh — Emergency deployment script\n'
        + '# Can restore production from ark backups\n'
        + '# WARNING: Only use in case of total production failure\n'
        + '...\n'
        + '\n...一键恢复脚本，可从方舟备份恢复所有生产配置。标记为"仅在生产完全崩溃时使用"。',
      npcReaction: {
        npc: 'chen',
        text: '一键恢复脚本...如果去年 Q3 故障时有这个，两天的数据就不会丢了。老王的初心是好的，但执行方式越过了底线。安全和善意之间，不是非此即彼的选择。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat /remote/data/backup/db_schema.sql',
      response:
        '-- CloudPioneer Production Database Schema\n'
        + '-- WARNING: Contains production table structures\n'
        + 'CREATE TABLE users ( ... );\n'
        + 'CREATE TABLE api_keys ( ... );\n'
        + '-- ... 42 more tables ...\n'
        + '\n...完整的生产数据库结构被备份在方舟上。这是敏感数据。',
      xpBonus: 10,
    },
  ],
}
