import type { LevelConfig } from '@/types/level'

export const level4_2: LevelConfig = {
  id: '4-2',
  chapterId: 4,
  title: '远程救火',
  type: 'standard',

  scene: {
    alert: {
      level: 'P1',
      title: '生产服务器配置异常 — 需远程登录修复',
      description: '生产服务器 prod-api-01 的 nginx 配置被错误修改，导致所有 API 请求返回 502。需要 SSH 远程登录修复。',
      impact: '生产 API 全量 502，用户无法访问任何服务',
      time: '10:30',
    },
    briefing: '4-1 定位到 DNS 问题后恢复了本地服务，但 prod-api-01 生产服务器上的 nginx 配置也被改了，必须远程登录去修复。老王留下的 SSH 密钥文件在服务器上，找到它登上去排查。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'ssh -i',
      description: '使用指定的密钥文件通过 SSH 登录远程服务器',
      syntax: 'ssh -i <密钥文件> <用户名>@<主机>',
      examples: [
        { cmd: 'ssh -i key.pem user@server', desc: '用密钥文件登录远程服务器' },
        { cmd: 'ssh -i ~/.ssh/id_rsa root@10.0.1.50', desc: '用指定密钥登录' },
      ],
      isNew: true,
    },
    {
      command: 'scp',
      description: '在本地和远程服务器之间安全复制文件',
      syntax: 'scp [选项] <源> <目标>',
      examples: [
        { cmd: 'scp user@server:/path/file ./local/', desc: '从远程下载文件到本地' },
        { cmd: 'scp -i key.pem ./file user@server:/path/', desc: '用密钥上传文件到远程' },
      ],
      isNew: true,
    },
    {
      command: 'find -name',
      description: '按文件名搜索文件',
      syntax: 'find <路径> -name "模式"',
      examples: [
        { cmd: 'find . -name "*.pem"', desc: '查找所有 .pem 密钥文件' },
      ],
      isNew: false,
    },
    {
      command: 'chmod',
      description: '修改文件权限',
      syntax: 'chmod <权限> <文件名>',
      examples: [
        { cmd: 'chmod 600 key.pem', desc: 'SSH 密钥要求 600 权限' },
      ],
      isNew: false,
    },
    {
      command: 'ls -la',
      description: '查看文件详细信息',
      syntax: 'ls -la [路径]',
      examples: [
        { cmd: 'ls -la .ssh/', desc: '查看 SSH 目录下的文件详情' },
      ],
      isNew: false,
    },
    {
      command: 'ps aux | grep',
      description: '查看进程并过滤',
      syntax: 'ps aux | grep <关键词>',
      examples: [
        { cmd: 'ps aux | grep nginx', desc: '查看 nginx 相关进程' },
      ],
      isNew: false,
    },
    {
      command: 'cat / tail / cp',
      description: '查看、追踪文件内容 / 复制文件',
      syntax: 'cat <文件> / tail -n <行数> <文件> / cp <源> <目标>',
      examples: [
        { cmd: 'cat nginx.conf', desc: '查看配置文件内容' },
        { cmd: 'cp nginx.conf nginx.conf.bak', desc: '备份配置文件' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：本地 SRE 工作站 + 远程 prod-api-01 服务器
  // 本地需要找到 SSH 密钥 → 修复权限 → 登录远程
  // 远程需要排查 nginx 进程 → 查看错误配置 → 用备份恢复
  //
  // 关键路径：
  //   /home/sre/.ssh/         — 现有密钥（不是远程服务器用的）
  //   /home/sre/keys/         — 老王留下的密钥文件
  //   [远程] /etc/nginx/      — nginx 配置（被篡改）
  //   [远程] /var/log/nginx/  — nginx 错误日志
  //   [远程] /home/wang/      — 老王在远程服务器的 bash_history
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/': ['logs', '.ssh', 'keys', 'scripts', 'downloads'],
      '/home/sre/.ssh/': ['id_rsa', 'id_rsa.pub', 'known_hosts', 'config'],
      '/home/sre/keys/': ['prod-api-01.pem', 'README.txt'],
      '/home/sre/logs/': ['error.log'],
      '/home/sre/scripts/': ['deploy.sh'],
      '/home/sre/downloads/': [],
      // 远程服务器文件系统（SSH 登录后可见）
      '/remote/etc/nginx/': ['nginx.conf', 'nginx.conf.bak', 'sites-enabled'],
      '/remote/etc/nginx/sites-enabled/': ['api.conf'],
      '/remote/var/log/nginx/': ['error.log', 'access.log'],
      '/remote/home/wang/': ['.bash_history', '.ssh'],
      '/remote/home/wang/.ssh/': ['authorized_keys'],
      '/remote/opt/app/': ['config', 'logs'],
      '/remote/opt/app/config/': ['app.yml', 'app.yml.bak'],
      '/remote/opt/app/logs/': ['app.log'],
    },
    files: {
      '/home/sre/keys/prod-api-01.pem':
        '-----BEGIN RSA PRIVATE KEY-----\n'
        + 'MIIEpAIBAAKCAQEA7K1bN3GQZV8xTp0r...\n'
        + '[SSH Private Key - prod-api-01]\n'
        + 'Created by: wang_admin\n'
        + 'Date: 2023-10-15\n'
        + '-----END RSA PRIVATE KEY-----',

      '/home/sre/keys/README.txt':
        '=== SSH 密钥说明 ===\n'
        + '文件: prod-api-01.pem\n'
        + '用途: 生产服务器 prod-api-01 (10.0.1.50) 的 SSH 登录密钥\n'
        + '用户: sre@prod-api-01\n'
        + '创建者: 老王 (wang_admin)\n'
        + '创建日期: 2023-10-15\n'
        + '\n'
        + '注意: SSH 密钥文件权限必须为 600，否则 SSH 客户端会拒绝使用。\n'
        + '\n'
        + '备注: 这台服务器上还有老王自己的账号，密钥对不同。\n'
        + '—— 运维组',

      '/home/sre/.ssh/config':
        'Host prod-api-01\n'
        + '  HostName 10.0.1.50\n'
        + '  User sre\n'
        + '  IdentityFile /home/sre/keys/prod-api-01.pem\n'
        + '  StrictHostKeyChecking no',

      '/home/sre/logs/error.log':
        '[2024-03-15 10:20:01] ALERT upstream prod-api-01 returning 502\n'
        + '[2024-03-15 10:20:05] ERROR health check failed: http://10.0.1.50:80 -> 502 Bad Gateway\n'
        + '[2024-03-15 10:25:00] ERROR 15 consecutive health check failures for prod-api-01\n'
        + '[2024-03-15 10:28:00] ALERT escalating to P1: prod-api-01 全量 502',

      // --- 远程服务器文件 ---
      '/remote/etc/nginx/nginx.conf':
        '# nginx.conf — MODIFIED 2024-03-14 by unknown\n'
        + 'user nginx;\n'
        + 'worker_processes auto;\n'
        + 'error_log /var/log/nginx/error.log;\n'
        + '\n'
        + 'events {\n'
        + '    worker_connections 1024;\n'
        + '}\n'
        + '\n'
        + 'http {\n'
        + '    upstream api_backend {\n'
        + '        # BUG: 端口改成了 9999，正确应该是 8080\n'
        + '        server 127.0.0.1:9999;\n'
        + '    }\n'
        + '\n'
        + '    server {\n'
        + '        listen 80;\n'
        + '        server_name api.cloudpioneer.com;\n'
        + '\n'
        + '        location / {\n'
        + '            proxy_pass http://api_backend;\n'
        + '        }\n'
        + '    }\n'
        + '}',

      '/remote/etc/nginx/nginx.conf.bak':
        '# nginx.conf — BACKUP (correct version)\n'
        + '# Last known good: 2024-03-10\n'
        + 'user nginx;\n'
        + 'worker_processes auto;\n'
        + 'error_log /var/log/nginx/error.log;\n'
        + '\n'
        + 'events {\n'
        + '    worker_connections 1024;\n'
        + '}\n'
        + '\n'
        + 'http {\n'
        + '    upstream api_backend {\n'
        + '        server 127.0.0.1:8080;\n'
        + '    }\n'
        + '\n'
        + '    server {\n'
        + '        listen 80;\n'
        + '        server_name api.cloudpioneer.com;\n'
        + '\n'
        + '        location / {\n'
        + '            proxy_pass http://api_backend;\n'
        + '        }\n'
        + '    }\n'
        + '}',

      '/remote/var/log/nginx/error.log':
        '2024/03/15 10:00:01 [error] 1234#0: *5678 connect() failed (111: Connection refused) while connecting to upstream, client: 10.0.1.30, server: api.cloudpioneer.com, upstream: "http://127.0.0.1:9999"\n'
        + '2024/03/15 10:00:02 [error] 1234#0: *5679 connect() failed (111: Connection refused) while connecting to upstream\n'
        + '2024/03/15 10:05:01 [error] 1234#0: *5680 no live upstreams while connecting to upstream\n'
        + '2024/03/15 10:10:00 [error] 1234#0: *5681 connect() failed (111: Connection refused) while connecting to upstream: "http://127.0.0.1:9999"',

      '/remote/var/log/nginx/access.log':
        '10.0.1.30 - - [15/Mar/2024:10:00:01] "GET /api/health" 502 166\n'
        + '10.0.1.30 - - [15/Mar/2024:10:05:01] "GET /api/health" 502 166\n'
        + '10.0.1.30 - - [15/Mar/2024:10:10:01] "GET /api/health" 502 166\n'
        + '192.168.1.100 - - [14/Mar/2024:23:47:15] "POST /api/internal/config" 200 42',

      '/remote/opt/app/config/app.yml':
        '# CloudPioneer API Server\n'
        + 'server:\n'
        + '  port: 8080\n'
        + '  host: 0.0.0.0\n'
        + 'database:\n'
        + '  host: db.cloudpioneer.com\n'
        + '  port: 3306\n'
        + 'logging:\n'
        + '  level: info\n'
        + '  path: /opt/app/logs/',

      '/remote/opt/app/config/app.yml.bak':
        '# CloudPioneer API Server — backup\n'
        + 'server:\n'
        + '  port: 8080\n'
        + '  host: 0.0.0.0\n'
        + 'database:\n'
        + '  host: db.cloudpioneer.com\n'
        + '  port: 3306',

      '/remote/opt/app/logs/app.log':
        '[2024-03-15 10:00:00] INFO  API Server running on port 8080\n'
        + '[2024-03-15 10:00:01] INFO  Health check endpoint ready\n'
        + '[2024-03-15 10:05:00] INFO  Heartbeat OK — uptime: 5d 12h\n'
        + '[2024-03-15 10:10:00] INFO  Heartbeat OK — uptime: 5d 12h\n'
        + '[2024-03-15 10:10:01] WARN  No incoming requests in last 10 minutes (nginx down?)',

      // 老王在远程服务器上的 bash_history — 关键线索
      '/remote/home/wang/.bash_history':
        'sudo vim /etc/nginx/nginx.conf\n'
        + 'sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak\n'
        + 'sudo sed -i "s/8080/9999/" /etc/nginx/nginx.conf\n'
        + 'sudo nginx -t\n'
        + 'sudo systemctl reload nginx\n'
        + 'curl -s http://localhost:80/api/health\n'
        + 'ls /opt/app/config/\n'
        + 'cat /opt/app/config/app.yml\n'
        + 'ping 192.168.1.100\n'
        + 'ssh 192.168.1.100\n'
        + 'scp /opt/app/config/app.yml wang@192.168.1.100:/data/backup/\n'
        + 'echo "nginx port changed to 9999 — redirect to ark"\n'
        + 'history -c',

      '/remote/home/wang/.ssh/authorized_keys':
        '# wang_admin public key\n'
        + 'ssh-rsa AAAAB3NzaC1yc2EAAAA... wang@cloudpioneer\n'
        + '# ark-server auto-deploy key\n'
        + 'ssh-rsa AAAAB3NzaC1yc2EBBBB... deploy@ark-server',
    },
    metadata: {
      '/home/sre/keys/prod-api-01.pem': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '1.7K', modified: 'Oct 15 14:00',
      },
      '/home/sre/keys/README.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '380', modified: 'Oct 15 14:00',
      },
      '/home/sre/.ssh/config': {
        permissions: '-rw-------', owner: 'sre', group: 'sre',
        size: '156', modified: 'Oct 15 15:00',
      },
      '/home/sre/logs/error.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '1.2K', modified: 'Mar 15 10:28',
      },
      '/remote/etc/nginx/nginx.conf': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '420', modified: 'Mar 14 23:47',
      },
      '/remote/etc/nginx/nginx.conf.bak': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '380', modified: 'Mar 10 09:00',
      },
      '/remote/var/log/nginx/error.log': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'nginx',
        size: '8.5K', modified: 'Mar 15 10:10',
      },
      '/remote/var/log/nginx/access.log': {
        permissions: '-rw-r--r--', owner: 'nginx', group: 'nginx',
        size: '12K', modified: 'Mar 15 10:10',
      },
      '/remote/opt/app/config/app.yml': {
        permissions: '-rw-r--r--', owner: 'app', group: 'app',
        size: '210', modified: 'Jan 10 08:00',
      },
      '/remote/opt/app/logs/app.log': {
        permissions: '-rw-r--r--', owner: 'app', group: 'app',
        size: '3.2K', modified: 'Mar 15 10:10',
      },
      '/remote/home/wang/.bash_history': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '520', modified: 'Mar 14 23:55',
      },
      '/remote/home/wang/.ssh/authorized_keys': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '280', modified: 'Nov 25 20:00',
      },
    },
  },

  // ============================================================
  // 六个步骤：
  // 步骤 0: find -name "*.pem" 找到 SSH 密钥
  // 步骤 1: ls -la + chmod 600 修复密钥权限
  // 步骤 2: ssh -i 登录远程服务器
  // 步骤 3: ps aux | grep nginx 检查远程进程
  // 步骤 4: cat nginx.conf + cp 备份恢复配置
  // 步骤 5: scp 下载远程日志到本地分析
  // ============================================================
  steps: [
    // --- 步骤 0: 找到 SSH 密钥文件 ---
    {
      id: 0,
      objective: '搜索本地系统中的 .pem 密钥文件',
      correctAnswers: [
        { command: 'find', requiredArgs: ['.', '-name', '"*.pem"'] },
        { command: 'find', requiredArgs: ['.', '-name', '*.pem'] },
        { command: 'find', requiredArgs: ['/', '-name', '*.pem'] },
        { command: 'find', requiredArgs: ['/home', '-name', '*.pem'] },
        { command: 'find', requiredArgs: ['/home/sre', '-name', '*.pem'] },
      ],
      outputs: {
        'default': './keys/prod-api-01.pem',
      },
      reusedCommands: { 'find -name': '按文件名搜索（2-2 已学）' },
      successFeedback: {
        npc: 'zhang',
        text: '找到了！/home/sre/keys/prod-api-01.pem —— 这就是老王留下的生产服务器密钥。先看看它的权限对不对。',
      },
      errorFeedback: {
        generic: '用 find . -name "*.pem" 搜索密钥文件。PEM 是常见的 SSH 密钥格式。',
      },
    },

    // --- 步骤 1: 修复密钥权限 ---
    {
      id: 1,
      objective: '将密钥文件权限改为 600（SSH 要求密钥权限不能太开放）',
      correctAnswers: [
        { command: 'chmod', requiredArgs: ['600', 'keys/prod-api-01.pem'] },
        { command: 'chmod', requiredArgs: ['600', './keys/prod-api-01.pem'] },
        { command: 'chmod', requiredArgs: ['600', '/home/sre/keys/prod-api-01.pem'] },
        { command: 'chmod', requiredArgs: ['600', 'prod-api-01.pem'] },
      ],
      outputs: {
        'default': '',
      },
      reusedCommands: { 'chmod': '修改文件权限（3-1 已学）' },
      successFeedback: {
        npc: 'zhang',
        text: 'SSH 密钥权限必须是 600（只有 owner 可读写），否则 SSH 会报 "Permissions too open" 拒绝使用。密钥文件的安全性是 SSH 的基石。现在可以登录了！',
      },
      errorFeedback: {
        generic: 'SSH 密钥要求权限为 600。用 chmod 600 修改密钥文件的权限。',
        specific: {
          'chmod 644 prod-api-01.pem': '644 对密钥文件来说太开放了。SSH 要求密钥权限为 600 或更严格。',
          'chmod 777 prod-api-01.pem': '绝对不行！密钥文件权限必须是 600，任何多余的权限都会被 SSH 拒绝。',
        },
      },
    },

    // --- 步骤 2: SSH 登录远程服务器 ---
    {
      id: 2,
      objective: '使用密钥文件 SSH 登录生产服务器 prod-api-01 (10.0.1.50)',
      correctAnswers: [
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['keys/prod-api-01.pem', 'sre@10.0.1.50'] },
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['prod-api-01.pem', 'sre@10.0.1.50'] },
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['/home/sre/keys/prod-api-01.pem', 'sre@10.0.1.50'] },
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['keys/prod-api-01.pem', 'sre@prod-api-01'] },
        // 也接受不指定用户名（使用 config 中的默认配置）
        { command: 'ssh', requiredFlags: ['-i'], requiredArgs: ['prod-api-01.pem'] },
      ],
      outputs: {
        'default':
          'Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-91-generic x86_64)\n'
          + '\n'
          + '  System information as of Fri Mar 15 10:30:00 UTC 2024\n'
          + '\n'
          + '  System load:  0.42              Processes:           142\n'
          + '  Usage of /:   45.2% of 49.12GB  Users logged in:     1\n'
          + '  Memory usage: 68%               IPv4 address for eth0: 10.0.1.50\n'
          + '  Swap usage:   0%\n'
          + '\n'
          + 'Last login: Thu Mar 14 23:47:15 2024 from 192.168.1.100\n'
          + '\n'
          + 'sre@prod-api-01:~$\n'
          + '\n已成功登录远程服务器 prod-api-01 (10.0.1.50)',
      },
      newCommands: ['ssh'],
      successFeedback: {
        npc: 'zhang',
        text: '登上去了！注意看 "Last login" —— 最后一次登录来自 192.168.1.100，就是那个幽灵 IP！时间是昨晚 23:47，和 /etc/hosts 被改的时间一致。赶紧看看 nginx 怎么回事。',
      },
      errorFeedback: {
        generic: '用 ssh -i <密钥文件> <用户>@<主机> 登录。密钥是 keys/prod-api-01.pem，主机是 sre@10.0.1.50。',
        specific: {
          'ssh 10.0.1.50': '需要指定密钥文件。用 ssh -i keys/prod-api-01.pem sre@10.0.1.50。',
          'ssh sre@10.0.1.50': '没指定密钥文件。加上 -i 参数指定密钥：ssh -i keys/prod-api-01.pem sre@10.0.1.50。',
        },
      },
    },

    // --- 步骤 3: 检查远程 nginx 进程 ---
    {
      id: 3,
      objective: '在远程服务器上用 ps aux | grep 查看 nginx 进程状态',
      correctAnswers: [
        {
          command: 'ps',
          requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['nginx'] },
        },
        { command: 'ps', requiredArgs: ['aux'], pipeNext: { command: 'grep', requiredArgs: ['nginx'] } },
      ],
      outputs: {
        'default':
          'root      1234  0.0  0.1  12345  6789 ?  Ss   Mar10   0:00 nginx: master process /usr/sbin/nginx\n'
          + 'nginx     1235  0.0  0.2  13456  7890 ?  S    Mar10   0:15 nginx: worker process\n'
          + 'nginx     1236  0.0  0.2  13456  7890 ?  S    Mar10   0:14 nginx: worker process\n'
          + 'sre       5678  0.0  0.0   6789  1234 pts/0 S+ 10:30  0:00 grep --color=auto nginx',
      },
      reusedCommands: {
        'ps aux': '查看所有进程（2-3 已学）',
        'grep': '过滤（管道）',
      },
      successFeedback: {
        npc: 'zhang',
        text: 'nginx 在跑着，master 进程和 worker 进程都在。问题不是 nginx 挂了，是配置有问题导致 502。看看 nginx 的配置文件。',
      },
      errorFeedback: {
        generic: '用 ps aux | grep nginx 查看 nginx 进程。管道符 | 把 ps 的输出传给 grep 过滤。',
      },
    },

    // --- 步骤 4: 查看并修复 nginx 配置 ---
    {
      id: 4,
      objective: '查看 nginx 配置文件，找到问题后用备份文件覆盖修复',
      correctAnswers: [
        // 先看配置文件
        { command: 'cat', requiredArgs: ['/etc/nginx/nginx.conf'] },
        // 或者直接用备份覆盖
        { command: 'cp', requiredArgs: ['/etc/nginx/nginx.conf.bak', '/etc/nginx/nginx.conf'] },
        { command: 'cp', requiredArgs: ['nginx.conf.bak', 'nginx.conf'] },
      ],
      outputs: {
        'default':
          '# nginx.conf — MODIFIED 2024-03-14 by unknown\n'
          + 'user nginx;\n'
          + 'worker_processes auto;\n'
          + 'error_log /var/log/nginx/error.log;\n'
          + '\n'
          + 'http {\n'
          + '    upstream api_backend {\n'
          + '        # BUG: 端口改成了 9999，正确应该是 8080\n'
          + '        server 127.0.0.1:9999;\n'
          + '    }\n'
          + '    ...\n'
          + '}\n'
          + '\n找到问题了！upstream 端口从 8080 被改成了 9999。用 cp nginx.conf.bak nginx.conf 恢复正确配置。',
        'cp /etc/nginx/nginx.conf.bak /etc/nginx/nginx.conf':
          '配置已从备份恢复。nginx.conf 中的 upstream 端口已从 9999 恢复为 8080。',
      },
      reusedCommands: {
        'cat': '查看文件内容',
        'cp': '复制文件（用备份覆盖错误配置）',
      },
      successFeedback: {
        npc: 'zhang',
        text: '端口被从 8080 改成了 9999！这就是 502 的原因——nginx 把请求转发到 9999 端口，但 API 服务跑在 8080。幸好有备份文件 nginx.conf.bak，cp 覆盖就行了。不过...是谁改的？看看老王在这台服务器上的操作记录。',
      },
      errorFeedback: {
        generic: '先用 cat /etc/nginx/nginx.conf 看看配置，然后用 cp nginx.conf.bak nginx.conf 恢复备份。',
      },
    },

    // --- 步骤 5: SCP 下载远程日志到本地 ---
    {
      id: 5,
      objective: '用 scp 把远程服务器上老王的 .bash_history 下载到本地分析',
      correctAnswers: [
        { command: 'scp', requiredFlags: ['-i'], requiredArgs: ['keys/prod-api-01.pem'] },
        { command: 'scp', requiredFlags: ['-i'] },
        // 接受各种路径写法
        { command: 'scp', requiredArgs: ['sre@10.0.1.50'] },
        { command: 'scp', requiredArgs: ['sre@prod-api-01'] },
      ],
      outputs: {
        'default':
          '.bash_history                               100%  520     1.2MB/s   00:00\n'
          + '\n文件已下载到本地。\n'
          + '\n=== 老王在 prod-api-01 上的操作记录 ===\n'
          + 'sudo sed -i "s/8080/9999/" /etc/nginx/nginx.conf\n'
          + 'sudo systemctl reload nginx\n'
          + 'ping 192.168.1.100\n'
          + 'ssh 192.168.1.100\n'
          + 'scp /opt/app/config/app.yml wang@192.168.1.100:/data/backup/\n'
          + 'echo "nginx port changed to 9999 — redirect to ark"\n'
          + 'history -c\n'
          + '\n老王用 sed 把 nginx 的端口从 8080 改成了 9999，还把配置文件 scp 到了 192.168.1.100...',
      },
      newCommands: ['scp'],
      successFeedback: {
        npc: 'zhang',
        text: '证据确凿！老王用 sed 改了 nginx 端口，还把应用配置 scp 到了 192.168.1.100——那个幽灵服务器。他在注释里写了 "redirect to ark"... "ark" 是什么？方舟？这台 192.168.1.100 看来不只是一台简单的服务器。',
      },
      errorFeedback: {
        generic: '用 scp 从远程服务器下载文件。格式：scp -i <密钥> <用户>@<主机>:<远程路径> <本地路径>',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[CloudPioneer 监控] P1 告警：prod-api-01 全量返回 502 Bad Gateway' },
      { npc: 'zhang', text: '/etc/hosts 的问题修了，但 prod-api-01 还在报 502。问题在远程服务器上，得登上去看。' },
      { npc: 'zhang', text: '生产服务器的密钥在老王留下的 key 文件里，赶紧登上去看看。' },
      { npc: 'xiaomei', text: '我从没 SSH 过生产服务器...会不会搞坏什么？' },
      { npc: 'zhang', text: '别怕，按步骤来。先找密钥，再登录，然后排查。记住——在生产服务器上操作要谨慎，改配置前一定要备份。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: 'SSH 密钥文件必须是 600 权限（只有 owner 能读写）。如果权限太开放，SSH 客户端会直接拒绝使用——这是安全机制。' },
      ],
      2: [
        { npc: 'zhang', text: 'ssh -i 的 -i 是 identity（身份）的意思，指定用哪个密钥文件认证。不用密码，用密钥——这是更安全的登录方式。' },
        { npc: 'xiaomei', text: '所以密钥就像一把钥匙，只有拿着对的钥匙才能开门？' },
        { npc: 'zhang', text: '没错。而且这把钥匙还有配对——服务器上有公钥，你手里有私钥，两个匹配才能登录。' },
      ],
      4: [
        { npc: 'chen', text: '谁改了 nginx 配置？端口从 8080 变成 9999...只有老王的操作记录里能找到答案。' },
      ],
      5: [
        { npc: 'zhang', text: 'scp 是 secure copy（安全复制）。它和 ssh 用同样的加密通道传文件。把远程日志下载到本地仔细分析。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: 'nginx 配置已恢复，502 问题解决了。但老王的 bash_history 暴露了更多信息...' },
      { npc: 'chen', text: '"redirect to ark"——方舟。老王改 nginx 端口不是破坏，是要把流量引向 192.168.1.100 上的某个服务。' },
      { npc: 'zhang', text: '而且他还把 app.yml 配置文件 scp 到了那台服务器。他在那里搭了一套镜像系统？' },
      { npc: 'chen', text: '等一下...他的 authorized_keys 里有一条写着 "deploy@ark-server"。那台 192.168.1.100 就是"方舟服务器"。' },
      { npc: 'zhang', text: '先恢复服务，其他的后面再查。不过这台"方舟"服务器...我们迟早要登上去看看。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-4-2-last-login',
      title: '幽灵 IP 的最后登录',
      content: 'SSH 登录 prod-api-01 时显示 "Last login from 192.168.1.100"，时间与 /etc/hosts 被篡改的时间一致（3月14日 23:47）。说明有人从幽灵服务器远程登录修改了配置。',
      triggerCommand: 'ssh -i',
      hidden: false,
    },
    {
      id: 'clue-4-2-ark-reference',
      title: '方舟（Ark）服务器',
      content: '老王的 bash_history 中出现 "redirect to ark" 注释。authorized_keys 中有 "deploy@ark-server" 的公钥。192.168.1.100 的代号是"方舟"。',
      triggerCommand: 'scp',
      hidden: false,
    },
    {
      id: 'clue-4-2-config-exfil',
      title: '配置文件外传',
      content: '老王用 scp 将 app.yml 配置文件传送到 192.168.1.100:/data/backup/，可能在方舟服务器上搭建了一套镜像系统。',
      hidden: true,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat /remote/home/wang/.ssh/authorized_keys',
      response:
        '# wang_admin public key\n'
        + 'ssh-rsa AAAAB3NzaC1yc2EAAAA... wang@cloudpioneer\n'
        + '# ark-server auto-deploy key\n'
        + 'ssh-rsa AAAAB3NzaC1yc2EBBBB... deploy@ark-server\n'
        + '\n...老王在生产服务器上添加了 ark-server 的自动部署密钥！方舟服务器可以免密登录这台生产机！',
      npcReaction: {
        npc: 'chen',
        text: 'ark-server 有这台生产服务器的免密登录权限？！这意味着方舟服务器可以随时远程操控我们的生产环境！',
      },
      achievement: 'backdoor-hunter',
      xpBonus: 25,
    },
    {
      trigger: 'cat /remote/var/log/nginx/access.log',
      response:
        '10.0.1.30 - - [15/Mar/2024:10:00:01] "GET /api/health" 502 166\n'
        + '...\n'
        + '192.168.1.100 - - [14/Mar/2024:23:47:15] "POST /api/internal/config" 200 42\n'
        + '\n...192.168.1.100 在昨晚 23:47 调用了内部配置接口！',
      npcReaction: {
        npc: 'zhang',
        text: '方舟服务器不只是被动接收数据——它还会主动调用我们的内部 API！POST /api/internal/config...它在远程修改我们的配置！',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat /home/sre/keys/README.txt',
      response:
        '=== SSH 密钥说明 ===\n'
        + '...这台服务器上还有老王自己的账号，密钥对不同。\n'
        + '\n老王在生产服务器上有自己的独立账号...权限管理做得真差。',
      xpBonus: 5,
    },
  ],
}
