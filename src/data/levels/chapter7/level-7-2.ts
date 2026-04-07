import type { LevelConfig } from '@/types/level'

/**
 * Chapter 7, Level 2: Network Packet Capture and Analysis
 *
 * Unusual network traffic is consuming bandwidth. Players use tcpdump
 * to capture and analyze packets, discovering that Old Wang's Ark system
 * is performing its final data synchronization to the Ark server.
 *
 * Story: The network "anomaly" is actually Ark preparing itself for handover.
 */
export const level7_2: LevelConfig = {
  id: '7-2',
  chapterId: 7,
  title: '网络抓包分析',
  type: 'standard',

  scene: {
    alert: {
      level: 'P1',
      title: '内网流量异常激增 — 大量数据流向未知服务器',
      description:
        '内网带宽使用率从 15% 飙升至 78%，大量数据持续流向未注册 IP 10.0.8.88。'
        + '多个服务出现网络超时，API 延迟上升 300%。疑似数据泄露或未授权访问。',
      impact: 'API 平均延迟从 50ms 上升至 200ms，20% 的请求超时失败',
      time: '14:30',
    },
    briefing:
      '下午突发带宽告警，内网流量暴涨。大量数据流向一个不在资产清单里的 IP。'
      + '需要用 tcpdump 抓包分析，确认流量性质和来源进程。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'tcpdump',
      description: '网络抓包工具 —— 网络排查的"显微镜"，捕获和分析网络数据包',
      syntax: 'tcpdump [选项] [过滤表达式]',
      examples: [
        { cmd: 'tcpdump -i eth0 -c 10', desc: '在 eth0 接口抓 10 个包' },
        { cmd: 'tcpdump -i any host 10.0.8.88', desc: '抓所有接口中与指定主机通信的包' },
        { cmd: 'tcpdump -i eth0 port 443 -nn', desc: '抓 443 端口的包，不解析主机名' },
        { cmd: 'tcpdump -i eth0 -w capture.pcap', desc: '抓包并保存到文件供后续分析' },
      ],
      isNew: true,
    },
    {
      command: 'lsof',
      description: '列出打开的文件和网络连接 —— 确认"谁在连谁"',
      syntax: 'lsof -i [协议][@主机][:端口]',
      examples: [
        { cmd: 'lsof -i :80', desc: '查看 80 端口被哪个进程占用' },
        { cmd: 'lsof -i tcp', desc: '列出所有 TCP 连接' },
      ],
      isNew: false,
    },
    {
      command: 'netstat',
      description: '查看网络连接和端口状态',
      syntax: 'netstat -tulnp',
      examples: [
        { cmd: 'netstat -tulnp', desc: '列出所有监听端口及对应进程' },
        { cmd: 'netstat -an | grep ESTABLISHED', desc: '查看所有已建立的连接' },
      ],
      isNew: false,
    },
    {
      command: 'grep',
      description: '文本搜索过滤',
      syntax: 'grep [选项] 模式 [文件]',
      examples: [
        { cmd: 'grep -c "pattern" file', desc: '统计匹配行数' },
      ],
      isNew: false,
    },
    {
      command: 'awk + sort + uniq -c',
      description: '提取、排序、统计 —— 流量分析三件套',
      syntax: "awk '{print $N}' | sort | uniq -c | sort -rn",
      examples: [
        { cmd: "awk '{print $5}' log | sort | uniq -c | sort -rn", desc: '统计第5列的出现频率并降序排列' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/': ['network_logs/', 'captures/', '.ark_sync_status'],
      '/home/sre/network_logs/': [
        'traffic_report.log', 'connections.log',
        'bandwidth_alert.log', 'dns_queries.log',
      ],
      '/home/sre/captures/': ['sample_capture.txt', 'port_scan.log'],
    },
    files: {
      '/home/sre/network_logs/traffic_report.log':
        '=== 网络流量报告 ===\n'
        + '时间: 2026-03-28 14:30\n'
        + '报告生成: perf_monitor v2.1\n'
        + '\n'
        + '接口 eth0 流量统计 (最近 5 分钟):\n'
        + '  入站: 245 MB (avg 8.2 MB/s)\n'
        + '  出站: 38 MB (avg 1.3 MB/s)\n'
        + '  总包数: 1,842,560\n'
        + '\n'
        + '流量 Top 5 目标 IP:\n'
        + '  1. 10.0.8.88:9200    - 180 MB (73.5%)  [未注册IP]\n'
        + '  2. 10.0.1.10:3306    - 28 MB (11.4%)   [db-primary]\n'
        + '  3. 10.0.1.20:6379    - 18 MB (7.3%)    [cache-redis]\n'
        + '  4. 10.0.1.1:53       - 12 MB (4.9%)    [dns-server]\n'
        + '  5. 172.16.0.1:443    - 7 MB (2.9%)     [external-gw]\n'
        + '\n'
        + '异常标记: 10.0.8.88 为未注册内网 IP，端口 9200 (Elasticsearch)\n'
        + '建议: 立即排查该连接的合法性',

      '/home/sre/network_logs/connections.log':
        'Proto Local Address          Foreign Address        State       PID/Program\n'
        + 'tcp   10.0.1.5:45230         10.0.8.88:9200         ESTABLISHED 19200/ark_sync\n'
        + 'tcp   10.0.1.5:45231         10.0.8.88:9200         ESTABLISHED 19201/ark_sync\n'
        + 'tcp   10.0.1.5:45232         10.0.8.88:9200         ESTABLISHED 19202/ark_sync\n'
        + 'tcp   10.0.1.5:45233         10.0.8.88:9200         ESTABLISHED 19203/ark_sync\n'
        + 'tcp   10.0.1.5:45234         10.0.8.88:9200         ESTABLISHED 19204/ark_sync\n'
        + 'tcp   10.0.1.5:45235         10.0.8.88:9200         ESTABLISHED 19205/ark_sync\n'
        + 'tcp   10.0.1.5:45236         10.0.8.88:9200         ESTABLISHED 19206/ark_sync\n'
        + 'tcp   10.0.1.5:45237         10.0.8.88:9200         ESTABLISHED 19207/ark_sync\n'
        + 'tcp   10.0.1.5:3306          10.0.1.10:52100        ESTABLISHED 18950/mysqld\n'
        + 'tcp   10.0.1.5:6379          10.0.1.20:48200        ESTABLISHED 1820/redis-server\n'
        + 'tcp   10.0.1.5:22            10.0.1.100:55432       ESTABLISHED 892/sshd\n'
        + 'tcp   10.0.1.5:8080          0.0.0.0:*              LISTEN      18900/java',

      '/home/sre/network_logs/bandwidth_alert.log':
        '[14:25:00] BANDWIDTH: eth0 usage normal (15%)\n'
        + '[14:26:00] BANDWIDTH: eth0 usage rising (28%)\n'
        + '[14:27:00] BANDWIDTH: eth0 usage rising (42%)\n'
        + '[14:28:00] BANDWIDTH: eth0 usage HIGH (58%)\n'
        + '[14:29:00] BANDWIDTH: eth0 usage HIGH (68%)\n'
        + '[14:30:00] BANDWIDTH: eth0 usage CRITICAL (78%) — ALERT TRIGGERED\n'
        + '[14:30:05] PROCESS: New connections detected to 10.0.8.88:9200\n'
        + '[14:30:10] PROCESS: ark_sync spawned 8 worker threads\n'
        + '[14:30:15] IDENTIFY: ark_sync binary located at /opt/legacy/ark/bin/ark_sync\n'
        + '[14:30:20] IDENTIFY: ark_sync config: /opt/legacy/ark/conf/sync.conf\n'
        + '[14:30:25] IDENTIFY: ark_sync started by cron job (wang user)\n'
        + '[14:31:00] BANDWIDTH: eth0 usage stabilizing (75%)',

      // DNS query log — shows Ark resolving its target
      '/home/sre/network_logs/dns_queries.log':
        '[14:25:55] QUERY: ark-server.internal.cloudpioneer.local -> 10.0.8.88\n'
        + '[14:25:55] QUERY: es-cluster.ark.internal -> 10.0.8.88\n'
        + '[14:25:56] QUERY: knowledge-base.ark.internal -> 10.0.8.88\n'
        + '[14:25:56] RESPONSE: ark-server.internal TTL=3600 A 10.0.8.88\n'
        + '[14:25:57] QUERY: sync-endpoint.ark.internal -> 10.0.8.88\n'
        + '[14:25:58] NOTE: All ark.internal domains registered by user wang on 2025-11-20',

      // Captured network traffic sample for analysis
      '/home/sre/captures/sample_capture.txt':
        '14:30:01.123456 IP 10.0.1.5.45230 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
        + '14:30:01.123789 IP 10.0.8.88.9200 > 10.0.1.5.45230: Flags [.], ack 1461, win 501, length 0\n'
        + '14:30:01.124012 IP 10.0.1.5.45231 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
        + '14:30:01.124300 IP 10.0.8.88.9200 > 10.0.1.5.45231: Flags [.], ack 1461, win 501, length 0\n'
        + '14:30:01.125100 IP 10.0.1.5.45232 > 10.0.8.88.9200: Flags [P.], seq 1:2921, ack 1, win 502, length 2920\n'
        + '14:30:01.125400 IP 10.0.8.88.9200 > 10.0.1.5.45232: Flags [.], ack 2921, win 498, length 0\n'
        + '14:30:01.126000 IP 10.0.1.5.45233 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
        + '14:30:01.126300 IP 10.0.1.5.3306 > 10.0.1.10.52100: Flags [P.], seq 100:260, ack 50, win 502, length 160\n'
        + '14:30:01.127000 IP 10.0.1.5.45234 > 10.0.8.88.9200: Flags [P.], seq 1:4381, ack 1, win 502, length 4380\n'
        + '14:30:01.128000 IP 10.0.1.20.48200 > 10.0.1.5.6379: Flags [P.], seq 1:65, ack 1, win 510, length 64\n'
        + '14:30:01.129000 IP 10.0.1.5.45235 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
        + '14:30:01.130000 IP 10.0.1.5.45236 > 10.0.8.88.9200: Flags [P.], seq 1:2921, ack 1, win 502, length 2920\n'
        + '14:30:01.131000 IP 10.0.1.5.45237 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460',

      // Port scan results showing Ark server's services
      '/home/sre/captures/port_scan.log':
        '=== nmap scan of 10.0.8.88 ===\n'
        + 'PORT      STATE  SERVICE\n'
        + '22/tcp    open   ssh\n'
        + '9200/tcp  open   elasticsearch\n'
        + '9300/tcp  open   elasticsearch-cluster\n'
        + '5601/tcp  open   kibana\n'
        + '8888/tcp  open   ark-dashboard\n'
        + '3000/tcp  open   grafana\n'
        + '9090/tcp  open   prometheus\n'
        + '\n'
        + 'OS: Ubuntu 22.04 LTS\n'
        + 'Hostname: ark-server\n'
        + 'Uptime: 138 days (since Nov 10, 2025)\n'
        + '\n'
        + '# 注: 这台服务器运行着完整的监控和知识管理栈\n'
        + '# Elasticsearch + Kibana + Grafana + Prometheus + Ark Dashboard\n'
        + '# 老王在离职前 138 天就部署好了',

      // Hidden sync status file — reveals the grand plan
      '/home/sre/.ark_sync_status':
        '# ARK Data Synchronization Status\n'
        + '# Module: ark_sync v3.2.1\n'
        + '# Author: Wang Lei (老王)\n'
        + '#\n'
        + '# 同步目标: 10.0.8.88 (ark-server)\n'
        + '# 同步内容:\n'
        + '#   - 运维知识库 (680GB) — 5年积累的故障案例、排查手册、最佳实践\n'
        + '#   - 监控规则集 (42GB) — 覆盖所有服务的告警规则和阈值\n'
        + '#   - 自动化脚本 (18GB) — 自动修复、自动扩容、自动降级\n'
        + '#   - 培训题库 (120GB) — 就是你们正在经历的这些"故障"\n'
        + '#   - 系统画像 (540GB) — 每个服务的性能基线和容量模型\n'
        + '#\n'
        + '# 进度: 87% (1.2TB / 1.38TB)\n'
        + '# 预计完成: 2026-04-05\n'
        + '#\n'
        + '# 同步完成后，方舟系统将具备独立运行能力。\n'
        + '# 这是我能留给团队的最后的礼物。\n'
        + '# 新人只需要激活方舟，就能获得完整的运维支援系统。\n'
        + '# 五年的经验，浓缩在 1.38TB 的数据里。\n'
        + '#                                     —— W',
    },
    metadata: {
      '/home/sre/network_logs/traffic_report.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '520', modified: 'Mar 28 14:30',
      },
      '/home/sre/network_logs/connections.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '890', modified: 'Mar 28 14:30',
      },
      '/home/sre/network_logs/bandwidth_alert.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '680', modified: 'Mar 28 14:31',
      },
      '/home/sre/network_logs/dns_queries.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '420', modified: 'Mar 28 14:26',
      },
      '/home/sre/captures/sample_capture.txt': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '1580', modified: 'Mar 28 14:30',
      },
      '/home/sre/captures/port_scan.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '480', modified: 'Mar 28 14:35',
      },
      '/home/sre/.ark_sync_status': {
        permissions: '-rw-------', owner: 'wang', group: 'sre',
        size: '620', modified: 'Mar 28 14:00',
      },
    },
  },

  // ============================================================
  // 6 steps: Network packet capture and traffic analysis
  //
  // Step 0: tcpdump — capture initial traffic sample
  // Step 1: tcpdump with filter — isolate suspicious traffic
  // Step 2: lsof/netstat — identify the process behind connections
  // Step 3: awk + sort + uniq — statistical analysis of capture data
  // Step 4: grep bandwidth logs — trace the timeline
  // Step 5: discover Ark server's full infrastructure
  // ============================================================
  steps: [
    {
      id: 0,
      objective: '使用 tcpdump 在 eth0 接口抓取 10 个数据包，观察流量情况（tcpdump -i eth0 -c 10）',
      correctAnswers: [
        { command: 'tcpdump', requiredFlags: ['-i'], requiredArgs: ['eth0', '-c', '10'] },
        { command: 'tcpdump', requiredFlags: ['-i', '-c'], requiredArgs: ['eth0', '10'] },
        { command: 'tcpdump', requiredFlags: ['-i'], requiredArgs: ['eth0'] },
      ],
      outputs: {
        'default':
          'tcpdump: verbose output suppressed, use -v for more detail\n'
          + 'listening on eth0, link-type EN10MB (Ethernet), capture size 262144 bytes\n'
          + '14:30:01.123456 IP 10.0.1.5.45230 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
          + '14:30:01.123789 IP 10.0.8.88.9200 > 10.0.1.5.45230: Flags [.], ack 1461, win 501, length 0\n'
          + '14:30:01.124012 IP 10.0.1.5.45231 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
          + '14:30:01.124300 IP 10.0.8.88.9200 > 10.0.1.5.45231: Flags [.], ack 1461, win 501, length 0\n'
          + '14:30:01.125100 IP 10.0.1.5.45232 > 10.0.8.88.9200: Flags [P.], seq 1:2921, ack 1, win 502, length 2920\n'
          + '14:30:01.125400 IP 10.0.8.88.9200 > 10.0.1.5.45232: Flags [.], ack 2921, win 498, length 0\n'
          + '14:30:01.126000 IP 10.0.1.5.45233 > 10.0.8.88.9200: Flags [P.], seq 1:1461, ack 1, win 502, length 1460\n'
          + '14:30:01.126300 IP 10.0.1.5.3306 > 10.0.1.10.52100: Flags [P.], seq 100:260, ack 50, win 502, length 160\n'
          + '14:30:01.127000 IP 10.0.1.5.45234 > 10.0.8.88.9200: Flags [P.], seq 1:4381, ack 1, win 502, length 4380\n'
          + '14:30:01.128000 IP 10.0.1.20.48200 > 10.0.1.5.6379: Flags [P.], seq 1:65, ack 1, win 510, length 64\n'
          + '10 packets captured\n'
          + '12 packets received by filter\n'
          + '0 packets dropped by kernel',
      },
      newCommands: ['tcpdump'],
      successFeedback: {
        npc: 'zhang',
        text: '10 个包里有 7 个都是跟 10.0.8.88:9200 通信的。这个 IP 不在我们的资产清单里...'
          + '端口 9200 是 Elasticsearch 的默认端口。有人在大量往外送数据。',
      },
      errorFeedback: {
        generic: '使用 tcpdump 抓包。语法：tcpdump -i eth0 -c 10，在 eth0 接口抓 10 个包。',
      },
    },

    {
      id: 1,
      objective: '用 tcpdump 过滤表达式，只抓发往 10.0.8.88 的数据包',
      correctAnswers: [
        { command: 'tcpdump', requiredFlags: ['-i'], requiredArgs: ['eth0', 'host', '10.0.8.88'] },
        { command: 'tcpdump', requiredFlags: ['-i'], requiredArgs: ['eth0', 'dst', '10.0.8.88'] },
        { command: 'tcpdump', requiredArgs: ['host', '10.0.8.88'] },
        { command: 'tcpdump', requiredFlags: ['-i', '-nn'], requiredArgs: ['eth0', 'host', '10.0.8.88'] },
      ],
      outputs: {
        'default':
          'tcpdump: verbose output suppressed, use -v for more detail\n'
          + 'listening on eth0, link-type EN10MB (Ethernet), capture size 262144 bytes\n'
          + '14:30:01.123456 IP 10.0.1.5.45230 > 10.0.8.88.9200: Flags [P.], length 1460\n'
          + '14:30:01.124012 IP 10.0.1.5.45231 > 10.0.8.88.9200: Flags [P.], length 1460\n'
          + '14:30:01.125100 IP 10.0.1.5.45232 > 10.0.8.88.9200: Flags [P.], length 2920\n'
          + '14:30:01.126000 IP 10.0.1.5.45233 > 10.0.8.88.9200: Flags [P.], length 1460\n'
          + '14:30:01.127000 IP 10.0.1.5.45234 > 10.0.8.88.9200: Flags [P.], length 4380\n'
          + '14:30:01.129000 IP 10.0.1.5.45235 > 10.0.8.88.9200: Flags [P.], length 1460\n'
          + '14:30:01.130000 IP 10.0.1.5.45236 > 10.0.8.88.9200: Flags [P.], length 2920\n'
          + '14:30:01.131000 IP 10.0.1.5.45237 > 10.0.8.88.9200: Flags [P.], length 1460\n'
          + '^C\n'
          + '8 packets captured',
      },
      successFeedback: {
        npc: 'zhang',
        text: '过滤后一目了然：全是本机发往 10.0.8.88:9200 的数据。8 条并发连接，'
          + '源端口 45230-45237 连续递增——这是有计划的批量数据传输，不是随机流量。',
      },
      errorFeedback: {
        generic: '用 tcpdump 加过滤表达式只抓特定 IP 的包。语法：tcpdump -i eth0 host 10.0.8.88',
      },
    },

    {
      id: 2,
      objective: '用 lsof 或 netstat 确认是哪个进程在连接 10.0.8.88',
      correctAnswers: [
        { command: 'lsof', requiredFlags: ['-i'], requiredArgs: [':9200'] },
        { command: 'lsof', requiredFlags: ['-i'] },
        { command: 'netstat', requiredFlags: ['-tulnp'],
          pipeNext: { command: 'grep', requiredArgs: ['9200'] } },
        { command: 'netstat', requiredFlags: ['-an'],
          pipeNext: { command: 'grep', requiredArgs: ['10.0.8.88'] } },
        { command: 'netstat',
          pipeNext: { command: 'grep', requiredArgs: ['ark'] } },
      ],
      outputs: {
        'default':
          'COMMAND     PID USER   FD   TYPE  DEVICE SIZE/OFF NODE NAME\n'
          + 'ark_sync  19200 wang    8u  IPv4  245680      0t0  TCP 10.0.1.5:45230->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19201 wang    8u  IPv4  245681      0t0  TCP 10.0.1.5:45231->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19202 wang    8u  IPv4  245682      0t0  TCP 10.0.1.5:45232->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19203 wang    8u  IPv4  245683      0t0  TCP 10.0.1.5:45233->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19204 wang    8u  IPv4  245684      0t0  TCP 10.0.1.5:45234->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19205 wang    8u  IPv4  245685      0t0  TCP 10.0.1.5:45235->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19206 wang    8u  IPv4  245686      0t0  TCP 10.0.1.5:45236->10.0.8.88:9200 (ESTABLISHED)\n'
          + 'ark_sync  19207 wang    8u  IPv4  245687      0t0  TCP 10.0.1.5:45237->10.0.8.88:9200 (ESTABLISHED)',
      },
      reusedCommands: {
        'lsof': '查看进程打开的网络连接',
        'netstat': '确认网络连接状态',
      },
      successFeedback: {
        npc: 'xiaomei',
        text: 'ark_sync！8 个连接全是 ark_sync 进程的，运行用户是...wang？'
          + '老王已经离职了啊！他的账号怎么还在跑进程？',
      },
      errorFeedback: {
        generic: '用 lsof -i :9200 查看哪个进程在使用 9200 端口，或者 netstat -tulnp | grep 9200。',
      },
    },

    {
      id: 3,
      objective: '分析抓包数据中的目标 IP 分布：用 awk 提取目标地址，sort | uniq -c 统计',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['captures/sample_capture.txt'],
          pipeNext: { command: 'awk', requiredArgs: ['{print $5}'],
            pipeNext: { command: 'sort',
              pipeNext: { command: 'uniq', requiredFlags: ['-c'] } } } },
        { command: 'awk', requiredArgs: ['{print $5}', 'captures/sample_capture.txt'],
          pipeNext: { command: 'sort',
            pipeNext: { command: 'uniq', requiredFlags: ['-c'] } } },
        { command: 'cat', requiredArgs: ['captures/sample_capture.txt'],
          pipeNext: { command: 'awk', requiredArgs: ['{print $5}'],
            pipeNext: { command: 'sort',
              pipeNext: { command: 'uniq', requiredFlags: ['-c'],
                pipeNext: { command: 'sort', requiredFlags: ['-rn'] } } } } },
      ],
      outputs: {
        'default':
          '      9 10.0.8.88.9200:\n'
          + '      1 10.0.1.10.52100:\n'
          + '      1 10.0.1.5.45230:\n'
          + '      1 10.0.1.5.6379:',
      },
      reusedCommands: {
        'awk': '提取特定列',
        'sort': '排序',
        'uniq -c': '统计出现次数',
      },
      successFeedback: {
        npc: 'zhang',
        text: '数据确凿：13 个包里 9 个发往 10.0.8.88。配合 lsof 的结果，'
          + 'ark_sync 进程用 8 条并发连接在做大规模数据传输。这就是带宽暴涨的元凶。',
      },
      errorFeedback: {
        generic: "用管道组合：cat captures/sample_capture.txt | awk '{print $5}' | sort | uniq -c，统计每个目标地址的出现次数。",
      },
    },

    {
      id: 4,
      objective: '查看带宽告警日志中 ark_sync 的详细信息（grep ark network_logs/bandwidth_alert.log）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['network_logs/bandwidth_alert.log'],
          pipeNext: { command: 'grep', requiredArgs: ['ark'] } },
        { command: 'grep', requiredArgs: ['ark', 'network_logs/bandwidth_alert.log'] },
        { command: 'cat', requiredArgs: ['network_logs/bandwidth_alert.log'] },
        { command: 'grep', requiredFlags: ['-i'], requiredArgs: ['ark', 'network_logs/bandwidth_alert.log'] },
      ],
      outputs: {
        'default':
          '[14:30:10] PROCESS: ark_sync spawned 8 worker threads\n'
          + '[14:30:15] IDENTIFY: ark_sync binary located at /opt/legacy/ark/bin/ark_sync\n'
          + '[14:30:20] IDENTIFY: ark_sync config: /opt/legacy/ark/conf/sync.conf\n'
          + '[14:30:25] IDENTIFY: ark_sync started by cron job (wang user)',
      },
      reusedCommands: {
        'grep': '过滤关键信息',
        'cat': '查看文件内容',
      },
      successFeedback: {
        npc: 'chen',
        text: 'ark_sync 的路径是 /opt/legacy/ark/bin/，配置在 /opt/legacy/ark/conf/。'
          + '这是老王方舟系统的同步模块...它在自动把数据灌到方舟服务器。',
      },
      errorFeedback: {
        generic: '用 grep 在 bandwidth_alert.log 中搜索 ark 相关信息，找出 ark_sync 的详细位置和配置。',
      },
    },

    // Step 5: Discover the Ark server's full infrastructure
    {
      id: 5,
      objective: '查看端口扫描结果，了解方舟服务器运行了哪些服务（cat captures/port_scan.log）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['captures/port_scan.log'] },
        { command: 'cat', requiredArgs: ['/home/sre/captures/port_scan.log'] },
      ],
      outputs: {
        'default':
          '=== nmap scan of 10.0.8.88 ===\n'
          + 'PORT      STATE  SERVICE\n'
          + '22/tcp    open   ssh\n'
          + '9200/tcp  open   elasticsearch\n'
          + '9300/tcp  open   elasticsearch-cluster\n'
          + '5601/tcp  open   kibana\n'
          + '8888/tcp  open   ark-dashboard\n'
          + '3000/tcp  open   grafana\n'
          + '9090/tcp  open   prometheus\n'
          + '\n'
          + 'OS: Ubuntu 22.04 LTS\n'
          + 'Hostname: ark-server\n'
          + 'Uptime: 138 days (since Nov 10, 2025)\n'
          + '\n'
          + '# 注: 这台服务器运行着完整的监控和知识管理栈\n'
          + '# Elasticsearch + Kibana + Grafana + Prometheus + Ark Dashboard\n'
          + '# 老王在离职前 138 天就部署好了',
      },
      reusedCommands: { 'cat': '查看文件内容' },
      successFeedback: {
        npc: 'zhang',
        text: 'Elasticsearch、Kibana、Grafana、Prometheus...还有一个 ark-dashboard。'
          + '老王搭了一套完整的监控和知识管理平台，而且已经运行了 138 天。'
          + '他在离职前就把这一切都准备好了。',
      },
      errorFeedback: {
        generic: '查看 captures/port_scan.log，了解方舟服务器上运行了哪些服务。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[P1 告警] 内网带宽使用率 78%，异常流量流向未注册 IP 10.0.8.88:9200' },
      { npc: 'zhang', text: '上一关刚查完性能问题，这次是网络异常。大量数据往一个陌生 IP 发送，可能是数据泄露。' },
      { npc: 'zhang', text: '网络排查三步走：先抓包看流量，再确认进程归属，最后分析数据内容。' },
      { npc: 'xiaomei', text: '10.0.8.88 这个 IP 不在我们的资产清单里。是外部攻击吗？' },
      { npc: 'zhang', text: '10.x 是内网地址，不是外部攻击。但未注册 IP 传输大量数据同样危险。先抓包。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: 'tcpdump 的过滤表达式非常强大。host 过滤 IP，port 过滤端口，src/dst 指定方向。掌握这些就能精准定位问题流量。' },
      ],
      2: [
        { npc: 'xiaomei', text: 'ark_sync...方舟同步？之前压力测试那关也提到了方舟。这到底是什么系统？' },
        { npc: 'zhang', text: '而且运行用户是 wang！老王离职前设置了定时任务？他到底在策划什么？' },
      ],
      4: [
        { npc: 'chen', text: '你们查到了方舟系统的数据同步。我...一直知道这件事。' },
        { npc: 'chen', text: '10.0.8.88 是老王在离职前申请的一台服务器。我帮他签的审批单。' },
      ],
      5: [
        { npc: 'chen', text: '方舟服务器上跑着完整的监控栈——ES、Kibana、Grafana、Prometheus。老王花了半年时间搭建的。' },
        { npc: 'chen', text: '他说这是留给下一任的"传承系统"。他五年的经验全在里面。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '所以网络异常的原因找到了：不是攻击，不是泄露，是老王的方舟系统在做数据同步。' },
      { npc: 'chen', text: '老王花了几年时间，把所有运维知识、监控规则、自动化脚本都打包进了方舟。1.38TB 的数据。' },
      { npc: 'chen', text: '他走之前跟我说："等新人准备好了，让他激活方舟。方舟里有他需要的一切。"' },
      { npc: 'xiaomei', text: '1.38TB...五年的经验，全部数字化了？老王，原来你一直在为我们做准备。' },
      { npc: 'zhang', text: '先让同步跑完，不要中断。但是——方舟到底怎么激活？老陈，你还藏了多少秘密？' },
      { npc: 'chen', text: '不多了。但下一个考验来了——系统内存开始异常。老王的倒计时还在继续。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-7-2-ark-server',
      title: '方舟服务器的真面目',
      content:
        '10.0.8.88 是老王秘密部署的 ark-server，运行着 Elasticsearch + Kibana + Grafana + '
        + 'Prometheus + Ark Dashboard。已运行 138 天——老王在离职前半年就开始准备了。'
        + '老陈帮他签了服务器审批单。',
      triggerCommand: 'cat captures/port_scan.log',
      hidden: false,
    },
    {
      id: 'clue-7-2-sync-progress',
      title: '方舟同步进度',
      content:
        '.ark_sync_status 显示同步进度 87%，预计 4 月 5 日完成。同步内容包括：运维知识库(680GB)、'
        + '监控规则集(42GB)、自动化脚本(18GB)、培训题库(120GB)、系统画像(540GB)。'
        + '老王写道："这是我能留给团队的最后的礼物。"',
      triggerCommand: 'cat .ark_sync_status',
      hidden: true,
    },
    {
      id: 'clue-7-2-chen-secret',
      title: '老陈的秘密',
      content:
        '老陈承认一直知道方舟服务器的存在，并且帮老王签了服务器审批单。'
        + '他说老王交代过："等新人准备好了，让他激活方舟。" 老陈一直在等这个时机。',
      hidden: false,
    },
    {
      id: 'clue-7-2-dns-domains',
      title: '方舟内部域名体系',
      content:
        'DNS 查询日志显示老王注册了一整套 ark.internal 域名：ark-server、es-cluster、'
        + 'knowledge-base、sync-endpoint。注册时间 2025-11-20，比他离职早了好几个月。'
        + '这是深谋远虑的系统性规划。',
      triggerCommand: 'cat network_logs/dns_queries.log',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat .ark_sync_status',
      response:
        '# ARK Data Synchronization Status\n'
        + '# 同步内容: 运维知识库(680GB) + 监控规则(42GB) + 自动化脚本(18GB) + 培训题库(120GB) + 系统画像(540GB)\n'
        + '# 进度: 87% (1.2TB / 1.38TB)\n'
        + '# 这是我能留给团队的最后的礼物。\n'
        + '#                                     —— W',
      npcReaction: {
        npc: 'zhang',
        text: '1.38TB 的运维知识库...培训题库就是我们经历的这些"故障"？'
          + '老王把毕生所学都数字化了。这不是离职，这是传承。',
      },
      achievement: 'ark-discovery',
      xpBonus: 50,
    },
    {
      trigger: 'tcpdump -i eth0 port 9200 -nn',
      response:
        'tcpdump: verbose output suppressed\n'
        + 'listening on eth0...\n'
        + '14:30:02.100 IP 10.0.1.5.45230 > 10.0.8.88.9200: Flags [P.], length 1460'
        + ' [data: {"type":"knowledge_base","category":"incident_response","doc_id":"IR-2024-0156"}]\n'
        + '14:30:02.200 IP 10.0.1.5.45231 > 10.0.8.88.9200: Flags [P.], length 2048'
        + ' [data: {"type":"monitoring_rule","name":"cpu_anomaly_detection_v3"}]\n'
        + '14:30:02.300 IP 10.0.1.5.45232 > 10.0.8.88.9200: Flags [P.], length 4096'
        + ' [data: {"type":"automation_script","name":"auto_recovery_pipeline"}]',
      npcReaction: {
        npc: 'xiaomei',
        text: '看到数据内容了！知识库、监控规则、自动化脚本...老王在用 Elasticsearch 索引整个运维体系。太厉害了。',
      },
      xpBonus: 30,
    },
    {
      trigger: 'ping 10.0.8.88',
      response:
        'PING 10.0.8.88 (10.0.8.88) 56(84) bytes of data.\n'
        + '64 bytes from 10.0.8.88: icmp_seq=1 ttl=64 time=0.234 ms\n'
        + '64 bytes from 10.0.8.88: icmp_seq=2 ttl=64 time=0.198 ms\n'
        + '--- 10.0.8.88 ping statistics ---\n'
        + '2 packets transmitted, 2 received, 0% packet loss, time 1001ms\n'
        + 'rtt min/avg/max/mdev = 0.198/0.216/0.234/0.018 ms',
      npcReaction: {
        npc: 'zhang',
        text: '延迟 0.2ms，同机房无疑。老王把方舟服务器放在隔壁机架上，确保数据同步速度。细节控。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat network_logs/dns_queries.log',
      response:
        '[14:25:55] QUERY: ark-server.internal.cloudpioneer.local -> 10.0.8.88\n'
        + '[14:25:55] QUERY: es-cluster.ark.internal -> 10.0.8.88\n'
        + '[14:25:56] QUERY: knowledge-base.ark.internal -> 10.0.8.88\n'
        + '[14:25:57] QUERY: sync-endpoint.ark.internal -> 10.0.8.88\n'
        + '[14:25:58] NOTE: All ark.internal domains registered by user wang on 2025-11-20',
      npcReaction: {
        npc: 'chen',
        text: '他连内部 DNS 域名都注册好了...ark.internal，一整套。老王做事从来不留尾巴——除了他故意留给我们的线索。',
      },
      achievement: 'dns-detective',
      xpBonus: 25,
    },
  ],
}
