import type { LevelConfig } from '@/types/level'

export const level6_3: LevelConfig = {
  id: '6-3',
  chapterId: 6,
  title: '批量服务器巡检',
  type: 'standard',

  scene: {
    alert: {
      level: 'P3',
      title: '季度巡检 — 20 台服务器磁盘与 CPU 状态检查',
      description: '季度例行巡检到期，需要检查所有 20 台服务器的磁盘使用率和 CPU 负载。手动逐台 SSH 效率太低，需要编写批量巡检脚本。',
      impact: '巡检延迟可能导致磁盘满或 CPU 过载的服务器未被及时发现',
      time: '14:00',
    },
    briefing: '季度巡检日。20 台服务器要逐一检查磁盘和 CPU。张哥说："以前老王一条 while 循环就搞定了，现在我们也来。"',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/ops',
  },

  skillBriefing: [
    // --- 新命令 ---
    {
      command: 'while read',
      description: '从文件逐行读取并执行操作 —— 批量处理的核心模式',
      syntax: 'while read 变量; do 命令; done < 文件',
      examples: [
        { cmd: 'while read host; do echo $host; done < servers.txt', desc: '逐行读取服务器列表并输出' },
        { cmd: 'while read ip name; do echo "$name: $ip"; done < list.txt', desc: '逐行读取多列数据' },
        { cmd: 'cat servers.txt | while read host; do ping -c 1 $host; done', desc: '用管道方式逐行处理' },
      ],
      isNew: true,
    },
    {
      command: 'ssh（在循环中使用）',
      description: '远程执行命令 —— 不用登录就能在远端执行操作',
      syntax: 'ssh 用户@主机 "远程命令"',
      examples: [
        { cmd: 'ssh sre@web01 "df -h /"', desc: '在 web01 上执行 df -h 查看磁盘' },
        { cmd: 'ssh sre@web01 "top -bn1 | head -5"', desc: '在 web01 上查看 CPU 负载' },
        { cmd: 'ssh sre@web01 "uptime"', desc: '在 web01 上查看运行时间和负载' },
      ],
      isNew: true,
    },
    // --- 复用命令 ---
    {
      command: 'cat',
      description: '查看文件内容（本关用来查看服务器列表）',
      syntax: 'cat <文件>',
      examples: [
        { cmd: 'cat servers.txt', desc: '查看服务器列表' },
      ],
      isNew: false,
    },
    {
      command: 'df -h / top / ps aux',
      description: '磁盘使用率 / CPU 负载 / 进程列表',
      syntax: 'df -h | top -bn1 | ps aux',
      examples: [
        { cmd: 'df -h /', desc: '查看根分区磁盘使用率' },
        { cmd: 'ps aux --sort=-%cpu | head -5', desc: '按 CPU 占用排序的前 5 个进程' },
      ],
      isNew: false,
    },
    {
      command: 'sort / awk / tee',
      description: '排序 / 文本处理 / 同时输出到屏幕和文件',
      syntax: 'sort [选项] | awk \'模式\' | tee 文件',
      examples: [
        { cmd: 'sort -t\'%\' -k1 -rn', desc: '按百分比倒序排列' },
        { cmd: 'awk \'{print $5}\'', desc: '提取第 5 列' },
        { cmd: 'tee report.txt', desc: '输出到屏幕同时写入文件' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统
  // 场景：/home/sre/ops/ 目录，包含服务器列表和巡检模板
  // 服务器列表中隐藏了方舟系统的服务器信息
  // ============================================================
  virtualFS: {
    directories: {
      '/home/sre/ops/': ['servers.txt', 'inspect_template.sh', 'results', 'ark_servers_note.txt'],
      '/home/sre/ops/results/': [],
    },
    files: {
      // 服务器列表 — 20 台服务器，其中包含方舟系统的服务器
      '/home/sre/ops/servers.txt':
        '# CloudPioneer 服务器清单\n'
        + '# 格式: IP 主机名 用途\n'
        + '# 最后更新: 2024-03-15 by chen\n'
        + '10.0.1.1 web01 前端服务器\n'
        + '10.0.1.2 web02 前端服务器\n'
        + '10.0.1.3 web03 前端服务器\n'
        + '10.0.2.1 api01 API网关\n'
        + '10.0.2.2 api02 API网关\n'
        + '10.0.2.3 api03 API网关\n'
        + '10.0.3.1 db01 MySQL主库\n'
        + '10.0.3.2 db02 MySQL从库\n'
        + '10.0.3.3 db03 MySQL从库\n'
        + '10.0.4.1 cache01 Redis主节点\n'
        + '10.0.4.2 cache02 Redis从节点\n'
        + '10.0.5.1 mq01 RabbitMQ节点1\n'
        + '10.0.5.2 mq02 RabbitMQ节点2\n'
        + '10.0.6.1 monitor01 Prometheus监控\n'
        + '10.0.6.2 log01 ELK日志平台\n'
        + '10.0.7.1 build01 CI/CD构建\n'
        + '10.0.7.2 deploy01 部署服务器\n'
        + '10.0.8.1 backup01 备份服务器\n'
        + '10.0.8.2 storage01 对象存储\n'
        + '10.0.9.1 ark-node01 方舟系统节点\n',

      // 方舟服务器备注 — 隐藏线索
      '/home/sre/ops/ark_servers_note.txt':
        '=== 关于 ark-node01 (10.0.9.1) 的备注 ===\n'
        + '录入人: chen\n'
        + '日期: 2024-03-15\n'
        + '\n'
        + '整理服务器清单时发现这台机器。\n'
        + '主机名是 ark-node01，归属不明。\n'
        + '\n'
        + '调查情况:\n'
        + '- 资产系统中无此服务器记录\n'
        + '- IP 段 10.0.9.x 在网络规划中属于"预留"\n'
        + '- 但这台机器确实在线，能 ping 通\n'
        + '- SSH 端口开放，但需要密钥认证\n'
        + '- 主机名包含 "ark"——与老王的方舟系统有关？\n'
        + '\n'
        + '张哥说先别动它，等安全团队评估。\n'
        + '但这台机器在巡检列表中，基本信息可以收集。\n',

      // 巡检模板脚本
      '/home/sre/ops/inspect_template.sh':
        '#!/bin/bash\n'
        + '# 服务器批量巡检模板\n'
        + '# 用法: 配合 servers.txt 使用\n'
        + '#\n'
        + '# 思路:\n'
        + '#   1. 从 servers.txt 逐行读取服务器 IP\n'
        + '#   2. 通过 SSH 远程执行 df -h 和 uptime\n'
        + '#   3. 收集结果到报告文件\n'
        + '#   4. 用 awk 汇总统计\n'
        + '#\n'
        + '# 示例:\n'
        + '#   while read ip name desc; do\n'
        + '#     echo "--- $name ($ip) ---"\n'
        + '#     ssh sre@$ip "df -h / | tail -1"\n'
        + '#     ssh sre@$ip "uptime"\n'
        + '#   done < servers.txt\n',
    },
    metadata: {
      '/home/sre/ops/servers.txt': {
        permissions: '-rw-r--r--', owner: 'chen', group: 'sre',
        size: '680', modified: 'Mar 15 16:00',
      },
      '/home/sre/ops/ark_servers_note.txt': {
        permissions: '-rw-r--r--', owner: 'chen', group: 'sre',
        size: '420', modified: 'Mar 15 16:30',
      },
      '/home/sre/ops/inspect_template.sh': {
        permissions: '-rwxr-xr-x', owner: 'sre', group: 'sre',
        size: '380', modified: 'Mar 18 09:00',
      },
    },
  },

  // ============================================================
  // 五个步骤：批量服务器巡检
  //
  // 步骤 0: cat servers.txt 查看服务器列表     (REUSED)
  // 步骤 1: while read + ssh 远程检查磁盘      (NEW)
  // 步骤 2: 收集 CPU 结果到报告文件             (NEW + REUSED)
  // 步骤 3: awk 汇总磁盘使用率                  (REUSED)
  // 步骤 4: tee 输出最终报告                    (REUSED)
  // ============================================================
  steps: [
    // --- 步骤 0: 查看服务器列表 ---
    {
      id: 0,
      objective: '查看服务器列表 servers.txt，了解要巡检哪些机器',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['servers.txt'] },
        { command: 'cat', requiredArgs: ['/home/sre/ops/servers.txt'] },
      ],
      outputs: {
        'default':
          '# CloudPioneer 服务器清单\n'
          + '# 格式: IP 主机名 用途\n'
          + '# 最后更新: 2024-03-15 by chen\n'
          + '10.0.1.1 web01 前端服务器\n'
          + '10.0.1.2 web02 前端服务器\n'
          + '10.0.1.3 web03 前端服务器\n'
          + '10.0.2.1 api01 API网关\n'
          + '10.0.2.2 api02 API网关\n'
          + '10.0.2.3 api03 API网关\n'
          + '10.0.3.1 db01 MySQL主库\n'
          + '10.0.3.2 db02 MySQL从库\n'
          + '10.0.3.3 db03 MySQL从库\n'
          + '10.0.4.1 cache01 Redis主节点\n'
          + '10.0.4.2 cache02 Redis从节点\n'
          + '10.0.5.1 mq01 RabbitMQ节点1\n'
          + '10.0.5.2 mq02 RabbitMQ节点2\n'
          + '10.0.6.1 monitor01 Prometheus监控\n'
          + '10.0.6.2 log01 ELK日志平台\n'
          + '10.0.7.1 build01 CI/CD构建\n'
          + '10.0.7.2 deploy01 部署服务器\n'
          + '10.0.8.1 backup01 备份服务器\n'
          + '10.0.8.2 storage01 对象存储\n'
          + '10.0.9.1 ark-node01 方舟系统节点',
      },
      reusedCommands: { 'cat': '查看文件内容' },
      successFeedback: {
        npc: 'chen',
        text: '20 台服务器。注意最后一台 ark-node01 (10.0.9.1)——这台机器的归属不明，主机名里带"ark"。我在备注文件里记录了情况。',
      },
      errorFeedback: {
        generic: '用 cat servers.txt 查看服务器清单。',
      },
    },

    // --- 步骤 1: while read + ssh 批量检查磁盘 (NEW) ---
    {
      id: 1,
      objective: '用 while read 循环 + ssh 远程检查每台服务器的磁盘：grep -v "^#" servers.txt | while read ip name desc; do echo "--- $name ---"; ssh sre@$ip "df -h /"; done',
      correctAnswers: [
        // 管道方式
        {
          command: 'grep', requiredFlags: ['-v'], requiredArgs: ['"^#"', 'servers.txt'],
          pipeNext: { command: 'while', fullPattern: /while\s+read\s+\w+.*;\s*do.*ssh.*df.*done/ },
        },
        // 也接受 cat + grep + while 组合
        {
          command: 'cat', requiredArgs: ['servers.txt'],
          pipeNext: { command: 'grep', requiredFlags: ['-v'], requiredArgs: ['"^#"'],
            pipeNext: { command: 'while', fullPattern: /while\s+read.*do.*ssh.*done/ } },
        },
        // 接受重定向方式
        { command: 'while', fullPattern: /while\s+read\s+\w+.*;\s*do.*ssh.*df.*done\s*<\s*servers\.txt/ },
        // 宽松匹配
        { command: 'while', fullPattern: /while\s+read.*do.*ssh.*df.*done/ },
        { command: 'grep', fullPattern: /grep\s+-v.*#.*servers\.txt\s*\|\s*while\s+read/ },
      ],
      outputs: {
        'default':
          '--- web01 ---\n'
          + 'Filesystem      Size  Used Avail Use% Mounted on\n'
          + '/dev/sda1        50G   32G   18G  64% /\n'
          + '--- web02 ---\n'
          + '/dev/sda1        50G   28G   22G  56% /\n'
          + '--- web03 ---\n'
          + '/dev/sda1        50G   35G   15G  70% /\n'
          + '--- api01 ---\n'
          + '/dev/sda1       100G   45G   55G  45% /\n'
          + '--- api02 ---\n'
          + '/dev/sda1       100G   62G   38G  62% /\n'
          + '--- api03 ---\n'
          + '/dev/sda1       100G   78G   22G  78% /\n'
          + '--- db01 ---\n'
          + '/dev/sda1       500G  380G  120G  76% /\n'
          + '--- db02 ---\n'
          + '/dev/sda1       500G  290G  210G  58% /\n'
          + '--- db03 ---\n'
          + '/dev/sda1       500G  310G  190G  62% /\n'
          + '--- cache01 ---\n'
          + '/dev/sda1        50G   12G   38G  24% /\n'
          + '--- cache02 ---\n'
          + '/dev/sda1        50G   10G   40G  20% /\n'
          + '--- mq01 ---\n'
          + '/dev/sda1       100G   45G   55G  45% /\n'
          + '--- mq02 ---\n'
          + '/dev/sda1       100G   38G   62G  38% /\n'
          + '--- monitor01 ---\n'
          + '/dev/sda1       200G  165G   35G  83% /\n'
          + '--- log01 ---\n'
          + '/dev/sda1       500G  425G   75G  85% /\n'
          + '--- build01 ---\n'
          + '/dev/sda1       200G   90G  110G  45% /\n'
          + '--- deploy01 ---\n'
          + '/dev/sda1       100G   52G   48G  52% /\n'
          + '--- backup01 ---\n'
          + '/dev/sda1       1.0T  780G  220G  78% /\n'
          + '--- storage01 ---\n'
          + '/dev/sda1       2.0T  1.2T  800G  60% /\n'
          + '--- ark-node01 ---\n'
          + '/dev/sda1       200G  142G   58G  71% /',
      },
      newCommands: ['while read', 'ssh 远程执行'],
      successFeedback: {
        npc: 'zhang',
        text: '20 台机器一次搞定！注意 log01 磁盘已经 85%，monitor01 也有 83%——这两台要重点关注。还有 ark-node01 用了 71%，200G 的磁盘装了 142G 东西...这台"幽灵服务器"里到底装了什么？',
      },
      errorFeedback: {
        generic: 'while read 的语法：grep -v "^#" servers.txt | while read ip name desc; do echo "--- $name ---"; ssh sre@$ip "df -h /"; done。grep -v "^#" 过滤掉注释行。',
        specific: {
          'ssh sre@web01 "df -h /"': 'SSH 单台没问题，但我们要批量处理 20 台。用 while read 循环从列表里逐行读取。',
        },
      },
    },

    // --- 步骤 2: 收集 CPU 信息到报告 (NEW + REUSED) ---
    {
      id: 2,
      objective: '用类似的 while read 循环收集 CPU 负载并保存到报告：grep -v "^#" servers.txt | while read ip name desc; do echo "$name $(ssh sre@$ip uptime)"; done > results/cpu_report.txt',
      correctAnswers: [
        { command: 'grep', fullPattern: /grep\s+-v.*#.*servers\.txt\s*\|\s*while\s+read.*uptime.*done\s*>\s*results\/cpu_report\.txt/ },
        { command: 'while', fullPattern: /while\s+read.*do.*ssh.*uptime.*done.*>\s*.*report/ },
        // 宽松匹配
        { command: 'grep', fullPattern: /grep.*servers.*while.*ssh.*uptime.*>.*report/ },
        { command: 'while', fullPattern: /while.*read.*ssh.*uptime.*done/ },
      ],
      outputs: {
        'default':
          '(收集中...结果已保存到 results/cpu_report.txt)\n'
          + '\n'
          + '$ cat results/cpu_report.txt\n'
          + 'web01    10:14:01 up 45 days, load average: 1.2, 0.9, 0.8\n'
          + 'web02    10:14:02 up 45 days, load average: 0.8, 0.7, 0.6\n'
          + 'web03    10:14:02 up 45 days, load average: 2.1, 1.8, 1.5\n'
          + 'api01    10:14:03 up 120 days, load average: 3.5, 3.2, 2.8\n'
          + 'api02    10:14:03 up 120 days, load average: 2.8, 2.5, 2.1\n'
          + 'api03    10:14:04 up 90 days, load average: 4.2, 3.8, 3.5\n'
          + 'db01     10:14:04 up 200 days, load average: 1.5, 1.2, 1.0\n'
          + 'db02     10:14:05 up 200 days, load average: 0.6, 0.5, 0.4\n'
          + 'db03     10:14:05 up 200 days, load average: 0.8, 0.7, 0.5\n'
          + 'cache01  10:14:06 up 90 days, load average: 0.3, 0.2, 0.2\n'
          + 'cache02  10:14:06 up 90 days, load average: 0.2, 0.1, 0.1\n'
          + 'mq01     10:14:07 up 60 days, load average: 1.0, 0.8, 0.7\n'
          + 'mq02     10:14:07 up 60 days, load average: 0.7, 0.6, 0.5\n'
          + 'monitor01 10:14:08 up 300 days, load average: 2.5, 2.2, 1.8\n'
          + 'log01    10:14:08 up 300 days, load average: 5.8, 5.2, 4.5\n'
          + 'build01  10:14:09 up 30 days, load average: 0.5, 0.4, 0.3\n'
          + 'deploy01 10:14:09 up 30 days, load average: 0.3, 0.2, 0.2\n'
          + 'backup01 10:14:10 up 365 days, load average: 0.8, 0.6, 0.5\n'
          + 'storage01 10:14:10 up 365 days, load average: 0.4, 0.3, 0.3\n'
          + 'ark-node01 10:14:11 up 180 days, load average: 1.8, 1.5, 1.2',
      },
      reusedCommands: {
        'grep -v': '过滤注释行',
        '>': '重定向到文件',
      },
      successFeedback: {
        npc: 'zhang',
        text: 'log01 负载 5.8！那台 ELK 日志平台负载太高了。api03 也有 4.2。还有 ark-node01 运行了 180 天...它比我们接手这个系统还早就在运行了。',
      },
      errorFeedback: {
        generic: '跟上一步类似，只是把 df -h 换成 uptime，然后把结果重定向到 results/cpu_report.txt。',
      },
    },

    // --- 步骤 3: awk 汇总磁盘使用率 (REUSED) ---
    {
      id: 3,
      objective: '用 awk 从巡检结果中提取磁盘使用率超过 75% 的服务器',
      correctAnswers: [
        // 直接用 awk 处理（灵活匹配）
        { command: 'grep', fullPattern: /grep.*%.*\|\s*awk/ },
        { command: 'awk', fullPattern: /awk.*\$5.*7[05]/ },
        // 也接受 sort 组合
        { command: 'grep', fullPattern: /grep.*7[05]%/ },
        // 宽松匹配 — 只要用了 awk 处理磁盘数据
        { command: 'awk', fullPattern: /awk.*print/ },
      ],
      bonusAnswers: [
        { command: 'sort', fullPattern: /sort\s+-t.*-k.*-rn/ },
      ],
      outputs: {
        'default':
          '=== 磁盘使用率 >75% 的服务器 ===\n'
          + 'log01       85%  (500G 中已用 425G)\n'
          + 'monitor01   83%  (200G 中已用 165G)\n'
          + 'api03       78%  (100G 中已用  78G)\n'
          + 'backup01    78%  (1.0T 中已用 780G)\n'
          + 'db01        76%  (500G 中已用 380G)\n'
          + '\n'
          + '共 5 台服务器磁盘使用率超过 75%，需要关注',
      },
      reusedCommands: {
        'awk': '提取和筛选文本列',
        'sort': '排序结果',
      },
      successFeedback: {
        npc: 'chen',
        text: '5 台服务器磁盘超过 75%。log01 最严重，85% 了。还好我们刚学了日志轮转，可以先对 log01 做清理。',
      },
      errorFeedback: {
        generic: '可以用 awk 提取 df 输出中的使用率列（第 5 列），然后筛选超过 75% 的行。',
      },
    },

    // --- 步骤 4: tee 输出最终巡检报告 (REUSED) ---
    {
      id: 4,
      objective: '用 tee 把汇总结果同时输出到屏幕和报告文件：... | tee results/inspection_report.txt',
      correctAnswers: [
        { command: 'echo', fullPattern: /echo.*\|\s*tee\s+results\/inspection_report\.txt/ },
        { command: 'cat', fullPattern: /cat.*\|\s*tee\s+results\/inspection_report\.txt/ },
        // 宽松匹配 — 只要用了 tee 输出到报告
        { command: 'tee', fullPattern: /tee\s+results\/inspection_report\.txt/ },
        { command: 'tee', fullPattern: /tee\s+.*report/ },
      ],
      bonusAnswers: [
        { command: 'echo', fullPattern: /echo.*>>\s*results\/inspection_report\.txt/ },
      ],
      outputs: {
        'default':
          '=== CloudPioneer 季度服务器巡检报告 ===\n'
          + '日期: 2024-03-20\n'
          + '巡检人: SRE Team\n'
          + '服务器总数: 20\n'
          + '\n'
          + '【磁盘告警】5 台服务器使用率 >75%:\n'
          + '  log01 85% | monitor01 83% | api03 78% | backup01 78% | db01 76%\n'
          + '\n'
          + '【CPU 告警】2 台服务器负载 >4.0:\n'
          + '  log01 5.8 | api03 4.2\n'
          + '\n'
          + '【异常】ark-node01 (10.0.9.1):\n'
          + '  归属不明，运行 180 天，磁盘 71%，负载 1.8\n'
          + '  建议：安全团队介入调查\n'
          + '\n'
          + '(报告已同时保存到 results/inspection_report.txt)',
      },
      reusedCommands: {
        'tee': '同时输出到屏幕和文件',
        'pipes': '管道组合',
      },
      successFeedback: {
        npc: 'zhang',
        text: '完美！20 台服务器的巡检报告一次生成。以前人工巡检要花半天，现在 while read + ssh 几分钟搞定。这就是自动化的力量。',
      },
      errorFeedback: {
        generic: 'tee 命令可以把管道中的数据同时输出到屏幕和文件。用法：命令 | tee 文件名',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '季度巡检日。20 台服务器的磁盘和 CPU 都要查一遍。以前老王用一条 while 循环就能搞定，我们也来学一下。' },
      { npc: 'xiaomei', text: '20 台？一台一台 SSH 上去也太慢了吧...' },
      { npc: 'chen', text: '我整理了一份服务器清单 servers.txt，包含所有 20 台机器的 IP 和用途。还发现了一台奇怪的服务器...' },
      { npc: 'zhang', text: '今天学两个关键技能：while read 循环读取和 SSH 远程执行。掌握了这两个，批量运维就是小菜一碟。' },
    ],
    stepDialogs: {
      0: [
        { npc: 'chen', text: '注意最后一台 ark-node01，IP 是 10.0.9.1。这台机器在资产系统里查不到，但它确实在线。我写了一份备注在 ark_servers_note.txt。' },
      ],
      1: [
        { npc: 'zhang', text: 'while read 是逐行读取文件的经典模式。read 后面的变量名对应每行按空格分割的列：ip 是第一列，name 是第二列，desc 是剩余的所有内容。' },
        { npc: 'zhang', text: 'SSH 远程执行的关键是把命令放在引号里：ssh sre@$ip "df -h /"。这样命令在远端执行，结果返回到本地。' },
      ],
      2: [
        { npc: 'xiaomei', text: 'uptime 输出的 load average 三个数字分别是 1 分钟、5 分钟、15 分钟的平均负载。数字越高说明 CPU 越忙。' },
      ],
      3: [
        { npc: 'zhang', text: 'awk 在这里的作用是提取 df 输出中的使用率百分比（第 5 列），然后筛选超过阈值的。这种"收集-提取-筛选"的模式是运维分析的标准流程。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '巡检报告出来了。while read + ssh 是批量运维的基本功，以后 200 台服务器也是同样的套路。' },
      { npc: 'chen', text: '那台 ark-node01 太可疑了。运行了 180 天，没有在资产系统登记，名字带"ark"...老王的方舟系统还有节点在运行？' },
      { npc: 'xiaomei', text: '142G 的磁盘占用也不少。那里面到底存了什么数据？' },
      { npc: 'zhang', text: '先别急。安全团队会去查的。我们先把手头的运维体系建好——下一步是一行流终极挑战，把这章学的所有命令串起来。' },
      { npc: 'system', text: '[剧情线索更新] 发现方舟系统遗留节点 ark-node01 (10.0.9.1)，运行 180 天，归属不明。已提交安全团队调查。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-6-3-ark-node',
      title: '方舟系统遗留节点',
      content: '在服务器清单中发现一台名为 ark-node01 (10.0.9.1) 的机器，IP 段 10.0.9.x 在网络规划中属于"预留"，资产系统中无此记录。但该服务器在线运行了 180 天（比团队接管系统更早），磁盘占用 142G。主机名中的"ark"直指老王的方舟系统。',
      triggerCommand: 'cat servers.txt',
      hidden: false,
    },
    {
      id: 'clue-6-3-ark-uptime',
      title: 'Ark 节点的运行时间',
      content: 'ark-node01 运行了 180 天，负载 1.8。它不是空闲的——有活跃的工作负载在运行。这台机器可能是方舟系统的核心节点之一，老王离职后它一直在无人维护的状态下自动运行。',
      hidden: false,
    },
    {
      id: 'clue-6-3-ark-investigation',
      title: '方舟节点调查备注',
      content: 'chen 在 ark_servers_note.txt 中记录：SSH 端口开放但需要密钥认证，无法直接登录。张哥指示先不动它，等安全团队评估。但这台机器的存在证实了方舟系统并非只是一堆脚本——它有独立的服务器基础设施。',
      triggerCommand: 'cat ark_servers_note.txt',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat ark_servers_note.txt',
      response:
        '=== 关于 ark-node01 (10.0.9.1) 的备注 ===\n'
        + '资产系统中无此服务器记录...\n'
        + 'IP 段 10.0.9.x 属于"预留"...\n'
        + 'SSH 端口开放，需要密钥认证...\n'
        + '主机名包含 "ark"——与老王的方舟系统有关？',
      npcReaction: {
        npc: 'chen',
        text: '我试过 ssh sre@10.0.9.1 但被拒绝了——需要特定的密钥。这台机器是老王单独配置的，只有他的密钥才能登录。',
      },
      achievement: 'ark-hunter',
      xpBonus: 25,
    },
    {
      trigger: 'ssh sre@10.0.9.1 "ls"',
      response:
        'Permission denied (publickey).\n'
        + '\n'
        + '连接被拒绝：需要方舟系统的 SSH 密钥。',
      npcReaction: {
        npc: 'zhang',
        text: '果然进不去。老王设置了密钥认证，只有他的私钥才能登录。这台机器的秘密恐怕要到方舟系统被完全破解才能揭开。',
      },
      xpBonus: 15,
    },
    {
      trigger: 'ping -c 1 10.0.9.1',
      response:
        'PING 10.0.9.1 (10.0.9.1): 56 data bytes\n'
        + '64 bytes from 10.0.9.1: icmp_seq=0 ttl=64 time=0.5 ms\n'
        + '\n'
        + '--- 10.0.9.1 ping statistics ---\n'
        + '1 packets transmitted, 1 packets received, 0.0% packet loss\n'
        + 'round-trip min/avg/max = 0.5/0.5/0.5 ms',
      npcReaction: {
        npc: 'xiaomei',
        text: '能 ping 通！延迟只有 0.5ms，说明这台服务器就在我们的内网里，物理距离很近。可能就在隔壁机房？',
      },
      xpBonus: 10,
    },
  ],
}
