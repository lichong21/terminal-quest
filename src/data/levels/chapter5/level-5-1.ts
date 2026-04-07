import type { LevelConfig } from '@/types/level'

export const level5_1: LevelConfig = {
  id: '5-1',
  chapterId: 5,
  title: 'CSV 噩梦',
  type: 'teaching',

  scene: {
    alert: {
      level: 'P3',
      title: '数据报表紧急需求 — CSV 格式混乱',
      description: '业务部门催要数据报表，但老王留下的 CSV 文件格式混乱，分隔符不统一、含多余字符，需要清洗后才能使用。',
      impact: '业务部门无法生成季度报表，影响管理层决策',
      time: '09:30',
    },
    briefing: '小美找你帮忙：业务部门要数据报表，但老王脚本产出的 CSV 文件格式一团糟，需要清洗整理。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre/data',
  },

  skillBriefing: [
    {
      command: 'cut',
      description: '按分隔符切割文本，提取指定列 —— 处理结构化数据的利器',
      syntax: 'cut -d <分隔符> -f <列号> <文件>',
      examples: [
        { cmd: 'cut -d\',\' -f1,3 data.csv', desc: '用逗号分隔，提取第 1 和第 3 列' },
        { cmd: 'cut -d\':\' -f2 /etc/passwd', desc: '用冒号分隔，提取第 2 列' },
        { cmd: 'cut -f1-3 data.tsv', desc: '默认 Tab 分隔，提取第 1 到第 3 列' },
      ],
      isNew: true,
    },
    {
      command: 'tr',
      description: '逐字符替换或删除 —— 清洗数据的好帮手',
      syntax: 'tr <原字符> <替换字符>',
      examples: [
        { cmd: 'tr \'\\t\' \',\'', desc: '把 Tab 替换为逗号' },
        { cmd: 'tr -d \'\\r\'', desc: '删除 Windows 回车符' },
        { cmd: 'tr \'A-Z\' \'a-z\'', desc: '大写转小写' },
      ],
      isNew: true,
    },
    {
      command: 'awk',
      description: '强大的文本处理语言 —— 按列处理数据',
      syntax: 'awk -F <分隔符> \'{print $列号}\' <文件>',
      examples: [
        { cmd: 'awk \'{print $1,$3}\' data.txt', desc: '打印第 1 和第 3 列（默认空格分隔）' },
        { cmd: 'awk -F\',\' \'{print $2}\' data.csv', desc: '用逗号分隔，打印第 2 列' },
        { cmd: 'awk -F\':\' \'{print $1, $3}\' /etc/passwd', desc: '提取用户名和 UID' },
      ],
      isNew: true,
    },
    {
      command: 'head',
      description: '查看文件开头几行',
      syntax: 'head -n <行数> <文件>',
      examples: [
        { cmd: 'head -10 data.csv', desc: '查看文件前 10 行' },
      ],
      isNew: false,
    },
    {
      command: 'wc',
      description: '统计文件的行数、单词数、字节数',
      syntax: 'wc [选项] <文件>',
      examples: [
        { cmd: 'wc -l data.csv', desc: '统计文件行数' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/data/': ['data.csv', 'departments.csv', 'clean.csv', 'old_script_output.log'],
    },
    files: {
      '/home/sre/data/data.csv':
        'id\tname\tdepartment\tsalary\tcity\n1001\t张三\t##技术部##\t15000\t北京\n1002\t李四\t##市场部##\t12000\t上海\n1003\t王五\t##技术部##\t18000\t深圳\n1004\t赵六\t##财务部##\t13000\t北京\n1005\t孙七\t##市场部##\t11000\t广州\n1006\t周八\t##技术部##\t20000\t杭州\n1007\t吴九\t##人事部##\t14000\t上海\n1008\t郑十\t##技术部##\t16000\t北京\n1009\t钱十一\t##财务部##\t12500\t深圳\n1010\t陈十二\t##市场部##\t13500\t广州',
      '/home/sre/data/departments.csv':
        'dept_id,dept_name,head_count,budget\nD01,技术部,45,5000000\nD02,市场部,30,3000000\nD03,财务部,15,1500000\nD04,人事部,10,800000',
      '/home/sre/data/old_script_output.log':
        '--- 老王的数据处理脚本 v2.1 ---\n输出格式: TAB 分隔 + ## 标记分类字段\n备注: 分隔符没改过来，当时赶工\n后续TODO: 统一成标准CSV\n路径: /opt/legacy/ark/data_export.sh',
      '/home/sre/data/clean.csv': '',
    },
    metadata: {
      '/home/sre/data/data.csv': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '420', modified: 'Mar 15 09:00',
      },
      '/home/sre/data/departments.csv': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '180', modified: 'Mar 15 09:00',
      },
      '/home/sre/data/old_script_output.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '156', modified: 'Nov  8 14:30',
      },
      '/home/sre/data/clean.csv': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '0', modified: 'Mar 15 09:30',
      },
    },
  },

  steps: [
    {
      id: 0,
      objective: '先看看 data.csv 的前 10 行，了解数据长什么样',
      correctAnswers: [
        { command: 'head', requiredArgs: ['data.csv'] },
        { command: 'head', requiredFlags: ['-10'], requiredArgs: ['data.csv'] },
        { command: 'head', requiredFlags: ['-n'], requiredArgs: ['10', 'data.csv'] },
      ],
      outputs: {
        'default': 'id\tname\tdepartment\tsalary\tcity\n1001\t张三\t##技术部##\t15000\t北京\n1002\t李四\t##市场部##\t12000\t上海\n1003\t王五\t##技术部##\t18000\t深圳\n1004\t赵六\t##财务部##\t13000\t北京\n1005\t孙七\t##市场部##\t11000\t广州\n1006\t周八\t##技术部##\t20000\t杭州\n1007\t吴九\t##人事部##\t14000\t上海\n1008\t郑十\t##技术部##\t16000\t北京\n1009\t钱十一\t##财务部##\t12500\t深圳\n1010\t陈十二\t##市场部##\t13500\t广州',
      },
      reusedCommands: { 'head': '查看文件开头，快速了解数据格式' },
      successFeedback: {
        npc: 'xiaomei',
        text: '天哪，这分隔符是 Tab 不是逗号，部门名还被 ## 包着...老王这格式也太随意了吧！',
      },
      errorFeedback: {
        generic: '先用 head 命令看看文件的前几行，了解一下数据格式。',
      },
    },
    {
      id: 1,
      objective: '用 cut 提取第 1 列（id）和第 3 列（department），用逗号做分隔符试试',
      correctAnswers: [
        { command: 'cut', requiredFlags: ['-d,', '-f1,3'], requiredArgs: ['data.csv'] },
        { command: 'cut', fullPattern: /cut\s+-d\s*[',]\s*-f\s*1,3\s+data\.csv/ },
        { command: 'cut', fullPattern: /cut\s+-f\s*1,3\s+-d\s*[',]\s+data\.csv/ },
      ],
      bonusAnswers: [
        { command: 'cut', fullPattern: /cut\s+-d\s*'\t'\s*-f\s*1,3\s+data\.csv/ },
      ],
      outputs: {
        'default': 'id\tdepartment\n1001\t##技术部##\n1002\t##市场部##\n1003\t##技术部##\n1004\t##财务部##\n1005\t##市场部##\n1006\t##技术部##\n1007\t##人事部##\n1008\t##技术部##\n1009\t##财务部##\n1010\t##市场部##',
      },
      newCommands: ['cut'],
      successFeedback: {
        npc: 'zhang',
        text: '注意！文件实际是 Tab 分隔的。cut 默认就用 Tab 分隔，所以这里不加 -d 也行。但还有 ## 要处理。',
      },
      errorFeedback: {
        generic: '用 cut 命令，-d 指定分隔符，-f 指定列号。试试 cut -d\',\' -f1,3 data.csv',
        specific: {
          'cat data.csv': '数据能看到了，现在用 cut 来提取特定列。',
        },
      },
    },
    {
      id: 2,
      objective: '用 tr 把 Tab 替换成逗号：cat data.csv | tr \'\\t\' \',\'',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['data.csv'], pipeNext: { command: 'tr', requiredArgs: ["'\\t'", "','"] } },
        { command: 'cat', requiredArgs: ['data.csv'], pipeNext: { command: 'tr', fullPattern: /tr\s+'\\t'\s+','/ } },
      ],
      outputs: {
        'default': 'id,name,department,salary,city\n1001,张三,##技术部##,15000,北京\n1002,李四,##市场部##,12000,上海\n1003,王五,##技术部##,18000,深圳\n1004,赵六,##财务部##,13000,北京\n1005,孙七,##市场部##,11000,广州\n1006,周八,##技术部##,20000,杭州\n1007,吴九,##人事部##,14000,上海\n1008,郑十,##技术部##,16000,北京\n1009,钱十一,##财务部##,12500,深圳\n1010,陈十二,##市场部##,13500,广州',
      },
      newCommands: ['tr'],
      successFeedback: {
        npc: 'xiaomei',
        text: '哇，Tab 全变逗号了！但那些 ## 还在...还得处理掉。',
      },
      errorFeedback: {
        generic: '用管道把 cat 的输出传给 tr，让 tr 把 Tab 替换成逗号。语法：cat data.csv | tr \'\\t\' \',\'',
      },
    },
    {
      id: 3,
      objective: '用 awk 按 Tab 分隔提取第 1 和第 3 列：awk -F\'\\t\' \'{print $1,$3}\' data.csv',
      correctAnswers: [
        { command: 'awk', fullPattern: /awk\s+-F\s*'\\t'\s+'\{print\s+\$1\s*,\s*\$3\}'\s+data\.csv/ },
        { command: 'awk', fullPattern: /awk\s+-F\s*'\\t'\s+'\{\s*print\s+\$1\s*,\s*\$3\s*\}'\s+data\.csv/ },
        { command: 'awk', fullPattern: /awk\s+-F'\t'\s+'\{print \$1,\$3\}'\s+data\.csv/ },
      ],
      outputs: {
        'default': 'id department\n1001 ##技术部##\n1002 ##市场部##\n1003 ##技术部##\n1004 ##财务部##\n1005 ##市场部##\n1006 ##技术部##\n1007 ##人事部##\n1008 ##技术部##\n1009 ##财务部##\n1010 ##市场部##',
      },
      newCommands: ['awk'],
      successFeedback: {
        npc: 'zhang',
        text: 'awk 比 cut 灵活得多。-F 指定分隔符，$1 $3 表示第 1 和第 3 列。awk 是文本处理的瑞士军刀。',
      },
      errorFeedback: {
        generic: 'awk 的基本语法：awk -F\'\\t\' \'{print $1,$3}\' 文件名。-F 指定分隔符，$1 $3 是列号。',
      },
    },
    {
      id: 4,
      objective: '组合管道清洗数据并输出到 clean.csv：cat data.csv | tr -d \'#\' | tr \'\\t\' \',\' > clean.csv',
      correctAnswers: [
        {
          command: 'cat', requiredArgs: ['data.csv'],
          pipeNext: { command: 'tr', requiredFlags: ['-d'], requiredArgs: ["'#'"],
            pipeNext: { command: 'tr', requiredArgs: ["'\\t'", "','"] } },
        },
      ],
      bonusAnswers: [
        { command: 'cat', fullPattern: /cat\s+data\.csv\s*\|\s*tr\s+-d\s+'#'\s*\|\s*tr\s+'\\t'\s+','\s*>\s*clean\.csv/ },
      ],
      outputs: {
        'default': '(输出已重定向到 clean.csv)\n\n$ cat clean.csv\nid,name,department,salary,city\n1001,张三,技术部,15000,北京\n1002,李四,市场部,12000,上海\n1003,王五,技术部,18000,深圳\n1004,赵六,财务部,13000,北京\n1005,孙七,市场部,11000,广州\n1006,周八,技术部,20000,杭州\n1007,吴九,人事部,14000,上海\n1008,郑十,技术部,16000,北京\n1009,钱十一,财务部,12500,深圳\n1010,陈十二,市场部,13500,广州',
      },
      reusedCommands: { 'pipes': '多级管道组合', '>': '重定向输出到文件' },
      successFeedback: {
        npc: 'xiaomei',
        text: '完美！干净整齐的 CSV！三个命令串起来就搞定了，管道太强大了！',
      },
      errorFeedback: {
        generic: '把多个处理步骤用管道串起来：先 cat 读文件，tr -d 删除 #，再 tr 替换 Tab 为逗号，最后 > 输出到 clean.csv。',
      },
    },
    {
      id: 5,
      objective: '对比清洗前后的行数：分别对 data.csv 和 clean.csv 执行 wc -l',
      correctAnswers: [
        { command: 'wc', requiredFlags: ['-l'], requiredArgs: ['data.csv', 'clean.csv'] },
        { command: 'wc', requiredFlags: ['-l'], requiredArgs: ['data.csv'] },
        { command: 'wc', requiredFlags: ['-l'], requiredArgs: ['clean.csv'] },
      ],
      outputs: {
        'default': '  11 data.csv\n  11 clean.csv\n  22 total',
      },
      reusedCommands: { 'wc': '统计行数验证数据完整性' },
      successFeedback: {
        npc: 'zhang',
        text: '11 行对 11 行，数据没丢。清洗数据一定要验证行数，这是好习惯。',
      },
      errorFeedback: {
        generic: '用 wc -l 统计两个文件的行数，确认清洗过程没有丢失数据。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'xiaomei', text: '新人救命啊！业务部门催我要季度报表，但老王留下的数据文件格式完全不对！' },
      { npc: 'xiaomei', text: '分隔符用的 Tab 不是逗号，部门名还被奇怪的 ## 符号包着...Excel 根本打不开！' },
      { npc: 'zhang', text: '别急，这种数据清洗工作，Linux 命令行几分钟就搞定。我来教你几个文本处理神器。' },
    ],
    stepDialogs: {
      3: [
        { npc: 'zhang', text: 'awk 是 Linux 三剑客之一（grep、sed、awk），今天先学基础用法，后面还会深入。' },
      ],
      4: [
        { npc: 'zhang', text: '注意管道的顺序：先删 #，再换分隔符，最后输出。顺序不能乱。' },
      ],
    },
    closing: [
      { npc: 'xiaomei', text: '太感谢了！报表数据终于能用了。不过我看了下 old_script_output.log...' },
      { npc: 'xiaomei', text: '老王的脚本输出格式备注写着"赶工没改"，看来他的脚本还有不少问题。' },
      { npc: 'zhang', text: '老王留下的东西，得一个一个理清楚。cut、tr、awk 这三个命令先记牢，后面还会用到。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-5-1-script-path',
      title: '老王的数据导出脚本',
      content: 'old_script_output.log 中记录了脚本路径：/opt/legacy/ark/data_export.sh，这个路径之后可能需要深入调查。',
      triggerCommand: 'cat old_script_output.log',
      hidden: false,
    },
    {
      id: 'clue-5-1-format-chaos',
      title: '格式混乱的原因',
      content: '老王在日志中承认"赶工没改"，数据输出使用了 Tab 分隔和 ## 标记，这暗示他的脚本可能还有更多技术债。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat old_script_output.log',
      response: '--- 老王的数据处理脚本 v2.1 ---\n输出格式: TAB 分隔 + ## 标记分类字段\n备注: 分隔符没改过来，当时赶工\n后续TODO: 统一成标准CSV\n路径: /opt/legacy/ark/data_export.sh',
      npcReaction: { npc: 'xiaomei', text: '"赶工没改"...老王啊老王，你到底赶了多少工？' },
      xpBonus: 15,
    },
    {
      trigger: 'awk -F\'\\t\' \'{sum+=$4} END {print "平均薪资:", sum/NR}\' data.csv',
      response: '平均薪资: 14500',
      npcReaction: { npc: 'xiaomei', text: '等等，你还会用 awk 算平均值？这也太厉害了吧！' },
      achievement: 'awk-wizard',
      xpBonus: 30,
    },
  ],
}
