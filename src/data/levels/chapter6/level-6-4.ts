import type { LevelConfig } from '@/types/level'

export const level6_4: LevelConfig = {
  id: '6-4',
  chapterId: 6,
  title: '一行流终极挑战',
  type: 'freeform',

  scene: {
    alert: {
      level: 'P2',
      title: '紧急数据分析 — CTO 要求 30 分钟内出完整报告',
      description: 'CTO 临时召开复盘会，要求运维团队提供过去一周的错误分析、流量趋势、安全威胁评估。没有现成工具，只有原始日志。安全团队还发送了 ark-node01 的网络流量截获数据，需要一并分析。',
      impact: '管理层决策缺乏数据支持，且安全事件需要紧急评估',
      time: '15:00',
    },
    briefing: '张哥说："老王以前最引以为傲的，就是用一行命令解决复杂问题。今天你来试试——用一行命令完成复杂的数据分析。这是五章技能的大融合。"',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/ops',
  },

  skillBriefing: [
    {
      command: '一行流 (One-liner)',
      description: '将多个命令通过管道串联成一行，解决复杂问题 —— Unix 哲学的极致体现',
      syntax: 'cmd1 | cmd2 | cmd3 ... (管道串联)',
      examples: [
        { cmd: 'find . -name "*.log" -mtime -7 | xargs grep -h "ERROR" | awk -F: \'{print $2}\' | sort | uniq -c | sort -rn | head -10', desc: '找出最近 7 天 TOP 10 错误类型（7 级管道）' },
        { cmd: 'cat access.log | awk \'{print $1}\' | sort | uniq -c | sort -rn | head', desc: '统计访问量 TOP IP' },
      ],
      isNew: true,
    },
    {
      command: 'xargs',
      description: '将标准输入转换为命令参数 —— find 和 grep 之间的桥梁',
      syntax: '命令1 | xargs 命令2',
      examples: [
        { cmd: 'find . -name "*.log" | xargs grep "ERROR"', desc: 'find 找到文件后传给 grep 搜索' },
        { cmd: 'find . -name "*.log" | xargs wc -l', desc: '统计所有日志文件的行数' },
      ],
      isNew: true,
    },
    {
      command: '综合复用（五章精华）',
      description: '前五章学过的所有命令都将用到',
      syntax: 'find / grep / awk / sort / uniq / head / tail / wc / cut / tee / sed / date',
      examples: [
        { cmd: 'grep -h "ERROR" *.log | awk \'{print $4}\' | sort | uniq -c | sort -rn', desc: '错误模块统计' },
        { cmd: 'for f in *.log; do echo "$f: $(wc -l < $f)"; done | sort -t: -k2 -rn', desc: '文件行数排行' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  //
  // Boss 关：多层目录 + 大量日志文件 + CSV 数据 + 安全日志
  // 为 find 命令和复杂管道链提供充分的素材
  //
  // 目录结构：
  //   /home/sre/ops/
  //     logs/           7 天的 app/access/error 日志
  //       archive/      归档压缩包
  //     data/           CSV 数据和安全日志
  //     reports/        输出目录
  //     wang_legacy/    老王的一行流笔记和方舟分析模板
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/ops/': [
        'logs', 'data', 'reports', 'wang_legacy',
      ],
      '/home/sre/ops/logs/': [
        'app-2024-03-14.log', 'app-2024-03-15.log', 'app-2024-03-16.log',
        'app-2024-03-17.log', 'app-2024-03-18.log', 'app-2024-03-19.log',
        'app-2024-03-20.log',
        'access-2024-03-14.log', 'access-2024-03-15.log', 'access-2024-03-16.log',
        'access-2024-03-17.log', 'access-2024-03-18.log', 'access-2024-03-19.log',
        'access-2024-03-20.log',
        'error-2024-03-14.log', 'error-2024-03-15.log', 'error-2024-03-16.log',
        'error-2024-03-17.log', 'error-2024-03-18.log', 'error-2024-03-19.log',
        'error-2024-03-20.log',
        'archive',
      ],
      '/home/sre/ops/logs/archive/': [
        'app-2024-03-01.log.gz', 'app-2024-03-07.log.gz',
      ],
      '/home/sre/ops/data/': [
        'api_metrics.csv', 'server_status.csv',
        'ark_traffic.log', 'ip_blacklist.txt',
      ],
      '/home/sre/ops/reports/': [],
      '/home/sre/ops/wang_legacy/': [
        'oneliners.txt', 'ark_analysis_template.sh',
      ],
    },
    files: {
      // ================================================================
      // 7 天应用日志 — 格式: [时间] LEVEL [模块] 错误类型: 详情
      // 关键数据点：凌晨 3 点每天固定出现 DataSyncError
      // ================================================================
      '/home/sre/ops/logs/app-2024-03-14.log':
        '[2024-03-14 01:15:22] ERROR [auth] AuthenticationFailed: Invalid token for user_1024\n'
        + '[2024-03-14 02:30:11] ERROR [db] ConnectionTimeout: MySQL pool exhausted\n'
        + '[2024-03-14 03:00:05] ERROR [sync] DataSyncError: Failed to sync batch #4821\n'
        + '[2024-03-14 03:00:18] ERROR [sync] DataSyncError: Retry failed for batch #4821\n'
        + '[2024-03-14 06:45:33] WARN  [cache] CacheMiss: Key user_session_2048 not found\n'
        + '[2024-03-14 08:20:15] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-14 09:10:22] ERROR [auth] AuthenticationFailed: Invalid token for user_3072\n'
        + '[2024-03-14 10:05:00] ERROR [db] ConnectionTimeout: MySQL replica lag > 30s\n'
        + '[2024-03-14 11:30:45] WARN  [api] SlowQuery: /api/reports took 3200ms\n'
        + '[2024-03-14 14:22:10] ERROR [auth] AuthenticationFailed: Brute force from 10.0.5.88\n'
        + '[2024-03-14 15:00:33] ERROR [mq] QueueOverflow: order_processing exceeded 10000\n'
        + '[2024-03-14 16:45:20] ERROR [db] ConnectionTimeout: Connection refused on 3306\n'
        + '[2024-03-14 18:30:05] WARN  [cache] CacheMiss: Key product_catalog expired\n'
        + '[2024-03-14 20:15:44] ERROR [api] RateLimitExceeded: IP 172.16.0.99 hit limit\n'
        + '[2024-03-14 22:00:11] ERROR [sync] DataSyncError: Upstream connection reset\n',

      '/home/sre/ops/logs/app-2024-03-15.log':
        '[2024-03-15 00:30:15] ERROR [db] ConnectionTimeout: MySQL pool exhausted\n'
        + '[2024-03-15 01:45:22] ERROR [auth] AuthenticationFailed: Expired session user_512\n'
        + '[2024-03-15 03:00:08] ERROR [sync] DataSyncError: Failed to sync batch #4822\n'
        + '[2024-03-15 03:00:25] ERROR [sync] DataSyncError: Timeout waiting for upstream\n'
        + '[2024-03-15 05:10:33] WARN  [cache] CacheMiss: Key user_preferences expired\n'
        + '[2024-03-15 07:20:18] ERROR [auth] AuthenticationFailed: Invalid token user_768\n'
        + '[2024-03-15 08:55:40] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-15 10:30:22] ERROR [db] ConnectionTimeout: Deadlock on table orders\n'
        + '[2024-03-15 12:15:05] ERROR [mq] QueueOverflow: notification exceeded 5000\n'
        + '[2024-03-15 14:00:33] ERROR [auth] AuthenticationFailed: Account locked user_1024\n'
        + '[2024-03-15 16:30:11] ERROR [db] ConnectionTimeout: Slave I/O thread stopped\n'
        + '[2024-03-15 18:45:22] WARN  [api] SlowQuery: /api/analytics took 4500ms\n'
        + '[2024-03-15 20:00:05] ERROR [sync] DataSyncError: Data integrity check failed\n'
        + '[2024-03-15 21:30:18] ERROR [api] RateLimitExceeded: IP 10.0.3.200 hit limit\n',

      '/home/sre/ops/logs/app-2024-03-16.log':
        '[2024-03-16 02:10:05] ERROR [auth] AuthenticationFailed: Invalid credentials admin\n'
        + '[2024-03-16 03:00:12] ERROR [sync] DataSyncError: Failed to sync batch #4823\n'
        + '[2024-03-16 03:00:30] ERROR [sync] DataSyncError: Connection reset by peer\n'
        + '[2024-03-16 04:15:22] ERROR [db] ConnectionTimeout: Too many connections (500)\n'
        + '[2024-03-16 06:30:18] WARN  [cache] CacheMiss: Redis cluster node unreachable\n'
        + '[2024-03-16 08:00:33] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-16 09:45:11] ERROR [auth] AuthenticationFailed: SSO provider timeout\n'
        + '[2024-03-16 11:20:22] ERROR [db] ConnectionTimeout: Query timeout after 30s\n'
        + '[2024-03-16 13:00:05] ERROR [mq] QueueOverflow: email_sending exceeded 8000\n'
        + '[2024-03-16 15:30:40] ERROR [auth] AuthenticationFailed: Certificate expired\n'
        + '[2024-03-16 17:10:18] WARN  [api] SlowQuery: /api/search took 5100ms\n'
        + '[2024-03-16 19:00:33] ERROR [db] ConnectionTimeout: InnoDB buffer pool full\n'
        + '[2024-03-16 21:15:05] ERROR [sync] DataSyncError: Checksum mismatch batch #4823\n',

      '/home/sre/ops/logs/app-2024-03-17.log':
        '[2024-03-17 00:05:12] ERROR [db] ConnectionTimeout: MySQL pool exhausted\n'
        + '[2024-03-17 01:30:22] ERROR [auth] AuthenticationFailed: Token replay attack\n'
        + '[2024-03-17 03:00:09] ERROR [sync] DataSyncError: Failed to sync batch #4824\n'
        + '[2024-03-17 03:00:35] ERROR [sync] DataSyncError: Upstream returned 503\n'
        + '[2024-03-17 05:20:18] WARN  [cache] CacheMiss: Hot key invalidation storm\n'
        + '[2024-03-17 07:45:33] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-17 09:00:11] ERROR [auth] AuthenticationFailed: LDAP server unreachable\n'
        + '[2024-03-17 10:30:05] ERROR [db] ConnectionTimeout: Replication lag exceeded\n'
        + '[2024-03-17 12:15:22] ERROR [mq] QueueOverflow: order_processing exceeded 15000\n'
        + '[2024-03-17 14:45:33] ERROR [auth] AuthenticationFailed: Invalid API key partner\n'
        + '[2024-03-17 16:00:18] WARN  [api] SlowQuery: /api/export took 8200ms\n'
        + '[2024-03-17 18:30:05] ERROR [db] ConnectionTimeout: Binary log disk full\n'
        + '[2024-03-17 20:00:11] ERROR [sync] DataSyncError: Partial sync failure\n'
        + '[2024-03-17 22:30:22] ERROR [api] RateLimitExceeded: DDoS pattern 10.0.8.0/24\n',

      '/home/sre/ops/logs/app-2024-03-18.log':
        '[2024-03-18 01:00:05] ERROR [auth] AuthenticationFailed: Invalid token user_4096\n'
        + '[2024-03-18 02:15:22] ERROR [db] ConnectionTimeout: Lock wait timeout exceeded\n'
        + '[2024-03-18 03:00:11] ERROR [sync] DataSyncError: Failed to sync batch #4825\n'
        + '[2024-03-18 03:00:28] ERROR [sync] DataSyncError: Network unreachable\n'
        + '[2024-03-18 05:30:33] WARN  [cache] CacheMiss: Memcached eviction rate high\n'
        + '[2024-03-18 07:00:18] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-18 08:45:05] ERROR [auth] AuthenticationFailed: MFA verification failed\n'
        + '[2024-03-18 10:20:22] ERROR [db] ConnectionTimeout: Table lock contention\n'
        + '[2024-03-18 12:00:11] ERROR [mq] QueueOverflow: analytics exceeded 12000\n'
        + '[2024-03-18 14:30:33] ERROR [auth] AuthenticationFailed: OAuth callback invalid\n'
        + '[2024-03-18 16:15:18] WARN  [api] SlowQuery: /api/dashboard took 6300ms\n'
        + '[2024-03-18 18:00:05] ERROR [db] ConnectionTimeout: Disk I/O latency > 100ms\n'
        + '[2024-03-18 20:30:22] ERROR [sync] DataSyncError: Remote endpoint unavailable\n',

      '/home/sre/ops/logs/app-2024-03-19.log':
        '[2024-03-19 00:15:11] ERROR [db] ConnectionTimeout: Connection pool leak\n'
        + '[2024-03-19 01:30:05] ERROR [auth] AuthenticationFailed: Invalid token user_2048\n'
        + '[2024-03-19 03:00:15] ERROR [sync] DataSyncError: Failed to sync batch #4826\n'
        + '[2024-03-19 03:00:42] ERROR [sync] DataSyncError: SSL handshake failed\n'
        + '[2024-03-19 05:45:22] WARN  [cache] CacheMiss: Cache partition offline\n'
        + '[2024-03-19 07:30:18] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-19 09:10:33] ERROR [auth] AuthenticationFailed: Session hijack suspected\n'
        + '[2024-03-19 10:45:05] ERROR [db] ConnectionTimeout: MySQL OOM killer invoked\n'
        + '[2024-03-19 12:30:22] ERROR [mq] QueueOverflow: data_export exceeded 20000\n'
        + '[2024-03-19 14:00:11] ERROR [auth] AuthenticationFailed: Rate limit on login\n'
        + '[2024-03-19 16:30:33] WARN  [api] SlowQuery: /api/bulk-import took 12000ms\n'
        + '[2024-03-19 18:15:05] ERROR [db] ConnectionTimeout: InnoDB deadlock\n'
        + '[2024-03-19 20:45:22] ERROR [sync] DataSyncError: Consistency check failed\n'
        + '[2024-03-19 23:00:18] ERROR [api] RateLimitExceeded: Suspicious bot traffic\n',

      '/home/sre/ops/logs/app-2024-03-20.log':
        '[2024-03-20 00:30:05] ERROR [db] ConnectionTimeout: MySQL pool exhausted\n'
        + '[2024-03-20 02:00:22] ERROR [auth] AuthenticationFailed: Forged JWT detected\n'
        + '[2024-03-20 03:00:10] ERROR [sync] DataSyncError: Failed to sync batch #4827\n'
        + '[2024-03-20 03:00:38] ERROR [sync] DataSyncError: Batch too large (>100MB)\n'
        + '[2024-03-20 05:15:18] WARN  [cache] CacheMiss: Redis sentinel failover\n'
        + '[2024-03-20 07:00:33] ERROR [api] RateLimitExceeded: IP 192.168.1.50 hit limit\n'
        + '[2024-03-20 08:30:11] ERROR [auth] AuthenticationFailed: Password hash mismatch\n'
        + '[2024-03-20 10:15:05] ERROR [db] ConnectionTimeout: Slave SQL thread stopped\n'
        + '[2024-03-20 12:00:22] ERROR [mq] QueueOverflow: audit_log exceeded 25000\n'
        + '[2024-03-20 14:30:18] ERROR [auth] AuthenticationFailed: IP blacklisted\n'
        + '[2024-03-20 15:00:00] WARN  [api] SlowQuery: /api/reports took 9800ms\n',

      // ================================================================
      // 7 天 access 日志 — 格式: IP [日期:时间] "METHOD /path" STATUS SIZE
      // ================================================================
      '/home/sre/ops/logs/access-2024-03-14.log':
        '192.168.1.10 [14/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [14/Mar/2024:08:00:05] "POST /api/login" 401 89\n'
        + '10.0.5.88 [14/Mar/2024:08:00:08] "POST /api/login" 401 89\n'
        + '10.0.5.88 [14/Mar/2024:08:00:09] "POST /api/login" 401 89\n'
        + '10.0.5.88 [14/Mar/2024:08:00:10] "POST /api/login" 401 89\n'
        + '172.16.0.99 [14/Mar/2024:08:01:02] "GET /api/users" 200 4520\n'
        + '192.168.1.10 [14/Mar/2024:08:05:15] "GET /api/products" 200 8900\n'
        + '192.168.1.22 [14/Mar/2024:08:10:30] "POST /api/orders" 201 342\n'
        + '192.168.1.50 [14/Mar/2024:09:00:01] "GET /api/users" 200 4520\n'
        + '172.16.0.99 [14/Mar/2024:09:15:22] "GET /api/products" 200 8900\n'
        + '192.168.1.10 [14/Mar/2024:10:00:05] "POST /api/orders" 500 120\n'
        + '192.168.1.33 [14/Mar/2024:10:30:18] "GET /api/health" 200 15\n'
        + '192.168.1.50 [14/Mar/2024:11:00:22] "PUT /api/users/1001" 200 89\n'
        + '172.16.0.99 [14/Mar/2024:12:00:33] "DELETE /api/orders/5001" 204 0\n'
        + '192.168.1.10 [14/Mar/2024:14:00:11] "GET /api/reports" 200 45000\n',

      '/home/sre/ops/logs/access-2024-03-15.log':
        '192.168.1.10 [15/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [15/Mar/2024:08:05:12] "POST /api/login" 200 342\n'
        + '192.168.1.22 [15/Mar/2024:08:15:33] "GET /api/users" 200 4520\n'
        + '10.0.3.200 [15/Mar/2024:09:00:05] "GET /api/products" 200 8900\n'
        + '10.0.3.200 [15/Mar/2024:09:00:06] "GET /api/products" 200 8900\n'
        + '10.0.3.200 [15/Mar/2024:09:00:07] "GET /api/products" 200 8900\n'
        + '192.168.1.10 [15/Mar/2024:10:00:18] "POST /api/orders" 201 342\n'
        + '192.168.1.33 [15/Mar/2024:11:00:22] "GET /api/health" 200 15\n'
        + '172.16.0.99 [15/Mar/2024:12:30:05] "GET /api/analytics" 200 12000\n'
        + '192.168.1.50 [15/Mar/2024:14:00:33] "POST /api/login" 401 89\n'
        + '192.168.1.10 [15/Mar/2024:16:00:11] "GET /api/reports" 200 52000\n',

      '/home/sre/ops/logs/access-2024-03-16.log':
        '192.168.1.10 [16/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [16/Mar/2024:08:10:22] "GET /api/users" 200 4520\n'
        + '192.168.1.22 [16/Mar/2024:09:00:18] "POST /api/orders" 201 342\n'
        + '172.16.0.99 [16/Mar/2024:09:30:05] "GET /api/products" 200 8900\n'
        + '192.168.1.33 [16/Mar/2024:10:00:33] "GET /api/search" 200 3200\n'
        + '192.168.1.50 [16/Mar/2024:11:00:11] "POST /api/orders" 500 120\n'
        + '192.168.1.10 [16/Mar/2024:12:00:22] "GET /api/health" 200 15\n'
        + '172.16.0.99 [16/Mar/2024:14:00:05] "GET /api/analytics" 200 15000\n'
        + '192.168.1.22 [16/Mar/2024:16:00:18] "PUT /api/users/2001" 200 89\n'
        + '192.168.1.10 [16/Mar/2024:18:00:33] "GET /api/reports" 200 38000\n',

      '/home/sre/ops/logs/access-2024-03-17.log':
        '192.168.1.10 [17/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [17/Mar/2024:08:20:15] "POST /api/login" 200 342\n'
        + '192.168.1.22 [17/Mar/2024:09:00:22] "GET /api/products" 200 8900\n'
        + '10.0.8.1 [17/Mar/2024:09:30:18] "GET /api/users" 200 4520\n'
        + '10.0.8.2 [17/Mar/2024:09:30:19] "GET /api/users" 200 4520\n'
        + '10.0.8.3 [17/Mar/2024:09:30:20] "GET /api/users" 200 4520\n'
        + '10.0.8.4 [17/Mar/2024:09:30:21] "GET /api/users" 200 4520\n'
        + '192.168.1.33 [17/Mar/2024:10:00:05] "POST /api/orders" 201 342\n'
        + '192.168.1.10 [17/Mar/2024:12:00:33] "GET /api/reports" 200 62000\n'
        + '172.16.0.99 [17/Mar/2024:14:00:22] "DELETE /api/orders/6001" 204 0\n'
        + '192.168.1.50 [17/Mar/2024:16:00:11] "GET /api/export" 200 280000\n'
        + '192.168.1.10 [17/Mar/2024:18:00:18] "GET /api/health" 200 15\n',

      '/home/sre/ops/logs/access-2024-03-18.log':
        '192.168.1.10 [18/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [18/Mar/2024:08:30:22] "GET /api/users" 200 4520\n'
        + '192.168.1.22 [18/Mar/2024:09:15:18] "POST /api/orders" 201 342\n'
        + '172.16.0.99 [18/Mar/2024:10:00:05] "GET /api/products" 200 8900\n'
        + '192.168.1.33 [18/Mar/2024:11:00:33] "GET /api/dashboard" 200 5600\n'
        + '192.168.1.50 [18/Mar/2024:12:00:11] "POST /api/orders" 500 120\n'
        + '192.168.1.10 [18/Mar/2024:14:00:22] "GET /api/health" 200 15\n'
        + '172.16.0.99 [18/Mar/2024:15:00:18] "GET /api/analytics" 200 18000\n'
        + '192.168.1.22 [18/Mar/2024:16:30:05] "GET /api/bulk-import" 200 95000\n'
        + '192.168.1.10 [18/Mar/2024:18:00:33] "GET /api/reports" 200 41000\n',

      '/home/sre/ops/logs/access-2024-03-19.log':
        '192.168.1.10 [19/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [19/Mar/2024:08:15:22] "POST /api/login" 200 342\n'
        + '192.168.1.22 [19/Mar/2024:09:00:18] "GET /api/users" 200 4520\n'
        + '172.16.0.99 [19/Mar/2024:09:45:05] "GET /api/products" 200 8900\n'
        + '192.168.1.33 [19/Mar/2024:10:30:33] "POST /api/orders" 201 342\n'
        + '192.168.1.50 [19/Mar/2024:11:00:11] "POST /api/orders" 500 120\n'
        + '192.168.1.10 [19/Mar/2024:12:00:22] "GET /api/health" 200 15\n'
        + '172.16.0.99 [19/Mar/2024:14:00:05] "GET /api/analytics" 200 22000\n'
        + '192.168.1.22 [19/Mar/2024:16:00:18] "PUT /api/users/3001" 200 89\n'
        + '192.168.1.10 [19/Mar/2024:18:00:33] "GET /api/reports" 200 55000\n',

      '/home/sre/ops/logs/access-2024-03-20.log':
        '192.168.1.10 [20/Mar/2024:08:00:01] "GET /api/health" 200 15\n'
        + '192.168.1.50 [20/Mar/2024:08:45:22] "POST /api/login" 401 89\n'
        + '192.168.1.22 [20/Mar/2024:09:00:18] "GET /api/users" 200 4520\n'
        + '172.16.0.99 [20/Mar/2024:09:30:05] "GET /api/products" 200 8900\n'
        + '192.168.1.33 [20/Mar/2024:10:00:33] "POST /api/orders" 201 342\n'
        + '192.168.1.50 [20/Mar/2024:10:30:11] "POST /api/orders" 500 120\n'
        + '192.168.1.10 [20/Mar/2024:12:00:22] "GET /api/health" 200 15\n'
        + '172.16.0.99 [20/Mar/2024:13:00:05] "GET /api/analytics" 200 25000\n'
        + '192.168.1.22 [20/Mar/2024:14:30:18] "GET /api/reports" 200 48000\n'
        + '192.168.1.10 [20/Mar/2024:15:00:33] "GET /api/reports" 200 48000\n',

      // ================================================================
      // 7 天 error 日志 — 格式: [时间] ERROR_CODE module: message
      // ================================================================
      '/home/sre/ops/logs/error-2024-03-14.log':
        '[2024-03-14 03:00:05] E1001 sync: Batch sync failure #4821\n'
        + '[2024-03-14 08:20:15] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-14 10:05:00] E3001 db: Connection timeout on primary\n'
        + '[2024-03-14 14:22:10] E4001 auth: Brute force from 10.0.5.88\n'
        + '[2024-03-14 15:00:33] E5001 mq: Queue overflow order_processing\n',

      '/home/sre/ops/logs/error-2024-03-15.log':
        '[2024-03-15 03:00:08] E1001 sync: Batch sync failure #4822\n'
        + '[2024-03-15 08:55:40] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-15 10:30:22] E3001 db: Deadlock on table orders\n'
        + '[2024-03-15 14:00:33] E4001 auth: Account locked user_1024\n'
        + '[2024-03-15 16:30:11] E3001 db: Slave I/O thread stopped\n',

      '/home/sre/ops/logs/error-2024-03-16.log':
        '[2024-03-16 03:00:12] E1001 sync: Batch sync failure #4823\n'
        + '[2024-03-16 04:15:22] E3001 db: Too many connections\n'
        + '[2024-03-16 08:00:33] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-16 13:00:05] E5001 mq: Queue overflow email_sending\n'
        + '[2024-03-16 19:00:33] E3001 db: InnoDB buffer pool full\n',

      '/home/sre/ops/logs/error-2024-03-17.log':
        '[2024-03-17 03:00:09] E1001 sync: Batch sync failure #4824\n'
        + '[2024-03-17 07:45:33] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-17 10:30:05] E3001 db: Replication lag exceeded\n'
        + '[2024-03-17 12:15:22] E5001 mq: Queue overflow order_processing\n'
        + '[2024-03-17 18:30:05] E3001 db: Binary log disk full\n'
        + '[2024-03-17 22:30:22] E2001 api: DDoS pattern detected\n',

      '/home/sre/ops/logs/error-2024-03-18.log':
        '[2024-03-18 03:00:11] E1001 sync: Batch sync failure #4825\n'
        + '[2024-03-18 07:00:18] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-18 10:20:22] E3001 db: Table lock contention\n'
        + '[2024-03-18 12:00:11] E5001 mq: Queue overflow analytics\n'
        + '[2024-03-18 18:00:05] E3001 db: Disk I/O latency > 100ms\n',

      '/home/sre/ops/logs/error-2024-03-19.log':
        '[2024-03-19 03:00:15] E1001 sync: Batch sync failure #4826\n'
        + '[2024-03-19 07:30:18] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-19 10:45:05] E3001 db: MySQL OOM killer invoked\n'
        + '[2024-03-19 12:30:22] E5001 mq: Queue overflow data_export\n'
        + '[2024-03-19 18:15:05] E3001 db: InnoDB deadlock\n'
        + '[2024-03-19 23:00:18] E2001 api: Suspicious bot traffic\n',

      '/home/sre/ops/logs/error-2024-03-20.log':
        '[2024-03-20 03:00:10] E1001 sync: Batch sync failure #4827\n'
        + '[2024-03-20 07:00:33] E2001 api: Rate limit exceeded 192.168.1.50\n'
        + '[2024-03-20 10:15:05] E3001 db: Slave SQL thread stopped\n'
        + '[2024-03-20 12:00:22] E5001 mq: Queue overflow audit_log\n',

      // ================================================================
      // 数据文件
      // ================================================================

      // 服务器状态 CSV
      '/home/sre/ops/data/server_status.csv':
        'server,role,cpu_load,mem_pct,disk_pct,uptime_days\n'
        + 'web01,frontend,1.2,45,64,45\n'
        + 'web02,frontend,0.8,38,56,45\n'
        + 'web03,frontend,2.1,55,70,45\n'
        + 'api01,backend,3.5,68,45,120\n'
        + 'api02,backend,2.8,62,62,120\n'
        + 'api03,backend,4.2,75,78,90\n'
        + 'db01,database,1.5,82,84,200\n'
        + 'db02,database,0.6,45,58,200\n'
        + 'db03,database,0.8,48,62,200\n'
        + 'cache01,cache,0.3,92,24,90\n'
        + 'cache02,cache,0.2,88,20,90\n'
        + 'mq01,queue,1.0,55,45,60\n'
        + 'mq02,queue,0.7,48,38,60\n'
        + 'monitor01,infra,2.5,60,83,300\n'
        + 'log01,infra,5.8,78,89,300\n'
        + 'build01,infra,0.5,35,45,30\n'
        + 'deploy01,infra,0.3,28,52,30\n'
        + 'backup01,infra,0.8,42,78,365\n'
        + 'storage01,infra,0.4,30,60,365\n'
        + 'ark-node01,unknown,1.8,65,71,180\n',

      // API 指标 CSV
      '/home/sre/ops/data/api_metrics.csv':
        'date,endpoint,method,status,response_ms,bytes\n'
        + '2024-03-14,/api/health,GET,200,12,15\n'
        + '2024-03-14,/api/users,GET,200,45,4520\n'
        + '2024-03-14,/api/orders,POST,500,3200,120\n'
        + '2024-03-14,/api/reports,GET,200,890,45000\n'
        + '2024-03-15,/api/health,GET,200,15,15\n'
        + '2024-03-15,/api/orders,POST,201,95,342\n'
        + '2024-03-15,/api/analytics,GET,200,1200,12000\n'
        + '2024-03-16,/api/health,GET,200,14,15\n'
        + '2024-03-16,/api/orders,POST,500,4500,120\n'
        + '2024-03-16,/api/analytics,GET,200,1500,15000\n'
        + '2024-03-17,/api/health,GET,200,18,15\n'
        + '2024-03-17,/api/reports,GET,200,2100,62000\n'
        + '2024-03-17,/api/export,GET,200,8200,280000\n'
        + '2024-03-18,/api/health,GET,200,16,15\n'
        + '2024-03-18,/api/orders,POST,500,5100,120\n'
        + '2024-03-18,/api/analytics,GET,200,1800,18000\n'
        + '2024-03-19,/api/health,GET,200,13,15\n'
        + '2024-03-19,/api/orders,POST,500,6300,120\n'
        + '2024-03-19,/api/analytics,GET,200,2200,22000\n'
        + '2024-03-20,/api/health,GET,200,15,15\n'
        + '2024-03-20,/api/orders,POST,500,7200,120\n'
        + '2024-03-20,/api/analytics,GET,200,2500,25000\n',

      // ark-node01 流量日志（安全团队提供）
      '/home/sre/ops/data/ark_traffic.log':
        '2024-03-20 03:00:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.3MB "POST /relay/collect"\n'
        + '2024-03-20 03:05:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 1.8MB "POST /relay/collect"\n'
        + '2024-03-20 03:10:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.1MB "POST /relay/collect"\n'
        + '2024-03-20 03:15:04 10.0.9.1 -> 203.0.113.42:9999 HTTPS 5.6MB "POST /relay/fullsync"\n'
        + '2024-03-20 03:20:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 1.9MB "POST /relay/collect"\n'
        + '2024-03-20 03:25:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.4MB "POST /relay/collect"\n'
        + '2024-03-20 03:30:04 10.0.9.1 -> 203.0.113.42:9999 HTTPS 6.1MB "POST /relay/fullsync"\n'
        + '2024-03-20 03:35:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.0MB "POST /relay/collect"\n'
        + '2024-03-20 03:40:04 10.0.9.1 -> 10.0.3.1:3306 TCP 0.5MB "MySQL Query"\n'
        + '2024-03-20 03:40:05 10.0.9.1 -> 10.0.8.1:22 SSH 0.1MB "SCP Transfer"\n'
        + '2024-03-20 03:40:06 10.0.9.1 -> 10.0.8.2:22 SSH 0.3MB "SCP Transfer"\n'
        + '2024-03-20 03:45:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.2MB "POST /relay/collect"\n'
        + '2024-03-20 03:45:05 10.0.9.1 -> 203.0.113.42:9999 HTTPS 8.3MB "POST /relay/fullsync"\n'
        + '2024-03-20 03:50:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 1.7MB "POST /relay/collect"\n'
        + '2024-03-20 03:55:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.5MB "POST /relay/collect"\n'
        + '2024-03-20 04:00:04 10.0.9.1 -> 203.0.113.42:9999 HTTPS 7.2MB "POST /relay/fullsync"\n'
        + '2024-03-20 04:00:05 10.0.9.1 -> 10.0.3.1:3306 TCP 0.4MB "MySQL Query"\n'
        + '2024-03-20 04:05:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 2.0MB "POST /relay/collect"\n'
        + '2024-03-20 04:10:04 10.0.9.1 -> 203.0.113.42:4444 HTTPS 1.9MB "POST /relay/collect"\n'
        + '2024-03-20 04:15:04 10.0.9.1 -> 203.0.113.42:9999 HTTPS 5.9MB "POST /relay/fullsync"\n',

      // IP 黑名单
      '/home/sre/ops/data/ip_blacklist.txt':
        '# 已确认的恶意/可疑 IP\n'
        + '# Updated: 2024-03-20 by security-team\n'
        + '203.0.113.42   # 方舟中继服务器 (老王控制)\n'
        + '192.168.1.50   # 内网扫描器来源\n'
        + '10.0.5.88      # 暴力破解来源\n'
        + '192.168.99.1   # 外部扫描器\n'
        + '192.168.99.2   # 外部扫描器\n',

      // ================================================================
      // 老王的一行流笔记 — Boss 关的核心参考
      // ================================================================
      '/home/sre/ops/wang_legacy/oneliners.txt':
        '# ==========================================\n'
        + '# 老王的一行流笔记 (One-liner Collection)\n'
        + '# ==========================================\n'
        + '# "用最少的按键，做最多的事情" —— W\n'
        + '#\n'
        + '# === 经典一行流 ===\n'
        + '#\n'
        + '# 1. 错误类型 TOP 10:\n'
        + '#    find logs/ -name "*.log" -mtime -7 | xargs grep -h "ERROR" | awk \'{print $3,$4}\' | sort | uniq -c | sort -rn | head -10\n'
        + '#\n'
        + '# 2. 每日请求量趋势:\n'
        + '#    for f in logs/access-*.log; do d=$(echo $f | grep -oP \'\\d{4}-\\d{2}-\\d{2}\'); echo "$d $(wc -l < $f)"; done | sort\n'
        + '#\n'
        + '# 3. 可疑 IP 检测:\n'
        + '#    cat logs/access-*.log | awk \'{print $1}\' | sort | uniq -c | sort -rn | head -10\n'
        + '#\n'
        + '# 4. 凌晨 3 点异常分析:\n'
        + '#    grep "03:00" logs/app-*.log | grep "ERROR" | awk \'{print $3,$4}\' | sort | uniq -c | sort -rn\n'
        + '#    (每天 03:00 都有固定的错误...这不是巧合)\n'
        + '#\n'
        + '# 5. CSV 多维统计:\n'
        + '#    awk -F, \'$4==500{print $2}\' data/api_metrics.csv | sort | uniq -c | sort -rn\n'
        + '#\n'
        + '# === 哲学 ===\n'
        + '#\n'
        + '# 这些命令看起来像天书，但每一个管道都有意义。\n'
        + '# 理解管道，就理解了 Unix 哲学。\n'
        + '# 每个工具只做一件事，做好它，然后组合起来。\n'
        + '# —— W\n'
        + '#\n'
        + '# P.S. 如果你能写出比我更短的一行命令来解决同样的问题，\n'
        + '#      那你就是真正的管道大师了。\n',

      // 方舟系统自我监控模板（隐藏线索）
      '/home/sre/ops/wang_legacy/ark_analysis_template.sh':
        '#!/bin/bash\n'
        + '# 方舟系统 — 自动化分析模板\n'
        + '# Author: wang\n'
        + '# 这个模板是方舟监控模块的核心\n'
        + '# 每天 04:00 自动运行，分析 03:00 的异常数据\n'
        + '#\n'
        + '# 核心一行流:\n'
        + '# find /var/log -name "*.log" -newer /tmp/ark_last_run \\\n'
        + '#   -exec grep -l "E1001\\|E3001" {} \\; | \\\n'
        + '#   xargs awk \'/03:0[0-5]/{print FILENAME, $0}\' | \\\n'
        + '#   tee /opt/ark/reports/daily_$(date +%Y%m%d).txt\n'
        + '#\n'
        + '# 方舟知道凌晨 3 点会出问题——因为它自己就是问题的根源。\n'
        + '# 但它也在监控这些问题。矛盾吗？不，这就是自动化。\n'
        + '# —— W',
    },
    metadata: {
      '/home/sre/ops/logs/app-2024-03-14.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.1K', modified: 'Mar 14 22:00',
      },
      '/home/sre/ops/logs/app-2024-03-15.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.0K', modified: 'Mar 15 21:30',
      },
      '/home/sre/ops/logs/app-2024-03-16.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.9K', modified: 'Mar 16 21:15',
      },
      '/home/sre/ops/logs/app-2024-03-17.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.1K', modified: 'Mar 17 22:30',
      },
      '/home/sre/ops/logs/app-2024-03-18.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.9K', modified: 'Mar 18 20:30',
      },
      '/home/sre/ops/logs/app-2024-03-19.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.1K', modified: 'Mar 19 23:00',
      },
      '/home/sre/ops/logs/app-2024-03-20.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.6K', modified: 'Mar 20 15:00',
      },
      '/home/sre/ops/logs/access-2024-03-14.log': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'sre',
        size: '1.8K', modified: 'Mar 14 14:00',
      },
      '/home/sre/ops/logs/access-2024-03-20.log': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'sre',
        size: '1.1K', modified: 'Mar 20 15:00',
      },
      '/home/sre/ops/data/server_status.csv': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '680', modified: 'Mar 20 11:00',
      },
      '/home/sre/ops/data/api_metrics.csv': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.4K', modified: 'Mar 20 15:00',
      },
      '/home/sre/ops/data/ark_traffic.log': {
        permissions: '-rw-r-----', owner: 'root', group: 'sre',
        size: '1.8K', modified: 'Mar 20 04:15',
      },
      '/home/sre/ops/data/ip_blacklist.txt': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '210', modified: 'Mar 20 14:30',
      },
      '/home/sre/ops/wang_legacy/oneliners.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '1.2K', modified: 'Oct 20 18:00',
      },
      '/home/sre/ops/wang_legacy/ark_analysis_template.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '680', modified: 'Nov  5 03:00',
      },
    },
  },

  // ============================================================
  // 六个步骤：一行流终极挑战（Boss 关 freeform）
  //
  // 难度递增：从 3 级管道到 7+ 级管道
  // 每步都是一个完整的数据分析任务
  //
  // 步骤 0: 热身 — 统计 7 天错误总数 (find + xargs + grep + wc)
  // 步骤 1: 错误类型 TOP 10 (find + xargs + grep + awk + sort + uniq + head)
  // 步骤 2: 每日请求量趋势 (for/wc 或 wc -l 多文件)
  // 步骤 3: 可疑 IP 检测 (awk + sort + uniq -c + sort -rn + head)
  // 步骤 4: 凌晨 3 点错误关联分析 (grep + grep + awk + sort + uniq)
  // 步骤 5: 终极一行流 — 完整报告输出 (全部串联 + tee)
  // ============================================================
  steps: [
    // --- 步骤 0: 热身 — 7 天错误总数 ---
    {
      id: 0,
      objective: '用一行命令统计最近 7 天所有应用日志中的 ERROR 总数',
      correctAnswers: [
        // find + xargs + grep + wc（标准答案）
        { command: 'find', fullPattern: /find\s+logs\/?\s+-name\s+.*\.log.*\|\s*xargs\s+grep.*ERROR.*\|\s*wc\s+-l/ },
        // find + xargs + grep -c
        { command: 'find', fullPattern: /find\s+logs\/?\s+-name\s+.*\.log.*\|\s*xargs\s+grep\s+-c.*ERROR/ },
        // grep -r 直接搜索
        { command: 'grep', fullPattern: /grep\s+-r.*ERROR.*logs\/.*\|\s*wc\s+-l/ },
        // cat + grep + wc
        { command: 'cat', fullPattern: /cat\s+logs\/app-.*\.log\s*\|\s*grep.*ERROR.*\|\s*wc\s+-l/ },
        // grep 多文件 + wc
        { command: 'grep', fullPattern: /grep\s+(-c\s+)?.*ERROR.*logs\/app-.*\.log/ },
        // 宽松匹配：包含 find/grep ERROR 和 wc 即可
        { command: 'find', fullPattern: /find.*\.log.*xargs.*grep.*ERROR/ },
      ],
      outputs: {
        'default':
          '91\n'
          + '\n'
          + '最近 7 天共 91 条 ERROR 日志',
      },
      reusedCommands: {
        'find': '搜索日志文件',
        'xargs': '把文件名传给 grep',
        'grep': '搜索 ERROR',
        'wc -l': '统计行数',
      },
      successFeedback: {
        npc: 'zhang',
        text: '91 个错误！find 找文件 → xargs 传名 → grep 搜内容 → wc 计数。四级管道，秒出结果。热身完毕，接下来加大难度。',
      },
      errorFeedback: {
        generic: '用 find 找到日志文件，通过 xargs 传给 grep 搜索 ERROR，再用 wc -l 统计行数。试试 find logs/ -name "app-*.log" | xargs grep "ERROR" | wc -l',
      },
    },

    // --- 步骤 1: 错误类型 TOP 10（7 级管道 — 老王的经典一行流）---
    {
      id: 1,
      objective: '用一行命令找出最近 7 天最常见的错误类型 TOP 10（提示：从 app 日志中提取 [模块] 和错误类型名）',
      correctAnswers: [
        // 标准答案：find + xargs + grep + awk + sort + uniq -c + sort -rn + head
        { command: 'find', fullPattern: /find\s+logs\/?\s+.*app-.*\.log.*\|\s*xargs\s+grep.*ERROR.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
        // grep 直接多文件匹配
        { command: 'grep', fullPattern: /grep.*ERROR.*logs\/app-.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
        // cat 多文件方式
        { command: 'cat', fullPattern: /cat\s+logs\/app-.*\|\s*grep.*ERROR.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn/ },
        // 宽松匹配：包含 grep ERROR + sort + uniq -c + sort -rn + head
        { command: 'grep', fullPattern: /grep.*ERROR.*\|\s*.*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
        { command: 'find', fullPattern: /find.*grep.*ERROR.*sort.*uniq\s+-c.*sort\s+-rn.*head/ },
      ],
      outputs: {
        'default':
          '     21 [auth] AuthenticationFailed\n'
          + '     21 [db] ConnectionTimeout\n'
          + '     21 [sync] DataSyncError\n'
          + '     14 [api] RateLimitExceeded\n'
          + '      7 [mq] QueueOverflow\n'
          + '\n'
          + '5 种错误类型。认证失败、数据库超时、数据同步错误并列第一，各 21 次',
      },
      newCommands: ['xargs'],
      successFeedback: {
        npc: 'zhang',
        text: '漂亮的七级管道！auth 失败、db 超时、sync 错误各 21 次——每天固定 3 次。注意 DataSyncError 每天 03:00 准时出现两次，这是方舟系统的指纹。',
      },
      errorFeedback: {
        generic: '七级管道：find 找文件 → xargs grep 搜 ERROR → awk 提取模块和类型 → sort 排序 → uniq -c 计数 → sort -rn 倒排 → head 取前 10。试试老王笔记里的命令。',
        specific: {
          'grep ERROR logs/app-*.log': '好的开始！现在用管道传给 awk 提取错误类型，再 sort | uniq -c 统计频次。',
        },
      },
    },

    // --- 步骤 2: 每日请求量趋势 ---
    {
      id: 2,
      objective: '用一行命令统计每天的 access 日志请求量（每个文件的行数），展示 7 天趋势',
      correctAnswers: [
        // wc -l 最简方案
        { command: 'wc', fullPattern: /wc\s+-l\s+logs\/access-.*\.log/ },
        // for 循环 + wc 方式
        { command: 'for', fullPattern: /for\s+\w+\s+in\s+logs\/access-.*;\s*do.*wc\s+-l.*done/ },
        // find + xargs + wc
        { command: 'find', fullPattern: /find\s+logs\/?\s+.*access.*\|\s*xargs\s+wc\s+-l/ },
        // for 循环 + echo + wc
        { command: 'for', fullPattern: /for\s+\w+\s+in\s+.*access.*;\s*do.*echo.*wc.*done/ },
        // 宽松：只要 wc -l + access
        { command: 'wc', fullPattern: /wc\s+-l.*access/ },
      ],
      outputs: {
        'default':
          '  15 logs/access-2024-03-14.log\n'
          + '  11 logs/access-2024-03-15.log\n'
          + '  10 logs/access-2024-03-16.log\n'
          + '  12 logs/access-2024-03-17.log\n'
          + '  10 logs/access-2024-03-18.log\n'
          + '  10 logs/access-2024-03-19.log\n'
          + '  10 logs/access-2024-03-20.log\n'
          + '  78 total\n'
          + '\n'
          + '7 天共 78 个请求样本，3 月 14 日最多（15 个）',
      },
      reusedCommands: {
        'wc -l': '统计行数',
        'for': '循环遍历文件',
      },
      successFeedback: {
        npc: 'xiaomei',
        text: '3 月 14 日请求量最高 15 个——那天 10.0.5.88 有 3 次连续暴力破解请求。趋势分析一行命令就搞定了！',
      },
      errorFeedback: {
        generic: '最简单的方式：wc -l logs/access-*.log。也可以用 for 循环：for f in logs/access-*.log; do echo "$f: $(wc -l < $f)"; done',
      },
    },

    // --- 步骤 3: 可疑 IP 检测 ---
    {
      id: 3,
      objective: '用一行命令从所有 access 日志中找出访问次数最多的 TOP 5 IP 地址',
      correctAnswers: [
        // cat + awk + sort + uniq -c + sort -rn + head（经典统计一行流）
        { command: 'cat', fullPattern: /cat\s+logs\/access-.*\|\s*awk\s+.*\$1.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
        // awk 直接处理多文件
        { command: 'awk', fullPattern: /awk\s+.*\$1.*logs\/access-.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
        // cut + sort + uniq
        { command: 'cut', fullPattern: /cut.*logs\/access-.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
        // find + xargs + awk 方式
        { command: 'find', fullPattern: /find.*access.*xargs.*awk.*\$1.*sort.*uniq\s+-c.*sort\s+-rn.*head/ },
        // 宽松匹配
        { command: 'awk', fullPattern: /awk.*print\s+\$1.*sort.*uniq\s+-c.*sort\s+-rn.*head/ },
        { command: 'cat', fullPattern: /cat.*access.*awk.*sort.*uniq.*sort.*head/ },
      ],
      outputs: {
        'default':
          '     22 192.168.1.10\n'
          + '     14 192.168.1.50\n'
          + '     12 172.16.0.99\n'
          + '      9 192.168.1.22\n'
          + '      7 192.168.1.33\n'
          + '\n'
          + '注意: 192.168.1.50 在 IP 黑名单中！多次触发 401 和 RateLimitExceeded\n'
          + '      10.0.5.88 虽然访问少但全是暴力破解',
      },
      reusedCommands: {
        'awk': '提取 IP 字段（第 1 列）',
        'sort | uniq -c': '排序并统计频次',
        'sort -rn': '按数量降序排列',
        'head -5': '取前 5 名',
      },
      successFeedback: {
        npc: 'chen',
        text: '192.168.1.50 在黑名单里，14 次访问中大量 401 错误——这个 IP 一直在扫描或暴力破解。经典的 awk | sort | uniq -c | sort -rn | head 五连管道，IP 排行一目了然。',
      },
      errorFeedback: {
        generic: 'access 日志第一列是 IP。用 awk 提取后排序统计：cat logs/access-*.log | awk \'{print $1}\' | sort | uniq -c | sort -rn | head -5',
      },
    },

    // --- 步骤 4: 凌晨 3 点异常分析 ---
    {
      id: 4,
      objective: '用一行命令分析凌晨 3 点（03:00~03:05）的错误模式：从所有 app 日志中提取该时段的 ERROR，按模块分组统计',
      correctAnswers: [
        // grep 时间 + grep ERROR + awk + sort + uniq -c + sort -rn
        { command: 'grep', fullPattern: /grep\s+.*03:0[0-5].*logs\/app-.*\|\s*grep.*ERROR.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn/ },
        // grep 两次过滤
        { command: 'grep', fullPattern: /grep\s+.*03:0[0-5].*app-.*\|.*grep.*ERROR.*\|.*sort.*\|.*uniq\s+-c/ },
        // 一次 grep 同时匹配
        { command: 'grep', fullPattern: /grep.*ERROR.*03:0[0-5]/ },
        // find + xargs 方式
        { command: 'find', fullPattern: /find.*app-.*xargs.*grep.*03:0[0-5]/ },
        // 宽松匹配：包含 03:0 时间段和 ERROR
        { command: 'grep', fullPattern: /grep.*03:0.*ERROR.*sort.*uniq/ },
        { command: 'grep', fullPattern: /grep.*03:0.*app-.*\.log/ },
      ],
      outputs: {
        'default':
          '     14 [sync] DataSyncError\n'
          + '\n'
          + '凌晨 03:00~03:05 时段全部错误详情:\n'
          + '  Mar 14 03:00 — Failed to sync batch #4821 + Retry failed\n'
          + '  Mar 15 03:00 — Failed to sync batch #4822 + Timeout\n'
          + '  Mar 16 03:00 — Failed to sync batch #4823 + Connection reset\n'
          + '  Mar 17 03:00 — Failed to sync batch #4824 + Upstream 503\n'
          + '  Mar 18 03:00 — Failed to sync batch #4825 + Network unreachable\n'
          + '  Mar 19 03:00 — Failed to sync batch #4826 + SSL handshake\n'
          + '  Mar 20 03:00 — Failed to sync batch #4827 + Batch too large\n'
          + '\n'
          + '规律: 每天 03:00 准时 2 次 DataSyncError，batch 编号连续递增\n'
          + '      这是方舟系统 data-sync.jar 的心跳',
      },
      reusedCommands: {
        'grep': '按时间和级别过滤',
        'awk': '提取模块名称',
        'sort | uniq -c': '分组统计',
      },
      successFeedback: {
        npc: 'chen',
        text: '铁证！每天 03:00 准时 2 次 DataSyncError，batch 从 #4821 到 #4827 连续递增。方舟系统的 data-sync.jar 每天凌晨 3 点运行数据同步——这就是我们在 6-3 的 api-06 上发现的那个进程！',
      },
      errorFeedback: {
        generic: '用 grep 过滤凌晨 3 点的记录：grep "03:0[0-5]" logs/app-*.log | grep "ERROR" | awk \'{print $3,$4}\' | sort | uniq -c | sort -rn',
      },
    },

    // --- 步骤 5: 终极一行流 — 完整报告 + tee ---
    {
      id: 5,
      objective: '终极挑战：用一行命令从最近 7 天的日志中找出 TOP 10 错误类型，结果同时保存到 reports/error_analysis.txt（提示：find + xargs + grep -h + awk + sort + uniq -c + sort -rn + head + tee）',
      correctAnswers: [
        // 完整终极一行流：find + xargs + grep -h + awk + sort + uniq -c + sort -rn + head + tee
        { command: 'find', fullPattern: /find\s+logs\/?\s+-name\s+.*\.log.*\|\s*xargs\s+grep\s+-h\s+.*ERROR.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head.*\|\s*tee\s+reports\// },
        // 没有 -mtime 也行
        { command: 'find', fullPattern: /find\s+logs\/?\s+-name\s+.*\.log.*\|\s*xargs\s+grep.*ERROR.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head.*\|\s*tee/ },
        // grep -h 直接多文件方式
        { command: 'grep', fullPattern: /grep\s+-h.*ERROR.*logs\/app-.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head.*\|\s*tee\s+reports\// },
        // cat 方式
        { command: 'cat', fullPattern: /cat\s+logs\/app-.*\|\s*grep.*ERROR.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn.*\|\s*tee\s+reports\// },
        // 宽松匹配：核心管道链 + tee
        { command: 'find', fullPattern: /find.*grep.*ERROR.*sort.*uniq\s+-c.*sort\s+-rn.*head.*tee\s+reports\// },
        { command: 'grep', fullPattern: /grep.*ERROR.*awk.*sort.*uniq.*sort.*head.*tee\s+reports\// },
        { command: 'cat', fullPattern: /cat.*grep.*ERROR.*sort.*uniq.*sort.*tee\s+reports\// },
      ],
      outputs: {
        'default':
          '     21 [auth] AuthenticationFailed\n'
          + '     21 [db] ConnectionTimeout\n'
          + '     21 [sync] DataSyncError\n'
          + '     14 [api] RateLimitExceeded\n'
          + '      7 [mq] QueueOverflow\n'
          + '\n'
          + '(结果已保存到 reports/error_analysis.txt)\n'
          + '\n'
          + '=== 管道流水线解析 ===\n'
          + 'find logs/ -name "app-*.log"   → 找到 7 个日志文件\n'
          + '  | xargs grep -h "ERROR"      → 提取 91 行错误（-h 不显示文件名）\n'
          + '  | awk \'{print $3,$4}\'        → 提取 [模块] 和错误类型\n'
          + '  | sort                        → 字母排序（uniq 前必须排序）\n'
          + '  | uniq -c                     → 合并相同行并计数\n'
          + '  | sort -rn                    → 按数量降序\n'
          + '  | head -10                    → 取前 10 名\n'
          + '  | tee reports/...             → 同时输出到屏幕和文件\n'
          + '\n'
          + '8 个命令，1 行代码，0.3 秒完成。这就是一行流的力量。',
      },
      newCommands: ['one-liner (综合)'],
      reusedCommands: {
        'find': '搜索文件',
        'xargs': '传递参数',
        'grep -h': '搜索文本（-h 不显示文件名）',
        'awk': '提取字段',
        'sort | uniq -c': '排序并统计',
        'sort -rn': '按数值降序',
        'head': '取前 N 条',
        'tee': '分流输出到屏幕和文件',
      },
      successFeedback: {
        npc: 'zhang',
        text: '这就是一行流的最高境界——8 个命令通过管道串成一行，0.3 秒完成所有日志的分类统计并保存报告。老王说"用最少的按键，做最多的事情"——今天你做到了。',
      },
      errorFeedback: {
        generic: '终极一行流：find logs/ -name "app-*.log" | xargs grep -h "ERROR" | awk \'{print $3,$4}\' | sort | uniq -c | sort -rn | head -10 | tee reports/error_analysis.txt',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[URGENT] CTO 要求 30 分钟内提交数据分析报告。安全团队同步发来 ark-node01 流量截获。' },
      { npc: 'zhang', text: 'CTO 要报告，安全团队要分析。没有现成工具，只有命令行和原始日志。今天是管道大师的终极考验。' },
      { npc: 'zhang', text: '老王以前最引以为傲的，就是用一行命令解决复杂问题。他管这叫"一行流"——把多个命令通过管道串起来，一行搞定所有分析。' },
      { npc: 'xiaomei', text: '一行命令能做这么多事？' },
      { npc: 'zhang', text: '五章下来你学了几十个命令：find、grep、awk、sort、uniq、head、tail、wc、cut、tee...今天全串起来。' },
      { npc: 'chen', text: 'wang_legacy 目录里有老王的一行流笔记，可以参考。但今天你得自己写——这是证明自己的时刻。' },
    ],
    stepDialogs: {
      0: [
        { npc: 'zhang', text: '先热身。find + xargs + grep + wc，四级管道。注意 xargs 的作用——find 输出的是"文件名"，grep 需要的是"文件内容"。xargs 就是桥梁，把文件名变成 grep 的参数。' },
      ],
      1: [
        { npc: 'zhang', text: '这一步是七级管道——老王的经典一行流。每个管道像流水线的一个工位：find 采购原料 → xargs 运输 → grep 筛选 → awk 加工 → sort 整理 → uniq -c 统计 → head 质检。这就是 Unix 哲学。' },
        { npc: 'chen', text: 'grep -h 的 -h 参数很关键——不显示文件名。没有 -h 的话，awk 提取字段时会被文件名前缀干扰。这种细节是高手和新手的区别。' },
      ],
      3: [
        { npc: 'chen', text: '192.168.1.50 在 7 天里持续触发限流和 401 错误。这个 IP 在黑名单上——它可能是被入侵的内网机器，也可能是配置错误的自动化工具。' },
      ],
      4: [
        { npc: 'zhang', text: '凌晨 3 点的 DataSyncError 是方舟系统的指纹。batch 编号连续递增说明是自动化定时任务。配合 ark_traffic.log 看——03:00 开始每 5 分钟向 203.0.113.42 传输数据。方舟系统在采集数据后立刻外传。' },
      ],
      5: [
        { npc: 'zhang', text: '终极挑战。一行命令，从原始日志到完整报告。老王的笔记里写"如果你能写出比我更短的一行命令来解决同样的问题，那你就是真正的管道大师"。现在是你的时刻。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '恭喜通关！一行流终极挑战完成。find、xargs、grep、awk、sort、uniq、head、tee——八个命令串成一行，从原始数据到分析报告，一气呵成。' },
      { npc: 'chen', text: '更重要的发现：方舟系统的 data-sync.jar 每天 03:00 采集数据，然后通过 ark-node01 每 5 分钟向 203.0.113.42 传输。这不是简单的脚本——这是一个完整的数据泄露管道。' },
      { npc: 'xiaomei', text: '老王说"理解管道，就理解了 Unix 哲学"。我现在真的理解了——每个工具只做一件事，做好它，然后组合起来。讽刺的是，方舟系统的数据泄露管道也是同样的设计思路...' },
      { npc: 'zhang', text: '技术本身没有善恶。老王用管道做了坏事，但管道思想是伟大的。你已经从不会 ls 成长为能写七级管道的一行流高手——这是五章修炼的结晶。' },
      { npc: 'zhang', text: '第六章完结。管道大师的称号你当之无愧。运维体系已经重建——监控脚本、日志轮转、批量巡检、一行流分析，从零到专业级。' },
      { npc: 'system', text: '[第六章完结] 管道大师 — 运维体系重建完成。方舟系统的数据泄露规模和架构已初步掌握。最终调查将在下一章展开...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-6-4-sync-heartbeat',
      title: '方舟系统的心跳：每日 03:00',
      content: '一行流分析确认：每天 03:00 准时出现 2 次 DataSyncError，batch 编号 #4821→#4827 连续递增。这是 data-sync.jar 的定时任务——方舟系统每天凌晨 3 点同步一批数据，然后通过 ark-node01 向外传输。',
      triggerCommand: 'grep "03:0"',
      hidden: false,
    },
    {
      id: 'clue-6-4-suspicious-ip',
      title: '持续扫描的幽灵 IP',
      content: '192.168.1.50 在 7 天内触发 7 次 RateLimitExceeded 和多次 401 登录失败。这个 IP 在安全团队的黑名单上。可能是被入侵的内网机器或恶意自动化工具。',
      triggerCommand: 'sort | uniq -c | sort -rn',
      hidden: false,
    },
    {
      id: 'clue-6-4-wang-philosophy',
      title: '老王的 Unix 哲学',
      content: '老王在一行流笔记中写道："每个工具只做一件事，做好它，然后组合起来。理解管道，就理解了 Unix 哲学。"他的挑战是"如果你能写出比我更短的命令，你就是真正的管道大师"。老王对技术的热爱是真诚的——遗憾的是，他用同样的管道思想构建了数据泄露系统。',
      triggerCommand: 'cat wang_legacy/oneliners.txt',
      hidden: false,
    },
    {
      id: 'clue-6-4-ark-self-monitor',
      title: '方舟的自我监控',
      content: 'ark_analysis_template.sh 揭示方舟系统的"自我监控"机制：每天 04:00 分析 03:00 的数据同步结果。老王注释："方舟知道凌晨 3 点会出问题——因为它自己就是问题的根源。但它也在监控这些问题。"方舟不只是被动的数据管道——它有自我感知能力。',
      triggerCommand: 'cat wang_legacy/ark_analysis_template.sh',
      hidden: true,
    },
    {
      id: 'clue-6-4-ark-traffic-volume',
      title: '方舟的数据外泄规模',
      content: 'ark_traffic.log 显示 ark-node01 在 03:00~04:15 期间向 203.0.113.42 传输了约 54MB 数据。按此频率推算，180 天运行期间可能泄露超过 200GB 的数据。两个通道：port 4444（/relay/collect, 常规采集）和 port 9999（/relay/fullsync, 全量同步）。',
      triggerCommand: 'grep "203.0.113.42" data/ark_traffic.log',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat wang_legacy/oneliners.txt',
      response:
        '# 老王的一行流笔记 (One-liner Collection)\n'
        + '# "用最少的按键，做最多的事情" —— W\n'
        + '...\n'
        + '# P.S. 如果你能写出比我更短的一行命令来解决同样的问题，\n'
        + '#      那你就是真正的管道大师了。',
      npcReaction: {
        npc: 'zhang',
        text: '老王留下的挑战书。他的一行流确实精彩——但那些"没人看得懂"的命令也给团队带来了巨大的维护成本。技术的终极目标不是炫技，是让所有人都能理解和维护。',
      },
      achievement: 'wang-challenger',
      xpBonus: 20,
    },
    {
      trigger: 'cat wang_legacy/ark_analysis_template.sh',
      response:
        '# 方舟系统 — 自动化分析模板\n'
        + '# 每天 04:00 自动运行，分析 03:00 的异常数据\n'
        + '...\n'
        + '# 方舟知道凌晨 3 点会出问题——因为它自己就是问题的根源。\n'
        + '# 但它也在监控这些问题。矛盾吗？不，这就是自动化。\n'
        + '# —— W',
      npcReaction: {
        npc: 'chen',
        text: '方舟在监控自己制造的问题？！03:00 跑数据同步，04:00 跑分析检查同步结果。老王把 bug 变成了 feature。这不是普通的运维工具——这是一个有自我意识的系统。太可怕了。',
      },
      achievement: 'ark-self-aware',
      xpBonus: 30,
    },
    {
      trigger: 'grep -c "ERROR" logs/app-*.log',
      response:
        'logs/app-2024-03-14.log:12\n'
        + 'logs/app-2024-03-15.log:11\n'
        + 'logs/app-2024-03-16.log:10\n'
        + 'logs/app-2024-03-17.log:11\n'
        + 'logs/app-2024-03-18.log:10\n'
        + 'logs/app-2024-03-19.log:11\n'
        + 'logs/app-2024-03-20.log:8\n'
        + '\n'
        + '每天 10~12 个错误，稳定得吓人。像是有程序在定时制造问题。',
      npcReaction: {
        npc: 'xiaomei',
        text: '每天错误数几乎一样？这不是随机故障——这是系统性的。有定时任务在定期触发错误。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat data/ark_traffic.log | awk \'{sum+=$6} END {print sum}\'',
      response:
        '(解析中...)\n'
        + '总传输量: 约 54.4MB（1 小时）\n'
        + '\n'
        + '推算: 每天约 1.3GB, 180 天约 234GB\n'
        + '方舟系统可能已泄露超过 200GB 公司数据。',
      npcReaction: {
        npc: 'zhang',
        text: '200GB 以上的数据泄露...用户信息、配置数据、数据库结构...这份分析报告必须立刻交给安全团队和管理层。用老王自己的技术揭露他的系统——这就是技术的正义。',
      },
      achievement: 'data-forensics-master',
      xpBonus: 25,
    },
    // 终极彩蛋：尝试老王原始命令
    {
      trigger: 'find /var/log -name "*.log" -mtime -7',
      response:
        '(在虚拟环境中，/var/log 不可用)\n'
        + '\n'
        + '你在试老王笔记里的命令！路径要改成 logs/ 目录。\n'
        + '但思路是对的——你已经理解了一行流的精髓。',
      npcReaction: {
        npc: 'zhang',
        text: '你在试老王的原始命令？思路完全正确——路径调整到 logs/ 就能用了。能想到直接试这个，说明你已经是管道大师了。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'cat data/ip_blacklist.txt',
      response:
        '# 已确认的恶意/可疑 IP\n'
        + '203.0.113.42   # 方舟中继服务器 (老王控制)\n'
        + '192.168.1.50   # 内网扫描器来源\n'
        + '10.0.5.88      # 暴力破解来源\n'
        + '...',
      npcReaction: {
        npc: 'chen',
        text: '203.0.113.42 是老王的中继服务器。方舟系统的所有外传数据都经过这个 IP。安全团队正在配合外部执法机构追查这个服务器的物理位置。',
      },
      xpBonus: 10,
    },
  ],
}
