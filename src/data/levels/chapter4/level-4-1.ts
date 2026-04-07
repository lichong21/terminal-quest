import type { LevelConfig } from '@/types/level'

export const level4_1: LevelConfig = {
  id: '4-1',
  chapterId: 4,
  title: '断网排查',
  type: 'standard',

  scene: {
    alert: {
      level: 'P1',
      title: 'API 接口全面不可达',
      description: '所有用户端请求返回连接超时，前端页面白屏。DNS 解析疑似异常。',
      impact: '全站服务中断，用户端全面报错',
      time: '09:15',
    },
    briefing: '用户端突然全面白屏，所有 API 请求都返回超时。需要从网络层开始逐步排查，确认是 DNS、网络还是服务本身的问题。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'ping',
      description: '向目标主机发送 ICMP 包，测试网络连通性',
      syntax: 'ping [选项] <目标主机>',
      examples: [
        { cmd: 'ping api-server', desc: '测试到 api-server 的网络是否通畅' },
        { cmd: 'ping -c 4 8.8.8.8', desc: '发送 4 个包后停止' },
      ],
      isNew: true,
    },
    {
      command: 'curl',
      description: '发送 HTTP 请求，测试 Web 服务是否正常响应',
      syntax: 'curl [选项] <URL>',
      examples: [
        { cmd: 'curl http://localhost:8080', desc: '请求本地 8080 端口的服务' },
        { cmd: 'curl -I https://example.com', desc: '只显示响应头' },
      ],
      isNew: true,
    },
    {
      command: 'ifconfig',
      description: '查看和配置网络接口信息（IP 地址、子网掩码等）',
      syntax: 'ifconfig [接口名]',
      examples: [
        { cmd: 'ifconfig', desc: '显示所有网络接口信息' },
        { cmd: 'ifconfig eth0', desc: '只查看 eth0 接口' },
      ],
      isNew: true,
    },
    {
      command: 'nslookup',
      description: '查询域名的 DNS 解析结果',
      syntax: 'nslookup <域名> [DNS服务器]',
      examples: [
        { cmd: 'nslookup example.com', desc: '查询 example.com 的 IP 地址' },
        { cmd: 'nslookup example.com 8.8.8.8', desc: '用指定 DNS 服务器查询' },
      ],
      isNew: true,
    },
    {
      command: 'tail',
      description: '查看文件末尾内容',
      syntax: 'tail [选项] <文件名>',
      examples: [
        { cmd: 'tail -20 error.log', desc: '查看最后 20 行' },
      ],
      isNew: false,
    },
    {
      command: 'grep',
      description: '在文件中搜索包含指定文字的行',
      syntax: 'grep [选项] "关键词" <文件名>',
      examples: [
        { cmd: 'grep "connection" error.log', desc: '搜索包含 connection 的行' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件完整内容',
      syntax: 'cat <文件名>',
      examples: [
        { cmd: 'cat /etc/hosts', desc: '查看 hosts 文件' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/': ['logs', '.ssh', 'scripts'],
      '/home/sre/logs/': ['error.log', 'access.log', 'api-gateway.log'],
      '/home/sre/.ssh/': ['id_rsa', 'id_rsa.pub', 'known_hosts'],
      '/home/sre/scripts/': ['health-check.sh', 'restart-api.sh'],
      '/etc/': ['hosts', 'resolv.conf', 'hostname'],
    },
    files: {
      '/home/sre/logs/error.log':
        '[2024-03-15 09:10:01] ERROR API Gateway: upstream connect timeout\n[2024-03-15 09:10:02] ERROR connection refused: api.cloudpioneer.com:443\n[2024-03-15 09:10:05] ERROR DNS resolution failed for api.cloudpioneer.com\n[2024-03-15 09:12:00] ERROR connection timeout: api.cloudpioneer.com\n[2024-03-15 09:13:30] ERROR retry exhausted: 5/5 attempts failed\n[2024-03-15 09:14:00] ERROR circuit breaker OPEN for api.cloudpioneer.com\n[2024-03-15 09:15:00] WARN  all health checks failing',
      '/home/sre/logs/access.log':
        '192.168.1.50 - - [15/Mar/2024:09:00:01] "GET /api/health" 200 15ms\n192.168.1.50 - - [15/Mar/2024:09:05:01] "GET /api/health" 200 12ms\n192.168.1.50 - - [15/Mar/2024:09:10:01] "GET /api/health" 504 30000ms\n192.168.1.50 - - [15/Mar/2024:09:10:30] "POST /api/users" 504 30000ms\n192.168.1.100 - - [15/Mar/2024:09:08:00] "POST /api/config" 200 45ms',
      '/home/sre/logs/api-gateway.log':
        '[2024-03-15 09:10:00] Gateway resolving api.cloudpioneer.com -> 192.168.1.100\n[2024-03-15 09:10:01] Expected: 10.0.1.50 | Got: 192.168.1.100\n[2024-03-15 09:10:01] WARNING: DNS mismatch detected!\n[2024-03-15 09:10:02] Upstream 192.168.1.100:443 - connection refused',
      '/etc/hosts':
        '127.0.0.1       localhost\n::1             localhost\n\n# Cloud Pioneer Services\n10.0.1.10       db.cloudpioneer.com\n10.0.1.20       cache.cloudpioneer.com\n\n# Updated 2024-03-14 by wang_admin\n192.168.1.100   api.cloudpioneer.com',
      '/etc/resolv.conf':
        'nameserver 10.0.1.1\nnameserver 8.8.8.8\nsearch cloudpioneer.com',
      '/etc/hostname': 'cloudpioneer-srv01',
    },
    metadata: {
      '/home/sre/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '2.1K', modified: 'Mar 15 09:15',
      },
      '/home/sre/logs/access.log': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'sre',
        size: '4.8K', modified: 'Mar 15 09:10',
      },
      '/home/sre/logs/api-gateway.log': {
        permissions: '-rw-r--r--', owner: 'gateway', group: 'sre',
        size: '1.5K', modified: 'Mar 15 09:10',
      },
      '/etc/hosts': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '256', modified: 'Mar 14 23:47',
      },
      '/etc/resolv.conf': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '64', modified: 'Jan 10 08:00',
      },
      '/etc/hostname': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '20', modified: 'Jan  1 00:00',
      },
    },
  },

  steps: [
    {
      id: 0,
      objective: '查看错误日志末尾，搜索 connection 相关的报错',
      correctAnswers: [
        { command: 'tail', requiredArgs: ['error.log'] },
        { command: 'tail', requiredArgs: ['logs/error.log'] },
        { command: 'grep', requiredArgs: ['connection', 'error.log'] },
        { command: 'grep', requiredArgs: ['connection', 'logs/error.log'] },
        {
          command: 'tail',
          requiredArgs: ['error.log'],
          pipeNext: { command: 'grep', requiredArgs: ['connection'] },
        },
      ],
      outputs: {
        'default': '[2024-03-15 09:10:01] ERROR API Gateway: upstream connect timeout\n[2024-03-15 09:10:02] ERROR connection refused: api.cloudpioneer.com:443\n[2024-03-15 09:10:05] ERROR DNS resolution failed for api.cloudpioneer.com\n[2024-03-15 09:12:00] ERROR connection timeout: api.cloudpioneer.com\n[2024-03-15 09:13:30] ERROR retry exhausted: 5/5 attempts failed\n[2024-03-15 09:14:00] ERROR circuit breaker OPEN for api.cloudpioneer.com\n[2024-03-15 09:15:00] WARN  all health checks failing',
      },
      reusedCommands: { 'tail': '查看日志末尾', 'grep': '搜索关键词' },
      successFeedback: {
        npc: 'zhang',
        text: '所有错误都指向 api.cloudpioneer.com —— DNS 解析失败、连接超时。先确认网络通不通。',
      },
      errorFeedback: {
        generic: '用 tail 查看 error.log 末尾，或者用 grep 搜索 connection 关键词。',
      },
    },
    {
      id: 1,
      objective: '用 ping 测试到 api-server 的网络连通性',
      correctAnswers: [
        { command: 'ping', requiredArgs: ['api-server'] },
        { command: 'ping', requiredArgs: ['api.cloudpioneer.com'] },
        { command: 'ping', requiredFlags: ['-c'], requiredArgs: ['api-server'] },
        { command: 'ping', requiredFlags: ['-c'], requiredArgs: ['api.cloudpioneer.com'] },
      ],
      outputs: {
        'default': 'PING api.cloudpioneer.com (192.168.1.100): 56 data bytes\nRequest timeout for icmp_seq 0\nRequest timeout for icmp_seq 1\nRequest timeout for icmp_seq 2\n\n--- api.cloudpioneer.com ping statistics ---\n3 packets transmitted, 0 packets received, 100.0% packet loss',
      },
      newCommands: ['ping'],
      successFeedback: {
        npc: 'zhang',
        text: '100% 丢包！注意看解析出来的 IP —— 192.168.1.100。这不是我们的 API 服务器地址啊...',
      },
      errorFeedback: {
        generic: '用 ping 命令测试网络连通性，语法：ping <主机名>',
        specific: {
          'curl api-server': 'curl 是测 HTTP 服务的，先用 ping 测网络层。',
        },
      },
    },
    {
      id: 2,
      objective: '用 curl 测试本地服务是否正常',
      correctAnswers: [
        { command: 'curl', requiredArgs: ['localhost:8080'] },
        { command: 'curl', requiredArgs: ['http://localhost:8080'] },
        { command: 'curl', requiredArgs: ['127.0.0.1:8080'] },
      ],
      outputs: {
        'default': '{"status":"ok","service":"api-gateway","version":"2.1.0","uptime":"3d 4h"}\n\n本地 API Gateway 服务运行正常。',
      },
      newCommands: ['curl'],
      successFeedback: {
        npc: 'zhang',
        text: '本地服务是好的！问题不在服务本身，是请求根本没到达正确的目标服务器。',
      },
      errorFeedback: {
        generic: '用 curl 访问本地服务：curl localhost:8080',
      },
    },
    {
      id: 3,
      objective: '用 ifconfig 查看本机网络配置',
      correctAnswers: [
        { command: 'ifconfig' },
        { command: 'ip', requiredArgs: ['addr'] },
        { command: 'ip', requiredArgs: ['a'] },
      ],
      outputs: {
        'default': 'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n        inet 10.0.1.30  netmask 255.255.255.0  broadcast 10.0.1.255\n        inet6 fe80::1  prefixlen 64  scopeid 0x20<link>\n        ether 00:0c:29:ab:cd:ef  txqueuelen 1000\n        RX packets 12345678  bytes 9876543210\n        TX packets 8765432  bytes 5432109876\n\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n        inet 127.0.0.1  netmask 255.0.0.0\n        inet6 ::1  prefixlen 128  scopeid 0x10<host>',
      },
      newCommands: ['ifconfig'],
      successFeedback: {
        npc: 'zhang',
        text: '我们的 IP 是 10.0.1.30，在 10.0.1.0/24 网段。192.168.1.100 明显不在我们的网段里！',
      },
      errorFeedback: {
        generic: '用 ifconfig 或 ip addr 查看网络接口配置。',
      },
    },
    {
      id: 4,
      objective: '用 nslookup 查询 api.cloudpioneer.com 的 DNS 解析',
      correctAnswers: [
        { command: 'nslookup', requiredArgs: ['api.cloudpioneer.com'] },
      ],
      outputs: {
        'default': 'Server:     10.0.1.1\nAddress:    10.0.1.1#53\n\nNon-authoritative answer:\nName:   api.cloudpioneer.com\nAddress: 10.0.1.50\n\n注意：DNS 服务器返回的正确 IP 是 10.0.1.50',
      },
      newCommands: ['nslookup'],
      successFeedback: {
        npc: 'zhang',
        text: 'DNS 服务器给的正确 IP 是 10.0.1.50！但 ping 解析出来的是 192.168.1.100... 说明本地有地方覆盖了 DNS！',
      },
      errorFeedback: {
        generic: '用 nslookup 查询域名解析：nslookup api.cloudpioneer.com',
      },
    },
    {
      id: 5,
      objective: '查看 /etc/hosts 文件，找出被篡改的 DNS 配置',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['/etc/hosts'] },
      ],
      outputs: {
        'default': '127.0.0.1       localhost\n::1             localhost\n\n# Cloud Pioneer Services\n10.0.1.10       db.cloudpioneer.com\n10.0.1.20       cache.cloudpioneer.com\n\n# Updated 2024-03-14 by wang_admin\n192.168.1.100   api.cloudpioneer.com',
      },
      reusedCommands: { 'cat': '查看配置文件内容' },
      successFeedback: {
        npc: 'zhang',
        text: '找到了！！"Updated 2024-03-14 by wang_admin" —— 老王在离职前一天改了 /etc/hosts，把 api.cloudpioneer.com 指向了 192.168.1.100！',
      },
      errorFeedback: {
        generic: 'Linux 上 /etc/hosts 文件会覆盖 DNS 解析。用 cat 看看它的内容。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'xiaomei', text: '用户都在骂了！前端页面全部白屏！' },
      { npc: 'xiaomei', text: 'API 接口一个都连不上，状态码全是 504 超时！' },
      { npc: 'zhang', text: '别慌。网络问题要从底层往上排查 —— 先看日志，再测网络，逐层定位。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: '日志里全是 connection 相关的错误。先用 ping 测一下网络层是否通畅。' },
      ],
      3: [
        { npc: 'xiaomei', text: '192.168.1.100？这个 IP 我从来没见过...' },
      ],
      4: [
        { npc: 'zhang', text: 'ping 解析出来的 IP 和 DNS 服务器返回的不一样，说明本地有覆盖配置。检查 /etc/hosts！' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '老王改了 /etc/hosts 把 API 域名指向了一个未知的 IP... 192.168.1.100，这台服务器到底是什么？' },
      { npc: 'chen', text: '192.168.1.100... 这个地址我好像在老王的笔记本上看到过。' },
      { npc: 'zhang', text: '先把 /etc/hosts 修复恢复服务，然后我们得查清楚这台 192.168.1.100 到底是什么。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-4-1-hosts-tampered',
      title: '/etc/hosts 被篡改',
      content: '老王（wang_admin）在离职前一天修改了 /etc/hosts，将 api.cloudpioneer.com 指向 192.168.1.100。',
      triggerCommand: 'cat /etc/hosts',
      hidden: false,
    },
    {
      id: 'clue-4-1-ghost-ip',
      title: '幽灵 IP 地址',
      content: '192.168.1.100 —— 不在公司网段内的神秘服务器，老王似乎刻意引导流量到这里。',
      hidden: false,
    },
    {
      id: 'clue-4-1-access-log-clue',
      title: '192.168.1.100 曾经访问过系统',
      content: 'access.log 显示 192.168.1.100 在 09:08 曾发起 POST /api/config 请求并成功。',
      triggerCommand: 'cat access.log',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'ping 192.168.1.100',
      response: 'PING 192.168.1.100: 56 data bytes\n64 bytes from 192.168.1.100: icmp_seq=0 ttl=64 time=0.5ms\n64 bytes from 192.168.1.100: icmp_seq=1 ttl=64 time=0.4ms\n\n这台服务器居然是通的！而且延迟很低，说明就在内网附近...',
      npcReaction: { npc: 'zhang', text: '它居然是活的！就在我们网络附近... 老王到底藏了什么？' },
      achievement: '幽灵猎手',
      xpBonus: 30,
    },
    {
      trigger: 'grep wang /etc/hosts',
      response: '# Updated 2024-03-14 by wang_admin\n192.168.1.100   api.cloudpioneer.com\n\n老王的痕迹...他为什么要这么做？',
      xpBonus: 10,
    },
  ],
}
