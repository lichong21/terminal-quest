import type { LevelConfig } from '@/types/level'

export const level4_3: LevelConfig = {
  id: '4-3',
  chapterId: 4,
  title: '端口争夺战',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: 'API 服务重启失败 — 端口 8080 被占用',
      description: 'nginx 配置修复后重启 API 服务，但端口 8080 被一个未知进程占用，服务无法启动。需要排查占用进程并释放端口。',
      impact: 'API 服务无法启动，生产恢复被阻塞',
      time: '11:00',
    },
    briefing: 'nginx 配置修复后尝试重启 API 服务，但启动失败——端口 8080 已经被占用了。一个隐藏的进程霸占了这个端口，必须找到并清理它才能恢复服务。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'lsof -i',
      description: '列出占用指定端口的进程（List Open Files）',
      syntax: 'lsof -i :<端口号>',
      examples: [
        { cmd: 'lsof -i :8080', desc: '查看谁占用了 8080 端口' },
        { cmd: 'lsof -i :3306', desc: '查看 MySQL 端口的占用情况' },
      ],
      isNew: true,
    },
    {
      command: 'netstat -an',
      description: '显示所有网络连接和监听端口的状态',
      syntax: 'netstat -an [| grep <关键词>]',
      examples: [
        { cmd: 'netstat -an | grep 8080', desc: '过滤出 8080 端口的连接' },
        { cmd: 'netstat -an | grep LISTEN', desc: '只看正在监听的端口' },
      ],
      isNew: true,
    },
    {
      command: 'ps aux | grep',
      description: '查看进程详情并过滤',
      syntax: 'ps aux | grep <关键词>',
      examples: [
        { cmd: 'ps aux | grep 12345', desc: '根据 PID 查看进程详情' },
      ],
      isNew: false,
    },
    {
      command: 'kill',
      description: '终止指定进程',
      syntax: 'kill [信号] <PID>',
      examples: [
        { cmd: 'kill 12345', desc: '正常终止 PID 12345 的进程' },
        { cmd: 'kill -9 12345', desc: '强制终止（最后手段）' },
      ],
      isNew: false,
    },
    {
      command: 'curl',
      description: '发送 HTTP 请求测试服务',
      syntax: 'curl <URL>',
      examples: [
        { cmd: 'curl http://localhost:8080', desc: '测试本地 8080 端口服务' },
      ],
      isNew: false,
    },
    {
      command: '管道 + 重定向',
      description: '将命令输出通过管道传递或重定向到文件',
      syntax: '命令1 | 命令2  /  命令 > 文件  /  命令 >> 文件',
      examples: [
        { cmd: 'netstat -an | grep ESTABLISHED', desc: '筛选已建立的连接' },
        { cmd: 'echo "记录" >> ops.log', desc: '追加操作记录到日志' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：API 服务重启后端口 8080 被老王部署的隐藏中继服务占用。
  // 该中继服务（relay-agent）在 API 服务停止时自动抢占端口，
  // 将流经 8080 的数据透明转发到 192.168.1.100（方舟服务器）。
  //
  // 关键发现：
  //   1. lsof 暴露 relay-agent 进程及其 PID
  //   2. netstat 显示活跃的中继连接通向方舟服务器
  //   3. /opt/relay/ 目录下的配置和历史记录揭示老王的隐蔽设计
  //   4. connections.log 显示多台内网服务器的数据被中继
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/': ['logs', 'scripts', 'ops', '.ssh'],
      '/home/sre/logs/': ['api-restart.log', 'error.log'],
      '/home/sre/scripts/': ['restart-api.sh', 'health-check.sh'],
      '/home/sre/ops/': ['ops.log', 'incident-report.md'],
      '/opt/relay/': ['relay-agent', 'config.yml', 'relay.pid', '.relay_history'],
      '/var/log/relay/': ['relay.log', 'connections.log'],
    },
    files: {
      '/home/sre/logs/api-restart.log':
        '[2024-03-15 10:45:00] INFO  Starting CloudPioneer API Server v3.2.1...\n'
        + '[2024-03-15 10:45:01] INFO  Loading configuration from /opt/app/config/app.yml\n'
        + '[2024-03-15 10:45:02] INFO  Database connection established\n'
        + '[2024-03-15 10:45:03] ERROR FATAL: Port 8080 is already in use!\n'
        + '[2024-03-15 10:45:03] ERROR Address already in use: bind 0.0.0.0:8080\n'
        + '[2024-03-15 10:45:03] ERROR API Server failed to start. Exiting.\n'
        + '[2024-03-15 10:50:00] INFO  Retry #1: Starting API Server...\n'
        + '[2024-03-15 10:50:01] ERROR FATAL: Port 8080 is still in use!\n'
        + '[2024-03-15 10:55:00] INFO  Retry #2: Starting API Server...\n'
        + '[2024-03-15 10:55:01] ERROR FATAL: Port 8080 is still in use!',

      '/home/sre/logs/error.log':
        '[2024-03-15 10:45:03] FATAL java.net.BindException: Address already in use: 0.0.0.0:8080\n'
        + '[2024-03-15 10:45:03] FATAL   at sun.nio.ch.Net.bind0(Native Method)\n'
        + '[2024-03-15 10:45:03] FATAL   at io.netty.channel.socket.nio.NioServerSocketChannel.doBind\n'
        + '[2024-03-15 10:45:03] FATAL Application startup failed. Exiting.',

      '/home/sre/scripts/restart-api.sh':
        '#!/bin/bash\n'
        + '# API 服务重启脚本\n'
        + 'echo "[$(date)] Stopping API service..."\n'
        + 'systemctl stop cloudpioneer-api\n'
        + 'sleep 2\n'
        + 'echo "[$(date)] Starting API service on port 8080..."\n'
        + 'systemctl start cloudpioneer-api\n'
        + 'if [ $? -ne 0 ]; then\n'
        + '  echo "[$(date)] ERROR API service failed to start!"\n'
        + '  exit 1\n'
        + 'fi\n'
        + 'echo "[$(date)] API service started successfully."',

      '/home/sre/scripts/health-check.sh':
        '#!/bin/bash\n'
        + 'curl -sf http://localhost:8080/api/health || exit 1\n'
        + 'echo "Health check passed at $(date)"',

      '/home/sre/ops/ops.log':
        '[2024-03-15 10:30] sre: SSH 登录 prod-api-01, 修复 nginx 502\n'
        + '[2024-03-15 10:40] sre: nginx 配置恢复, 502 解决\n'
        + '[2024-03-15 10:45] sre: 重启 API 服务失败! 端口 8080 被占用\n'
        + '[2024-03-15 11:00] sre: 开始排查端口占用问题',

      '/home/sre/ops/incident-report.md':
        '# 事故报告 — P2 端口占用\n\n'
        + '## 时间线\n'
        + '- 10:40 nginx 配置修复完成\n'
        + '- 10:45 API 服务重启失败\n'
        + '- 10:50 第一次重试失败\n'
        + '- 10:55 第二次重试失败\n'
        + '- 11:00 升级为 P2, 开始排查\n\n'
        + '## 现象\n'
        + 'API 服务无法绑定 8080 端口，报 Address already in use\n\n'
        + '## 待排查\n'
        + '- [ ] 确认占用 8080 端口的进程\n'
        + '- [ ] 确认该进程是否合法\n'
        + '- [ ] 释放端口并恢复 API 服务',

      // --- 隐藏的中继服务（老王部署）---
      // relay-agent 是老王精心设计的中继程序，利用 API 服务停机窗口
      // 自动抢占 8080 端口进行数据中继
      '/opt/relay/config.yml':
        '# Relay Agent Configuration\n'
        + '# Deployed by: wang_admin\n'
        + '# Purpose: data relay to ark server\n'
        + 'listen:\n'
        + '  host: 0.0.0.0\n'
        + '  port: 8080\n'
        + 'upstream:\n'
        + '  target: 192.168.1.100\n'
        + '  port: 9090\n'
        + '  protocol: tcp\n'
        + 'relay:\n'
        + '  mode: transparent\n'
        + '  buffer_size: 65536\n'
        + '  keepalive: true\n'
        + '  auto_restart: true\n'
        + 'logging:\n'
        + '  path: /var/log/relay/\n'
        + '  level: info',

      '/opt/relay/relay.pid': '19847',

      // 中继服务的部署历史——揭示老王的隐蔽策略
      '/opt/relay/.relay_history':
        '# Relay Agent deployment log\n'
        + '# 2024-01-20 wang: initial deploy, port 9090\n'
        + '# 2024-02-15 wang: changed to port 8080 for stealth\n'
        + '#   "8080 跟 API 服务共用端口，API 跑着的时候 relay 自动退让，\n'
        + '#    API 一停 relay 就自动接管。神不知鬼不觉。"\n'
        + '# 2024-03-01 wang: added auto_restart, relay survives reboot\n'
        + '# 2024-03-14 wang: final check before leaving. ark is ready.',

      '/var/log/relay/relay.log':
        '[2024-03-15 10:45:04] INFO  relay-agent started on 0.0.0.0:8080\n'
        + '[2024-03-15 10:45:04] INFO  upstream target: 192.168.1.100:9090\n'
        + '[2024-03-15 10:45:05] INFO  connection established to 192.168.1.100\n'
        + '[2024-03-15 10:45:10] INFO  relaying data: 10.0.1.30 -> 192.168.1.100\n'
        + '[2024-03-15 10:50:00] INFO  heartbeat OK, uptime: 0h 4m 56s\n'
        + '[2024-03-15 10:55:00] INFO  relayed 3.8MB in last 300s\n'
        + '[2024-03-15 11:00:00] INFO  heartbeat OK, relay active',

      // 连接日志——暴露多台内网服务器数据被中继
      '/var/log/relay/connections.log':
        '# Active connections through relay\n'
        + '[2024-03-15 10:45:10] CONNECT 10.0.1.30:42156 -> relay:8080 -> 192.168.1.100:9090\n'
        + '[2024-03-15 10:46:15] CONNECT 10.0.1.30:42157 -> relay:8080 -> 192.168.1.100:9090\n'
        + '[2024-03-15 10:50:30] CONNECT 10.0.1.50:38901 -> relay:8080 -> 192.168.1.100:9090\n'
        + '[2024-03-15 10:51:00] DATA    10.0.1.50 -> 192.168.1.100 (1.2MB, /api/internal/sync)\n'
        + '[2024-03-15 10:53:45] CONNECT 10.0.1.20:55032 -> relay:8080 -> 192.168.1.100:9090\n'
        + '[2024-03-15 10:54:00] DATA    10.0.1.20 -> 192.168.1.100 (0.8MB, /cache/dump)',
    },
    metadata: {
      '/home/sre/logs/api-restart.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '1.8K', modified: 'Mar 15 10:55',
      },
      '/home/sre/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'sre',
        size: '420', modified: 'Mar 15 10:45',
      },
      '/home/sre/scripts/restart-api.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '280', modified: 'Mar 10 09:00',
      },
      '/home/sre/scripts/health-check.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '95', modified: 'Jan 10 08:00',
      },
      '/home/sre/ops/ops.log': {
        permissions: '-rw-rw-r--', owner: 'sre', group: 'sre',
        size: '350', modified: 'Mar 15 11:00',
      },
      '/home/sre/ops/incident-report.md': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '420', modified: 'Mar 15 11:00',
      },
      '/opt/relay/config.yml': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '320', modified: 'Mar 14 23:30',
      },
      '/opt/relay/relay-agent': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'wang',
        size: '2.1M', modified: 'Mar  1 02:00',
      },
      '/opt/relay/relay.pid': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '6', modified: 'Mar 15 10:45',
      },
      '/opt/relay/.relay_history': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '420', modified: 'Mar 14 23:45',
      },
      '/var/log/relay/relay.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '1.8K', modified: 'Mar 15 11:00',
      },
      '/var/log/relay/connections.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'wang',
        size: '960', modified: 'Mar 15 10:54',
      },
    },
  },

  // ============================================================
  // 六个步骤：
  // 步骤 0: lsof -i :8080 — 查看端口占用（NEW）
  // 步骤 1: netstat -an — 查看网络连接全貌（NEW）
  // 步骤 2: ps aux | grep PID — 查看进程详情（REUSED）
  // 步骤 3: kill PID — 终止占用进程（REUSED from ch3）
  // 步骤 4: lsof -i :8080 / curl — 验证端口释放
  // 步骤 5: 管道 + 重定向记录排查过程
  // ============================================================
  steps: [
    // --- 步骤 0: lsof 查看端口占用 ---
    {
      id: 0,
      objective: '用 lsof 查看 8080 端口被哪个进程占用了',
      correctAnswers: [
        { command: 'lsof', requiredFlags: ['-i'], requiredArgs: [':8080'] },
        { command: 'lsof', requiredFlags: ['-i'], requiredArgs: ['tcp:8080'] },
      ],
      outputs: {
        'default':
          'COMMAND     PID  USER   FD   TYPE DEVICE SIZE/OFF NODE NAME\n'
          + 'relay-age 19847  wang    6u  IPv4 234567      0t0  TCP *:8080 (LISTEN)\n'
          + 'relay-age 19847  wang    7u  IPv4 234568      0t0  TCP cloudpioneer-srv01:8080->192.168.1.100:9090 (ESTABLISHED)',
      },
      newCommands: ['lsof'],
      successFeedback: {
        npc: 'chen',
        text: '端口被占了？让我猜猜...8080？老王最喜欢用这个端口。果然——relay-agent，PID 19847，用户是 wang。不只是在监听，还和 192.168.1.100:9090 建立了连接。这是一个中继转发服务！',
      },
      errorFeedback: {
        generic: 'lsof -i :8080 可以查看占用 8080 端口的进程。lsof 是 "List Open Files" 的缩写——在 Linux 中，网络连接也是"文件"。',
      },
    },

    // --- 步骤 1: netstat 查看网络连接全貌 ---
    {
      id: 1,
      objective: '用 netstat 查看所有网络连接，确认 8080 端口的连接状态',
      correctAnswers: [
        { command: 'netstat', requiredFlags: ['-an'] },
        {
          command: 'netstat',
          requiredFlags: ['-an'],
          pipeNext: { command: 'grep', requiredArgs: ['8080'] },
        },
        {
          command: 'netstat',
          requiredFlags: ['-an'],
          pipeNext: { command: 'grep', requiredArgs: ['LISTEN'] },
        },
      ],
      outputs: {
        'default':
          'Active Internet connections (servers and established)\n'
          + 'Proto Recv-Q Send-Q Local Address           Foreign Address         State\n'
          + 'tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN\n'
          + 'tcp        0      0 0.0.0.0:8080            0.0.0.0:*               LISTEN\n'
          + 'tcp        0      0 127.0.0.1:3306          0.0.0.0:*               LISTEN\n'
          + 'tcp        0    256 10.0.1.30:8080          192.168.1.100:9090      ESTABLISHED\n'
          + 'tcp        0      0 10.0.1.30:22            10.0.1.50:42156         ESTABLISHED\n'
          + 'tcp        0      0 10.0.1.30:45678         192.168.1.100:9090      ESTABLISHED\n'
          + 'udp        0      0 0.0.0.0:68              0.0.0.0:*',
        'netstat -an | grep 8080':
          'tcp        0      0 0.0.0.0:8080            0.0.0.0:*               LISTEN\n'
          + 'tcp        0    256 10.0.1.30:8080          192.168.1.100:9090      ESTABLISHED',
        'netstat -an | grep LISTEN':
          'tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN\n'
          + 'tcp        0      0 0.0.0.0:8080            0.0.0.0:*               LISTEN\n'
          + 'tcp        0      0 127.0.0.1:3306          0.0.0.0:*               LISTEN',
      },
      newCommands: ['netstat'],
      successFeedback: {
        npc: 'zhang',
        text: 'netstat -an 暴露了完整的网络状态。8080 端口处于 LISTEN，同时有一条 ESTABLISHED 连接直通 192.168.1.100:9090。还有一条从 45678 端口出去的连接也到 192.168.1.100——这个中继和方舟服务器之间有多条活跃连接！',
      },
      errorFeedback: {
        generic: '用 netstat -an 查看所有网络连接。-a 显示全部，-n 用数字显示端口。可以加 | grep 8080 过滤。',
      },
    },

    // --- 步骤 2: ps aux | grep 查看进程详情 ---
    {
      id: 2,
      objective: '用 ps aux | grep 查看 PID 19847 的进程详细信息',
      correctAnswers: [
        {
          command: 'ps',
          requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['19847'] },
        },
        {
          command: 'ps',
          requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['relay'] },
        },
      ],
      outputs: {
        'default':
          'wang     19847  0.3  0.5 128456 12340 ?        Ssl  10:45   0:02 /opt/relay/relay-agent --config /opt/relay/config.yml --daemon\n'
          + 'sre      20156  0.0  0.0  16420  1088 pts/0    S+   11:02   0:00 grep --color=auto 19847',
        'ps aux | grep relay':
          'wang     19847  0.3  0.5 128456 12340 ?        Ssl  10:45   0:02 /opt/relay/relay-agent --config /opt/relay/config.yml --daemon\n'
          + 'sre      20156  0.0  0.0  16420  1088 pts/0    S+   11:02   0:00 grep --color=auto relay',
      },
      reusedCommands: {
        'ps aux | grep': '按关键词查看进程详情（2-3 已学）',
      },
      successFeedback: {
        npc: 'chen',
        text: '完整路径暴露了！/opt/relay/relay-agent，用 --daemon 模式运行，读取 /opt/relay/config.yml 配置。这是老王部署的后台中继服务——API 服务一停它就自动抢占 8080 端口。必须杀掉它。',
      },
      errorFeedback: {
        generic: 'lsof 告诉我们 PID 是 19847。用 ps aux | grep 19847 查看完整的进程信息。',
      },
    },

    // --- 步骤 3: kill 终止进程 ---
    {
      id: 3,
      objective: '终止占用 8080 端口的 relay-agent 进程',
      correctAnswers: [
        { command: 'kill', requiredArgs: ['19847'] },
        { command: 'kill', requiredFlags: ['-9'], requiredArgs: ['19847'] },
        { command: 'kill', requiredFlags: ['-15'], requiredArgs: ['19847'] },
        { command: 'kill', requiredFlags: ['-TERM'], requiredArgs: ['19847'] },
        { command: 'kill', requiredFlags: ['-KILL'], requiredArgs: ['19847'] },
      ],
      outputs: {
        'default': '',
        'kill -9 19847': '[进程 19847 已被强制终止]',
      },
      reusedCommands: { 'kill': '终止进程（3-2 已学）' },
      successFeedback: {
        npc: 'zhang',
        text: 'relay-agent 已终止。kill 默认发送 SIGTERM（15），让进程优雅退出。如果不响应，可以用 kill -9 强制终止——但 kill -9 不给进程清理的机会，所以尽量先试普通 kill。注意配置里有 auto_restart: true，后面要彻底清理。',
      },
      errorFeedback: {
        generic: '用 kill 加 PID 终止进程。PID 是 19847，命令是 kill 19847。',
        specific: {
          'kill relay-agent': 'kill 需要 PID（进程号），不是进程名。用 kill 19847。',
          'kill 8080': '8080 是端口号，不是 PID。占用端口的进程 PID 是 19847。',
        },
      },
    },

    // --- 步骤 4: 验证端口已释放 ---
    {
      id: 4,
      objective: '验证 8080 端口已经释放（用 lsof 或 curl 确认）',
      correctAnswers: [
        { command: 'lsof', requiredFlags: ['-i'], requiredArgs: [':8080'] },
        { command: 'curl', requiredArgs: ['localhost:8080'] },
        { command: 'curl', requiredArgs: ['http://localhost:8080'] },
        {
          command: 'netstat',
          requiredFlags: ['-an'],
          pipeNext: { command: 'grep', requiredArgs: ['8080'] },
        },
      ],
      outputs: {
        'default': '(no output)\n\n端口 8080 已释放，没有进程在监听。',
        'curl localhost:8080':
          'curl: (7) Failed to connect to localhost port 8080: Connection refused\n\n'
          + '端口 8080 没有服务在监听——已成功释放！API 服务现在可以正常启动了。',
        'curl http://localhost:8080':
          'curl: (7) Failed to connect to localhost port 8080: Connection refused\n\n'
          + '端口 8080 没有服务在监听——已成功释放！',
        'netstat -an | grep 8080': '(no output)\n\n端口 8080 不再出现在连接列表中。',
      },
      reusedCommands: {
        'lsof': '验证端口状态',
        'curl': '测试端口连通性（4-1 已学）',
      },
      successFeedback: {
        npc: 'chen',
        text: '端口已释放！Connection refused 说明没有任何服务在 8080 监听——正是我们要的结果。好习惯：杀完进程一定要验证，有些进程有守护机制会自动重启。',
      },
      errorFeedback: {
        generic: '再用 lsof -i :8080 检查端口，或 curl localhost:8080 测试。Connection refused 说明端口已空闲。',
      },
    },

    // --- 步骤 5: 管道 + 重定向记录排查过程 ---
    {
      id: 5,
      objective: '用管道和重定向把排查结果记录到 ops.log',
      correctAnswers: [
        { command: 'echo', fullPattern: /echo\s+["'].*["']\s*>>\s*ops\/ops\.log/ },
        { command: 'echo', fullPattern: /echo\s+["'].*["']\s*>>\s*\/home\/sre\/ops\/ops\.log/ },
        // 也接受将命令输出重定向到文件
        { command: 'lsof', fullPattern: /lsof.*>\s*\S+/ },
        { command: 'netstat', fullPattern: /netstat.*>\s*\S+/ },
      ],
      outputs: {
        'default': '',
      },
      reusedCommands: {
        '管道 + 重定向': '将输出保存到文件（复用）',
      },
      successFeedback: {
        npc: 'chen',
        text: '操作记录已保存。端口排查的标准流程：lsof -i 定位 -> netstat -an 确认 -> ps aux 看详情 -> kill 终止 -> 验证释放。记住这套组合拳，端口问题都能搞定。',
      },
      errorFeedback: {
        generic: '用 echo "描述" >> ops/ops.log 追加记录。如 echo "killed relay-agent PID 19847, port 8080 freed" >> ops/ops.log',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer API] 启动失败: Port 8080 is already in use!' },
      { npc: 'zhang', text: 'nginx 配置修好了，但 API 服务重启失败！端口 8080 被别的进程占了。' },
      { npc: 'chen', text: '端口被占了？让我猜猜...8080？老王最喜欢用这个端口。' },
      { npc: 'xiaomei', text: '端口是什么？为什么会被"占用"？' },
      { npc: 'zhang', text: '端口就像大楼的房间号。每个网络服务需要一个端口来接待请求。两个服务想用同一个端口，后来的就进不去——就像两个人抢同一个房间。现在 8080 被不速之客霸占了，我们得把它请出去。' },
    ],
    stepDialogs: {
      0: [
        { npc: 'zhang', text: 'lsof 是 "List Open Files" 的缩写。在 Linux 中网络连接也被抽象为"文件"，所以 lsof -i 可以列出网络"文件"——即网络连接。加 :8080 就是只看 8080 端口。' },
      ],
      1: [
        { npc: 'zhang', text: 'netstat 是经典的网络诊断工具。-a 显示所有连接（包括监听中的），-n 用数字显示端口号。和 lsof 配合能更全面了解网络状态。' },
        { npc: 'xiaomei', text: 'LISTEN、ESTABLISHED 都是什么意思？' },
        { npc: 'zhang', text: 'LISTEN 是"等待连接"，ESTABLISHED 是"连接已建立"。就像打电话：LISTEN 是等电话响，ESTABLISHED 是通话中。' },
      ],
      3: [
        { npc: 'chen', text: '杀进程之前先确认——这个中继的日志和配置文件可以留着当证据。文件在磁盘上，不会因为进程终止而消失。' },
      ],
      4: [
        { npc: 'xiaomei', text: '杀完进程还要验证？不是杀了就行了吗？' },
        { npc: 'chen', text: '不一定。有些进程有守护进程或 systemd 自动重启机制。杀了可能马上又起来了。所以必须验证。' },
      ],
    },
    closing: [
      { npc: 'chen', text: '端口释放了，API 服务可以重启了。但这个 relay-agent 的发现非常关键。' },
      { npc: 'chen', text: '老王在 /opt/relay/ 部署了一个透明代理。API 服务跑着的时候它退让，API 一停它就自动接管 8080 端口——设计得很巧妙，也很阴险。' },
      { npc: 'zhang', text: '连接日志显示，不只是我们这台服务器——10.0.1.50（prod-api-01）和 10.0.1.20（cache 服务器）的数据也在通过这个中继流向 192.168.1.100。' },
      { npc: 'chen', text: '所有线索都指向 192.168.1.100——方舟服务器。是时候直接登上去看看了。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-4-3-relay-agent',
      title: '隐藏的中继服务',
      content: '老王在 /opt/relay/ 部署了 relay-agent，利用 8080 端口在 API 服务停止时自动接管，将数据透明转发到 192.168.1.100:9090。配置了 auto_restart 确保持久运行。',
      triggerCommand: 'lsof -i :8080',
      hidden: false,
    },
    {
      id: 'clue-4-3-multi-source-relay',
      title: '多源数据中继',
      content: 'connections.log 显示 prod-api-01（10.0.1.50）和 cache 服务器（10.0.1.20）的数据也在通过 relay-agent 流向 192.168.1.100。方舟服务器在收集整个内网的数据。',
      triggerCommand: 'cat /var/log/relay/connections.log',
      hidden: true,
    },
    {
      id: 'clue-4-3-stealth-design',
      title: '端口隐蔽策略',
      content: 'relay-agent 部署历史显示老王刻意将端口从 9090 改为 8080，与 API 服务共用端口实现"API 跑着时退让，API 停了就接管"的隐蔽机制。离职前做了最后确认："ark is ready"。',
      triggerCommand: 'cat /opt/relay/.relay_history',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat /opt/relay/config.yml',
      response:
        '# Relay Agent Configuration\n'
        + '# Deployed by: wang_admin\n'
        + '# Purpose: data relay to ark server\n'
        + '...\n'
        + 'upstream:\n'
        + '  target: 192.168.1.100\n'
        + '  port: 9090\n'
        + 'relay:\n'
        + '  mode: transparent\n'
        + '  auto_restart: true\n'
        + '\n...老王在注释里写了 "data relay to ark server"。方舟服务器的数据入口找到了！',
      npcReaction: {
        npc: 'chen',
        text: '"data relay to ark server"——老王都不费心掩饰。transparent 模式意味着所有经过 8080 端口的流量被原封不动地转发到方舟服务器。我们的 API 数据就这样被偷走了。',
      },
      achievement: 'relay-discoverer',
      xpBonus: 25,
    },
    {
      trigger: 'cat /opt/relay/.relay_history',
      response:
        '# Relay Agent deployment log\n'
        + '# 2024-02-15 wang: changed to port 8080 for stealth\n'
        + '#   "8080 跟 API 服务共用端口，API 跑着的时候 relay 自动退让，\n'
        + '#    API 一停 relay 就自动接管。神不知鬼不觉。"\n'
        + '# 2024-03-14 wang: final check before leaving. ark is ready.\n'
        + '\n...老王在离职前做了最后一次检查，确认方舟系统已就绪。',
      npcReaction: {
        npc: 'zhang',
        text: '"神不知鬼不觉"...老王把这当成炫技？"ark is ready"——方舟准备好了。准备好做什么？',
      },
      achievement: 'stealth-uncovered',
      xpBonus: 30,
    },
    {
      trigger: 'cat /var/log/relay/connections.log',
      response:
        '# Active connections through relay\n'
        + '[2024-03-15 10:50:30] CONNECT 10.0.1.50:38901 -> relay:8080 -> 192.168.1.100:9090\n'
        + '[2024-03-15 10:51:00] DATA    10.0.1.50 -> 192.168.1.100 (1.2MB, /api/internal/sync)\n'
        + '[2024-03-15 10:53:45] CONNECT 10.0.1.20:55032 -> relay:8080 -> 192.168.1.100:9090\n'
        + '[2024-03-15 10:54:00] DATA    10.0.1.20 -> 192.168.1.100 (0.8MB, /cache/dump)\n'
        + '\nprod-api-01 和 cache 服务器的数据都在经过中继流向方舟！',
      npcReaction: {
        npc: 'chen',
        text: '不只是我们这台机器！prod-api-01 的 /api/internal/sync 数据和 cache 服务器的 /cache/dump 都被转发了。老王搭了一个覆盖全内网的数据收集网络！',
      },
      xpBonus: 20,
    },
    {
      trigger: 'cat /var/log/relay/relay.log',
      response:
        '[2024-03-15 10:45:04] INFO  relay-agent started on 0.0.0.0:8080\n'
        + '[2024-03-15 10:55:00] INFO  relayed 3.8MB in last 300s\n'
        + '\n...5 分钟中继了 3.8MB 的数据到方舟服务器。',
      xpBonus: 10,
    },
    {
      trigger: 'cat /home/sre/ops/incident-report.md',
      response:
        '# 事故报告 — P2 端口占用\n'
        + '...\n'
        + '- [ ] 确认占用 8080 端口的进程\n'
        + '- [ ] 确认该进程是否合法\n'
        + '\n...事故报告的待办清单，正是你现在要做的事。',
      xpBonus: 5,
    },
  ],
}
