import type { LevelConfig } from '@/types/level'

export const level5_2: LevelConfig = {
  id: '5-2',
  chapterId: 5,
  title: '批量替换大作战',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '域名迁移 — 上千个配置文件需要批量更新',
      description: '公司域名从 old.cloudpioneer.com 迁移到 new.cloudpioneer.io，所有配置文件中的域名引用必须同步更新，否则服务将在 DNS 切换后全面中断。',
      impact: '域名切换窗口 48 小时，届时旧域名将停止解析，未更新的服务将无法连接',
      time: '10:00',
    },
    briefing: '张哥紧急通知：公司域名要从 old.cloudpioneer.com 迁移到 new.cloudpioneer.io。配置文件散落在各处，上千个引用需要批量替换。手动改不现实，必须用命令行批量处理。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/project/config',
  },

  skillBriefing: [
    {
      command: 'sed',
      description: '流编辑器（Stream Editor）—— 强大的文本替换工具，可以在不打开文件的情况下修改内容',
      syntax: 'sed \'s/旧文本/新文本/g\' <文件>',
      examples: [
        { cmd: 'sed \'s/foo/bar/g\' file.txt', desc: '把 file.txt 中所有 foo 替换为 bar（只输出，不改文件）' },
        { cmd: 'sed -i \'s/foo/bar/g\' file.txt', desc: '直接修改文件（-i = in-place）' },
        { cmd: 'sed \'s/old\\.com/new.io/g\' config.yml', desc: '替换域名（. 需要转义）' },
      ],
      isNew: true,
    },
    {
      command: 'find + xargs + sed',
      description: '三剑客组合 —— 批量查找文件并对每个文件执行替换操作',
      syntax: 'find <路径> -name "模式" | xargs sed -i \'s/旧/新/g\'',
      examples: [
        { cmd: 'find . -name "*.conf" | xargs sed -i \'s/old/new/g\'', desc: '找到所有 .conf 文件并批量替换' },
        { cmd: 'find . -type f | xargs sed -i \'s/foo/bar/g\'', desc: '对所有普通文件执行替换' },
      ],
      isNew: true,
    },
    {
      command: 'grep -rl',
      description: '递归搜索并只输出包含匹配内容的文件名（-r 递归，-l 只列文件名）',
      syntax: 'grep -rl "模式" <路径>',
      examples: [
        { cmd: 'grep -rl "old.com" .', desc: '找出当前目录下所有包含 old.com 的文件' },
      ],
      isNew: false,
    },
    {
      command: 'wc -l',
      description: '统计行数',
      syntax: 'wc -l',
      examples: [
        { cmd: 'grep -rl "pattern" . | wc -l', desc: '统计匹配文件的数量' },
      ],
      isNew: false,
    },
    {
      command: 'cat',
      description: '查看文件内容',
      syntax: 'cat <文件>',
      examples: [
        { cmd: 'cat config.yml', desc: '查看配置文件内容' },
      ],
      isNew: false,
    },
    {
      command: 'grep -r',
      description: '递归搜索目录中包含指定内容的行',
      syntax: 'grep -r "模式" <路径>',
      examples: [
        { cmd: 'grep -r "old.com" .', desc: '在当前目录递归搜索包含 old.com 的行' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：项目配置目录下有多种配置文件，全部引用旧域名 old.cloudpioneer.com
  // 有些文件还引用了一个隐藏域名 internal.cloudpioneer.net（老王的线索）
  //
  // 目录结构：
  //   /home/sre/project/config/          — 主配置目录
  //   /home/sre/project/config/nginx/    — Nginx 配置
  //   /home/sre/project/config/app/      — 应用配置
  //   /home/sre/project/config/deploy/   — 部署配置
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/project/config/': ['nginx', 'app', 'deploy', 'backup_domains.log'],
      '/home/sre/project/config/nginx/': ['upstream.conf', 'proxy.conf', 'ssl.conf'],
      '/home/sre/project/config/app/': ['database.yml', 'redis.yml', 'api-gateway.yml', 'mq.yml'],
      '/home/sre/project/config/deploy/': ['docker-compose.yml', 'k8s-ingress.yml', 'env.prod'],
    },

    files: {
      // ---- Nginx 配置 ----
      '/home/sre/project/config/nginx/upstream.conf':
        '# Upstream configuration\n'
        + '# Maintainer: sre-team\n'
        + '# Last updated: 2024-01-10\n'
        + '\n'
        + 'upstream api_backend {\n'
        + '    server api1.old.cloudpioneer.com:8080 weight=3;\n'
        + '    server api2.old.cloudpioneer.com:8080 weight=2;\n'
        + '    server api3.old.cloudpioneer.com:8080 weight=1;\n'
        + '    keepalive 32;\n'
        + '}\n'
        + '\n'
        + 'upstream ws_backend {\n'
        + '    server ws1.old.cloudpioneer.com:9090;\n'
        + '    server ws2.old.cloudpioneer.com:9090;\n'
        + '}',

      '/home/sre/project/config/nginx/proxy.conf':
        '# Proxy settings\n'
        + 'proxy_set_header Host old.cloudpioneer.com;\n'
        + 'proxy_set_header X-Real-IP $remote_addr;\n'
        + 'proxy_set_header X-Forwarded-Host old.cloudpioneer.com;\n'
        + 'proxy_pass http://api_backend;\n'
        + 'proxy_redirect http://old.cloudpioneer.com/ /;',

      '/home/sre/project/config/nginx/ssl.conf':
        '# SSL Configuration\n'
        + 'ssl_certificate     /etc/ssl/certs/old.cloudpioneer.com.pem;\n'
        + 'ssl_certificate_key /etc/ssl/private/old.cloudpioneer.com.key;\n'
        + 'ssl_protocols TLSv1.2 TLSv1.3;\n'
        + 'ssl_ciphers HIGH:!aNULL:!MD5;\n'
        + '# HSTS header\n'
        + 'add_header Strict-Transport-Security "max-age=31536000";',

      // ---- 应用配置 ----
      '/home/sre/project/config/app/database.yml':
        '# Database Configuration\n'
        + 'production:\n'
        + '  adapter: mysql2\n'
        + '  host: db.old.cloudpioneer.com\n'
        + '  port: 3306\n'
        + '  database: cloudpioneer_prod\n'
        + '  username: app_user\n'
        + '  password: <%= ENV["DB_PASSWORD"] %>\n'
        + '  pool: 25\n'
        + '  timeout: 5000',

      '/home/sre/project/config/app/redis.yml':
        '# Redis Configuration\n'
        + 'production:\n'
        + '  host: cache.old.cloudpioneer.com\n'
        + '  port: 6379\n'
        + '  db: 0\n'
        + '  password: <%= ENV["REDIS_PASSWORD"] %>\n'
        + '  timeout: 3',

      '/home/sre/project/config/app/api-gateway.yml':
        '# API Gateway Configuration\n'
        + 'gateway:\n'
        + '  base_url: https://api.old.cloudpioneer.com\n'
        + '  internal_url: http://internal.cloudpioneer.net:8443/gateway\n'
        + '  timeout: 30s\n'
        + '  retry: 3\n'
        + '  cors:\n'
        + '    allowed_origins:\n'
        + '      - https://www.old.cloudpioneer.com\n'
        + '      - https://admin.old.cloudpioneer.com\n'
        + '      - https://internal.cloudpioneer.net',

      '/home/sre/project/config/app/mq.yml':
        '# Message Queue Configuration\n'
        + 'rabbitmq:\n'
        + '  host: mq.old.cloudpioneer.com\n'
        + '  port: 5672\n'
        + '  vhost: /production\n'
        + '  username: mq_user\n'
        + '  heartbeat: 60',

      // ---- 部署配置 ----
      '/home/sre/project/config/deploy/docker-compose.yml':
        '# Docker Compose - Production\n'
        + 'version: "3.8"\n'
        + 'services:\n'
        + '  web:\n'
        + '    image: registry.old.cloudpioneer.com/web:latest\n'
        + '    environment:\n'
        + '      - API_HOST=api.old.cloudpioneer.com\n'
        + '      - CDN_HOST=cdn.old.cloudpioneer.com\n'
        + '    ports:\n'
        + '      - "80:80"\n'
        + '  worker:\n'
        + '    image: registry.old.cloudpioneer.com/worker:latest\n'
        + '    environment:\n'
        + '      - MQ_HOST=mq.old.cloudpioneer.com\n'
        + '      - REPORT_URL=http://internal.cloudpioneer.net:4444/api/status',

      '/home/sre/project/config/deploy/k8s-ingress.yml':
        '# Kubernetes Ingress\n'
        + 'apiVersion: networking.k8s.io/v1\n'
        + 'kind: Ingress\n'
        + 'metadata:\n'
        + '  name: cloudpioneer-ingress\n'
        + '  annotations:\n'
        + '    nginx.ingress.kubernetes.io/ssl-redirect: "true"\n'
        + 'spec:\n'
        + '  tls:\n'
        + '    - hosts:\n'
        + '        - api.old.cloudpioneer.com\n'
        + '        - www.old.cloudpioneer.com\n'
        + '      secretName: cloudpioneer-tls\n'
        + '  rules:\n'
        + '    - host: api.old.cloudpioneer.com\n'
        + '      http:\n'
        + '        paths:\n'
        + '          - path: /\n'
        + '            pathType: Prefix\n'
        + '            backend:\n'
        + '              service:\n'
        + '                name: api-service\n'
        + '                port:\n'
        + '                  number: 8080',

      '/home/sre/project/config/deploy/env.prod':
        '# Production Environment Variables\n'
        + 'APP_DOMAIN=old.cloudpioneer.com\n'
        + 'API_ENDPOINT=https://api.old.cloudpioneer.com/v2\n'
        + 'CDN_URL=https://cdn.old.cloudpioneer.com/assets\n'
        + 'WEBHOOK_URL=https://hooks.old.cloudpioneer.com/notify\n'
        + 'INTERNAL_RELAY=http://internal.cloudpioneer.net:4444\n'
        + 'LOG_LEVEL=info',

      // ---- 线索文件 ----
      '/home/sre/project/config/backup_domains.log':
        '# Domain migration audit log\n'
        + '# Generated by: wang\n'
        + '# Date: 2023-11-28\n'
        + '#\n'
        + '# 以下域名需要迁移:\n'
        + '# old.cloudpioneer.com -> new.cloudpioneer.io (官方迁移)\n'
        + '#\n'
        + '# 注意: internal.cloudpioneer.net 不在迁移范围内\n'
        + '# 这个域名是我个人注册的，指向 203.0.113.42\n'
        + '# 别问为什么。 —— W\n'
        + '#\n'
        + '# P.S. 如果你在看这个文件，说明你已经开始理解这套系统了。\n'
        + '# /opt/legacy/ark/ 里有更多答案。',
    },

    metadata: {
      '/home/sre/project/config/nginx/upstream.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '380', modified: 'Jan 10 14:00',
      },
      '/home/sre/project/config/nginx/proxy.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '240', modified: 'Jan 10 14:00',
      },
      '/home/sre/project/config/nginx/ssl.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '280', modified: 'Jan 10 14:00',
      },
      '/home/sre/project/config/app/database.yml': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '220', modified: 'Dec 20 09:00',
      },
      '/home/sre/project/config/app/redis.yml': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '140', modified: 'Dec 20 09:00',
      },
      '/home/sre/project/config/app/api-gateway.yml': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '310', modified: 'Nov 28 22:00',
      },
      '/home/sre/project/config/app/mq.yml': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '160', modified: 'Dec 20 09:00',
      },
      '/home/sre/project/config/deploy/docker-compose.yml': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '420', modified: 'Jan  5 11:00',
      },
      '/home/sre/project/config/deploy/k8s-ingress.yml': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '520', modified: 'Jan  5 11:00',
      },
      '/home/sre/project/config/deploy/env.prod': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '260', modified: 'Nov 28 23:00',
      },
      '/home/sre/project/config/backup_domains.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '380', modified: 'Nov 28 23:30',
      },
    },
  },

  // ============================================================
  // 六个步骤：
  // 步骤 0: grep -rl 找出所有包含旧域名的文件
  // 步骤 1: grep -rl | wc -l 统计数量
  // 步骤 2: sed 单文件测试替换（不加 -i，只看输出）
  // 步骤 3: find + xargs + sed -i 批量替换
  // 步骤 4: grep -r 验证旧域名已消除
  // 步骤 5: grep -r 验证新域名已生效
  // ============================================================
  steps: [
    // --- 步骤 0: grep -rl 找出包含旧域名的文件 ---
    {
      id: 0,
      objective: '先找出所有包含旧域名 old.cloudpioneer.com 的文件',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['old.cloudpioneer.com', '.'] },
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['old.cloudpioneer.com'] },
        { command: 'grep', fullPattern: /grep\s+-rl\s+['"]?old\.cloudpioneer\.com['"]?\s+\./ },
      ],
      outputs: {
        'default':
          './nginx/upstream.conf\n'
          + './nginx/proxy.conf\n'
          + './nginx/ssl.conf\n'
          + './app/database.yml\n'
          + './app/redis.yml\n'
          + './app/api-gateway.yml\n'
          + './app/mq.yml\n'
          + './deploy/docker-compose.yml\n'
          + './deploy/k8s-ingress.yml\n'
          + './deploy/env.prod',
      },
      reusedCommands: { 'grep -rl': '递归搜索并只列出文件名（-r 递归，-l 只列文件名）' },
      successFeedback: {
        npc: 'zhang',
        text: '10 个文件包含旧域名。Nginx 配置、应用配置、部署配置...几乎全中了。还好我们用命令找，手动翻得翻到猴年马月。',
      },
      errorFeedback: {
        generic: 'grep -rl 可以递归搜索并只输出文件名。-r 是递归，-l 是只列文件名（list files）。试试 grep -rl "old.cloudpioneer.com" .',
      },
    },

    // --- 步骤 1: wc -l 统计数量 ---
    {
      id: 1,
      objective: '统计一共有多少个文件需要修改',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['old.cloudpioneer.com', '.'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } },
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['old.cloudpioneer.com'], pipeNext: { command: 'wc', requiredFlags: ['-l'] } },
        { command: 'grep', fullPattern: /grep\s+-rl\s+['"]?old\.cloudpioneer\.com['"]?\s+\.\s*\|\s*wc\s+-l/ },
      ],
      outputs: {
        'default': '10',
      },
      reusedCommands: { 'wc -l': '统计行数（即文件数量）' },
      successFeedback: {
        npc: 'zhang',
        text: '10 个文件。正式环境远不止这些，但原理一样。先在单个文件上测试 sed 替换，确认没问题再批量操作。',
      },
      errorFeedback: {
        generic: '把上一步的 grep -rl 结果通过管道传给 wc -l 统计行数。试试 grep -rl "old.cloudpioneer.com" . | wc -l',
      },
    },

    // --- 步骤 2: sed 单文件测试（不加 -i） ---
    {
      id: 2,
      objective: '先在 env.prod 上测试 sed 替换效果（不加 -i，只看输出不改文件）',
      correctAnswers: [
        { command: 'sed', fullPattern: /sed\s+'s\/old\.cloudpioneer\.com\/new\.cloudpioneer\.io\/g'\s+.*env\.prod/ },
        { command: 'sed', fullPattern: /sed\s+"s\/old\.cloudpioneer\.com\/new\.cloudpioneer\.io\/g"\s+.*env\.prod/ },
        { command: 'sed', fullPattern: /sed\s+'s\/old\.cloudpioneer\.com\/new\.cloudpioneer\.io\/g'\s+deploy\/env\.prod/ },
      ],
      outputs: {
        'default':
          '# Production Environment Variables\n'
          + 'APP_DOMAIN=new.cloudpioneer.io\n'
          + 'API_ENDPOINT=https://api.new.cloudpioneer.io/v2\n'
          + 'CDN_URL=https://cdn.new.cloudpioneer.io/assets\n'
          + 'WEBHOOK_URL=https://hooks.new.cloudpioneer.io/notify\n'
          + 'INTERNAL_RELAY=http://internal.cloudpioneer.net:4444\n'
          + 'LOG_LEVEL=info',
      },
      newCommands: ['sed'],
      successFeedback: {
        npc: 'zhang',
        text: '看！old.cloudpioneer.com 全部变成 new.cloudpioneer.io 了，但文件本身没变——因为没加 -i。sed 不加 -i 只输出结果，这是安全测试的好习惯。注意 INTERNAL_RELAY 那行没变，因为它用的是 internal.cloudpioneer.net，不是 old.cloudpioneer.com。',
      },
      errorFeedback: {
        generic: 'sed 的替换语法是 sed \'s/旧文本/新文本/g\' 文件。注意不要加 -i，先看效果。试试 sed \'s/old.cloudpioneer.com/new.cloudpioneer.io/g\' deploy/env.prod',
      },
    },

    // --- 步骤 3: find + xargs + sed -i 批量替换 ---
    {
      id: 3,
      objective: '确认没问题后，用 find + xargs + sed -i 批量替换所有配置文件中的旧域名',
      correctAnswers: [
        { command: 'find', fullPattern: /find\s+\.\s+.*-name\s+.*\|\s*xargs\s+sed\s+-i\s+'s\/old\.cloudpioneer\.com\/new\.cloudpioneer\.io\/g'/ },
        { command: 'find', fullPattern: /find\s+\.\s+.*-type\s+f\s*\|\s*xargs\s+sed\s+-i\s+'s\/old\.cloudpioneer\.com\/new\.cloudpioneer\.io\/g'/ },
        // 也接受 grep -rl | xargs sed 的写法
        { command: 'grep', fullPattern: /grep\s+-rl\s+['"]?old\.cloudpioneer\.com['"]?\s+\.\s*\|\s*xargs\s+sed\s+-i\s+'s\/old\.cloudpioneer\.com\/new\.cloudpioneer\.io\/g'/ },
      ],
      outputs: {
        'default':
          '(批量替换完成，共处理 10 个文件)\n'
          + '\n'
          + '已替换:\n'
          + '  nginx/upstream.conf      — 5 处\n'
          + '  nginx/proxy.conf         — 3 处\n'
          + '  nginx/ssl.conf           — 2 处\n'
          + '  app/database.yml         — 1 处\n'
          + '  app/redis.yml            — 1 处\n'
          + '  app/api-gateway.yml      — 3 处\n'
          + '  app/mq.yml               — 1 处\n'
          + '  deploy/docker-compose.yml — 4 处\n'
          + '  deploy/k8s-ingress.yml   — 3 处\n'
          + '  deploy/env.prod          — 4 处\n'
          + '\n'
          + '总计: 27 处替换',
      },
      newCommands: ['find + xargs + sed'],
      successFeedback: {
        npc: 'zhang',
        text: '27 处替换，10 个文件，一条命令搞定！这就是批量操作的威力。现在来验证一下——旧域名应该已经完全消失了。',
      },
      errorFeedback: {
        generic: '用 find 找文件，通过管道传给 xargs，xargs 对每个文件执行 sed -i 替换。试试 find . -type f | xargs sed -i \'s/old.cloudpioneer.com/new.cloudpioneer.io/g\'',
        specific: {
          'sed -i': '单文件 sed -i 只能改一个文件。要批量处理，需要用 find ... | xargs sed -i 的组合。',
        },
      },
    },

    // --- 步骤 4: grep -r 验证旧域名已消除 ---
    {
      id: 4,
      objective: '验证旧域名 old.cloudpioneer.com 是否已经完全消除',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['old.cloudpioneer.com', '.'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['old.cloudpioneer.com'] },
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['old.cloudpioneer.com', '.'] },
        { command: 'grep', fullPattern: /grep\s+-r[nl]?\s+['"]?old\.cloudpioneer\.com['"]?\s+\./ },
      ],
      outputs: {
        'default':
          './backup_domains.log:# old.cloudpioneer.com -> new.cloudpioneer.io (官方迁移)\n'
          + '\n'
          + '(仅在注释文件 backup_domains.log 中残留，属于历史记录，不影响服务)',
      },
      reusedCommands: { 'grep -r': '递归搜索验证替换结果' },
      successFeedback: {
        npc: 'zhang',
        text: '只剩 backup_domains.log 里的注释记录了，那是历史日志不用管。所有配置文件中的旧域名都已清除！现在确认新域名是否正确。',
      },
      errorFeedback: {
        generic: '用 grep -r 在当前目录递归搜索旧域名，确认没有遗漏。试试 grep -r "old.cloudpioneer.com" .',
      },
    },

    // --- 步骤 5: grep -r 验证新域名已生效 ---
    {
      id: 5,
      objective: '确认新域名 new.cloudpioneer.io 已经正确写入所有配置',
      correctAnswers: [
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['new.cloudpioneer.io', '.'] },
        { command: 'grep', requiredFlags: ['-r'], requiredArgs: ['new.cloudpioneer.io'] },
        { command: 'grep', requiredFlags: ['-rl'], requiredArgs: ['new.cloudpioneer.io', '.'] },
        { command: 'grep', fullPattern: /grep\s+-r[nl]?\s+['"]?new\.cloudpioneer\.io['"]?\s+\./ },
      ],
      outputs: {
        'default':
          './nginx/upstream.conf:    server api1.new.cloudpioneer.io:8080 weight=3;\n'
          + './nginx/upstream.conf:    server api2.new.cloudpioneer.io:8080 weight=2;\n'
          + './nginx/upstream.conf:    server api3.new.cloudpioneer.io:8080 weight=1;\n'
          + './nginx/upstream.conf:    server ws1.new.cloudpioneer.io:9090;\n'
          + './nginx/upstream.conf:    server ws2.new.cloudpioneer.io:9090;\n'
          + './nginx/proxy.conf:proxy_set_header Host new.cloudpioneer.io;\n'
          + './nginx/proxy.conf:proxy_set_header X-Forwarded-Host new.cloudpioneer.io;\n'
          + './nginx/proxy.conf:proxy_redirect http://new.cloudpioneer.io/ /;\n'
          + './nginx/ssl.conf:ssl_certificate     /etc/ssl/certs/new.cloudpioneer.io.pem;\n'
          + './nginx/ssl.conf:ssl_certificate_key /etc/ssl/private/new.cloudpioneer.io.key;\n'
          + './app/database.yml:  host: db.new.cloudpioneer.io\n'
          + './app/redis.yml:  host: cache.new.cloudpioneer.io\n'
          + './app/api-gateway.yml:  base_url: https://api.new.cloudpioneer.io\n'
          + './app/api-gateway.yml:      - https://www.new.cloudpioneer.io\n'
          + './app/api-gateway.yml:      - https://admin.new.cloudpioneer.io\n'
          + './app/mq.yml:  host: mq.new.cloudpioneer.io\n'
          + './deploy/docker-compose.yml:    image: registry.new.cloudpioneer.io/web:latest\n'
          + './deploy/docker-compose.yml:      - API_HOST=api.new.cloudpioneer.io\n'
          + './deploy/docker-compose.yml:      - CDN_HOST=cdn.new.cloudpioneer.io\n'
          + './deploy/docker-compose.yml:    image: registry.new.cloudpioneer.io/worker:latest\n'
          + './deploy/docker-compose.yml:      - MQ_HOST=mq.new.cloudpioneer.io\n'
          + './deploy/k8s-ingress.yml:        - api.new.cloudpioneer.io\n'
          + './deploy/k8s-ingress.yml:        - www.new.cloudpioneer.io\n'
          + './deploy/k8s-ingress.yml:    - host: api.new.cloudpioneer.io\n'
          + './deploy/env.prod:APP_DOMAIN=new.cloudpioneer.io\n'
          + './deploy/env.prod:API_ENDPOINT=https://api.new.cloudpioneer.io/v2\n'
          + './deploy/env.prod:CDN_URL=https://cdn.new.cloudpioneer.io/assets\n'
          + './deploy/env.prod:WEBHOOK_URL=https://hooks.new.cloudpioneer.io/notify',
      },
      reusedCommands: { 'grep -r': '递归搜索验证新域名' },
      successFeedback: {
        npc: 'zhang',
        text: '27 处全部替换成功，新域名已生效！但我注意到有些文件里还有一个域名 internal.cloudpioneer.net...这个不在迁移范围内。它是什么？',
      },
      errorFeedback: {
        generic: '用 grep -r 搜索新域名，确认替换正确。试试 grep -r "new.cloudpioneer.io" .',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '紧急任务！公司域名从 old.cloudpioneer.com 迁移到 new.cloudpioneer.io，48 小时后旧域名停止解析。' },
      { npc: 'zhang', text: '这事不能出错，上千个文件，改错一个服务就挂。我们先在这个配置目录练手，掌握批量替换的方法。' },
      { npc: 'xiaomei', text: '上千个文件？手动改不得改到明年？' },
      { npc: 'zhang', text: '所以我们要用 sed——流编辑器。配合 find 和 xargs，一条命令就能批量处理。但原则是：先找、再数、单个测试、批量执行、最后验证。一步都不能少。' },
    ],
    stepDialogs: {
      2: [
        { npc: 'zhang', text: 'sed 是 Linux 三剑客之一（grep 搜索、sed 替换、awk 处理）。s 是 substitute（替换），g 是 global（全局）。不加 -i 就只是"看看效果"，加了 -i 才真正改文件。' },
        { npc: 'zhang', text: '安全操作的核心原则：先不加 -i 预览，确认没问题再加 -i 执行。' },
      ],
      3: [
        { npc: 'zhang', text: 'xargs 是"参数传递器"——它把管道传来的每一行当作参数，喂给后面的命令。find 找到文件 → xargs 拿到文件名 → sed 逐个替换。三个命令通过管道串联，威力翻倍。' },
      ],
      5: [
        { npc: 'chen', text: '等一下...我在 api-gateway.yml 和 docker-compose.yml 里看到了一个奇怪的域名：internal.cloudpioneer.net。这个域名不在公司资产列表里。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '域名替换完美收工。sed 加 find + xargs 的组合，记住了吗？以后批量修改配置都用这一套。' },
      { npc: 'chen', text: '但那个 internal.cloudpioneer.net 的事...我查了一下 WHOIS，这个域名的注册人不是公司，是个人注册的。而且它解析到 203.0.113.42——就是老王那个 relay 服务器的 IP！' },
      { npc: 'xiaomei', text: '又是 203.0.113.42！老王在配置文件里藏了一层暗网！' },
      { npc: 'zhang', text: '看来域名迁移只是表面任务。老王不仅留了脚本，还把这个隐藏域名埋进了正式配置里。我们得继续深挖...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-5-2-hidden-domain',
      title: '隐藏域名 internal.cloudpioneer.net',
      content: '在配置文件中发现了一个不在公司资产列表中的域名 internal.cloudpioneer.net，它出现在 api-gateway.yml、docker-compose.yml 和 env.prod 中。该域名解析到 203.0.113.42——与老王的 relay 服务器是同一个 IP。',
      triggerCommand: 'grep -r "internal.cloudpioneer.net" .',
      hidden: false,
    },
    {
      id: 'clue-5-2-wang-domain-log',
      title: '老王的域名备忘',
      content: 'backup_domains.log 中老王写道："internal.cloudpioneer.net 不在迁移范围内，这个域名是我个人注册的，指向 203.0.113.42。别问为什么。"他还提到 /opt/legacy/ark/ 里有更多答案。',
      triggerCommand: 'cat backup_domains.log',
      hidden: false,
    },
    {
      id: 'clue-5-2-ark-hint',
      title: '/opt/legacy/ark/ 再次出现',
      content: '老王在 backup_domains.log 中再次提到了 /opt/legacy/ark/ 路径，并说"如果你在看这个文件，说明你已经开始理解这套系统了"。这个路径在 5-1 的 old_script_output.log 中也出现过。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat backup_domains.log',
      response:
        '# Domain migration audit log\n'
        + '# Generated by: wang\n'
        + '# Date: 2023-11-28\n'
        + '#\n'
        + '# 以下域名需要迁移:\n'
        + '# old.cloudpioneer.com -> new.cloudpioneer.io (官方迁移)\n'
        + '#\n'
        + '# 注意: internal.cloudpioneer.net 不在迁移范围内\n'
        + '# 这个域名是我个人注册的，指向 203.0.113.42\n'
        + '# 别问为什么。 —— W\n'
        + '#\n'
        + '# P.S. 如果你在看这个文件，说明你已经开始理解这套系统了。\n'
        + '# /opt/legacy/ark/ 里有更多答案。',
      npcReaction: {
        npc: 'chen',
        text: '"这个域名是我个人注册的"...老王用私人域名混进公司配置？这家伙心机太深了。而且他又提到了 /opt/legacy/ark/。',
      },
      achievement: 'domain-detective',
      xpBonus: 25,
    },
    {
      trigger: 'grep -r "internal.cloudpioneer.net" .',
      response:
        './app/api-gateway.yml:  internal_url: http://internal.cloudpioneer.net:8443/gateway\n'
        + './app/api-gateway.yml:      - https://internal.cloudpioneer.net\n'
        + './deploy/docker-compose.yml:      - REPORT_URL=http://internal.cloudpioneer.net:4444/api/status\n'
        + './deploy/env.prod:INTERNAL_RELAY=http://internal.cloudpioneer.net:4444',
      npcReaction: {
        npc: 'zhang',
        text: '4 处引用！API 网关、Docker 配置、环境变量...老王把这个私人域名当作内部中继用了。4444 端口又出现了——和之前 relay 服务器的端口一样。',
      },
      xpBonus: 20,
    },
    {
      trigger: 'sed \'s/internal.cloudpioneer.net/BLOCKED/g\' deploy/env.prod',
      response:
        '# Production Environment Variables\n'
        + 'APP_DOMAIN=new.cloudpioneer.io\n'
        + 'API_ENDPOINT=https://api.new.cloudpioneer.io/v2\n'
        + 'CDN_URL=https://cdn.new.cloudpioneer.io/assets\n'
        + 'WEBHOOK_URL=https://hooks.new.cloudpioneer.io/notify\n'
        + 'INTERNAL_RELAY=http://BLOCKED:4444\n'
        + 'LOG_LEVEL=info',
      npcReaction: {
        npc: 'zhang',
        text: '好想法！但先别急着改——我们需要先搞清楚这个域名在系统里起什么作用，贸然屏蔽可能导致服务异常。先记录下来，后续统一处理。',
      },
      achievement: 'proactive-security',
      xpBonus: 30,
    },
  ],
}
