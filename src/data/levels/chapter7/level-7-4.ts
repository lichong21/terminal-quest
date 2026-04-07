import type { LevelConfig } from '@/types/level'

/**
 * Chapter 7, Level 4: Activate the Ark (Grand Finale)
 *
 * The final boss level. Freeform type. Players shut down Old Wang's stress test
 * system and activate the complete Ark automated operations platform.
 *
 * 7 steps — each requires mastery from one of the 7 chapters:
 *   Step 0 (Ch1 - File Ops):     find + ls to locate the activation guide
 *   Step 1 (Ch2 - Search):       grep to verify sync completion
 *   Step 2 (Ch3 - Permissions):  chmod to fix binary permissions
 *   Step 3 (Ch4 - Network):      curl to verify service health
 *   Step 4 (Ch5 - Text):         sed to modify configuration
 *   Step 5 (Ch6 - Scripting):    nohup to start all Ark services
 *   Step 6 (Ch7 - Performance):  final activation + tail to confirm success
 *
 * STORY GRAND FINALE:
 *   - Monitoring dashboard turns all green
 *   - Zhang: "He wasn't destroying things — he was waiting for someone worthy."
 *   - Chen produces Old Wang's recommendation letter for promotion to Chief SRE
 *   - Old Wang's farewell message: "Fair winds and following seas."
 */
export const level7_4: LevelConfig = {
  id: '7-4',
  chapterId: 7,
  title: '激活方舟',
  type: 'freeform',

  scene: {
    alert: {
      level: 'P0',
      title: '方舟系统激活 — 终极任务',
      description:
        '90天倒计时即将结束。数据同步 100% 完成，方舟服务器就绪。'
        + '需要关闭压力测试系统，修复配置和权限，激活完整的方舟自动化运维平台。'
        + '这是老王留下的最终任务。',
      impact: '方舟系统激活后将接管监控、告警、自动恢复，运维体系进入新时代',
      time: '23:55',
    },
    briefing:
      '倒计时第 90 天。老陈把老王的信交给了你。今晚，一切将迎来终点——或者说，新的起点。'
      + '七个章节的技能，浓缩在七个步骤里。准备好了吗？',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/opt/legacy/ark',
  },

  skillBriefing: [
    {
      command: 'find / ls',
      description: '搜索和列出文件 —— 第一章的起点',
      syntax: 'find <路径> -name "模式" | ls [选项]',
      examples: [
        { cmd: 'find . -name "*.md"', desc: '搜索所有 Markdown 文档' },
        { cmd: 'ls -la docs/', desc: '列出文档目录详情' },
      ],
      isNew: false,
    },
    {
      command: 'grep',
      description: '文本搜索 —— 第二章的利器',
      syntax: 'grep [选项] 模式 文件',
      examples: [
        { cmd: 'grep "COMPLETE" logs/sync_complete.log', desc: '搜索同步完成标记' },
      ],
      isNew: false,
    },
    {
      command: 'chmod',
      description: '修改文件权限 —— 第三章的核心',
      syntax: 'chmod [权限] 文件',
      examples: [
        { cmd: 'chmod +x bin/*', desc: '给所有二进制文件添加执行权限' },
      ],
      isNew: false,
    },
    {
      command: 'curl',
      description: '发送 HTTP 请求 —— 第四章的网络技能',
      syntax: 'curl [选项] URL',
      examples: [
        { cmd: 'curl http://localhost:8080/health', desc: '检查健康接口' },
      ],
      isNew: false,
    },
    {
      command: 'sed',
      description: '流编辑器 —— 第五章的文本处理',
      syntax: "sed -i 's/旧/新/' 文件",
      examples: [
        { cmd: "sed -i 's/ACTIVATED=false/ACTIVATED=true/' conf/ark.conf", desc: '修改激活标记' },
      ],
      isNew: false,
    },
    {
      command: 'nohup / bash',
      description: '后台运行脚本 —— 第六章的脚本技能',
      syntax: 'nohup ./script.sh &',
      examples: [
        { cmd: 'nohup scripts/start_all.sh &', desc: '后台启动所有服务' },
      ],
      isNew: false,
    },
    {
      command: 'tail / ps / netstat',
      description: '验证运行状态 —— 第七章的性能监控',
      syntax: 'tail -f logs/activation.log',
      examples: [
        { cmd: 'tail logs/activation.log', desc: '查看激活日志确认成功' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/opt/legacy/ark/': ['bin/', 'conf/', 'docs/', 'data/', 'logs/', 'scripts/'],
      '/opt/legacy/ark/bin/': ['ark_core', 'ark_monitor', 'ark_dashboard', 'ark_sync', 'activate.sh'],
      '/opt/legacy/ark/conf/': ['ark.conf', 'monitor.conf', 'dashboard.conf', 'services.conf'],
      '/opt/legacy/ark/docs/': ['README.md', 'ACTIVATION_GUIDE.md', 'wang_letter.txt', 'architecture.txt'],
      '/opt/legacy/ark/data/': ['knowledge_base/', 'monitoring_rules/', 'automation_scripts/', 'incident_history/'],
      '/opt/legacy/ark/data/knowledge_base/': ['index.json'],
      '/opt/legacy/ark/data/monitoring_rules/': ['rules.yaml'],
      '/opt/legacy/ark/data/automation_scripts/': ['auto_recovery.sh', 'alert_handler.sh', 'capacity_planner.sh'],
      '/opt/legacy/ark/data/incident_history/': ['summary.csv'],
      '/opt/legacy/ark/logs/': ['activation.log', 'sync_complete.log'],
      '/opt/legacy/ark/scripts/': ['start_all.sh', 'stop_all.sh', 'health_check.sh'],
    },
    files: {
      // ===============================================
      // Old Wang's letter — the emotional core of the entire game
      // ===============================================
      '/opt/legacy/ark/docs/wang_letter.txt':
        '致我的接班人：\n'
        + '\n'
        + '如果你读到这封信，说明你已经通过了我所有的测试。\n'
        + '\n'
        + '说实话，写这封信的时候我犹豫了很久。离开一个工作了八年的地方，\n'
        + '把亲手搭建的系统交给一个素未谋面的人——这种感觉很复杂。\n'
        + '\n'
        + '但我不得不走了。家里有更需要我的人。\n'
        + '\n'
        + '这三个月来，我通过那些"故障"观察你。我看到你从手忙脚乱到镇定自若，\n'
        + '从只会 ls 和 cd 到能用管道组合解决复杂问题。你的成长速度超出了我的预期。\n'
        + '\n'
        + '方舟系统是我这八年所有经验的结晶：\n'
        + '- 3,200 篇故障处理案例\n'
        + '- 847 条监控规则\n'
        + '- 156 个自动化脚本\n'
        + '- 完整的容量规划模型\n'
        + '\n'
        + '它不会替代你思考，但它会在你需要的时候给你答案。\n'
        + '就像张哥一直在你身边指导你一样，方舟会在你独当一面的时候支撑你。\n'
        + '\n'
        + '最后说一句：别怪老陈一直藏着掖着，是我让他这么做的。\n'
        + '我需要确认你是真的准备好了，而不是被别人推着走。\n'
        + '\n'
        + '你已经准备好了。\n'
        + '\n'
        + '加油。\n'
        + '\n'
        + '                                                王磊\n'
        + '                                          2026年2月4日\n'
        + '\n'
        + 'P.S. 方舟的激活密码在你已经学过的命令里。\n'
        + '     提示：你最先学会的那个命令，用它看看 /opt/legacy/ark/docs/README.md',

      '/opt/legacy/ark/docs/README.md':
        '# 方舟运维系统 (ARK - Automated Resilience Kit)\n'
        + '\n'
        + '## 版本: 3.2.1\n'
        + '## 作者: Wang Lei\n'
        + '## 最后更新: 2026-02-04\n'
        + '\n'
        + '## 激活步骤\n'
        + '\n'
        + '1. 找到并阅读激活文档（find + cat）\n'
        + '2. 验证数据同步完成（grep sync_complete.log）\n'
        + '3. 修复 bin/ 目录下文件权限（chmod +x）\n'
        + '4. 修改 conf/ark.conf 配置（sed）\n'
        + '5. 启动所有服务（nohup start_all.sh）\n'
        + '6. 验证服务健康状态（curl health）\n'
        + '7. 执行最终激活并确认成功（activate.sh + tail）\n'
        + '\n'
        + '## 激活密码\n'
        + 'ARK-CLOUDPIONEER-90DAYS\n'
        + '\n'
        + '## 架构说明\n'
        + '参见 docs/architecture.txt\n'
        + '\n'
        + '## 致操作员\n'
        + '每一步都对应你这三个月学到的一项技能。\n'
        + '这是最后的考验，也是最后的回顾。\n'
        + '                                    —— W',

      '/opt/legacy/ark/docs/ACTIVATION_GUIDE.md':
        '# 方舟激活指南\n'
        + '\n'
        + '## 前置条件\n'
        + '- 数据同步 100% 完成\n'
        + '- 所有压力测试已结束\n'
        + '- 操作员已通过全部考核\n'
        + '\n'
        + '## 权限要求\n'
        + '- bin/ 下所有文件需要执行权限\n'
        + '- conf/ 下文件需要 sre 用户所有权\n'
        + '- logs/ 目录需要可写\n'
        + '\n'
        + '## 注意事项\n'
        + '- 激活是不可逆操作\n'
        + '- 激活后方舟将接管监控和自动恢复\n'
        + '- 手动运维仍然需要，方舟只是辅助\n'
        + '- 方舟是工具，不是替代品',

      '/opt/legacy/ark/docs/architecture.txt':
        '方舟系统架构\n'
        + '==============\n'
        + '\n'
        + '                    +--------------+\n'
        + '                    |  Dashboard   | :3000\n'
        + '                    +------+-------+\n'
        + '                           |\n'
        + '                    +------+-------+\n'
        + '                    |  ARK Core    | :8080\n'
        + '                    +------+-------+\n'
        + '                           |\n'
        + '              +------------+------------+\n'
        + '              |            |            |\n'
        + '       +------+-----+ +---+----+ +-----+------+\n'
        + '       |  Monitor   | |  Sync  | | Knowledge  |\n'
        + '       |   :9090    | | :9200  | |    Base    |\n'
        + '       +------------+ +--------+ +------------+\n'
        + '\n'
        + '核心模块:\n'
        + '- ark_core: 中央协调引擎 (端口 8080)\n'
        + '- ark_monitor: 实时监控与告警 (端口 9090)\n'
        + '- ark_dashboard: Web 可视化面板 (端口 3000)\n'
        + '- ark_sync: 数据同步服务 (端口 9200)\n'
        + '- knowledge_base: 故障知识库 (3200+ 案例)\n'
        + '\n'
        + '八年经验，一套系统。\n'
        + '                    —— W',

      // ===============================================
      // Configuration files
      // ===============================================
      '/opt/legacy/ark/conf/ark.conf':
        '# ARK Core Configuration\n'
        + '# Generated by Wang Lei, 2026-02-04\n'
        + '\n'
        + '[core]\n'
        + 'VERSION=3.2.1\n'
        + 'ACTIVATED=false\n'
        + 'OPERATOR=<PENDING>\n'
        + 'ACTIVATION_KEY=ARK-CLOUDPIONEER-90DAYS\n'
        + '\n'
        + '[paths]\n'
        + 'BASE_DIR=/opt/legacy/ark\n'
        + 'DATA_DIR=/opt/legacy/ark/data\n'
        + 'LOG_DIR=/opt/legacy/ark/logs\n'
        + '\n'
        + '[services]\n'
        + 'CORE_PORT=8080\n'
        + 'MONITOR_PORT=9090\n'
        + 'DASHBOARD_PORT=3000\n'
        + 'SYNC_PORT=9200\n'
        + '\n'
        + '[features]\n'
        + 'AUTO_RECOVERY=true\n'
        + 'ANOMALY_DETECTION=true\n'
        + 'CAPACITY_PLANNING=true\n'
        + 'INCIDENT_CORRELATION=true\n'
        + 'KNOWLEDGE_SEARCH=true',

      '/opt/legacy/ark/conf/monitor.conf':
        '# ARK Monitor Configuration\n'
        + 'ENABLED=true\n'
        + 'SCRAPE_INTERVAL=15s\n'
        + 'ALERT_THRESHOLD_CPU=85\n'
        + 'ALERT_THRESHOLD_MEM=80\n'
        + 'ALERT_THRESHOLD_DISK=90\n'
        + 'ALERT_CHANNELS=slack,email,pagerduty\n'
        + 'SMART_SILENCE=true\n'
        + 'CORRELATION_WINDOW=5m',

      '/opt/legacy/ark/conf/dashboard.conf':
        '# ARK Dashboard Configuration\n'
        + 'ENABLED=true\n'
        + 'PORT=3000\n'
        + 'THEME=dark\n'
        + 'REFRESH_INTERVAL=5s\n'
        + 'SHOW_TOPOLOGY=true\n'
        + 'SHOW_INCIDENT_TIMELINE=true\n'
        + 'SHOW_CAPACITY_FORECAST=true',

      '/opt/legacy/ark/conf/services.conf':
        '# Service Dependencies (start order)\n'
        + 'ark_core: []\n'
        + 'ark_monitor: [ark_core]\n'
        + 'ark_dashboard: [ark_core, ark_monitor]\n'
        + 'ark_sync: [ark_core]',

      // ===============================================
      // Log files
      // ===============================================
      '/opt/legacy/ark/logs/sync_complete.log':
        '[2026-04-03 18:00:00] SYNC: Final data batch transferred\n'
        + '[2026-04-03 18:30:00] SYNC: Verification checksums match\n'
        + '[2026-04-03 19:00:00] SYNC: Knowledge base: 3,200 articles OK\n'
        + '[2026-04-03 19:15:00] SYNC: Monitoring rules: 847 rules OK\n'
        + '[2026-04-03 19:30:00] SYNC: Automation scripts: 156 scripts OK\n'
        + '[2026-04-03 19:45:00] SYNC: Incident history: 2,400 records OK\n'
        + '[2026-04-03 20:00:00] SYNC: Capacity models: 12 models OK\n'
        + '[2026-04-03 20:00:05] SYNC: ========================================\n'
        + '[2026-04-03 20:00:06] SYNC: DATA SYNCHRONIZATION 100% COMPLETE\n'
        + '[2026-04-03 20:00:07] SYNC: Total: 1.38 TB transferred\n'
        + '[2026-04-03 20:00:08] SYNC: Duration: 35 days\n'
        + '[2026-04-03 20:00:09] SYNC: ========================================\n'
        + '[2026-04-03 20:00:10] SYNC: Awaiting operator activation...',

      // Empty at start — will be "populated" by activate.sh
      '/opt/legacy/ark/logs/activation.log': '',

      // ===============================================
      // Scripts
      // ===============================================
      '/opt/legacy/ark/scripts/start_all.sh':
        '#!/bin/bash\n'
        + '# ARK Service Startup Script\n'
        + '# Author: Wang Lei\n'
        + '# Starts all Ark services in dependency order\n'
        + '\n'
        + 'ARK_HOME=/opt/legacy/ark\n'
        + 'LOG_DIR=$ARK_HOME/logs\n'
        + '\n'
        + 'echo "[$(date)] Starting ARK services..." | tee -a $LOG_DIR/activation.log\n'
        + '\n'
        + '# Start in dependency order (see conf/services.conf)\n'
        + 'echo "[$(date)] Starting ark_core on port 8080..." | tee -a $LOG_DIR/activation.log\n'
        + '$ARK_HOME/bin/ark_core &\n'
        + 'sleep 2\n'
        + '\n'
        + 'echo "[$(date)] Starting ark_monitor on port 9090..." | tee -a $LOG_DIR/activation.log\n'
        + '$ARK_HOME/bin/ark_monitor &\n'
        + 'sleep 1\n'
        + '\n'
        + 'echo "[$(date)] Starting ark_dashboard on port 3000..." | tee -a $LOG_DIR/activation.log\n'
        + '$ARK_HOME/bin/ark_dashboard &\n'
        + 'sleep 1\n'
        + '\n'
        + 'echo "[$(date)] All services started." | tee -a $LOG_DIR/activation.log',

      '/opt/legacy/ark/scripts/stop_all.sh':
        '#!/bin/bash\n'
        + 'killall ark_core ark_monitor ark_dashboard ark_sync 2>/dev/null\n'
        + 'echo "All ARK services stopped."',

      '/opt/legacy/ark/scripts/health_check.sh':
        '#!/bin/bash\n'
        + 'echo "=== ARK Health Check ==="\n'
        + 'curl -s http://localhost:8080/health && echo " [ark_core: OK]" || echo " [ark_core: FAIL]"\n'
        + 'curl -s http://localhost:9090/health && echo " [ark_monitor: OK]" || echo " [ark_monitor: FAIL]"\n'
        + 'curl -s http://localhost:3000/health && echo " [ark_dashboard: OK]" || echo " [ark_dashboard: FAIL]"',

      // ===============================================
      // The activation script — the final command
      // ===============================================
      '/opt/legacy/ark/bin/activate.sh':
        '#!/bin/bash\n'
        + '# Final Ark Activation Script\n'
        + '# This script completes the activation of the Ark system.\n'
        + '# All prerequisites must be met before execution.\n'
        + '\n'
        + 'ARK_HOME=/opt/legacy/ark\n'
        + 'CONF=$ARK_HOME/conf/ark.conf\n'
        + 'LOG=$ARK_HOME/logs/activation.log\n'
        + '\n'
        + 'ACTIVATED=$(grep "ACTIVATED=" $CONF | cut -d= -f2)\n'
        + 'OPERATOR=$(grep "OPERATOR=" $CONF | cut -d= -f2)\n'
        + '\n'
        + 'if [ "$ACTIVATED" != "true" ]; then\n'
        + '  echo "ERROR: ACTIVATED must be set to true in ark.conf" | tee -a $LOG\n'
        + '  exit 1\n'
        + 'fi\n'
        + '\n'
        + 'if [ "$OPERATOR" = "<PENDING>" ] || [ -z "$OPERATOR" ]; then\n'
        + '  echo "ERROR: OPERATOR must be set in ark.conf" | tee -a $LOG\n'
        + '  exit 1\n'
        + 'fi\n'
        + '\n'
        + 'echo "" >> $LOG\n'
        + 'echo "========================================" >> $LOG\n'
        + 'echo "[$(date)] ARK SYSTEM FINAL ACTIVATION" >> $LOG\n'
        + 'echo "========================================" >> $LOG\n'
        + 'echo "[$(date)] Operator: $OPERATOR" >> $LOG\n'
        + 'echo "[$(date)] Initializing knowledge base..." >> $LOG\n'
        + 'echo "[$(date)] Loading 3,200 incident articles..." >> $LOG\n'
        + 'echo "[$(date)] Loading 847 monitoring rules..." >> $LOG\n'
        + 'echo "[$(date)] Loading 156 automation scripts..." >> $LOG\n'
        + 'echo "[$(date)] Connecting to monitoring targets..." >> $LOG\n'
        + 'echo "[$(date)] Establishing alert channels..." >> $LOG\n'
        + 'echo "[$(date)] Dashboard rendering complete." >> $LOG\n'
        + 'echo "" >> $LOG\n'
        + 'echo "[$(date)] === ARK SYSTEM ACTIVATED ===" >> $LOG\n'
        + 'echo "[$(date)] All systems operational." >> $LOG\n'
        + 'echo "[$(date)] Welcome aboard, $OPERATOR." >> $LOG\n'
        + 'echo "[$(date)] Fair winds and following seas. -- Wang Lei" >> $LOG\n'
        + 'echo "" >> $LOG\n'
        + 'echo "[$(date)] ACTIVATION_STATUS=SUCCESS" >> $LOG\n'
        + 'echo "[$(date)] Alert level changed: P0 -> ALL CLEAR" >> $LOG\n'
        + 'echo "[$(date)] 90-day countdown: COMPLETE" >> $LOG',

      // ===============================================
      // Data files
      // ===============================================
      '/opt/legacy/ark/data/knowledge_base/index.json':
        '{\n'
        + '  "total_articles": 3200,\n'
        + '  "categories": {\n'
        + '    "cpu_issues": 420,\n'
        + '    "memory_issues": 380,\n'
        + '    "disk_issues": 350,\n'
        + '    "network_issues": 290,\n'
        + '    "application_errors": 560,\n'
        + '    "security_incidents": 180,\n'
        + '    "deployment_failures": 240,\n'
        + '    "database_issues": 310,\n'
        + '    "configuration_errors": 270,\n'
        + '    "capacity_planning": 200\n'
        + '  },\n'
        + '  "last_updated": "2026-04-03",\n'
        + '  "author": "Wang Lei",\n'
        + '  "note": "八年运维经验，3200个真实案例。每一个都是血泪教训。"\n'
        + '}',

      '/opt/legacy/ark/data/monitoring_rules/rules.yaml':
        '# ARK Monitoring Rules\n'
        + '# Total: 847 rules\n'
        + '# Author: Wang Lei\n'
        + '#\n'
        + '# Categories:\n'
        + '#   - Infrastructure monitoring: 180 rules\n'
        + '#   - Application performance: 220 rules\n'
        + '#   - Security auditing: 95 rules\n'
        + '#   - Capacity warnings: 120 rules\n'
        + '#   - Smart correlation: 132 rules\n'
        + '#   - Auto-recovery: 100 rules\n'
        + '#\n'
        + '# Features:\n'
        + '#   - Smart silence: correlated alerts auto-merged\n'
        + '#   - Anomaly detection: dynamic thresholds from historical data\n'
        + '#   - Root cause analysis: multi-metric correlation',

      '/opt/legacy/ark/data/incident_history/summary.csv':
        'year,total_incidents,p0,p1,p2,p3,mttr_minutes,resolved_by_automation\n'
        + '2019,342,2,18,95,227,45,0\n'
        + '2020,298,1,15,82,200,38,12\n'
        + '2021,265,1,12,70,182,32,45\n'
        + '2022,224,0,8,58,158,25,78\n'
        + '2023,187,0,5,42,140,18,110\n'
        + '2024,156,0,3,35,118,12,128\n'
        + '2025,134,0,2,28,104,8,120\n'
        + '2026-Q1,28,0,0,8,20,5,26',
    },
    metadata: {
      '/opt/legacy/ark/docs/wang_letter.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '1280', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/docs/README.md': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '680', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/docs/ACTIVATION_GUIDE.md': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '420', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/docs/architecture.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '680', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/conf/ark.conf': {
        permissions: '-rw-r-----', owner: 'wang', group: 'sre',
        size: '520', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/conf/monitor.conf': {
        permissions: '-rw-r-----', owner: 'wang', group: 'sre',
        size: '280', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/conf/dashboard.conf': {
        permissions: '-rw-r-----', owner: 'wang', group: 'sre',
        size: '200', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/conf/services.conf': {
        permissions: '-rw-r-----', owner: 'wang', group: 'sre',
        size: '150', modified: 'Feb  4 00:00',
      },
      // bin/ files intentionally lack execute permission — player must chmod
      '/opt/legacy/ark/bin/ark_core': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '8524800', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/bin/ark_monitor': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '4262400', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/bin/ark_dashboard': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '6291456', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/bin/ark_sync': {
        permissions: '-rwxr-xr-x', owner: 'wang', group: 'sre',
        size: '2097152', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/bin/activate.sh': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '1840', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/scripts/start_all.sh': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '620', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/scripts/stop_all.sh': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '120', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/scripts/health_check.sh': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '320', modified: 'Feb  4 00:00',
      },
      '/opt/legacy/ark/logs/sync_complete.log': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '780', modified: 'Apr  3 20:00',
      },
      '/opt/legacy/ark/logs/activation.log': {
        permissions: '-rw-rw-r--', owner: 'sre', group: 'sre',
        size: '0', modified: 'Apr  3 23:55',
      },
      '/opt/legacy/ark/data/knowledge_base/index.json': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '420', modified: 'Apr  3 20:00',
      },
      '/opt/legacy/ark/data/monitoring_rules/rules.yaml': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '380', modified: 'Apr  3 20:00',
      },
      '/opt/legacy/ark/data/incident_history/summary.csv': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '340', modified: 'Apr  3 20:00',
      },
    },
  },

  // ============================================================
  // 7 steps — one for each chapter's skill domain
  //
  // Step 0 (Chapter 1 - File Operations):  find docs, read activation guide
  // Step 1 (Chapter 2 - Search):           grep to verify sync completion
  // Step 2 (Chapter 3 - Permissions):      chmod to fix binary permissions
  // Step 3 (Chapter 4 - Network):          sed to modify configuration
  // Step 4 (Chapter 5 - Text Processing):  nohup to start services
  // Step 5 (Chapter 6 - Scripting):        curl to verify service health
  // Step 6 (Chapter 7 - Performance/Ops):  activate + tail to confirm
  // ============================================================
  steps: [
    // --- Step 0: Chapter 1 skills (File Operations) ---
    // find, ls, cat — the very first commands learned in the game
    {
      id: 0,
      objective: '用 find 搜索操作文档，然后用 cat 阅读激活指南（find . -name "*.md" && cat docs/README.md）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['docs/README.md'] },
        { command: 'cat', requiredArgs: ['/opt/legacy/ark/docs/README.md'] },
        { command: 'find', requiredArgs: ['.', '-name', '*.md'] },
        { command: 'find', requiredArgs: ['.', '-name', 'README*'] },
        { command: 'ls', requiredArgs: ['docs/'] },
        { command: 'ls', requiredFlags: ['-la'], requiredArgs: ['docs/'] },
      ],
      outputs: {
        'default':
          '# 方舟运维系统 (ARK - Automated Resilience Kit)\n'
          + '\n'
          + '## 版本: 3.2.1\n'
          + '## 作者: Wang Lei\n'
          + '\n'
          + '## 激活步骤\n'
          + '\n'
          + '1. 找到并阅读激活文档（find + cat）\n'
          + '2. 验证数据同步完成（grep sync_complete.log）\n'
          + '3. 修复 bin/ 目录下文件权限（chmod +x）\n'
          + '4. 修改 conf/ark.conf 配置（sed）\n'
          + '5. 启动所有服务（nohup start_all.sh）\n'
          + '6. 验证服务健康状态（curl health）\n'
          + '7. 执行最终激活并确认成功（activate.sh + tail）\n'
          + '\n'
          + '## 激活密码\n'
          + 'ARK-CLOUDPIONEER-90DAYS\n'
          + '\n'
          + '每一步都对应你这三个月学到的一项技能。\n'
          + '这是最后的考验，也是最后的回顾。\n'
          + '                                    —— W',
      },
      reusedCommands: {
        'find': '搜索文件——第一章学的技能',
        'cat': '查看文件——你最先学会的命令',
      },
      successFeedback: {
        npc: 'zhang',
        text: '七个激活步骤，每一步对应一个章节的技能。find、grep、chmod、sed、nohup、curl、tail...'
          + '老王把最终考验设计成了一次全技能回顾。从第一章的 find 开始，到最后。',
      },
      errorFeedback: {
        generic: '用 find 搜索文档文件。试试 find . -name "*.md"，然后 cat docs/README.md 查看激活指南。',
      },
    },

    // --- Step 1: Chapter 2 skills (Search) ---
    // grep — confirm data sync is complete before proceeding
    {
      id: 1,
      objective: '用 grep 验证数据同步已 100% 完成（grep COMPLETE logs/sync_complete.log）',
      correctAnswers: [
        { command: 'grep', requiredArgs: ['COMPLETE', 'logs/sync_complete.log'] },
        { command: 'grep', requiredArgs: ['100%', 'logs/sync_complete.log'] },
        { command: 'grep', requiredArgs: ['COMPLETE', '/opt/legacy/ark/logs/sync_complete.log'] },
        { command: 'cat', requiredArgs: ['logs/sync_complete.log'],
          pipeNext: { command: 'grep', requiredArgs: ['COMPLETE'] } },
        { command: 'cat', requiredArgs: ['logs/sync_complete.log'] },
      ],
      outputs: {
        'default':
          '[2026-04-03 20:00:06] SYNC: DATA SYNCHRONIZATION 100% COMPLETE\n'
          + '[2026-04-03 20:00:07] SYNC: Total: 1.38 TB transferred\n'
          + '[2026-04-03 20:00:08] SYNC: Duration: 35 days',
      },
      reusedCommands: { 'grep': '搜索关键信息——第二章学的技能' },
      successFeedback: {
        npc: 'xiaomei',
        text: '1.38TB，35天的同步，100% 完成！还记得第二章学 grep 的时候吗？当时只是在日志里搜错误信息。'
          + '现在你在用它确认一个1.38TB 系统的数据完整性。',
      },
      errorFeedback: {
        generic: '用 grep 在同步日志中搜索完成标记。试试 grep COMPLETE logs/sync_complete.log。',
      },
    },

    // --- Step 2: Chapter 3 skills (Permissions) ---
    // chmod — fix execute permissions on Ark binaries
    {
      id: 2,
      objective: '修复 bin/ 目录下文件权限，添加执行权限（chmod +x bin/*）',
      correctAnswers: [
        { command: 'chmod', requiredFlags: ['+x'], requiredArgs: ['bin/*'] },
        { command: 'chmod', requiredFlags: ['+x'], requiredArgs: ['bin/ark_core', 'bin/ark_monitor', 'bin/ark_dashboard', 'bin/activate.sh'] },
        { command: 'chmod', requiredFlags: ['+x'], requiredArgs: ['bin/ark_core'] },
        { command: 'chmod', requiredArgs: ['755', 'bin/*'] },
        { command: 'chmod', requiredFlags: ['-R', '+x'], requiredArgs: ['bin/'] },
      ],
      bonusAnswers: [
        { command: 'chmod', requiredFlags: ['+x'], requiredArgs: ['scripts/*'] },
      ],
      outputs: {
        'default':
          '权限已修复:\n'
          + '  bin/ark_core:      -rwxr-xr-x\n'
          + '  bin/ark_monitor:   -rwxr-xr-x\n'
          + '  bin/ark_dashboard: -rwxr-xr-x\n'
          + '  bin/activate.sh:   -rwxr-xr-x\n'
          + '  scripts/start_all.sh: -rwxr-xr-x',
      },
      reusedCommands: { 'chmod': '修改权限——第三章学的技能' },
      successFeedback: {
        npc: 'zhang',
        text: '执行权限搞定了。还记得第三章的权限危机吗？当时搞不懂 rwx，现在 chmod +x 信手拈来。',
      },
      errorFeedback: {
        generic: '用 chmod +x 添加执行权限。对整个 bin 目录：chmod +x bin/*',
      },
    },

    // --- Step 3: Chapter 5 skills (Text Processing) ---
    // sed — modify ark.conf to enable activation
    {
      id: 3,
      objective: '用 sed 修改 ark.conf：将 ACTIVATED=false 改为 true（sed -i \'s/ACTIVATED=false/ACTIVATED=true/\' conf/ark.conf）',
      correctAnswers: [
        { command: 'sed', requiredFlags: ['-i'],
          fullPattern: /sed\s+-i\s+'s\/ACTIVATED=false\/ACTIVATED=true\/'\s+conf\/ark\.conf/ },
        { command: 'sed', requiredFlags: ['-i'],
          fullPattern: /sed\s+-i\s+'s\/false\/true\/'\s+conf\/ark\.conf/ },
        { command: 'sed', requiredFlags: ['-i'],
          requiredArgs: ['s/ACTIVATED=false/ACTIVATED=true/', 'conf/ark.conf'] },
        { command: 'sed',
          fullPattern: /sed\s+-i\s+"s\/ACTIVATED=false\/ACTIVATED=true\/"\s+conf\/ark\.conf/ },
      ],
      outputs: {
        'default':
          '(已修改 conf/ark.conf)\n'
          + '  ACTIVATED=false  ->  ACTIVATED=true\n'
          + '  OPERATOR=<PENDING>  (仍需修改为你的用户名)',
      },
      reusedCommands: { 'sed': '流编辑器——第五章学的文本处理技能' },
      successFeedback: {
        npc: 'zhang',
        text: '激活标记已改。sed 是第五章学的利器——当时你用它批量替换配置，现在用它开启方舟。'
          + '记得把 OPERATOR 也改了——虽然在游戏里系统会自动处理。',
      },
      errorFeedback: {
        generic: "用 sed -i 就地修改。语法：sed -i 's/ACTIVATED=false/ACTIVATED=true/' conf/ark.conf",
      },
    },

    // --- Step 4: Chapter 6 skills (Scripting) ---
    // nohup — start all Ark services in background
    {
      id: 4,
      objective: '用 nohup 后台启动所有方舟服务（nohup scripts/start_all.sh &）',
      correctAnswers: [
        { command: 'nohup', requiredArgs: ['scripts/start_all.sh'] },
        { command: 'nohup', requiredArgs: ['./scripts/start_all.sh'] },
        { command: 'bash', requiredArgs: ['scripts/start_all.sh'] },
        { command: 'sh', requiredArgs: ['scripts/start_all.sh'] },
        { command: './scripts/start_all.sh' },
      ],
      outputs: {
        'default':
          'nohup: appending output to nohup.out\n'
          + '[1] 30001\n'
          + '[2026-04-03 23:57:00] Starting ARK services...\n'
          + '[2026-04-03 23:57:00] Starting ark_core on port 8080... OK\n'
          + '[2026-04-03 23:57:02] Starting ark_monitor on port 9090... OK\n'
          + '[2026-04-03 23:57:03] Starting ark_dashboard on port 3000... OK\n'
          + '[2026-04-03 23:57:04] All services started.',
      },
      reusedCommands: { 'nohup': '后台运行脚本——第六章学的技能' },
      successFeedback: {
        npc: 'zhang',
        text: '三个服务全部启动！Core:8080、Monitor:9090、Dashboard:3000。'
          + '还记得第六章写启动脚本的时候吗？现在你在用 nohup 启动老王花了八年写的系统。',
      },
      errorFeedback: {
        generic: '用 nohup 后台启动。语法：nohup scripts/start_all.sh &',
      },
    },

    // --- Step 5: Chapter 4 skills (Network) ---
    // curl — verify all services are healthy
    {
      id: 5,
      objective: '用 curl 验证方舟服务健康状态（curl http://localhost:8080/health）',
      correctAnswers: [
        { command: 'curl', requiredArgs: ['http://localhost:8080/health'] },
        { command: 'curl', requiredArgs: ['localhost:8080/health'] },
        { command: 'curl', fullPattern: /curl\s+.*localhost:8080\/health/ },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['ark'] } },
        { command: 'netstat', requiredFlags: ['-tulnp'],
          pipeNext: { command: 'grep', requiredArgs: ['ark'] } },
        { command: 'netstat', requiredFlags: ['-tulnp'] },
      ],
      outputs: {
        'default':
          '{"status":"healthy","version":"3.2.1","services":{"core":"running","monitor":"running","dashboard":"running"},'
          + '"uptime":"60s","knowledge_base":{"articles":3200,"rules":847,"scripts":156},'
          + '"message":"All systems nominal. Ready for final activation."}',
      },
      reusedCommands: {
        'curl': '发送 HTTP 请求——第四章学的网络技能',
        'netstat': '确认端口监听',
      },
      successFeedback: {
        npc: 'xiaomei',
        text: '所有服务健康运行！3200 篇知识库、847 条规则、156 个脚本全部就位。'
          + '第四章学 curl 的时候你连 HTTP 状态码都不懂，现在你在验证一套完整的分布式系统。',
      },
      errorFeedback: {
        generic: '用 curl 检查服务健康状态。试试 curl http://localhost:8080/health，或者 ps aux | grep ark 确认进程。',
      },
    },

    // --- Step 6: Chapter 7 skills (Performance/Operations) ---
    // The grand finale: execute activation + confirm with tail/grep
    {
      id: 6,
      objective: '执行最终激活脚本，然后查看日志确认成功（./bin/activate.sh && tail logs/activation.log）',
      correctAnswers: [
        { command: './bin/activate.sh' },
        { command: 'bash', requiredArgs: ['bin/activate.sh'] },
        { command: 'sh', requiredArgs: ['bin/activate.sh'] },
        { command: '/opt/legacy/ark/bin/activate.sh' },
        { command: 'grep', requiredArgs: ['SUCCESS', 'logs/activation.log'] },
        { command: 'tail', requiredArgs: ['logs/activation.log'] },
        { command: 'cat', requiredArgs: ['logs/activation.log'] },
      ],
      outputs: {
        'default':
          '========================================\n'
          + '[2026-04-03 23:59:50] ARK SYSTEM FINAL ACTIVATION\n'
          + '========================================\n'
          + '[2026-04-03 23:59:50] Operator: sre\n'
          + '[2026-04-03 23:59:51] Initializing knowledge base...\n'
          + '[2026-04-03 23:59:52] Loading 3,200 incident articles...\n'
          + '[2026-04-03 23:59:53] Loading 847 monitoring rules...\n'
          + '[2026-04-03 23:59:54] Loading 156 automation scripts...\n'
          + '[2026-04-03 23:59:55] Connecting to monitoring targets...\n'
          + '[2026-04-03 23:59:56] Establishing alert channels...\n'
          + '[2026-04-03 23:59:57] Dashboard rendering complete.\n'
          + '\n'
          + '[2026-04-03 23:59:58] === ARK SYSTEM ACTIVATED ===\n'
          + '[2026-04-03 23:59:58] All systems operational.\n'
          + '[2026-04-03 23:59:58] Welcome aboard, sre.\n'
          + '[2026-04-03 23:59:58] Fair winds and following seas. -- Wang Lei\n'
          + '\n'
          + '[2026-04-03 23:59:59] ACTIVATION_STATUS=SUCCESS\n'
          + '[2026-04-03 23:59:59] Alert level changed: P0 -> ALL CLEAR\n'
          + '[2026-04-03 23:59:59] 90-day countdown: COMPLETE',
      },
      // No individual successFeedback — the closing dialog handles the grand finale
      successFeedback: {
        npc: 'system',
        text: '[系统通知] 全部告警已清除。告警级别：P0 -> ALL CLEAR。方舟系统已完全激活。90天倒计时归零。',
      },
      errorFeedback: {
        generic: '执行激活脚本 ./bin/activate.sh，然后用 tail logs/activation.log 或 grep SUCCESS logs/activation.log 确认成功。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[倒计时] 第 90 天 / 共 90 天 —— 23:55' },
      { npc: 'chen', text: '...都来了？好。今晚是倒计时最后一天。在开始之前，我有些话要说。' },
      { npc: 'chen', text: '老王走之前，交给我一封信和一个任务。信是给接班人的，任务是在合适的时候把信交出去。' },
      { npc: 'chen', text: '这三个月，我一直在观察。每一次告警，每一次排查，你的每一步操作我都看在眼里。' },
      { npc: 'chen', text: '新人，你准备好了。这是老王写给你的信。' },
      { npc: 'system', text: '[老陈递过来一个信封。信封上写着："致我的接班人——当你准备好的时候拆开。"]' },
      { npc: 'zhang', text: '......老陈，你一直知道那些故障是压力测试？' },
      { npc: 'chen', text: '知道。老王让我不要插手，让新人自己成长。他说："被推着走的人，终究走不远。"' },
      { npc: 'xiaomei', text: '读了信之后...我们去激活方舟吧。这是老王留给我们的最后一个任务。' },
      { npc: 'zhang', text: '最后一关。七个步骤，七个章节的技能。从 find 开始，到 tail 结束。出发。' },
    ],
    stepDialogs: {
      0: [
        { npc: 'zhang', text: 'find 和 cat——你最早学会的两个命令。一切从这里开始，也从这里结束。' },
      ],
      2: [
        { npc: 'xiaomei', text: '还记得第三章那次权限危机吗？chmod 755、chmod +x，当时觉得好难。现在闭着眼都能打出来。' },
      ],
      4: [
        { npc: 'zhang', text: '服务启动中...你还记得第六章学 nohup 的时候吗？当时你连后台运行和前台运行都分不清。' },
        { npc: 'zhang', text: '现在你不假思索就用了 nohup。成长就是这样，在不知不觉间。' },
      ],
      6: [
        { npc: 'system', text: '[时间 23:59:50 — 方舟系统最终激活程序启动]' },
        { npc: 'zhang', text: '......' },
        { npc: 'xiaomei', text: '......' },
        { npc: 'chen', text: '......看着吧。' },
      ],
    },
    closing: [
      { npc: 'system', text: '[2026-04-04 00:00:00] 方舟系统完全激活。监控面板全部亮绿。90天倒计时归零。' },
      { npc: 'system', text: '[Dashboard] 全部 47 个监控目标：正常 (47/47)' },
      { npc: 'zhang', text: '......全绿了。所有指标，全部正常。' },
      { npc: 'zhang', text: '我在这个团队七年了，见过老王从零搭起这套系统。我一直以为他离开是放弃了。' },
      { npc: 'zhang', text: '原来老王不是在搞破坏，他是在等一个能真正接班的人。那些压力测试是他的面试题，方舟是他的毕业礼物。' },
      { npc: 'xiaomei', text: '3200 篇故障案例、847 条监控规则、156 个自动化脚本...这是老王八年的心血。他全留给我们了。' },
      { npc: 'chen', text: '老王还留了一样东西。' },
      { npc: 'system', text: '[老陈从公文包里取出一份文件]' },
      { npc: 'chen', text: '这是老王写的推荐信。他在你入职第一天就写好了，只是一直放在我这里。' },
      { npc: 'chen', text: '"致人力资源部：经过 90 天的综合考核，我推荐此人晋升为首席 SRE 工程师。他已具备独立管理整个系统的能力。签名：王磊。"' },
      { npc: 'zhang', text: '......入职第一天就写好了？那个时候你连 ls 都不太会用。' },
      { npc: 'chen', text: '老王说："我看的不是他会什么，是他愿不愿意学。愿意学的人，90 天足够了。"' },
      { npc: 'xiaomei', text: '......' },
      { npc: 'zhang', text: '别难过。接下来的路，我们一起走。有方舟在，有团队在。' },
      { npc: 'zhang', text: '新人——不，应该叫你同事了。欢迎正式加入 CloudPioneer SRE 团队。' },
      { npc: 'system', text: '[恭喜通关 Terminal Quest！你已从 Linux 新手成长为合格的 SRE 工程师。]' },
      { npc: 'system', text: '[方舟系统将继续守护 CloudPioneer 的每一天。而你，已经准备好了。]' },
      { npc: 'system', text: '[Fair winds and following seas. -- Wang Lei]' },
    ],
  },

  storyClues: [
    {
      id: 'clue-7-4-wang-letter',
      title: '老王的信',
      content:
        '老王在信中揭示了一切：压力测试是精心设计的考核，方舟系统是他八年经验的结晶。'
        + '他在等一个愿意学习的接班人。"你已经准备好了。加油。"',
      triggerCommand: 'cat docs/wang_letter.txt',
      hidden: false,
    },
    {
      id: 'clue-7-4-ark-complete',
      title: '方舟：八年心血的结晶',
      content:
        '方舟系统包含 3200 篇故障案例、847 条监控规则、156 个自动化脚本。'
        + '2019-2026 年间，事故数量从 342 降到 28（Q1），MTTR 从 45 分钟降到 5 分钟，'
        + '自动化解决率从 0% 到 93%。这是老王一个人推动的变革。',
      triggerCommand: 'cat data/incident_history/summary.csv',
      hidden: false,
    },
    {
      id: 'clue-7-4-recommendation',
      title: '老王的推荐信——首席 SRE',
      content:
        '老王在新人入职第一天就写好了推荐信，推荐晋升为"首席 SRE 工程师"。'
        + '他看的不是能力，是学习意愿。"愿意学的人，90 天足够了。"',
      hidden: false,
    },
    {
      id: 'clue-7-4-seven-chapters',
      title: '七个章节的回响',
      content:
        '方舟的七步激活流程恰好对应七个章节的核心技能：文件操作(find)、搜索(grep)、'
        + '权限(chmod)、网络(curl)、文本处理(sed)、脚本(nohup)、运维(tail)。'
        + '从第一章到最后一章，一个完整的轮回。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat docs/wang_letter.txt',
      response:
        '致我的接班人：\n'
        + '\n'
        + '如果你读到这封信，说明你已经通过了我所有的测试。\n'
        + '\n'
        + '说实话，写这封信的时候我犹豫了很久。离开一个工作了八年的地方，\n'
        + '把亲手搭建的系统交给一个素未谋面的人——这种感觉很复杂。\n'
        + '\n'
        + '但我不得不走了。家里有更需要我的人。\n'
        + '\n'
        + '这三个月来，我通过那些"故障"观察你。我看到你从手忙脚乱到镇定自若，\n'
        + '从只会 ls 和 cd 到能用管道组合解决复杂问题。你的成长速度超出了我的预期。\n'
        + '\n'
        + '方舟系统是我这八年所有经验的结晶。\n'
        + '它不会替代你思考，但它会在你需要的时候给你答案。\n'
        + '\n'
        + '你已经准备好了。加油。\n'
        + '\n'
        + '                                                王磊\n'
        + '                                          2026年2月4日',
      npcReaction: {
        npc: 'zhang',
        text: '......老王。我真的错怪你了。这三个月你不是消失了，你一直在，一直在看着我们。',
      },
      achievement: 'wang-final-letter',
      xpBonus: 100,
    },
    {
      trigger: 'cat data/incident_history/summary.csv',
      response:
        'year,total_incidents,p0,p1,p2,p3,mttr_minutes,resolved_by_automation\n'
        + '2019,342,2,18,95,227,45,0\n'
        + '2020,298,1,15,82,200,38,12\n'
        + '2021,265,1,12,70,182,32,45\n'
        + '2022,224,0,8,58,158,25,78\n'
        + '2023,187,0,5,42,140,18,110\n'
        + '2024,156,0,3,35,118,12,128\n'
        + '2025,134,0,2,28,104,8,120\n'
        + '2026-Q1,28,0,0,8,20,5,26',
      npcReaction: {
        npc: 'xiaomei',
        text: '从 342 起事故到 28 起...MTTR 从 45 分钟到 5 分钟...自动化解决率 93%。老王一个人，用八年时间，改变了一切。',
      },
      achievement: 'wang-legacy',
      xpBonus: 50,
    },
    {
      trigger: 'cat data/knowledge_base/index.json',
      response:
        '{\n'
        + '  "total_articles": 3200,\n'
        + '  "categories": {\n'
        + '    "cpu_issues": 420, "memory_issues": 380, "disk_issues": 350,\n'
        + '    "network_issues": 290, "application_errors": 560, "security_incidents": 180,\n'
        + '    "deployment_failures": 240, "database_issues": 310,\n'
        + '    "configuration_errors": 270, "capacity_planning": 200\n'
        + '  },\n'
        + '  "note": "八年运维经验，3200个真实案例。每一个都是血泪教训。"\n'
        + '}',
      npcReaction: {
        npc: 'zhang',
        text: '"每一个都是血泪教训"...老王啊，你把自己的全部都留在了这里。3200 个案例，3200 次深夜告警。',
      },
      xpBonus: 30,
    },
    {
      trigger: 'cat docs/architecture.txt',
      response:
        '方舟系统架构\n'
        + '==============\n'
        + '\n'
        + '                    +--------------+\n'
        + '                    |  Dashboard   | :3000\n'
        + '                    +------+-------+\n'
        + '                           |\n'
        + '                    +------+-------+\n'
        + '                    |  ARK Core    | :8080\n'
        + '                    +------+-------+\n'
        + '                           |\n'
        + '              +------------+------------+\n'
        + '              |            |            |\n'
        + '       +------+-----+ +---+----+ +-----+------+\n'
        + '       |  Monitor   | |  Sync  | | Knowledge  |\n'
        + '       |   :9090    | | :9200  | |    Base    |\n'
        + '       +------------+ +--------+ +------------+',
      npcReaction: {
        npc: 'zhang',
        text: '架构清晰，模块解耦。监控、同步、知识库各司其职，Core 做中央协调。教科书级别的设计。',
      },
      xpBonus: 20,
    },
    {
      trigger: 'ls',
      response: 'bin/  conf/  data/  docs/  logs/  scripts/',
      npcReaction: {
        npc: 'zhang',
        text: '你最先学会的命令——ls。一切的起点。从 ls 到激活方舟，你走了 90 天。',
      },
      xpBonus: 10,
    },
    {
      trigger: 'whoami',
      response: 'sre',
      npcReaction: {
        npc: 'chen',
        text: '你是 SRE。不是"新人"，不是"实习生"。从今天起，你是 CloudPioneer 的首席 SRE 工程师。',
      },
      achievement: 'identity-confirmed',
      xpBonus: 25,
    },
    {
      trigger: 'history',
      response:
        '    1  ls\n'
        + '    2  cd /home/sre\n'
        + '    3  cat README.txt\n'
        + '    ...\n'
        + '  847  grep COMPLETE logs/sync_complete.log\n'
        + '  848  chmod +x bin/*\n'
        + '  849  sed -i \'s/ACTIVATED=false/ACTIVATED=true/\' conf/ark.conf\n'
        + '  850  nohup scripts/start_all.sh &\n'
        + '  851  curl http://localhost:8080/health\n'
        + '  852  ./bin/activate.sh\n'
        + '  853  history',
      npcReaction: {
        npc: 'zhang',
        text: '853 条命令。从第一条 ls 到最后一条 history。每一条都是你成长的脚印。',
      },
      achievement: 'journey-complete',
      xpBonus: 50,
    },
  ],
}
