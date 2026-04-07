import type { LevelConfig } from '@/types/level'

export const level2_3: LevelConfig = {
  id: '2-3',
  chapterId: 2,
  title: '谁在访问我们的系统？',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: '异常访问流量激增 — 需分析 IP 来源',
      description: '安全团队发现 access.log 中出现大量异常访问流量，部分请求来自非预期的内网 IP 段。需要统计分析所有访问 IP，找出异常访问源。',
      impact: '未知来源的高频访问可能是数据泄露或未授权扫描，存在安全隐患',
      time: '10:20',
    },
    briefing: '上午十点，安全团队发来邮件——access.log 里出现了异常访问模式。你需要用管道组合命令，从海量访问日志中统计分析 IP 地址，找出谁在疯狂访问我们的系统。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/logs',
  },

  skillBriefing: [
    {
      command: 'sort',
      description: '对文本行进行排序（Sort）',
      syntax: 'sort [选项] [文件]',
      examples: [
        { cmd: 'sort names.txt', desc: '按字母顺序排序文件内容' },
        { cmd: 'sort -n numbers.txt', desc: '按数值大小排序' },
        { cmd: 'sort -rn numbers.txt', desc: '按数值从大到小排序（reverse + numeric）' },
      ],
      isNew: true,
    },
    {
      command: 'uniq',
      description: '去除相邻的重复行，可统计出现次数（Unique）',
      syntax: 'uniq [选项] [文件]',
      examples: [
        { cmd: 'sort data.txt | uniq', desc: '先排序再去重（uniq 只能去除相邻重复行，所以必须先 sort）' },
        { cmd: 'sort data.txt | uniq -c', desc: '去重并统计每行出现次数' },
      ],
      isNew: true,
    },
    {
      command: 'wc',
      description: '统计文件的行数、单词数、字节数（Word Count）',
      syntax: 'wc [选项] [文件]',
      examples: [
        { cmd: 'wc -l access.log', desc: '统计文件有多少行' },
        { cmd: 'cat ips.txt | wc -l', desc: '通过管道统计行数' },
      ],
      isNew: true,
    },
    {
      command: 'grep',
      description: '在文件中搜索匹配指定模式的行',
      syntax: 'grep [选项] "模式" <文件名>',
      examples: [
        { cmd: 'grep -oE "[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+" file', desc: '-o 只输出匹配部分，-E 启用扩展正则' },
      ],
      isNew: false,
    },
    {
      command: 'head',
      description: '查看文件开头内容',
      syntax: 'head [-n 行数] <文件名>',
      examples: [
        { cmd: 'head -5 access.log', desc: '查看文件前 5 行' },
        { cmd: 'command | head -10', desc: '通过管道只看前 10 行结果' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat report.txt', desc: '查看文件内容' },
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
  // 模拟安全分析场景：access.log 包含大量访问记录，
  // 192.168.1.100 是出现次数最多的 IP（疯狂访问的内网服务器），
  // 其他 IP 分布在正常的内网段和少量外网 IP。
  // 关键线索：192.168.1.100 这台"没人知道用途"的服务器在高频访问。
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/logs/': [
        'access.log',
        'access.log.1',
        'error.log',
        'app.log',
        'security_audit.log',
      ],
    },

    files: {
      // ---- access.log: 包含大量 IP 访问记录，192.168.1.100 最频繁 ----
      // IP 分布设计：
      //   192.168.1.100 — 35 次（异常高频，内网神秘服务器）
      //   192.168.1.50  — 12 次（健康检查服务，正常）
      //   10.0.0.201    — 8 次（前端 CDN 回源，正常）
      //   192.168.1.52  — 6 次（业务 API 调用，正常）
      //   192.168.1.53  — 5 次（业务 API 调用，正常）
      //   10.0.0.55     — 4 次（测试环境，正常）
      //   192.168.1.55  — 3 次（监控探针，正常）
      //   203.0.113.42  — 2 次（外部 IP，可疑）
      //   172.16.0.10   — 2 次（VPN 接入，正常）
      //   192.168.1.200 — 1 次（新部署的服务，正常）
      //   共计 78 条记录，10 个不同 IP
      '/home/sre/logs/access.log':
        // --- 192.168.1.100 的高频访问（35 次）：扫描式访问各个端点 ---
        '192.168.1.100 - - [15/Jan/2024:08:00:01] "GET /api/users" 200 45ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:00:03] "GET /api/config" 200 12ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:00:05] "GET /api/data/export" 200 890ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:00:10] "GET /api/health" 200 8ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:01:01] "GET /api/users" 200 38ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:01:03] "GET /api/orders" 200 67ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:01:05] "GET /api/data/export" 200 920ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:01:10] "GET /static/app.js" 200 5ms\n'
        + '192.168.1.52 - - [15/Jan/2024:08:01:15] "POST /api/orders" 201 120ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:02:01] "GET /api/users" 200 42ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:02:03] "GET /api/config" 200 15ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:02:05] "GET /api/data/export" 200 880ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:02:10] "GET /api/health" 200 9ms\n'
        + '192.168.1.53 - - [15/Jan/2024:08:02:20] "GET /api/products" 200 55ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:03:01] "GET /api/users" 200 40ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:03:03] "GET /api/orders" 200 71ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:03:05] "GET /api/data/export" 200 910ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:03:10] "GET /static/style.css" 200 3ms\n'
        + '192.168.1.52 - - [15/Jan/2024:08:03:15] "POST /api/orders" 201 115ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:04:01] "GET /api/users" 200 44ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:04:03] "GET /api/config" 200 14ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:04:05] "GET /api/data/export" 200 905ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:04:10] "GET /api/health" 200 10ms\n'
        + '10.0.0.55 - - [15/Jan/2024:08:04:15] "GET /api/test" 200 22ms\n'
        + '192.168.1.53 - - [15/Jan/2024:08:04:20] "GET /api/products" 200 60ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:05:01] "GET /api/users" 200 41ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:05:03] "GET /api/orders" 200 69ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:05:05] "GET /api/data/export" 200 915ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:05:10] "GET /api/health" 200 11ms\n'
        + '192.168.1.55 - - [15/Jan/2024:08:05:15] "GET /api/metrics" 200 35ms\n'
        + '192.168.1.52 - - [15/Jan/2024:08:05:20] "POST /api/orders" 201 118ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:06:01] "GET /api/users" 200 43ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:06:03] "GET /api/config" 200 13ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:06:05] "GET /api/data/export" 200 895ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:06:10] "GET /static/app.js" 200 4ms\n'
        + '203.0.113.42 - - [15/Jan/2024:08:06:30] "GET /api/config" 200 180ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:07:01] "GET /api/users" 200 39ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:07:03] "GET /api/orders" 200 72ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:07:05] "GET /api/data/export" 200 925ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:07:10] "GET /api/health" 200 9ms\n'
        + '192.168.1.53 - - [15/Jan/2024:08:07:20] "GET /api/products" 200 58ms\n'
        + '10.0.0.55 - - [15/Jan/2024:08:07:25] "GET /api/test" 200 20ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:08:01] "GET /api/users" 200 46ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:08:03] "GET /api/config" 200 16ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:08:05] "GET /api/data/export" 200 900ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:08:10] "GET /api/health" 200 10ms\n'
        + '172.16.0.10 - - [15/Jan/2024:08:08:15] "GET /api/users" 200 95ms\n'
        + '192.168.1.52 - - [15/Jan/2024:08:08:20] "POST /api/orders" 201 122ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:09:01] "GET /api/users" 200 40ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:09:03] "GET /api/orders" 200 68ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:09:05] "GET /api/data/export" 200 935ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:09:10] "GET /api/health" 200 8ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:09:15] "GET /static/logo.png" 200 2ms\n'
        + '192.168.1.55 - - [15/Jan/2024:08:09:20] "GET /api/metrics" 200 33ms\n'
        + '192.168.1.53 - - [15/Jan/2024:08:09:25] "GET /api/products" 200 62ms\n'
        + '10.0.0.55 - - [15/Jan/2024:08:09:30] "GET /api/test" 200 25ms\n'
        + '203.0.113.42 - - [15/Jan/2024:08:09:45] "POST /api/data/export" 403 2ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:10:01] "GET /api/users" 200 42ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:10:03] "GET /api/config" 200 14ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:10:05] "GET /api/data/export" 200 890ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:10:10] "GET /api/health" 200 9ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:10:12] "GET /static/app.js" 200 5ms\n'
        + '192.168.1.52 - - [15/Jan/2024:08:10:15] "POST /api/orders" 201 125ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:10:20] "GET /api/health" 200 10ms\n'
        + '172.16.0.10 - - [15/Jan/2024:08:10:25] "GET /api/dashboard" 200 88ms\n'
        + '192.168.1.55 - - [15/Jan/2024:08:10:30] "GET /api/metrics" 200 30ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:10:35] "GET /static/style.css" 200 3ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:10:40] "GET /static/logo.png" 200 2ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:10:45] "GET /api/health" 200 8ms\n'
        + '192.168.1.52 - - [15/Jan/2024:08:10:50] "POST /api/orders" 201 130ms\n'
        + '10.0.0.201 - - [15/Jan/2024:08:10:55] "GET /static/fonts.woff2" 200 6ms\n'
        + '192.168.1.53 - - [15/Jan/2024:08:11:00] "GET /api/products" 200 57ms\n'
        + '192.168.1.50 - - [15/Jan/2024:08:11:05] "GET /api/health" 200 9ms\n'
        + '10.0.0.55 - - [15/Jan/2024:08:11:10] "GET /api/test" 200 21ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:11:01] "GET /api/users" 200 41ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:11:03] "GET /api/data/export" 200 940ms\n'
        + '192.168.1.200 - - [15/Jan/2024:08:11:15] "GET /api/health" 200 12ms\n',

      // ---- 旧的访问日志（可作为对比参考） ----
      '/home/sre/logs/access.log.1':
        '# 旧的访问日志 (一周前)\n'
        + '192.168.1.50 - - [08/Jan/2024:10:00:01] "GET /api/health" 200 8ms\n'
        + '192.168.1.52 - - [08/Jan/2024:10:05:00] "POST /api/orders" 201 110ms\n'
        + '192.168.1.53 - - [08/Jan/2024:10:10:00] "GET /api/products" 200 50ms\n'
        + '# 注意：一周前没有 192.168.1.100 的访问记录',

      // ---- error.log ----
      '/home/sre/logs/error.log':
        '[2024-01-15 08:06:30] WARN  Unusual access pattern detected from 192.168.1.100\n'
        + '[2024-01-15 08:06:30] WARN  IP 192.168.1.100 accessed /api/data/export 12 times in 6 minutes\n'
        + '[2024-01-15 08:09:45] ERROR Request from 203.0.113.42 blocked: POST /api/data/export (403 Forbidden)\n'
        + '[2024-01-15 10:00:00] WARN  Security scan triggered: anomalous IP access pattern',

      // ---- app.log（延续前两关的剧情线） ----
      '/home/sre/logs/app.log':
        '[2024-01-15 08:00:00] INFO  Application started, build v1.2.0\n'
        + '[2024-01-15 08:00:01] INFO  Listening on port 8080\n'
        + '[2024-01-15 08:06:30] WARN  Rate limit warning: 192.168.1.100 exceeds 30 req/min\n'
        + '[2024-01-15 08:09:45] WARN  Blocked external IP 203.0.113.42 attempting data export\n'
        + '[2024-01-15 10:00:00] INFO  Security team notified: anomalous access pattern\n'
        + '[2024-01-15 10:20:00] INFO  Alert P2 triggered: ABNORMAL_ACCESS_PATTERN',

      // ---- 安全审计日志：隐藏的关键线索 ----
      '/home/sre/logs/security_audit.log':
        '# Security Audit Log\n'
        + '# Auto-generated by WAF module\n'
        + '\n'
        + '[2024-01-15 08:00:00] AUDIT IP_FIRST_SEEN: 192.168.1.100 (no hostname registered)\n'
        + '[2024-01-15 08:00:00] AUDIT IP_INFO: 192.168.1.100 — not in CMDB, no asset tag, no owner\n'
        + '[2024-01-15 08:06:30] AUDIT RATE_LIMIT: 192.168.1.100 triggered rate limit (30 req/min)\n'
        + '[2024-01-15 08:06:31] AUDIT PATTERN: 192.168.1.100 accessing /api/data/export repeatedly\n'
        + '[2024-01-15 08:06:31] AUDIT NOTE: /api/data/export returns full user database dump\n'
        + '[2024-01-15 08:09:45] AUDIT BLOCKED: 203.0.113.42 (external) attempted POST /api/data/export\n'
        + '[2024-01-15 08:09:46] AUDIT CORRELATION: 203.0.113.42 is the same IP seen in system_monitor.log ANOMALY records\n'
        + '[2024-01-15 08:09:46] AUDIT HYPOTHESIS: 192.168.1.100 may be relaying data to 203.0.113.42',
    },

    metadata: {
      '/home/sre/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '18K', modified: 'Jan 15 10:20',
      },
      '/home/sre/logs/access.log.1': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '4.2M', modified: 'Jan  8 23:59',
      },
      '/home/sre/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.8K', modified: 'Jan 15 10:00',
      },
      '/home/sre/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '48K', modified: 'Jan 15 10:20',
      },
      '/home/sre/logs/security_audit.log': {
        permissions: '-rw-------', owner: 'root', group: 'security',
        size: '3.5K', modified: 'Jan 15 08:09',
      },
    },
  },

  // ============================================================
  // 七个步骤：从 head 查看格式到管道组合统计 IP
  // sort, uniq, wc 为新命令
  // grep (-oE), head, cat, ls 为复用命令
  // 核心管道组合：grep | sort | uniq -c | sort -rn | head -10
  // ============================================================
  steps: [
    // --- 步骤 0: head -5 查看 access.log 格式 (REUSED) ---
    {
      id: 0,
      objective: '先看 access.log 的前几行，了解日志格式',
      correctAnswers: [
        { command: 'head', requiredFlags: ['-5'], requiredArgs: ['access.log'] },
        { command: 'head', requiredFlags: ['-n', '5'], requiredArgs: ['access.log'] },
        { command: 'head', requiredArgs: ['access.log'] },
      ],
      outputs: {
        'default':
          '192.168.1.100 - - [15/Jan/2024:08:00:01] "GET /api/users" 200 45ms\n'
          + '192.168.1.100 - - [15/Jan/2024:08:00:03] "GET /api/config" 200 12ms\n'
          + '192.168.1.100 - - [15/Jan/2024:08:00:05] "GET /api/data/export" 200 890ms\n'
          + '192.168.1.50 - - [15/Jan/2024:08:00:10] "GET /api/health" 200 8ms\n'
          + '192.168.1.100 - - [15/Jan/2024:08:01:01] "GET /api/users" 200 38ms',
      },
      reusedCommands: { 'head': '查看文件开头（第一章已学）' },
      successFeedback: {
        npc: 'chen',
        text: '看到了吗？每行开头就是 IP 地址，后面是时间、请求路径、状态码。标准的 access.log 格式。第一步，我们得把所有 IP 提取出来。',
      },
      errorFeedback: {
        generic: '用 head -5 access.log 先看看日志的前 5 行，了解格式。',
      },
    },

    // --- 步骤 1: grep -oE 提取所有 IP 地址 (REUSED with new flags) ---
    {
      id: 1,
      objective: '用 grep 提取 access.log 中所有的 IP 地址',
      correctAnswers: [
        // 标准 IP 正则提取
        { command: 'grep', requiredFlags: ['-oE'], fullPattern: /grep\s+-oE\s+["'][0-9.\[\]\\+]+["']\s+access\.log/ },
        // 也接受 -Eo 顺序
        { command: 'grep', requiredFlags: ['-Eo'], fullPattern: /grep\s+-Eo\s+["'][0-9.\[\]\\+]+["']\s+access\.log/ },
      ],
      bonusAnswers: [
        // 使用 awk 提取第一列的进阶写法
        { command: 'awk', fullPattern: /awk\s+['"].*print\s+\$1.*['"]\s+access\.log/ },
        // 使用 cut 提取
        { command: 'cut', fullPattern: /cut\s+-d\s*['" ].*-f\s*1\s+access\.log/ },
      ],
      outputs: {
        // grep -oE 输出：只显示匹配的 IP（每行一个，共 78 行）
        'default':
          '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.50\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n10.0.0.201\n'
          + '192.168.1.52\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.50\n192.168.1.53\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n10.0.0.201\n192.168.1.52\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.50\n10.0.0.55\n'
          + '192.168.1.53\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.50\n192.168.1.55\n192.168.1.52\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n10.0.0.201\n203.0.113.42\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.50\n'
          + '192.168.1.53\n10.0.0.55\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.50\n172.16.0.10\n192.168.1.52\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.50\n'
          + '10.0.0.201\n192.168.1.55\n192.168.1.53\n10.0.0.55\n'
          + '203.0.113.42\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.50\n10.0.0.201\n192.168.1.52\n192.168.1.50\n'
          + '172.16.0.10\n192.168.1.55\n10.0.0.201\n10.0.0.201\n'
          + '192.168.1.50\n192.168.1.52\n10.0.0.201\n192.168.1.53\n'
          + '192.168.1.50\n10.0.0.55\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.200',
      },
      reusedCommands: { 'grep': '用 -oE 提取匹配内容（进阶用法：-o 只输出匹配部分，-E 扩展正则）' },
      successFeedback: {
        npc: 'chen',
        text: '-o 是"only matching"，只输出匹配到的内容而不是整行；-E 启用扩展正则表达式。现在拿到了一堆 IP，但这么多看不出规律，得排序统计一下。',
      },
      errorFeedback: {
        generic: '用 grep -oE 可以只提取匹配的内容。试试 grep -oE "[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+" access.log，这个正则匹配 IP 地址格式。',
        specific: {
          'grep IP access.log': 'grep 需要一个正则模式来匹配 IP 地址。IP 格式是数字.数字.数字.数字，试试 grep -oE "[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+" access.log',
        },
      },
    },

    // --- 步骤 2: sort 对 IP 排序 (NEW) ---
    // 必须先排序才能用 uniq 去重，因为 uniq 只处理相邻的重复行
    {
      id: 2,
      objective: '把提取出来的 IP 地址排序（提示：用管道连接上一步的命令和 sort）',
      correctAnswers: [
        // 管道组合：grep | sort
        { command: 'grep', requiredFlags: ['-oE'], fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort/ },
        { command: 'grep', requiredFlags: ['-Eo'], fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort/ },
      ],
      outputs: {
        // 排序后的 IP 列表（相同 IP 聚在一起）
        'default':
          '10.0.0.201\n10.0.0.201\n10.0.0.201\n10.0.0.201\n'
          + '10.0.0.201\n10.0.0.201\n10.0.0.201\n10.0.0.201\n'
          + '10.0.0.55\n10.0.0.55\n10.0.0.55\n10.0.0.55\n'
          + '172.16.0.10\n172.16.0.10\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.100\n192.168.1.100\n192.168.1.100\n'
          + '192.168.1.200\n'
          + '192.168.1.50\n192.168.1.50\n192.168.1.50\n192.168.1.50\n'
          + '192.168.1.50\n192.168.1.50\n192.168.1.50\n192.168.1.50\n'
          + '192.168.1.50\n192.168.1.50\n192.168.1.50\n192.168.1.50\n'
          + '192.168.1.52\n192.168.1.52\n192.168.1.52\n192.168.1.52\n'
          + '192.168.1.52\n192.168.1.52\n'
          + '192.168.1.53\n192.168.1.53\n192.168.1.53\n192.168.1.53\n192.168.1.53\n'
          + '192.168.1.55\n192.168.1.55\n192.168.1.55\n'
          + '203.0.113.42\n203.0.113.42',
      },
      newCommands: ['sort'],
      successFeedback: {
        npc: 'chen',
        text: '排好序了！看到相同的 IP 都排在一起了吧？这就是 sort 的作用。之前老王在的时候，也发生过类似的事情...他当时查了很久。下一步用 uniq 去重统计每个 IP 出现了多少次。',
      },
      errorFeedback: {
        generic: '用管道 | 把上一步的结果传给 sort。试试 grep -oE "[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+" access.log | sort',
        specific: {
          'sort access.log': 'sort 直接对文件排序会按整行排，我们只需要 IP 部分。先用 grep 提取 IP，再通过管道 | 传给 sort。',
        },
      },
    },

    // --- 步骤 3: uniq -c 去重并统计 (NEW) ---
    {
      id: 3,
      objective: '对排好序的 IP 列表去重，并统计每个 IP 出现的次数',
      correctAnswers: [
        // 管道组合：grep | sort | uniq -c
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s+-c/ },
      ],
      outputs: {
        'default':
          '      8 10.0.0.201\n'
          + '      4 10.0.0.55\n'
          + '      2 172.16.0.10\n'
          + '     35 192.168.1.100\n'
          + '      1 192.168.1.200\n'
          + '     12 192.168.1.50\n'
          + '      6 192.168.1.52\n'
          + '      5 192.168.1.53\n'
          + '      3 192.168.1.55\n'
          + '      2 203.0.113.42',
      },
      newCommands: ['uniq'],
      successFeedback: {
        npc: 'chen',
        text: 'uniq -c 的 -c 是 count，统计每个 IP 出现的次数。但注意 uniq 只能去掉"相邻"的重复行——所以前面必须先 sort！现在数字出来了，但还是按 IP 字母排序的，得按次数从高到低排。',
      },
      errorFeedback: {
        generic: '在上一步的管道后面继续接 uniq -c。完整命令：grep -oE "[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+" access.log | sort | uniq -c',
        specific: {
          'uniq -c access.log': 'uniq 需要排好序的输入。用管道把 grep | sort 的结果传给 uniq -c。',
        },
      },
    },

    // --- 步骤 4: sort -rn 按访问次数从高到低排序 (NEW advanced) ---
    // 核心管道组合完成：grep | sort | uniq -c | sort -rn
    {
      id: 4,
      objective: '按访问次数从高到低排序，找出访问最多的 IP',
      correctAnswers: [
        // 完整管道：grep | sort | uniq -c | sort -rn
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn/ },
        // 也接受 sort -nr
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-nr/ },
      ],
      bonusAnswers: [
        // 加了 head -10 的进阶版本
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*\|\s*head/ },
      ],
      outputs: {
        'default':
          '     35 192.168.1.100\n'
          + '     12 192.168.1.50\n'
          + '      8 10.0.0.201\n'
          + '      6 192.168.1.52\n'
          + '      5 192.168.1.53\n'
          + '      4 10.0.0.55\n'
          + '      3 192.168.1.55\n'
          + '      2 172.16.0.10\n'
          + '      2 203.0.113.42\n'
          + '      1 192.168.1.200',
      },
      newCommands: ['sort -rn'],
      successFeedback: {
        npc: 'chen',
        text: '192.168.1.100 访问了 35 次，遥遥领先！-r 是 reverse（倒序），-n 是 numeric（按数字而非字典序排序）。这就是经典的管道组合 grep | sort | uniq -c | sort -rn——运维人必会的四连招！等等...192.168.1.100？这个 IP 我查过——是一台内网服务器，但没人知道它的用途。',
      },
      errorFeedback: {
        generic: '在上一步的管道后面再接一个 sort -rn。-r 表示倒序，-n 表示按数值排序。完整命令：grep -oE ... access.log | sort | uniq -c | sort -rn',
      },
    },

    // --- 步骤 5: wc -l 统计不同 IP 数量 (NEW) ---
    {
      id: 5,
      objective: '统计共有多少个不同的 IP 地址访问了我们的系统',
      correctAnswers: [
        // 管道组合：grep | sort | uniq | wc -l
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s*\|\s*wc\s+-l/ },
        // 也接受 sort -u 替代 sort | uniq
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s+-u\s*\|\s*wc\s+-l/ },
      ],
      outputs: {
        'default': '10',
      },
      newCommands: ['wc'],
      successFeedback: {
        npc: 'chen',
        text: '10 个不同的 IP。wc -l 统计行数（line count）。注意这里 uniq 后面没加 -c，因为我们只需要去重后数行数。现在把分析结果保存下来，给安全团队写报告。',
      },
      errorFeedback: {
        generic: '用 sort | uniq 去重后，再用 wc -l 统计行数。试试 grep -oE ... access.log | sort | uniq | wc -l',
        specific: {
          'wc -l access.log': '这样会统计 access.log 的总行数（78），不是不同 IP 的数量。要先提取 IP、去重，再数行数。',
        },
      },
    },

    // --- 步骤 6: 把统计结果重定向保存 + cat 查看 (REUSED) ---
    {
      id: 6,
      objective: '把 IP 统计排行结果保存到 ip_report.txt，然后用 cat 确认',
      correctAnswers: [
        // 完整管道 + 重定向
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-rn\s*>\s*ip_report\.txt/ },
        { command: 'grep', fullPattern: /grep\s+-[oE]{2}\s+["'][0-9.\[\]\\+]+["']\s+access\.log\s*\|\s*sort\s*\|\s*uniq\s+-c\s*\|\s*sort\s+-nr\s*>\s*ip_report\.txt/ },
      ],
      outputs: {
        'default': '',
        'cat ip_report.txt':
          '     35 192.168.1.100\n'
          + '     12 192.168.1.50\n'
          + '      8 10.0.0.201\n'
          + '      6 192.168.1.52\n'
          + '      5 192.168.1.53\n'
          + '      4 10.0.0.55\n'
          + '      3 192.168.1.55\n'
          + '      2 172.16.0.10\n'
          + '      2 203.0.113.42\n'
          + '      1 192.168.1.200',
      },
      reusedCommands: {
        'cat': '查看文件内容验证保存结果（第一章已学）',
        '>': '输出重定向（2-1 已学）',
      },
      successFeedback: {
        npc: 'chen',
        text: '报告保存好了。现在我们有证据了——192.168.1.100 的访问量是第二名的近 3 倍。这不是正常的业务流量。',
      },
      errorFeedback: {
        generic: '把步骤 4 的完整管道结果用 > 重定向到 ip_report.txt。然后用 cat ip_report.txt 验证内容。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 安全] P2 告警：异常访问模式检测，access.log 中出现高频重复 IP 访问，触发时间 10:20' },
      { npc: 'chen', text: '安全团队的报告你看了吗？access.log 里有大量异常访问流量。之前老王在的时候，也发生过类似的事情...他当时查了很久。' },
      { npc: 'zhang', text: '老陈说的没错。今天我们学一套新的"组合技"——把多个命令用管道 | 串起来，像流水线一样处理数据。这在日志分析中非常强大。' },
      { npc: 'xiaomei', text: '管道？就是上次张哥说的那个 | 符号吗？' },
      { npc: 'zhang', text: '对！前一个命令的输出，直接变成下一个命令的输入。今天你会学到 grep | sort | uniq -c | sort -rn 这个经典四连招。' },
    ],
    stepDialogs: {
      // 步骤 1：解释 grep -oE
      1: [
        { npc: 'zhang', text: '上一关你学了 grep 的基础用法。这次加两个新参数：-o 是 only matching，只输出匹配的部分；-E 是 extended regex，启用扩展正则表达式。' },
        { npc: 'xiaomei', text: '正则表达式里 [0-9]+ 是什么意思？' },
        { npc: 'zhang', text: '[0-9] 匹配一个数字，+ 表示一个或多个。所以 [0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+ 就是匹配 IP 地址的格式。' },
      ],
      // 步骤 2：解释 sort 和管道
      2: [
        { npc: 'zhang', text: 'sort 是排序命令，默认按字母顺序排。为什么要排序？因为下一步要用 uniq 去重，而 uniq 只能去掉"相邻"的重复行！' },
        { npc: 'chen', text: '就像整理扑克牌——先按花色排好序，才能数清楚每种花色有几张。' },
      ],
      // 步骤 3：解释 uniq -c
      3: [
        { npc: 'zhang', text: 'uniq 是 unique 的缩写。记住：uniq 前面必须接 sort！没排序的话，同一个 IP 分散在不同位置，uniq 就不认识它们是同一个了。' },
        { npc: 'xiaomei', text: '所以 sort | uniq 是固定搭配？' },
        { npc: 'zhang', text: '对，基本上 uniq 不会单独用。sort | uniq -c 是最常见的统计组合。' },
      ],
      // 步骤 4：管道全连通的兴奋时刻
      4: [
        { npc: 'chen', text: '四个命令串成一条管道——这就是 Unix 哲学的精髓："每个命令做好一件事，用管道把它们组合起来"。' },
        { npc: 'zhang', text: '记住这个组合：grep | sort | uniq -c | sort -rn。日志分析、安全审计、流量统计...到处都用得上。' },
      ],
      // 步骤 5：wc 的引入
      5: [
        { npc: 'zhang', text: 'wc 是 word count 的缩写，但我们最常用的是 wc -l 数行数。管道接在最后面，就能数出上游传来的数据有几行。' },
      ],
    },
    closing: [
      { npc: 'chen', text: '统计结果很清楚了。192.168.1.100 访问了 35 次，远超其他所有 IP。这台机器每分钟访问 3 次，而且专门在 GET /api/data/export——那个接口会导出完整的用户数据库。' },
      { npc: 'zhang', text: '我查了 CMDB，192.168.1.100 这个 IP...在资产管理系统里没有登记。没有负责人，没有用途说明，甚至连主机名都没注册过。' },
      { npc: 'chen', text: '之前 system_monitor.log 里记录的那个可疑外部连接目标 203.0.113.42，在今天的 access.log 里也出现了两次——而且其中一次尝试 POST /api/data/export 被防火墙拦截了。' },
      { npc: 'xiaomei', text: '等一下...内网有一台没人知道的服务器在疯狂下载我们的数据，外网还有个可疑 IP 在试图访问同样的接口？这两个会不会有关联？' },
      { npc: 'chen', text: '很可能。老王的 legacy_sync.sh 连接的就是 192.168.1.100。这台服务器可能是老王留下的...但它到底在干什么，现在只有查清楚才知道。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-2-3-ghost-server',
      title: '幽灵服务器',
      content: '192.168.1.100 是访问量排名第一的 IP（35 次），但这台服务器在 CMDB 中没有任何登记——没有负责人、没有资产标签、没有主机名。它每分钟访问 3 次 /api/data/export 接口，该接口返回完整的用户数据库导出。这台服务器与老王的 legacy_sync.sh 目标一致。',
      triggerCommand: 'grep -oE "[0-9]+\\.[0-9]+\\.[0-9]+\\.[0-9]+" access.log | sort | uniq -c | sort -rn',
      hidden: false,
    },
    {
      id: 'clue-2-3-external-ip-correlation',
      title: '内外勾连',
      content: '外部 IP 203.0.113.42 不仅出现在 system_monitor.log 的 ANOMALY 记录中（legacy_sync.sh 每小时向其传输数据），还出现在 access.log 中尝试 POST /api/data/export（被防火墙拦截返回 403）。内网的 192.168.1.100 和外网的 203.0.113.42 可能存在关联。',
      triggerCommand: 'grep 203.0.113.42 access.log',
      hidden: true,
    },
    {
      id: 'clue-2-3-data-export-pattern',
      title: '数据外泄模式',
      content: '192.168.1.100 的访问模式高度规律：每分钟固定访问 /api/users、/api/config、/api/data/export 三个端点。其中 /api/data/export 的响应时间约 900ms，远高于其他接口（说明返回了大量数据）。这不像是正常的业务调用，更像是定时的数据采集脚本。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat security_audit.log',
      response:
        '# Security Audit Log\n'
        + '[2024-01-15 08:00:00] AUDIT IP_FIRST_SEEN: 192.168.1.100 (no hostname registered)\n'
        + '[2024-01-15 08:00:00] AUDIT IP_INFO: 192.168.1.100 — not in CMDB, no asset tag, no owner\n'
        + '[2024-01-15 08:06:31] AUDIT NOTE: /api/data/export returns full user database dump\n'
        + '[2024-01-15 08:09:46] AUDIT CORRELATION: 203.0.113.42 is the same IP seen in system_monitor.log ANOMALY records\n'
        + '[2024-01-15 08:09:46] AUDIT HYPOTHESIS: 192.168.1.100 may be relaying data to 203.0.113.42\n'
        + '\n...安全审计日志里已经有人怀疑 192.168.1.100 在向外部中转数据了！',
      npcReaction: {
        npc: 'chen',
        text: '你翻到了安全审计日志？这个日志的权限是 root:security，正常 SRE 账号看不到。上面写了"192.168.1.100 may be relaying data to 203.0.113.42"——这是 WAF 模块自动分析出来的结论。看来这事比我们想的严重。',
      },
      achievement: 'security-auditor',
      xpBonus: 20,
    },
    {
      trigger: 'grep 203.0.113.42 access.log',
      response:
        '203.0.113.42 - - [15/Jan/2024:08:06:30] "GET /api/config" 200 180ms\n'
        + '203.0.113.42 - - [15/Jan/2024:08:09:45] "POST /api/data/export" 403 2ms\n'
        + '\n...外部 IP 203.0.113.42 不仅读了配置，还试图导出数据？这个 IP 在 2-2 的 system_monitor.log 里也出现过！',
      npcReaction: {
        npc: 'chen',
        text: '203.0.113.42——之前 system_monitor.log 里 legacy_sync.sh 每小时向这个 IP 发送数据。现在它还主动来访问我们的系统？这条线越来越清晰了...',
      },
      achievement: 'connect-the-dots',
      xpBonus: 15,
    },
    {
      trigger: 'grep data/export access.log',
      response:
        '192.168.1.100 - - [15/Jan/2024:08:00:05] "GET /api/data/export" 200 890ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:01:05] "GET /api/data/export" 200 920ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:02:05] "GET /api/data/export" 200 880ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:03:05] "GET /api/data/export" 200 910ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:04:05] "GET /api/data/export" 200 905ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:05:05] "GET /api/data/export" 200 915ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:06:05] "GET /api/data/export" 200 895ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:07:05] "GET /api/data/export" 200 925ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:08:05] "GET /api/data/export" 200 900ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:09:05] "GET /api/data/export" 200 935ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:10:05] "GET /api/data/export" 200 890ms\n'
        + '203.0.113.42 - - [15/Jan/2024:08:09:45] "POST /api/data/export" 403 2ms\n'
        + '192.168.1.100 - - [15/Jan/2024:08:11:03] "GET /api/data/export" 200 940ms',
      npcReaction: {
        npc: 'zhang',
        text: '每分钟一次，精确到秒的第 5 秒——这绝对是脚本自动化在跑！而且 /api/data/export 每次响应将近 1 秒，说明返回的数据量很大。192.168.1.100 在定时批量导出我们的数据。',
      },
      xpBonus: 15,
    },
  ],
}
