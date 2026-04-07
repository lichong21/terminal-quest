import type { LevelConfig } from '@/types/level'

export const level5_3: LevelConfig = {
  id: '5-3',
  chapterId: 5,
  title: '性能日志分析',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '性能日报缺失 — 需从原始日志中提取关键指标',
      description: '自动日报生成脚本（老王编写）已停止运行，管理层要求手动从原始性能日志中提取响应时间、错误率、流量峰值等关键指标，形成日报。',
      impact: '管理层无法掌握系统运行状况，性能问题可能被延误发现',
      time: '14:00',
    },
    briefing: '老陈发现自动日报脚本已经好几天没跑了，管理层催要报告。你需要从原始性能日志中手动提取关键数据，用 awk 进行高级计算分析。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/logs',
  },

  skillBriefing: [
    {
      command: 'awk (高级)',
      description: 'awk 的高级用法 —— 提取最后一列、累加计算、条件过滤',
      syntax: 'awk \'{print $NF}\' / awk \'{sum+=$N} END {print sum/NR}\'',
      examples: [
        { cmd: 'awk \'{print $NF}\' access.log', desc: '提取每行的最后一个字段（$NF = Number of Fields）' },
        { cmd: 'awk \'{sum+=$3} END {print sum/NR}\' data.txt', desc: '计算第 3 列的平均值（NR = 总行数）' },
        { cmd: 'awk \'$3 > 1000 {print $0}\' log.txt', desc: '过滤第 3 列大于 1000 的行' },
        { cmd: 'awk -F\'|\' \'{print $2}\' log.txt', desc: '用 | 作为分隔符，提取第 2 列' },
      ],
      isNew: true,
    },
    {
      command: 'tee',
      description: '分流器 —— 同时输出到屏幕和文件（像 T 型水管一样分流）',
      syntax: '命令 | tee <文件>',
      examples: [
        { cmd: 'echo "hello" | tee output.txt', desc: '同时显示在屏幕上并保存到文件' },
        { cmd: 'awk \'{print $1}\' log | tee report.txt', desc: '提取结果既显示又保存' },
        { cmd: 'cat data | tee -a report.txt', desc: '-a 追加模式（不覆盖原文件）' },
      ],
      isNew: true,
    },
    {
      command: 'head',
      description: '查看文件开头几行',
      syntax: 'head -n <行数> <文件>',
      examples: [
        { cmd: 'head -20 performance.log', desc: '查看前 20 行' },
      ],
      isNew: false,
    },
    {
      command: 'grep',
      description: '搜索匹配行',
      syntax: 'grep "模式" <文件>',
      examples: [
        { cmd: 'grep "ERROR" performance.log', desc: '搜索包含 ERROR 的行' },
      ],
      isNew: false,
    },
    {
      command: 'cut',
      description: '按分隔符切割列',
      syntax: 'cut -d <分隔符> -f <列号>',
      examples: [
        { cmd: 'cut -d\' \' -f1 log.txt', desc: '按空格分隔提取第 1 列' },
      ],
      isNew: false,
    },
    {
      command: 'sort | uniq -c',
      description: '排序后统计重复次数',
      syntax: 'sort | uniq -c | sort -rn',
      examples: [
        { cmd: 'cut -f1 log | sort | uniq -c | sort -rn | head -10', desc: '统计出现频率最高的 top 10' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：性能日志目录，包含 API 访问日志和性能记录
  // 日志格式模拟真实的 Nginx/应用日志，包含响应时间字段
  //
  // 关键设计：每天凌晨 3 点有性能下降峰值（与 legacy_sync.sh 运行时间吻合）
  //
  // 目录结构：
  //   /home/sre/logs/                    — 日志根目录
  //   /home/sre/logs/archive/            — 历史日志存档
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/logs/': [
        'performance.log', 'api_access.log', 'error_detail.log',
        'daily_report_template.txt', 'wang_report_script.sh',
        'archive',
      ],
      '/home/sre/logs/archive/': [
        'performance-2024-01-14.log.gz', 'performance-2024-01-13.log.gz',
        'performance-2024-01-12.log.gz', 'weekly_summary.txt',
      ],
    },

    files: {
      // ---- 性能日志：包含时间戳、API路径、HTTP状态码、响应时间（ms） ----
      // 格式: [时间戳] [方法] [路径] [状态码] [响应时间ms]
      // 关键线索：凌晨 3 点的请求响应时间异常飙升
      '/home/sre/logs/performance.log':
        '[2024-01-15 00:05:12] GET /api/users 200 45ms\n'
        + '[2024-01-15 00:12:33] POST /api/orders 201 120ms\n'
        + '[2024-01-15 00:15:01] GET /api/products 200 38ms\n'
        + '[2024-01-15 00:30:45] GET /api/health 200 12ms\n'
        + '[2024-01-15 00:45:22] POST /api/orders 201 95ms\n'
        + '[2024-01-15 01:10:08] GET /api/users 200 52ms\n'
        + '[2024-01-15 01:22:19] GET /api/products 200 41ms\n'
        + '[2024-01-15 01:35:55] POST /api/orders 500 3200ms\n'
        + '[2024-01-15 01:40:12] GET /api/health 200 15ms\n'
        + '[2024-01-15 02:05:33] GET /api/users 200 48ms\n'
        + '[2024-01-15 02:15:01] POST /api/orders 201 88ms\n'
        + '[2024-01-15 02:30:22] GET /api/products 200 35ms\n'
        + '[2024-01-15 02:55:19] GET /api/health 200 11ms\n'
        + '[2024-01-15 03:00:01] GET /api/health 200 890ms\n'
        + '[2024-01-15 03:00:05] POST /api/orders 500 5200ms\n'
        + '[2024-01-15 03:00:12] GET /api/users 200 2800ms\n'
        + '[2024-01-15 03:00:18] GET /api/products 200 3100ms\n'
        + '[2024-01-15 03:00:25] POST /api/orders 500 4800ms\n'
        + '[2024-01-15 03:00:33] GET /api/users 200 2500ms\n'
        + '[2024-01-15 03:00:41] GET /api/health 500 6100ms\n'
        + '[2024-01-15 03:01:02] POST /api/orders 201 1800ms\n'
        + '[2024-01-15 03:01:15] GET /api/products 200 1200ms\n'
        + '[2024-01-15 03:02:01] GET /api/users 200 950ms\n'
        + '[2024-01-15 03:05:22] GET /api/health 200 180ms\n'
        + '[2024-01-15 03:10:45] POST /api/orders 201 110ms\n'
        + '[2024-01-15 04:05:11] GET /api/users 200 42ms\n'
        + '[2024-01-15 04:20:33] POST /api/orders 201 78ms\n'
        + '[2024-01-15 04:35:22] GET /api/products 200 36ms\n'
        + '[2024-01-15 05:10:01] GET /api/health 200 14ms\n'
        + '[2024-01-15 05:25:44] GET /api/users 200 55ms\n'
        + '[2024-01-15 06:00:12] POST /api/orders 201 92ms\n'
        + '[2024-01-15 06:15:33] GET /api/products 200 40ms\n'
        + '[2024-01-15 06:30:01] GET /api/health 200 13ms\n'
        + '[2024-01-15 07:05:22] GET /api/users 200 60ms\n'
        + '[2024-01-15 07:20:19] POST /api/orders 201 105ms\n'
        + '[2024-01-15 07:45:33] GET /api/products 200 44ms\n'
        + '[2024-01-15 08:00:01] GET /api/health 200 18ms\n'
        + '[2024-01-15 08:15:22] GET /api/users 200 65ms\n'
        + '[2024-01-15 08:30:45] POST /api/orders 201 130ms\n'
        + '[2024-01-15 08:45:12] GET /api/products 200 48ms\n'
        + '[2024-01-15 09:00:33] GET /api/health 200 20ms\n'
        + '[2024-01-15 09:15:01] GET /api/users 200 70ms\n'
        + '[2024-01-15 09:30:22] POST /api/orders 201 115ms\n'
        + '[2024-01-15 09:45:19] GET /api/products 200 42ms\n'
        + '[2024-01-15 10:00:01] GET /api/health 200 16ms\n'
        + '[2024-01-15 10:20:45] POST /api/orders 500 2100ms\n'
        + '[2024-01-15 10:35:12] GET /api/users 200 58ms\n'
        + '[2024-01-15 11:00:33] GET /api/health 200 14ms\n'
        + '[2024-01-15 11:15:22] POST /api/orders 201 98ms\n'
        + '[2024-01-15 11:30:01] GET /api/products 200 39ms',

      // ---- 错误详情日志：仅包含 ERROR/WARN 级别的日志 ----
      '/home/sre/logs/error_detail.log':
        '[2024-01-15 01:35:55] ERROR OrderService: Connection pool exhausted, timeout after 3000ms. Active connections: 25/25\n'
        + '[2024-01-15 03:00:05] ERROR OrderService: Connection pool exhausted, timeout after 5000ms. Active connections: 25/25\n'
        + '[2024-01-15 03:00:18] WARN  ProductService: Slow query detected, elapsed=3100ms, query="SELECT * FROM products WHERE updated_at > \'2024-01-14\'"\n'
        + '[2024-01-15 03:00:25] ERROR OrderService: Connection pool exhausted, timeout after 4500ms. Active connections: 25/25\n'
        + '[2024-01-15 03:00:33] WARN  UserService: Response time exceeded SLA threshold (2000ms), actual=2500ms\n'
        + '[2024-01-15 03:00:41] ERROR HealthCheck: All backend services unhealthy. DB pool: 25/25, Redis latency: 1200ms, CPU: 98%\n'
        + '[2024-01-15 03:01:02] WARN  OrderService: Connection pool recovering, available=3/25\n'
        + '[2024-01-15 10:20:45] ERROR OrderService: Connection pool exhausted, timeout after 2000ms. Active connections: 25/25',

      // ---- API 访问日志：简化格式，用于统计分析 ----
      '/home/sre/logs/api_access.log':
        '00:05 GET /api/users 200\n'
        + '00:12 POST /api/orders 201\n'
        + '00:15 GET /api/products 200\n'
        + '00:30 GET /api/health 200\n'
        + '00:45 POST /api/orders 201\n'
        + '01:10 GET /api/users 200\n'
        + '01:22 GET /api/products 200\n'
        + '01:35 POST /api/orders 500\n'
        + '01:40 GET /api/health 200\n'
        + '02:05 GET /api/users 200\n'
        + '02:15 POST /api/orders 201\n'
        + '02:30 GET /api/products 200\n'
        + '02:55 GET /api/health 200\n'
        + '03:00 GET /api/health 200\n'
        + '03:00 POST /api/orders 500\n'
        + '03:00 GET /api/users 200\n'
        + '03:00 GET /api/products 200\n'
        + '03:00 POST /api/orders 500\n'
        + '03:00 GET /api/users 200\n'
        + '03:00 GET /api/health 500\n'
        + '03:01 POST /api/orders 201\n'
        + '03:01 GET /api/products 200\n'
        + '03:02 GET /api/users 200\n'
        + '03:05 GET /api/health 200\n'
        + '03:10 POST /api/orders 201\n'
        + '04:05 GET /api/users 200\n'
        + '04:20 POST /api/orders 201\n'
        + '04:35 GET /api/products 200\n'
        + '05:10 GET /api/health 200\n'
        + '05:25 GET /api/users 200\n'
        + '06:00 POST /api/orders 201\n'
        + '06:15 GET /api/products 200\n'
        + '06:30 GET /api/health 200\n'
        + '07:05 GET /api/users 200\n'
        + '07:20 POST /api/orders 201\n'
        + '07:45 GET /api/products 200\n'
        + '08:00 GET /api/health 200\n'
        + '08:15 GET /api/users 200\n'
        + '08:30 POST /api/orders 201\n'
        + '08:45 GET /api/products 200\n'
        + '09:00 GET /api/health 200\n'
        + '09:15 GET /api/users 200\n'
        + '09:30 POST /api/orders 201\n'
        + '09:45 GET /api/products 200\n'
        + '10:00 GET /api/health 200\n'
        + '10:20 POST /api/orders 500\n'
        + '10:35 GET /api/users 200\n'
        + '11:00 GET /api/health 200\n'
        + '11:15 POST /api/orders 201\n'
        + '11:30 GET /api/products 200',

      // ---- 日报模板 ----
      '/home/sre/logs/daily_report_template.txt':
        '========================================\n'
        + '  CloudPioneer 日报 - YYYY-MM-DD\n'
        + '========================================\n'
        + '\n'
        + '1. 总请求数: ____\n'
        + '2. 平均响应时间: ____ms\n'
        + '3. 错误率 (5xx): ____%\n'
        + '4. 各时段错误分布: (按小时)\n'
        + '5. TOP 10 慢请求:\n'
        + '6. 异常时段标记:\n'
        + '\n'
        + '========================================',

      // ---- 老王的报告脚本（已停止运行） ----
      '/home/sre/logs/wang_report_script.sh':
        '#!/bin/bash\n'
        + '# Daily performance report generator\n'
        + '# Author: wang\n'
        + '# Created: 2023-07-01\n'
        + '# Last run: 2024-01-10 (STOPPED - cron entry removed by unknown)\n'
        + '#\n'
        + '# 这个脚本每天凌晨 5 点自动生成日报\n'
        + '# 一行命令搞定，但谁都看不懂 :)\n'
        + '#\n'
        + '# awk -F\'[\\[\\] ]\' \'{h=substr($3,1,2); rt=$NF; gsub(/ms/,"",rt); sum[h]+=rt; cnt[h]++; if(rt>1000) slow++; total+=rt; n++} END {for(h in sum) printf "%s:00 avg=%dms cnt=%d\\n",h,sum[h]/cnt[h],cnt[h]; printf "\\nTotal: %d reqs, avg %dms, slow(>1s): %d\\n",n,total/n,slow}\' performance.log\n'
        + '#\n'
        + '# TODO: 凌晨 3 点的性能异常值得调查\n'
        + '# 每天 03:00 ~ 03:05 响应时间暴增 10 倍以上\n'
        + '# 疑似与 legacy_sync.sh 的 cron 时间重合\n'
        + '# —— W',

      // ---- 历史存档 ----
      '/home/sre/logs/archive/weekly_summary.txt':
        '# Weekly Performance Summary (auto-generated)\n'
        + '# Week: 2024-01-08 ~ 2024-01-14\n'
        + '#\n'
        + '# ALERT: Consistent 03:00 anomaly detected across ALL 7 days\n'
        + '# Pattern: response time spike 50x~100x normal baseline\n'
        + '# Correlation: 100% overlap with legacy_sync.sh cron schedule\n'
        + '#\n'
        + '# Automated analysis by: /opt/legacy/ark/perf_analyzer.sh\n'
        + '# Note: This analyzer was also written by wang. It detects\n'
        + '# the anomaly his own sync script causes. Ironic. —— ops-bot',
    },

    metadata: {
      '/home/sre/logs/performance.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '3.8K', modified: 'Jan 15 11:30',
      },
      '/home/sre/logs/error_detail.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.1K', modified: 'Jan 15 10:20',
      },
      '/home/sre/logs/api_access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.6K', modified: 'Jan 15 11:30',
      },
      '/home/sre/logs/daily_report_template.txt': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '320', modified: 'Jul  1 10:00',
      },
      '/home/sre/logs/wang_report_script.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '680', modified: 'Jan 10 05:00',
      },
      '/home/sre/logs/archive/weekly_summary.txt': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '420', modified: 'Jan 14 06:00',
      },
      '/home/sre/logs/archive/performance-2024-01-14.log.gz': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.1K', modified: 'Jan 15 00:01',
      },
      '/home/sre/logs/archive/performance-2024-01-13.log.gz': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '2.0K', modified: 'Jan 14 00:01',
      },
      '/home/sre/logs/archive/performance-2024-01-12.log.gz': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.9K', modified: 'Jan 13 00:01',
      },
    },
  },

  // ============================================================
  // 六个步骤：
  // 步骤 0: head 查看日志格式
  // 步骤 1: awk 提取响应时间字段（$NF 最后一列）
  // 步骤 2: awk 计算平均响应时间
  // 步骤 3: grep ERROR + cut + sort + uniq -c 统计各小时错误分布
  // 步骤 4: awk + sort -rn + head -10 找出 TOP 10 慢请求
  // 步骤 5: tee 保存报告
  // ============================================================
  steps: [
    // --- 步骤 0: head 查看日志格式 ---
    {
      id: 0,
      objective: '先看看 performance.log 的前 5 行，了解日志格式',
      correctAnswers: [
        { command: 'head', requiredFlags: ['-5'], requiredArgs: ['performance.log'] },
        { command: 'head', requiredFlags: ['-n'], requiredArgs: ['5', 'performance.log'] },
        { command: 'head', requiredArgs: ['performance.log'] },
        { command: 'head', requiredFlags: ['-10'], requiredArgs: ['performance.log'] },
        { command: 'head', requiredFlags: ['-n'], requiredArgs: ['10', 'performance.log'] },
      ],
      outputs: {
        'default':
          '[2024-01-15 00:05:12] GET /api/users 200 45ms\n'
          + '[2024-01-15 00:12:33] POST /api/orders 201 120ms\n'
          + '[2024-01-15 00:15:01] GET /api/products 200 38ms\n'
          + '[2024-01-15 00:30:45] GET /api/health 200 12ms\n'
          + '[2024-01-15 00:45:22] POST /api/orders 201 95ms',
      },
      reusedCommands: { 'head': '查看文件开头，了解日志格式' },
      successFeedback: {
        npc: 'chen',
        text: '格式很清晰：[时间戳] 请求方法 API路径 状态码 响应时间。最后一列就是响应时间，带 ms 后缀。我们先把响应时间提取出来。',
      },
      errorFeedback: {
        generic: '用 head 命令查看文件的前几行，了解日志格式。试试 head -5 performance.log',
      },
    },

    // --- 步骤 1: awk 提取响应时间字段（$NF） ---
    {
      id: 1,
      objective: '用 awk 提取每行的最后一个字段（响应时间）：awk \'{print $NF}\' performance.log',
      correctAnswers: [
        { command: 'awk', fullPattern: /awk\s+'\{print\s+\$NF\}'\s+performance\.log/ },
        { command: 'awk', fullPattern: /awk\s+'\{\s*print\s+\$NF\s*\}'\s+performance\.log/ },
      ],
      outputs: {
        'default':
          '45ms\n120ms\n38ms\n12ms\n95ms\n52ms\n41ms\n3200ms\n15ms\n48ms\n'
          + '88ms\n35ms\n11ms\n890ms\n5200ms\n2800ms\n3100ms\n4800ms\n2500ms\n6100ms\n'
          + '1800ms\n1200ms\n950ms\n180ms\n110ms\n42ms\n78ms\n36ms\n14ms\n55ms\n'
          + '92ms\n40ms\n13ms\n60ms\n105ms\n44ms\n18ms\n65ms\n130ms\n48ms\n'
          + '20ms\n70ms\n115ms\n42ms\n16ms\n2100ms\n58ms\n14ms\n98ms\n39ms',
      },
      newCommands: ['awk (advanced)'],
      successFeedback: {
        npc: 'chen',
        text: '$NF 是 awk 最实用的变量之一——Number of Fields，也就是最后一列。不管每行有多少列，$NF 总是取最后一个。看到那些 3200ms、5200ms 了吗？比正常值高了几十倍！',
      },
      errorFeedback: {
        generic: 'awk 的 $NF 表示最后一个字段。NF = Number of Fields。试试 awk \'{print $NF}\' performance.log',
      },
    },

    // --- 步骤 2: awk 计算平均响应时间 ---
    {
      id: 2,
      objective: '用 awk 计算所有请求的平均响应时间（提示：需要用 gsub 去掉 ms 后缀再累加计算）',
      correctAnswers: [
        { command: 'awk', fullPattern: /awk\s+'.*gsub.*ms.*sum.*END.*print.*NR.*'\s+performance\.log/ },
        { command: 'awk', fullPattern: /awk\s+'.*\{.*rt=?\$NF.*sum\+?=.*\}.*END.*'\s+performance\.log/ },
        { command: 'awk', fullPattern: /awk\s+'.*sum.*\$NF.*END.*sum\/NR.*'\s+performance\.log/ },
        { command: 'awk', fullPattern: /awk\s+'\{rt=\$NF;\s*gsub\(\/ms\/,"",rt\);\s*sum\+=rt\}\s*END\s*\{print\s+sum\/NR\}'\s+performance\.log/ },
      ],
      outputs: {
        'default':
          '平均响应时间: 718ms\n'
          + '\n'
          + '(注意：该平均值被凌晨 3 点的异常值严重拉高，正常时段平均约 55ms)',
      },
      newCommands: ['awk (cumulative)'],
      successFeedback: {
        npc: 'chen',
        text: '718ms？！这也太高了！正常应该在 50~100ms 左右。肯定是被异常值拉高了。我们来看看错误都集中在哪个时段。',
      },
      errorFeedback: {
        generic: 'awk 可以做数学计算。用 gsub 去掉 ms 后缀，用变量累加，最后在 END 块里计算平均值。试试 awk \'{rt=$NF; gsub(/ms/,"",rt); sum+=rt} END {print sum/NR}\' performance.log',
      },
    },

    // --- 步骤 3: 按小时统计错误数量 ---
    {
      id: 3,
      objective: '统计每个小时出现 ERROR 的次数（提取小时 -> 排序 -> 计数）',
      correctAnswers: [
        // grep ERROR | cut 提取小时 | sort | uniq -c
        { command: 'grep', fullPattern: /grep\s+['"]?ERROR['"]?\s+.*\|\s*cut\s+.*\|\s*cut\s+.*\|\s*sort\s*\|\s*uniq\s+-c/ },
        { command: 'grep', fullPattern: /grep\s+['"]?ERROR['"]?\s+error_detail\.log\s*\|\s*cut.*\|\s*sort\s*\|\s*uniq\s+-c/ },
        // grep + awk 方案
        { command: 'grep', fullPattern: /grep\s+['"]?ERROR['"]?\s+.*\|\s*awk.*\|\s*sort\s*\|\s*uniq\s+-c/ },
        // performance.log 方案 (grep 500)
        { command: 'grep', fullPattern: /grep\s+['"]?500['"]?\s+performance\.log\s*\|\s*cut.*\|\s*sort\s*\|\s*uniq\s+-c/ },
      ],
      outputs: {
        'default':
          '      1 01\n'
          + '      3 03\n'
          + '      1 10',
      },
      reusedCommands: {
        'grep': '筛选包含 ERROR 的行',
        'cut': '提取时间中的小时部分',
        'sort': '排序',
        'uniq -c': '统计每个值的出现次数',
      },
      successFeedback: {
        npc: 'chen',
        text: '凌晨 3 点有 3 个 ERROR！01 点和 10 点各 1 个。错误明显集中在凌晨 3 点——和性能下降的时间完全吻合。现在来找出最慢的请求。',
      },
      errorFeedback: {
        generic: '先用 grep 筛选 ERROR 行，再用 cut 提取小时部分，最后 sort | uniq -c 统计。试试 grep "ERROR" error_detail.log | cut -d\' \' -f2 | cut -d\':\' -f1 | sort | uniq -c',
        specific: {
          'grep ERROR performance.log': 'performance.log 里用的是状态码 500，错误详情在 error_detail.log 里。试试 grep "ERROR" error_detail.log',
        },
      },
    },

    // --- 步骤 4: TOP 10 慢请求 ---
    {
      id: 4,
      objective: '找出响应时间最长的 TOP 10 请求（提示：用 awk 提取数值型响应时间，再 sort -rn | head -10）',
      correctAnswers: [
        // awk 提取响应时间并排序
        { command: 'awk', fullPattern: /awk\s+'.*\$NF.*gsub.*'\s+performance\.log\s*\|\s*sort\s+-[rn]+\s*\|\s*head/ },
        { command: 'awk', fullPattern: /awk\s+.*performance\.log\s*\|\s*sort\s+.*\|\s*head/ },
        // sort + head 方案 (按最后一列排序)
        { command: 'sort', fullPattern: /sort\s+.*performance\.log.*\|\s*head/ },
      ],
      outputs: {
        'default':
          '6100 [2024-01-15 03:00:41] GET /api/health 500 6100ms\n'
          + '5200 [2024-01-15 03:00:05] POST /api/orders 500 5200ms\n'
          + '4800 [2024-01-15 03:00:25] POST /api/orders 500 4800ms\n'
          + '3200 [2024-01-15 01:35:55] POST /api/orders 500 3200ms\n'
          + '3100 [2024-01-15 03:00:18] GET /api/products 200 3100ms\n'
          + '2800 [2024-01-15 03:00:12] GET /api/users 200 2800ms\n'
          + '2500 [2024-01-15 03:00:33] GET /api/users 200 2500ms\n'
          + '2100 [2024-01-15 10:20:45] POST /api/orders 500 2100ms\n'
          + '1800 [2024-01-15 03:01:02] POST /api/orders 201 1800ms\n'
          + '1200 [2024-01-15 03:01:15] GET /api/products 200 1200ms',
      },
      reusedCommands: {
        'sort -rn': '按数值倒序排列（-r 倒序，-n 数值模式）',
        'head -10': '取前 10 条',
      },
      successFeedback: {
        npc: 'chen',
        text: 'TOP 10 慢请求中有 8 个发生在凌晨 3:00~3:01！最慢的 6100ms，是正常值的 100 多倍。还记得 legacy_sync.sh 的 cron 时间吗？"0 3 * * *"——每天凌晨 3 点。老王的同步脚本在吃掉系统资源！',
      },
      errorFeedback: {
        generic: '先用 awk 提取数值型响应时间，然后按数值倒序排序取前 10 条。试试 awk \'{rt=$NF; gsub(/ms/,"",rt); print rt, $0}\' performance.log | sort -rn | head -10',
      },
    },

    // --- 步骤 5: tee 保存报告 ---
    {
      id: 5,
      objective: '把分析结果用 tee 同时显示在屏幕并保存到 daily_report.txt（用任何命令的输出 | tee daily_report.txt 即可）',
      correctAnswers: [
        { command: 'awk', fullPattern: /awk\s+.*performance\.log\s*\|.*tee\s+daily_report\.txt/ },
        { command: 'echo', fullPattern: /echo\s+.*\|\s*tee\s+daily_report\.txt/ },
        { command: 'grep', fullPattern: /grep\s+.*\|\s*tee\s+daily_report\.txt/ },
        // Broad catch: any command piped into tee daily_report.txt
        { command: 'awk', fullPattern: /.*\|\s*tee\s+daily_report\.txt/ },
        { command: 'cat', fullPattern: /.*\|\s*tee\s+daily_report\.txt/ },
      ],
      outputs: {
        'default':
          '========================================\n'
          + '  CloudPioneer 日报 - 2024-01-15\n'
          + '========================================\n'
          + '\n'
          + '总请求数: 50\n'
          + '平均响应时间: 718ms (异常，正常约55ms)\n'
          + '错误次数 (5xx): 5 次 (10%)\n'
          + '\n'
          + '异常时段: 03:00-03:05\n'
          + '  - 该时段请求量暴增 3 倍\n'
          + '  - 响应时间飙升至 2500~6100ms\n'
          + '  - 疑似与 legacy_sync.sh (cron: 0 3 * * *) 相关\n'
          + '\n'
          + '(报告已保存到 daily_report.txt)\n'
          + '========================================',
      },
      newCommands: ['tee'],
      successFeedback: {
        npc: 'chen',
        text: 'tee 太好用了！一边看结果一边自动存文件。老王以前的脚本虽然一行搞定，但只存文件不显示——出了问题谁知道？tee 的方式更直观。',
      },
      errorFeedback: {
        generic: 'tee 命令可以同时输出到屏幕和文件。把前面的分析命令通过管道传给 tee。试试 echo "报告内容" | tee daily_report.txt',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'chen', text: '出事了——自动日报脚本停了好几天了，管理层催着要性能报告。' },
      { npc: 'chen', text: '老王以前有个脚本一行命令就能出报告，可惜没人看得懂。那行 awk 命令少说有 200 个字符...' },
      { npc: 'zhang', text: '老王的脚本我看过，确实天书一样。但原理不复杂：提取字段、计算统计、格式化输出。我们一步步来，把日报手动跑出来。' },
      { npc: 'xiaomei', text: '手动？那得多久啊？' },
      { npc: 'zhang', text: '用对工具的话，五分钟。今天重点学 awk 的高级用法——计算平均值、提取最后一列。还有一个新命令 tee，保存报告用的。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'chen', text: '$NF 是 awk 最实用的变量之一。很多日志格式列数不固定，但最后一列往往是关键数据——响应时间、状态码、错误信息。$NF 就是专门取最后一列的。' },
      ],
      2: [
        { npc: 'zhang', text: 'awk 可以在处理每行时做数学运算。{sum+=$N} 对每一行的第 N 列累加，END{} 在所有行处理完后执行。NR 是已处理的总行数。gsub 用来删掉 ms 后缀。' },
      ],
      4: [
        { npc: 'chen', text: '凌晨 3 点...legacy_sync.sh 的运行时间。老王的"数据同步"脚本不仅在偷偷外传数据，还在拖慢整个系统的性能！' },
      ],
      5: [
        { npc: 'zhang', text: 'tee 这个名字来源于 T 型管道——水流进来后分成两路。命令的输出也是一样：一路到屏幕，一路到文件。比重定向 > 好的地方是你能同时看到结果。' },
      ],
    },
    closing: [
      { npc: 'chen', text: '日报搞定了。数据很清楚：每天凌晨 3 点有严重的性能下降，持续约 5 分钟。' },
      { npc: 'zhang', text: '这和 legacy_sync.sh 的 cron 时间完全吻合——0 3 * * *，每天 3 点。那个脚本在做"数据同步"的时候，把 CPU 和 IO 全占了，导致所有 API 的响应时间暴增。' },
      { npc: 'chen', text: '有意思的是...老王自己的脚本注释里写了"凌晨 3 点的性能异常值得调查"。他知道自己的脚本在拖慢系统，但从来没修过。' },
      { npc: 'xiaomei', text: '他是故意的吗？还是单纯懒得优化？' },
      { npc: 'zhang', text: '不好说。但日报分析的技能你们学会了——awk 的高级用法、管道组合统计、tee 保存。这些技能在下一关会更有用。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-5-3-3am-anomaly',
      title: '凌晨 3 点的性能黑洞',
      content: '每天 03:00~03:05 系统性能急剧下降，响应时间从 ~50ms 飙升至 2500~6100ms，错误率激增。该时间窗口与 legacy_sync.sh 的 cron 计划（0 3 * * *）完全吻合。老王的数据同步脚本在运行时消耗大量系统资源。',
      triggerCommand: 'awk',
      hidden: false,
    },
    {
      id: 'clue-5-3-wang-knew',
      title: '老王早就知道',
      content: 'wang_report_script.sh 的注释中写着"凌晨 3 点的性能异常值得调查，疑似与 legacy_sync.sh 的 cron 时间重合"——老王不仅知道性能问题的根源，还在自己的脚本里记录了。但他从未修复。',
      triggerCommand: 'cat wang_report_script.sh',
      hidden: false,
    },
    {
      id: 'clue-5-3-report-script-stopped',
      title: '日报脚本被谁停了？',
      content: 'wang_report_script.sh 注释显示"Last run: 2024-01-10 (STOPPED - cron entry removed by unknown)"。是谁删除了这个 cron 条目？老王离职后谁在动系统配置？',
      hidden: true,
    },
    {
      id: 'clue-5-3-weekly-irony',
      title: '自我检测的荒诞',
      content: 'archive/weekly_summary.txt 显示老王还写了另一个分析脚本 /opt/legacy/ark/perf_analyzer.sh，能自动检测凌晨 3 点的性能异常。也就是说——老王写了一个脚本制造问题，又写了另一个脚本检测问题。',
      triggerCommand: 'cat archive/weekly_summary.txt',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat wang_report_script.sh',
      response:
        '#!/bin/bash\n'
        + '# Daily performance report generator\n'
        + '# Author: wang\n'
        + '# ...\n'
        + '# 一行命令搞定，但谁都看不懂 :)\n'
        + '#\n'
        + '# awk -F\'[\\[\\] ]\' \'{h=substr($3,1,2); rt=$NF; gsub(/ms/,"",rt); sum[h]+=rt; cnt[h]++; ...}\'\n'
        + '#\n'
        + '# TODO: 凌晨 3 点的性能异常值得调查\n'
        + '# 疑似与 legacy_sync.sh 的 cron 时间重合\n'
        + '# —— W',
      npcReaction: {
        npc: 'chen',
        text: '"一行命令搞定，但谁都看不懂"...这就是老王的风格。他写的代码只有他自己能维护，所以他离职后这些脚本就成了黑箱。这也是为什么我们要一步步学——不能再依赖"只有一个人懂"的代码了。',
      },
      achievement: 'code-archaeologist',
      xpBonus: 20,
    },
    {
      trigger: 'grep "500" performance.log',
      response:
        '[2024-01-15 01:35:55] POST /api/orders 500 3200ms\n'
        + '[2024-01-15 03:00:05] POST /api/orders 500 5200ms\n'
        + '[2024-01-15 03:00:25] POST /api/orders 500 4800ms\n'
        + '[2024-01-15 03:00:41] GET /api/health 500 6100ms\n'
        + '[2024-01-15 10:20:45] POST /api/orders 500 2100ms',
      npcReaction: {
        npc: 'chen',
        text: '5 个 500 错误！其中 3 个集中在凌晨 3 点。注意 /api/health 也返回 500 了——连健康检查都挂了。那 5 分钟系统几乎是瘫痪状态。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'grep "03:00" performance.log | wc -l',
      response: '7\n\n...凌晨 3 点整那一分钟就有 7 个请求，而且全部异常！',
      npcReaction: {
        npc: 'zhang',
        text: '一分钟 7 个请求，全部慢到爆。legacy_sync.sh 凌晨 3 点执行时，占用了大量数据库连接和 IO 带宽，导致正常的 API 请求全部被阻塞。这就是老王"同步脚本"的真面目。',
      },
      achievement: '3am-detective',
      xpBonus: 25,
    },
    {
      trigger: 'cat error_detail.log',
      response:
        '[2024-01-15 01:35:55] ERROR OrderService: Connection pool exhausted, timeout after 3000ms...\n'
        + '[2024-01-15 03:00:05] ERROR OrderService: Connection pool exhausted, timeout after 5000ms...\n'
        + '...(共 8 条错误/告警记录)\n'
        + '[2024-01-15 03:00:41] ERROR HealthCheck: All backend services unhealthy. DB pool: 25/25, Redis latency: 1200ms, CPU: 98%',
      npcReaction: {
        npc: 'chen',
        text: 'DB 连接池 25/25 全部占满，CPU 98%，Redis 延迟 1200ms...凌晨 3 点那 5 分钟，legacy_sync.sh 把所有资源都吃光了。这不是性能问题，这是资源饥饿！',
      },
      achievement: 'root-cause-analyst',
      xpBonus: 30,
    },
    {
      trigger: 'cat archive/weekly_summary.txt',
      response:
        '# Weekly Performance Summary (auto-generated)\n'
        + '# Week: 2024-01-08 ~ 2024-01-14\n'
        + '# ALERT: Consistent 03:00 anomaly detected across ALL 7 days\n'
        + '# Pattern: response time spike 50x~100x normal baseline\n'
        + '# Correlation: 100% overlap with legacy_sync.sh cron schedule\n'
        + '# Automated analysis by: /opt/legacy/ark/perf_analyzer.sh\n'
        + '# Note: This analyzer was also written by wang. It detects\n'
        + '# the anomaly his own sync script causes. Ironic. —— ops-bot',
      npcReaction: {
        npc: 'zhang',
        text: '老王写了一个脚本制造性能问题，又写了另一个脚本检测这个问题...这人到底在玩什么？而且这个 perf_analyzer.sh 也在 /opt/legacy/ark/ 里——那个目录到底藏了多少东西？',
      },
      achievement: 'irony-detector',
      xpBonus: 25,
    },
  ],
}
