import type { LevelConfig } from '@/types/level'

export const level6_1: LevelConfig = {
  id: '6-1',
  chapterId: 6,
  title: '监控脚本',
  type: 'teaching',

  scene: {
    alert: {
      level: 'P3',
      title: '服务健康检查缺失 — 需建立自动化监控',
      description: '老王的脚本被清理后，系统缺少统一的健康检查机制。每次出问题都靠人工巡检，效率极低。需要编写一套自动化监控脚本。',
      impact: '无自动化监控导致故障发现滞后，平均故障响应时间 >30 分钟',
      time: '09:00',
    },
    briefing: '张哥决定重建运维体系。第一步：写一个服务健康检查脚本，替代之前的人工巡检。老王的方舟系统架构文档中有参考设计。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/ops',
  },

  skillBriefing: [
    // --- 新命令 ---
    {
      command: 'Shell 变量 $()',
      description: '用 $() 捕获命令输出存入变量 —— 脚本编程的基础',
      syntax: '变量名=$(命令)',
      examples: [
        { cmd: 'STATUS=$(curl -s http://localhost/health)', desc: '将 curl 结果存入 STATUS 变量' },
        { cmd: 'TODAY=$(date +%Y-%m-%d)', desc: '将当前日期存入 TODAY 变量' },
        { cmd: 'echo $STATUS', desc: '输出变量的值' },
      ],
      isNew: true,
    },
    {
      command: 'if/else/fi',
      description: '条件判断 —— 根据条件执行不同操作',
      syntax: 'if [ 条件 ]; then 命令; else 命令; fi',
      examples: [
        { cmd: 'if [ "$STATUS" = "ok" ]; then echo "正常"; fi', desc: '判断变量是否等于 ok' },
        { cmd: 'if [ $CODE -eq 200 ]; then echo "成功"; else echo "失败"; fi', desc: '判断数值是否等于 200' },
      ],
      isNew: true,
    },
    {
      command: 'for/do/done',
      description: '循环遍历 —— 对列表中每个元素执行相同操作',
      syntax: 'for 变量 in 列表; do 命令; done',
      examples: [
        { cmd: 'for svc in web api db; do echo $svc; done', desc: '遍历三个服务名并逐一输出' },
        { cmd: 'for port in 80 8080 3306; do curl localhost:$port; done', desc: '逐一检查三个端口' },
      ],
      isNew: true,
    },
    {
      command: 'echo -e',
      description: '输出带颜色/格式的文本 —— 让输出更易读',
      syntax: 'echo -e "\\033[颜色码m文本\\033[0m"',
      examples: [
        { cmd: 'echo -e "\\033[32m[OK]\\033[0m 服务正常"', desc: '绿色输出 [OK]' },
        { cmd: 'echo -e "\\033[31m[FAIL]\\033[0m 服务异常"', desc: '红色输出 [FAIL]' },
        { cmd: 'echo -e "\\033[33m[WARN]\\033[0m 注意"', desc: '黄色输出 [WARN]' },
      ],
      isNew: true,
    },
    // --- 复用命令 ---
    {
      command: 'curl',
      description: '发送 HTTP 请求',
      syntax: 'curl [选项] <URL>',
      examples: [
        { cmd: 'curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/health', desc: '只获取 HTTP 状态码' },
      ],
      isNew: false,
    },
    {
      command: 'grep / ps / ping',
      description: '搜索文本 / 查看进程 / 测试网络连通性',
      syntax: 'grep "模式" 文件 | ps aux | ping -c 1 主机',
      examples: [
        { cmd: 'ps aux | grep nginx', desc: '检查 nginx 是否运行' },
        { cmd: 'ping -c 1 192.168.1.1', desc: '发送 1 个 ping 包测试连通性' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：/home/sre/ops/ 目录，包含方舟系统参考文档和监控模板
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/ops/': ['ark_reference', 'scripts', 'healthcheck.sh', 'services.conf'],
      '/home/sre/ops/ark_reference/': ['monitor_design.md', 'service_topology.txt', 'ark_healthcheck_v1.sh'],
      '/home/sre/ops/scripts/': [],
    },
    files: {
      // 老王方舟系统的监控设计参考文档
      '/home/sre/ops/ark_reference/monitor_design.md':
        '# 方舟系统 — 监控子系统设计 v3.2\n'
        + '## 作者: 王工 (wang)\n'
        + '## 最后更新: 2023-10-15\n'
        + '\n'
        + '### 设计原则\n'
        + '1. 每个服务独立健康检查端点 (/health 或 /api/status)\n'
        + '2. 检查结果统一用颜色编码: 绿色=正常, 红色=异常, 黄色=降级\n'
        + '3. 所有结果写入日志，同时输出到终端\n'
        + '4. 使用 Shell 变量存储中间状态，便于后续判断\n'
        + '\n'
        + '### 服务清单\n'
        + '- web-frontend (port 80)    — Nginx 反向代理\n'
        + '- api-gateway (port 8080)   — Spring Boot API\n'
        + '- db-primary (port 3306)    — MySQL 主库\n'
        + '- cache-redis (port 6379)   — Redis 缓存\n'
        + '- mq-rabbit (port 5672)     — RabbitMQ 消息队列\n'
        + '\n'
        + '### 备注\n'
        + '这套设计是我职业生涯最满意的作品之一。\n'
        + '希望后来的人能理解它的价值。\n'
        + '—— W',

      // 老王的初版健康检查脚本 (作为参考)
      '/home/sre/ops/ark_reference/ark_healthcheck_v1.sh':
        '#!/bin/bash\n'
        + '# 方舟系统 健康检查脚本 v1.0\n'
        + '# Author: wang\n'
        + '# 这是早期版本，后来重构过但代码丢了\n'
        + '\n'
        + '# 用法示例：变量捕获 + 条件判断 + 循环\n'
        + 'SERVICES="web api db"\n'
        + 'for svc in $SERVICES; do\n'
        + '  RESULT=$(curl -s http://localhost:8080/health/$svc)\n'
        + '  if [ "$RESULT" = "ok" ]; then\n'
        + '    echo -e "\\033[32m[OK]\\033[0m $svc is healthy"\n'
        + '  else\n'
        + '    echo -e "\\033[31m[FAIL]\\033[0m $svc is down!"\n'
        + '  fi\n'
        + 'done\n'
        + '\n'
        + '# 后来我把这套逻辑集成到了方舟的核心模块里\n'
        + '# 这个脚本只是原型，但思路是对的',

      // 服务拓扑图
      '/home/sre/ops/ark_reference/service_topology.txt':
        '=== CloudPioneer 服务拓扑 ===\n'
        + '\n'
        + '  [用户] --> [Nginx:80] --> [API:8080] --> [MySQL:3306]\n'
        + '                |                |              |\n'
        + '                |                +--> [Redis:6379]\n'
        + '                |                |\n'
        + '                |                +--> [RabbitMQ:5672]\n'
        + '                |\n'
        + '                +--> [静态资源]\n'
        + '\n'
        + '注意: 方舟系统(Ark)的监控层覆盖了所有节点\n'
        + '每个节点的 /health 端点返回 JSON:\n'
        + '  {"status": "ok", "uptime": 12345, "version": "1.2.3"}\n'
        + '  {"status": "error", "message": "connection refused"}\n',

      // 服务配置清单
      '/home/sre/ops/services.conf':
        '# CloudPioneer 服务列表\n'
        + '# 格式: 服务名 端口 健康检查路径\n'
        + 'web-frontend 80 /health\n'
        + 'api-gateway 8080 /api/health\n'
        + 'db-primary 3306 /status\n'
        + 'cache-redis 6379 /ping\n'
        + 'mq-rabbit 5672 /api/healthcheck\n',

      // 空的脚本文件（将在步骤中编写）
      '/home/sre/ops/healthcheck.sh': '',
    },
    metadata: {
      '/home/sre/ops/ark_reference/monitor_design.md': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '680', modified: 'Oct 15 14:00',
      },
      '/home/sre/ops/ark_reference/ark_healthcheck_v1.sh': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '520', modified: 'Aug 20 10:00',
      },
      '/home/sre/ops/ark_reference/service_topology.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '380', modified: 'Sep  5 11:00',
      },
      '/home/sre/ops/services.conf': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '210', modified: 'Mar 20 09:00',
      },
      '/home/sre/ops/healthcheck.sh': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '0', modified: 'Mar 20 09:00',
      },
    },
  },

  // ============================================================
  // 六个步骤：学习 Shell 脚本基础，编写健康检查脚本
  //
  // 步骤 0: 查看老王的参考脚本         — 了解思路
  // 步骤 1: 变量赋值 STATUS=$(命令)     — 学习 $() 语法 (NEW)
  // 步骤 2: if/else 条件判断           — 学习 if/fi (NEW)
  // 步骤 3: for 循环遍历服务           — 学习 for/do/done (NEW)
  // 步骤 4: echo -e 彩色输出           — 学习颜色代码 (NEW)
  // 步骤 5: cat 验证完整脚本           — 验证成果
  // ============================================================
  steps: [
    // --- 步骤 0: 查看老王的参考脚本 ---
    {
      id: 0,
      objective: '先看看老王的方舟健康检查脚本作为参考',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['ark_reference/ark_healthcheck_v1.sh'] },
        { command: 'cat', requiredArgs: ['ark_healthcheck_v1.sh'] },
        { command: 'cat', requiredArgs: ['/home/sre/ops/ark_reference/ark_healthcheck_v1.sh'] },
      ],
      outputs: {
        'default':
          '#!/bin/bash\n'
          + '# 方舟系统 健康检查脚本 v1.0\n'
          + '# Author: wang\n'
          + '# 这是早期版本，后来重构过但代码丢了\n'
          + '\n'
          + '# 用法示例：变量捕获 + 条件判断 + 循环\n'
          + 'SERVICES="web api db"\n'
          + 'for svc in $SERVICES; do\n'
          + '  RESULT=$(curl -s http://localhost:8080/health/$svc)\n'
          + '  if [ "$RESULT" = "ok" ]; then\n'
          + '    echo -e "\\033[32m[OK]\\033[0m $svc is healthy"\n'
          + '  else\n'
          + '    echo -e "\\033[31m[FAIL]\\033[0m $svc is down!"\n'
          + '  fi\n'
          + 'done',
      },
      reusedCommands: { 'cat': '查看文件内容' },
      successFeedback: {
        npc: 'zhang',
        text: '老王这个脚本虽然是原型，但思路非常清晰——变量捕获、条件判断、循环遍历，三个要素组合起来就是一个完整的健康检查。我们照着这个思路来写新的。',
      },
      errorFeedback: {
        generic: '用 cat 看看 ark_reference 目录下老王的脚本，学习一下他的写法。',
      },
    },

    // --- 步骤 1: 学习 $() 变量赋值 (NEW) ---
    {
      id: 1,
      objective: '用 $() 把 curl 的结果存入变量：STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/health)',
      correctAnswers: [
        { command: 'STATUS=$(curl', fullPattern: /STATUS=\$\(curl\s+-s\s+-o\s+\/dev\/null\s+-w\s+.*http_code.*localhost.*\)/ },
        { command: 'STATUS=$(curl', fullPattern: /STATUS=\$\(curl\s+.*localhost.*8080.*health.*\)/ },
      ],
      bonusAnswers: [
        { command: 'RESULT=$(curl', fullPattern: /RESULT=\$\(curl\s+.*localhost.*\)/ },
      ],
      outputs: {
        'default': '(变量 STATUS 已赋值)\n$ echo $STATUS\n200',
      },
      newCommands: ['$()'],
      successFeedback: {
        npc: 'zhang',
        text: '$() 会执行括号里的命令，把输出存到变量里。以后用 $STATUS 就能引用这个值。这是写脚本最基本的技能。',
      },
      errorFeedback: {
        generic: '语法是 变量名=$(命令)。试试 STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/api/health)',
        specific: {
          'curl http://localhost:8080/api/health': 'curl 直接执行只能看到输出，但我们要把输出存起来。用 STATUS=$(...) 把它存到变量里。',
        },
      },
    },

    // --- 步骤 2: 学习 if/else 条件判断 (NEW) ---
    {
      id: 2,
      objective: '用 if 判断状态码：if [ "$STATUS" = "200" ]; then echo "健康"; else echo "异常"; fi',
      correctAnswers: [
        { command: 'if', fullPattern: /if\s+\[\s+.*STATUS.*=.*200.*\];\s*then\s+echo\s+.*;\s*(else\s+echo\s+.*;\s*)?fi/ },
        { command: 'if', fullPattern: /if\s+\[\s+"\$STATUS"\s+(=|==|-eq)\s+"?200"?\s+\]/ },
      ],
      outputs: {
        'default': '健康',
      },
      newCommands: ['if/else/fi'],
      successFeedback: {
        npc: 'xiaomei',
        text: '原来 Shell 的 if 语法是这样的！方括号里写条件，then 后面写要执行的命令，fi 是 if 倒过来写，表示结束。好记！',
      },
      errorFeedback: {
        generic: 'Shell 的 if 语法：if [ "$STATUS" = "200" ]; then echo "健康"; else echo "异常"; fi。注意方括号前后要有空格！',
      },
    },

    // --- 步骤 3: 学习 for 循环 (NEW) ---
    {
      id: 3,
      objective: '用 for 循环遍历服务列表：for svc in web-frontend api-gateway db-primary; do echo "检查 $svc..."; done',
      correctAnswers: [
        { command: 'for', fullPattern: /for\s+\w+\s+in\s+.*;\s*do\s+echo\s+.*;\s*done/ },
        { command: 'for', fullPattern: /for\s+svc\s+in\s+(web-frontend|api-gateway|db-primary)\s+/ },
      ],
      outputs: {
        'default':
          '检查 web-frontend...\n'
          + '检查 api-gateway...\n'
          + '检查 db-primary...',
      },
      newCommands: ['for/do/done'],
      successFeedback: {
        npc: 'zhang',
        text: 'for 循环让你对列表中的每个元素执行相同的操作。in 后面是列表，do/done 之间是循环体。$svc 是循环变量，每次取一个值。',
      },
      errorFeedback: {
        generic: '语法：for svc in web-frontend api-gateway db-primary; do echo "检查 $svc..."; done',
      },
    },

    // --- 步骤 4: 学习 echo -e 彩色输出 (NEW) ---
    {
      id: 4,
      objective: '用 echo -e 输出带颜色的状态：echo -e "\\033[32m[OK]\\033[0m web-frontend is healthy"',
      correctAnswers: [
        { command: 'echo', requiredFlags: ['-e'], fullPattern: /echo\s+-e\s+.*\\033\[3[0-9]m.*\\033\[0m/ },
        { command: 'echo', requiredFlags: ['-e'], fullPattern: /echo\s+-e\s+.*\[OK\].*healthy/ },
      ],
      bonusAnswers: [
        { command: 'echo', requiredFlags: ['-e'], fullPattern: /echo\s+-e\s+.*\[FAIL\].*down/ },
      ],
      outputs: {
        'default': '\x1b[32m[OK]\x1b[0m web-frontend is healthy',
      },
      newCommands: ['echo -e'],
      successFeedback: {
        npc: 'xiaomei',
        text: '哇，绿色的 [OK]！\\033[32m 是绿色，\\033[31m 是红色，\\033[0m 是恢复默认。这样看起来一目了然！',
      },
      errorFeedback: {
        generic: '用 echo -e 启用转义字符。\\033[32m 开始绿色，\\033[0m 恢复默认。试试 echo -e "\\033[32m[OK]\\033[0m web-frontend is healthy"',
      },
    },

    // --- 步骤 5: 验证完整脚本 ---
    {
      id: 5,
      objective: '把完整脚本写入 healthcheck.sh 并用 cat 查看验证',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['healthcheck.sh'] },
        { command: 'cat', requiredArgs: ['/home/sre/ops/healthcheck.sh'] },
      ],
      bonusAnswers: [
        { command: 'echo', fullPattern: /echo\s+.*>\s*healthcheck\.sh/ },
      ],
      outputs: {
        'default':
          '#!/bin/bash\n'
          + '# CloudPioneer 服务健康检查脚本\n'
          + '# 基于方舟系统 v3.2 监控设计\n'
          + '\n'
          + 'echo "=== CloudPioneer 服务健康检查 ==="\n'
          + 'echo "时间: $(date)"\n'
          + 'echo ""\n'
          + '\n'
          + 'for svc in web-frontend api-gateway db-primary cache-redis mq-rabbit; do\n'
          + '  STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/health/$svc)\n'
          + '  if [ "$STATUS" = "200" ]; then\n'
          + '    echo -e "\\033[32m[OK]\\033[0m $svc is healthy (HTTP $STATUS)"\n'
          + '  else\n'
          + '    echo -e "\\033[31m[FAIL]\\033[0m $svc is DOWN (HTTP $STATUS)"\n'
          + '  fi\n'
          + 'done\n'
          + '\n'
          + 'echo ""\n'
          + 'echo "=== 检查完成 ==="',
      },
      reusedCommands: { 'cat': '查看脚本内容验证正确性' },
      successFeedback: {
        npc: 'zhang',
        text: '完美！变量赋值、条件判断、循环遍历、彩色输出，四个元素组合起来就是一个专业的健康检查脚本。老王当年也是从这里起步的。',
      },
      errorFeedback: {
        generic: '用 cat healthcheck.sh 查看脚本内容，验证我们写的是否正确。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '老王的脚本清理完了，但系统也没了自动化监控。我们得从头建一套——这次是正规的、透明的。' },
      { npc: 'xiaomei', text: '从头写监控脚本？我连 Shell 变量都不太会用...' },
      { npc: 'zhang', text: '别怕，一步一步来。老王虽然人有问题，但他在方舟系统里的监控设计确实是一流的。我们可以参考他的架构思路。' },
      { npc: 'chen', text: '我在 ops/ark_reference 目录下找到了老王的方舟监控设计文档和早期脚本。可以当参考。' },
      { npc: 'zhang', text: '好。今天教你们 Shell 脚本四大基础：变量、条件判断、循环、格式化输出。掌握了这些，就能写出专业的运维脚本。' },
    ],
    stepDialogs: {
      0: [
        { npc: 'zhang', text: '先看看老王的早期脚本是怎么写的。虽然是原型，但基本框架值得参考。' },
      ],
      1: [
        { npc: 'zhang', text: '$() 是命令替换语法。它执行括号里的命令，把标准输出捕获到变量里。这是 Shell 脚本最重要的技能之一。' },
        { npc: 'xiaomei', text: '就像把命令的结果"装进一个盒子"，以后可以随时打开用？' },
        { npc: 'zhang', text: '没错。而且 $() 可以嵌套，比 反引号 `` 更清晰。以后都用 $() 这种写法。' },
      ],
      2: [
        { npc: 'zhang', text: '注意 Shell 的 if 语法跟其他语言不一样：方括号 [ ] 前后必须有空格，字符串比较用单个 = 号，数值比较用 -eq/-ne/-gt 这些。' },
      ],
      3: [
        { npc: 'zhang', text: 'for 循环是批量操作的利器。以后检查 20 台服务器也是同样的写法。' },
      ],
      5: [
        { npc: 'chen', text: '对比一下我们的脚本和老王的原型——思路一脉相承，但我们的更规范、更透明。没有藏着掖着的东西。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '第一个运维脚本写好了！变量、条件、循环、格式化输出——这是 Shell 脚本的四大支柱。' },
      { npc: 'xiaomei', text: '看了老王的方舟设计文档...他那句"希望后来的人能理解它的价值"，读起来有点心酸。' },
      { npc: 'chen', text: '不管老王的动机如何，他的技术设计确实很扎实。我们要做的是取其精华，去其糟粕。' },
      { npc: 'zhang', text: '说得好。下一步是日志轮转——我发现老王以前写过一个很优雅的日志管理脚本，虽然被停用了，但思路值得借鉴。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-6-1-ark-monitor-design',
      title: '方舟监控设计思想',
      content: '老王的方舟系统监控设计文档 v3.2 揭示了一套完整的服务监控架构：颜色编码、独立健康端点、日志记录。文档末尾写着"这是我职业生涯最满意的作品之一"。他的技术能力毋庸置疑。',
      triggerCommand: 'cat ark_reference/monitor_design.md',
      hidden: false,
    },
    {
      id: 'clue-6-1-ark-prototype',
      title: '方舟原型脚本',
      content: '老王的早期健康检查脚本使用了 $()、if/else、for 循环的经典组合。他注释说"后来把这套逻辑集成到了方舟核心模块"——方舟系统的监控层可能还有更深的架构。',
      hidden: false,
    },
    {
      id: 'clue-6-1-service-topology',
      title: '服务拓扑与方舟覆盖',
      content: '服务拓扑图显示方舟系统的监控层"覆盖了所有节点"，每个节点都有 /health 端点返回 JSON 格式的状态数据。方舟不只是一个脚本集合，它是一个完整的系统。',
      triggerCommand: 'cat ark_reference/service_topology.txt',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat ark_reference/monitor_design.md',
      response:
        '# 方舟系统 — 监控子系统设计 v3.2\n'
        + '...\n'
        + '这套设计是我职业生涯最满意的作品之一。\n'
        + '希望后来的人能理解它的价值。\n'
        + '—— W',
      npcReaction: {
        npc: 'xiaomei',
        text: '"希望后来的人能理解它的价值"...老王是个复杂的人。技术确实厉害，但做的事情...唉。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'cat services.conf',
      response:
        '# CloudPioneer 服务列表\n'
        + 'web-frontend 80 /health\n'
        + 'api-gateway 8080 /api/health\n'
        + 'db-primary 3306 /status\n'
        + 'cache-redis 6379 /ping\n'
        + 'mq-rabbit 5672 /api/healthcheck',
      npcReaction: {
        npc: 'chen',
        text: '五个核心服务。这个配置文件的格式跟老王方舟系统里的一模一样——他是按方舟的设计来部署的。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'echo -e "\\033[31m[FAIL]\\033[0m all systems down"',
      response: '\x1b[31m[FAIL]\x1b[0m all systems down',
      npcReaction: {
        npc: 'zhang',
        text: '别开玩笑！红色 FAIL 是运维最不想看到的东西。不过你对颜色代码已经很熟了。',
      },
      achievement: 'color-master',
      xpBonus: 20,
    },
  ],
}
