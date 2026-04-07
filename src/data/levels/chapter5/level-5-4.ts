import type { LevelConfig } from '@/types/level'

export const level5_4: LevelConfig = {
  id: '5-4',
  chapterId: 5,
  title: '解密遗产',
  type: 'standard',

  scene: {
    alert: {
      level: 'P2',
      title: '遗留系统核心脚本解读 — 老王的自动化核心',
      description: '多个关卡的线索指向 /opt/legacy 目录下的核心自动化脚本。该脚本大量使用文本处理命令，注释中疑似隐藏加密信息。必须完整解读该脚本，才能理解并接管遗留系统。',
      impact: '遗留系统核心逻辑不明，任何变更都有引发级联故障的风险',
      time: '09:00',
    },
    briefing: '所有线索都指向这里——老王的核心自动化脚本。张哥说必须彻底读懂它，才能真正接管这套系统。老陈提醒你：老王写代码有个习惯，喜欢在注释里藏彩蛋。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/opt/legacy',
  },

  skillBriefing: [
    {
      command: 'sed -n (范围匹配)',
      description: 'sed 的范围打印 —— 提取两个标记之间的所有内容',
      syntax: 'sed -n \'/开始标记/,/结束标记/p\' <文件>',
      examples: [
        { cmd: 'sed -n \'/BEGIN/,/END/p\' file.txt', desc: '提取 BEGIN 和 END 之间的所有行（含标记行）' },
        { cmd: 'sed -n \'10,20p\' file.txt', desc: '提取第 10~20 行' },
        { cmd: 'sed -n \'/^#/p\' file.txt', desc: '只打印以 # 开头的行（注释行）' },
      ],
      isNew: true,
    },
    {
      command: 'tr (ROT13 解码)',
      description: 'tr 的字符映射 —— 可用于简单的加密/解密（如 ROT13）',
      syntax: 'tr \'A-Za-z\' \'N-ZA-Mn-za-m\'',
      examples: [
        { cmd: 'echo "Uryyb" | tr \'A-Za-z\' \'N-ZA-Mn-za-m\'', desc: 'ROT13 解码：Uryyb -> Hello' },
        { cmd: 'cat secret.txt | tr \'A-Za-z\' \'N-ZA-Mn-za-m\'', desc: '解码整个文件' },
      ],
      isNew: true,
    },
    {
      command: 'cat / less',
      description: '查看文件内容',
      syntax: 'cat <文件>  /  less <文件>',
      examples: [
        { cmd: 'cat script.sh', desc: '查看脚本内容' },
        { cmd: 'less script.sh', desc: '分页查看长文件' },
      ],
      isNew: false,
    },
    {
      command: 'grep "^#"',
      description: '匹配以 # 开头的行（提取注释）',
      syntax: 'grep "^#" <文件>',
      examples: [
        { cmd: 'grep "^#" script.sh', desc: '提取脚本中的所有注释行' },
      ],
      isNew: false,
    },
    {
      command: 'grep -n',
      description: '搜索并显示行号',
      syntax: 'grep -n "模式" <文件>',
      examples: [
        { cmd: 'grep -n "TODO\\|FIXME" script.sh', desc: '找出所有 TODO 和 FIXME 标记及其行号' },
      ],
      isNew: false,
    },
    {
      command: 'awk + grep + sed 组合',
      description: '文本处理三剑客组合 —— 复杂文本分析的终极武器',
      syntax: '组合使用管道串联多个命令',
      examples: [
        { cmd: 'grep "pattern" file | awk \'{print $2}\' | sed \'s/old/new/g\'', desc: '搜索 -> 提取 -> 替换' },
      ],
      isNew: false,
    },
    {
      command: 'tee',
      description: '同时输出到屏幕和文件',
      syntax: '命令 | tee <文件>',
      examples: [
        { cmd: 'echo "findings" | tee report.txt', desc: '结果同时显示和保存' },
      ],
      isNew: false,
    },
  ],

  // ============================================================
  // 虚拟文件系统 — Boss Level
  //
  // /opt/legacy 是老王的核心目录，多个章节的线索汇聚于此
  // 核心文件：legacy_master.sh — 大量注释、ROT13 加密消息、真实运维逻辑
  // /opt/legacy/ark/ — 多次被提及的神秘目录，包含完整工具集
  //
  // 目录结构：
  //   /opt/legacy/                     — 遗留系统根目录
  //   /opt/legacy/ark/                 — 老王的核心工具集（方舟）
  //   /opt/legacy/ark/modules/         — 模块化脚本
  //   /opt/legacy/conf/                — 配置文件
  // ============================================================
  virtualFS: {
    directories: {
      '/opt/legacy/': ['ark', 'conf', 'legacy_master.sh', 'README.wang', '.wang_notes'],
      '/opt/legacy/ark/': [
        'modules', 'data_export.sh', 'legacy_sync.sh',
        'perf_analyzer.sh', 'health_check.sh', 'MANIFEST.txt',
      ],
      '/opt/legacy/ark/modules/': [
        'db_connector.sh', 'log_rotator.sh', 'alert_dispatcher.sh', 'crypto_utils.sh',
      ],
      '/opt/legacy/conf/': ['sync_targets.conf', 'alert_rules.yml', 'cron_schedule.conf'],
    },

    files: {
      // ---- 核心脚本：老王的自动化系统主控脚本 ----
      // 集成了所有自动化功能：数据同步、日志轮转、健康检查、告警
      // 注释中隐藏了 ROT13 加密的消息（老王给后继者的信）
      '/opt/legacy/legacy_master.sh':
        '#!/bin/bash\n'
        + '# ============================================================\n'
        + '# CloudPioneer Legacy Automation System - Master Controller\n'
        + '# ============================================================\n'
        + '# Author:  wang (w@cloudpioneer.com)\n'
        + '# Created: 2022-03-15\n'
        + '# Version: 3.7.2\n'
        + '# License: Internal Use Only\n'
        + '#\n'
        + '# FIXME: 数据库连接池在高并发下会溢出，临时方案是凌晨跑\n'
        + '# TODO: 迁移到新的调度框架，别再用 cron 了\n'
        + '# TODO: 把密码从硬编码改成环境变量\n'
        + '# FIXME: legacy_sync 的错误处理基本没有，失败了就静默跳过\n'
        + '#\n'
        + '# === 给继任者的话 ===\n'
        + '# 如果你在看这段注释，说明你已经走了很远。\n'
        + '# 这个系统不是我一个人的成果——它是三年运维经验的结晶。\n'
        + '# 我离开的原因很复杂，但我不想让这些知识随我离开而消失。\n'
        + '#\n'
        + '# WARNING: 下面的代码看起来可能很可怕，但每一行都有它的道理。\n'
        + '# 请先读完所有注释，再决定要不要改动。\n'
        + '# ============================================================\n'
        + '\n'
        + '# 模块加载\n'
        + 'source /opt/legacy/ark/modules/db_connector.sh\n'
        + 'source /opt/legacy/ark/modules/log_rotator.sh\n'
        + 'source /opt/legacy/ark/modules/alert_dispatcher.sh\n'
        + '\n'
        + '# 全局配置\n'
        + 'SYNC_HOST="203.0.113.42"\n'
        + 'SYNC_PORT=4444\n'
        + 'DB_HOST="db.cloudpioneer.internal"\n'
        + 'DB_USER="legacy_admin"\n'
        + 'DB_PASS="Cp2022!Legacy"    # FIXME: 不应该硬编码密码\n'
        + 'LOG_DIR="/var/log/legacy"\n'
        + 'REPORT_DIR="/opt/legacy/reports"\n'
        + '\n'
        + '# ============================================================\n'
        + '# BEGIN SECRET\n'
        + '# Vs lbh pna ernq guvf, lbh ner ernql.\n'
        + '# Gur erny nhgbzngvba vf abg bar crefba jevgvat fpevcgf,\n'
        + '# ohg gur ragver grnz hfvat gur pbzznaq yvar gb fbyir ceboyrzf.\n'
        + '# Xrrc yrneavat. Xrrc dhrfgvbavat.\n'
        + '# /bcg/yrtnpl/nex/ unf gur shyy znahny — rapelcgrq jvgu lbhe fgneg qngr.\n'
        + '# END SECRET\n'
        + '#\n'
        + '# ============================================================\n'
        + '# 核心函数\n'
        + '# ============================================================\n'
        + '\n'
        + '# 数据同步主函数\n'
        + '# 从生产数据库导出关键指标，通过加密通道同步到备份服务器\n'
        + 'sync_data() {\n'
        + '    local timestamp=$(date +%Y%m%d_%H%M%S)\n'
        + '    local export_file="${REPORT_DIR}/sync_${timestamp}.dat"\n'
        + '\n'
        + '    # 步骤1: 导出数据\n'
        + '    db_export --host "${DB_HOST}" --user "${DB_USER}" \\\n'
        + '              --pass "${DB_PASS}" --output "${export_file}" \\\n'
        + '              --tables "metrics,alerts,capacity" \\\n'
        + '              --format csv\n'
        + '\n'
        + '    # 步骤2: 数据脱敏（删除敏感字段）\n'
        + '    # 用 awk 删除包含密码、token 的列\n'
        + '    awk -F\',\' \'{\n'
        + '        for(i=1;i<=NF;i++) {\n'
        + '            if($i !~ /password|token|secret/) {\n'
        + '                printf "%s%s", (i>1?",":""), $i\n'
        + '            }\n'
        + '        }\n'
        + '        print ""\n'
        + '    }\' "${export_file}" > "${export_file}.clean"\n'
        + '\n'
        + '    # 步骤3: 通过 ssh 隧道同步到灾备服务器\n'
        + '    # FIXME: 这里用的是老王个人的 SSH key\n'
        + '    scp -P ${SYNC_PORT} -i /home/wang/.ssh/legacy_key \\\n'
        + '        "${export_file}.clean" \\\n'
        + '        "sync@${SYNC_HOST}:/data/incoming/"\n'
        + '\n'
        + '    # 步骤4: 清理临时文件\n'
        + '    rm -f "${export_file}" "${export_file}.clean"\n'
        + '\n'
        + '    log_info "Sync completed: ${export_file}"\n'
        + '}\n'
        + '\n'
        + '# 日志分析与轮转\n'
        + 'rotate_and_analyze() {\n'
        + '    local error_count=$(grep -c "ERROR" ${LOG_DIR}/app.log)\n'
        + '    local warn_count=$(grep -c "WARN" ${LOG_DIR}/app.log)\n'
        + '\n'
        + '    # 生成摘要 —— 用 tee 同时输出到屏幕和日志\n'
        + '    echo "=== Daily Summary ===" | tee -a ${REPORT_DIR}/daily.log\n'
        + '    echo "Date: $(date)" | tee -a ${REPORT_DIR}/daily.log\n'
        + '    echo "Errors: ${error_count}" | tee -a ${REPORT_DIR}/daily.log\n'
        + '    echo "Warnings: ${warn_count}" | tee -a ${REPORT_DIR}/daily.log\n'
        + '\n'
        + '    # 错误率超过阈值则告警\n'
        + '    if [ ${error_count} -gt 100 ]; then\n'
        + '        alert_dispatch "P2" "Error rate exceeded threshold: ${error_count}"\n'
        + '    fi\n'
        + '\n'
        + '    # 轮转日志\n'
        + '    log_rotate ${LOG_DIR} 30\n'
        + '}\n'
        + '\n'
        + '# 主入口\n'
        + 'main() {\n'
        + '    log_info "Legacy Master starting..."\n'
        + '\n'
        + '    case "$1" in\n'
        + '        sync)\n'
        + '            sync_data\n'
        + '            ;;\n'
        + '        rotate)\n'
        + '            rotate_and_analyze\n'
        + '            ;;\n'
        + '        health)\n'
        + '            health_check_all\n'
        + '            ;;\n'
        + '        *)\n'
        + '            echo "Usage: $0 {sync|rotate|health}"\n'
        + '            exit 1\n'
        + '            ;;\n'
        + '    esac\n'
        + '\n'
        + '    log_info "Legacy Master finished."\n'
        + '}\n'
        + '\n'
        + 'main "$@"',

      // ---- 老王的 README ----
      '/opt/legacy/README.wang':
        '# Legacy Automation System\n'
        + '# =======================\n'
        + '#\n'
        + '# 这套系统是我在 2022 年搭建的，用来自动化日常运维。\n'
        + '# 核心功能：数据同步、日志分析、健康检查、告警分发。\n'
        + '#\n'
        + '# 如果你在读这个文件，说明我已经不在了（指离职）。\n'
        + '#\n'
        + '# 几点注意事项：\n'
        + '# 1. legacy_master.sh 是主控脚本，所有功能从这里调用\n'
        + '# 2. ark/ 目录下是各个子模块\n'
        + '# 3. 有些注释里藏了东西，别怪我没提醒你 ;)\n'
        + '# 4. 那个 203.0.113.42 不是什么可疑服务器，是我自费租的备份机\n'
        + '#    公司的备份方案太烂了，我自己加了一层保险\n'
        + '#\n'
        + '# 最后：如果你能把这套系统完全理解并改进，\n'
        + '# 那你就是这个团队需要的人。加油。\n'
        + '#\n'
        + '# —— Wang, 2024-01-08',

      // ---- 隐藏笔记（以 . 开头的隐藏文件） ----
      '/opt/legacy/.wang_notes':
        '# 个人备忘 - 请勿外传\n'
        + '# ==================\n'
        + '#\n'
        + '# Q: 为什么用 ROT13？\n'
        + '# A: 不是为了真正加密，只是为了筛选——如果你连 ROT13 都不知道，\n'
        + '#    说明你还没准备好维护这套系统。\n'
        + '#\n'
        + '# Q: 203.0.113.42 到底是什么？\n'
        + '# A: 灾备服务器。公司不批预算，我自己掏钱租的。\n'
        + '#    每月 ¥200，跑了两年。如果公司数据真出大事，\n'
        + '#    这台机器上有最近 180 天的完整备份。\n'
        + '#\n'
        + '# Q: 为什么 legacy_sync 要在凌晨 3 点跑？\n'
        + '# A: 数据量大，只有低峰期才不影响业务。虽然还是有点影响，\n'
        + '#    但总比没有备份好。TODO: 优化 SQL 查询减少锁表时间。\n'
        + '#\n'
        + '# 入职日期：20220315\n'
        + '#\n'
        + '# —— W',

      // ---- ARK 目录清单 ----
      '/opt/legacy/ark/MANIFEST.txt':
        '# ARK (Automated Recovery Kit) - File Manifest\n'
        + '# =============================================\n'
        + '#\n'
        + '# legacy_sync.sh      - 数据同步到灾备服务器\n'
        + '# data_export.sh      - 数据库导出工具\n'
        + '# perf_analyzer.sh    - 性能分析器（检测异常时段）\n'
        + '# health_check.sh     - 全链路健康检查\n'
        + '#\n'
        + '# modules/\n'
        + '#   db_connector.sh    - 数据库连接管理\n'
        + '#   log_rotator.sh     - 日志轮转（保留30天）\n'
        + '#   alert_dispatcher.sh - 告警分发（邮件+企业微信）\n'
        + '#   crypto_utils.sh    - 加密工具集\n'
        + '#\n'
        + '# 完整文档位于 /opt/legacy/ark/docs/ (encrypted)\n'
        + '# 解密密码：运维负责人的入职日期 (YYYYMMDD)\n'
        + '#\n'
        + '# "一个人撑起来的系统，终究需要交给团队。" —— W',

      // ---- 各子脚本 ----
      '/opt/legacy/ark/legacy_sync.sh':
        '#!/bin/bash\n'
        + '# Legacy Data Sync\n'
        + '# Cron: 0 3 * * * (每天凌晨3点)\n'
        + '# TODO: 优化查询，减少对生产数据库的影响\n'
        + '# FIXME: 没有错误重试机制，失败直接跳过\n'
        + '#\n'
        + 'source /opt/legacy/ark/modules/db_connector.sh\n'
        + '\n'
        + 'SYNC_TARGET="203.0.113.42"\n'
        + 'SYNC_PORT=4444\n'
        + '\n'
        + 'db_export --full-dump --compress | \\\n'
        + '    ssh -p ${SYNC_PORT} sync@${SYNC_TARGET} \\\n'
        + '    "cat > /data/backup/$(date +%Y%m%d).sql.gz"\n'
        + '\n'
        + '# 同步完成后通知\n'
        + 'echo "$(date): sync completed" >> /var/log/legacy/sync.log',

      '/opt/legacy/ark/data_export.sh':
        '#!/bin/bash\n'
        + '# Data Export Utility\n'
        + '# Exports specified tables to CSV format\n'
        + '# FIXME: 输出格式用了 Tab 和 ## 标记，应该统一成标准 CSV\n'
        + '#\n'
        + 'db_export() {\n'
        + '    mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" \\\n'
        + '          -e "SELECT * FROM $table" \\\n'
        + '          | awk -F\'\\t\' \'{for(i=1;i<=NF;i++) printf "%s%s",(i>1?"\\t":""),($i ~ /^[A-Z]/?("##"$i"##"):$i); print ""}\'\n'
        + '}',

      '/opt/legacy/ark/perf_analyzer.sh':
        '#!/bin/bash\n'
        + '# Performance Analyzer\n'
        + '# Detects anomalous time windows in performance logs\n'
        + '#\n'
        + '# Usage: ./perf_analyzer.sh <log_file> [threshold_ms]\n'
        + '#\n'
        + 'THRESHOLD=${2:-500}\n'
        + 'awk -v thresh="$THRESHOLD" \'{\n'
        + '    rt=$NF; gsub(/ms/,"",rt)\n'
        + '    if(rt > thresh) {\n'
        + '        split($2,t,":")\n'
        + '        hour=t[1]\n'
        + '        slow[hour]++\n'
        + '    }\n'
        + '} END {\n'
        + '    for(h in slow)\n'
        + '        printf "Hour %s: %d slow requests (>%dms)\\n", h, slow[h], thresh\n'
        + '}\' "$1" | sort -t: -k1 -n',

      '/opt/legacy/ark/health_check.sh':
        '#!/bin/bash\n'
        + '# Health Check - All Services\n'
        + '#\n'
        + 'check_services() {\n'
        + '    for svc in api-gateway order-service user-service product-service; do\n'
        + '        status=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/${svc}/health)\n'
        + '        echo "${svc}: ${status}"\n'
        + '    done\n'
        + '}\n'
        + '\n'
        + 'check_db() {\n'
        + '    mysql -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" -e "SELECT 1" > /dev/null 2>&1\n'
        + '    echo "database: $?"\n'
        + '}\n'
        + '\n'
        + 'check_services\n'
        + 'check_db',

      // ---- 模块脚本 ----
      '/opt/legacy/ark/modules/db_connector.sh':
        '#!/bin/bash\n'
        + '# Database Connection Manager\n'
        + '# 管理数据库连接池和超时\n'
        + '#\n'
        + 'DB_POOL_SIZE=25\n'
        + 'DB_TIMEOUT=5000\n'
        + '\n'
        + 'db_connect() {\n'
        + '    mysql -h "${1:-$DB_HOST}" -u "${2:-$DB_USER}" -p"${3:-$DB_PASS}" \\\n'
        + '          --connect-timeout=${DB_TIMEOUT}\n'
        + '}\n'
        + '\n'
        + 'db_export() {\n'
        + '    local opts=""\n'
        + '    while [ $# -gt 0 ]; do\n'
        + '        case "$1" in\n'
        + '            --full-dump) opts="${opts} --all-databases" ;;\n'
        + '            --compress)  opts="${opts} | gzip" ;;\n'
        + '            *) opts="${opts} $1" ;;\n'
        + '        esac\n'
        + '        shift\n'
        + '    done\n'
        + '    eval "mysqldump ${opts}"\n'
        + '}',

      '/opt/legacy/ark/modules/log_rotator.sh':
        '#!/bin/bash\n'
        + '# Log Rotation Module\n'
        + '# 日志轮转：压缩超过 retain_days 的日志，删除超过 90 天的归档\n'
        + '#\n'
        + 'log_rotate() {\n'
        + '    local log_dir="$1"\n'
        + '    local retain_days="${2:-30}"\n'
        + '    find "${log_dir}" -name "*.log" -mtime +${retain_days} -exec gzip {} \\;\n'
        + '    find "${log_dir}" -name "*.gz" -mtime +90 -delete\n'
        + '}\n'
        + '\n'
        + 'log_info()  { echo "[$(date +%H:%M:%S)] INFO  $*" >> /var/log/legacy/master.log; }\n'
        + 'log_warn()  { echo "[$(date +%H:%M:%S)] WARN  $*" >> /var/log/legacy/master.log; }\n'
        + 'log_error() { echo "[$(date +%H:%M:%S)] ERROR $*" >> /var/log/legacy/master.log; }',

      '/opt/legacy/ark/modules/alert_dispatcher.sh':
        '#!/bin/bash\n'
        + '# Alert Dispatcher\n'
        + '# Supports: email, WeChat Work webhook\n'
        + '#\n'
        + 'WECHAT_WEBHOOK="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=REDACTED"\n'
        + 'ALERT_EMAIL="sre-team@cloudpioneer.com"\n'
        + '\n'
        + 'alert_dispatch() {\n'
        + '    local level="$1"\n'
        + '    local message="$2"\n'
        + '\n'
        + '    # 邮件通知\n'
        + '    echo "${message}" | mail -s "[${level}] Legacy Alert" "${ALERT_EMAIL}"\n'
        + '\n'
        + '    # 企业微信通知\n'
        + '    curl -s -X POST "${WECHAT_WEBHOOK}" \\\n'
        + '         -H "Content-Type: application/json" \\\n'
        + '         -d "{\\\"msgtype\\\": \\\"text\\\", \\\"text\\\": {\\\"content\\\": \\\"[${level}] ${message}\\\"}}" \\\n'
        + '         > /dev/null\n'
        + '}',

      '/opt/legacy/ark/modules/crypto_utils.sh':
        '#!/bin/bash\n'
        + '# Crypto Utilities\n'
        + '# ROT13, Base64, simple XOR\n'
        + '#\n'
        + '# 老王的加密哲学：\n'
        + '# "真正的安全不在于加密算法多复杂，而在于你是否理解你在保护什么。"\n'
        + '# "ROT13 不是加密，是门槛。能解开它的人，才有资格看到后面的内容。"\n'
        + '#\n'
        + 'rot13() {\n'
        + '    tr \'A-Za-z\' \'N-ZA-Mn-za-m\'\n'
        + '}\n'
        + '\n'
        + 'b64_encode() {\n'
        + '    base64\n'
        + '}\n'
        + '\n'
        + 'b64_decode() {\n'
        + '    base64 -d\n'
        + '}',

      // ---- 配置文件 ----
      '/opt/legacy/conf/sync_targets.conf':
        '# Sync Target Configuration\n'
        + '# Format: host:port:path:schedule\n'
        + '#\n'
        + '203.0.113.42:4444:/data/backup:0 3 * * *\n'
        + '# 10.0.0.50:22:/backup/legacy:0 4 * * *    # 内网备份（已停用）\n'
        + '#\n'
        + '# 注意：203.0.113.42 是老王个人租用的灾备服务器\n'
        + '# 联系方式见 .wang_notes',

      '/opt/legacy/conf/alert_rules.yml':
        '# Alert Rules\n'
        + 'rules:\n'
        + '  - name: high_error_rate\n'
        + '    condition: error_count > 100\n'
        + '    level: P2\n'
        + '    notify: [email, wechat]\n'
        + '  - name: slow_response\n'
        + '    condition: avg_response_time > 500ms\n'
        + '    level: P3\n'
        + '    notify: [wechat]\n'
        + '  - name: sync_failure\n'
        + '    condition: sync_exit_code != 0\n'
        + '    level: P1\n'
        + '    notify: [email, wechat, sms]\n'
        + '    # 同步失败意味着灾备数据可能丢失\n'
        + '    escalation: 30m',

      '/opt/legacy/conf/cron_schedule.conf':
        '# Cron Schedule for Legacy Automation\n'
        + '# ====================================\n'
        + '#\n'
        + '# 0 3 * * *  /opt/legacy/legacy_master.sh sync      # 数据同步\n'
        + '# 0 5 * * *  /opt/legacy/legacy_master.sh rotate     # 日志轮转+日报\n'
        + '# */5 * * * * /opt/legacy/legacy_master.sh health    # 健康检查(每5分钟)\n'
        + '#\n'
        + '# Status: ALL ENTRIES REMOVED on 2024-01-10\n'
        + '# Removed by: unknown (no audit trail)\n'
        + '#\n'
        + '# 谁干的？ —— chen, 2024-01-12',
    },

    metadata: {
      '/opt/legacy/legacy_master.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '3.2K', modified: 'Jan  8 22:00',
      },
      '/opt/legacy/README.wang': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '620', modified: 'Jan  8 22:30',
      },
      '/opt/legacy/.wang_notes': {
        permissions: '-rw-------', owner: 'wang', group: 'wang',
        size: '480', modified: 'Jan  8 23:00',
      },
      '/opt/legacy/ark/MANIFEST.txt': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '540', modified: 'Jan  8 21:00',
      },
      '/opt/legacy/ark/legacy_sync.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '380', modified: 'Dec 20 03:00',
      },
      '/opt/legacy/ark/data_export.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '420', modified: 'Nov  8 14:00',
      },
      '/opt/legacy/ark/perf_analyzer.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '350', modified: 'Dec 15 10:00',
      },
      '/opt/legacy/ark/health_check.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '320', modified: 'Nov 20 15:00',
      },
      '/opt/legacy/ark/modules/db_connector.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '460', modified: 'Oct 10 09:00',
      },
      '/opt/legacy/ark/modules/log_rotator.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '280', modified: 'Sep  5 14:00',
      },
      '/opt/legacy/ark/modules/alert_dispatcher.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '380', modified: 'Oct 20 11:00',
      },
      '/opt/legacy/ark/modules/crypto_utils.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '310', modified: 'Aug 15 16:00',
      },
      '/opt/legacy/conf/sync_targets.conf': {
        permissions: '-rw-r-----', owner: 'wang', group: 'sre',
        size: '220', modified: 'Dec 20 02:00',
      },
      '/opt/legacy/conf/alert_rules.yml': {
        permissions: '-rw-r--r--', owner: 'wang', group: 'sre',
        size: '340', modified: 'Nov 25 08:00',
      },
      '/opt/legacy/conf/cron_schedule.conf': {
        permissions: '-rw-r--r--', owner: 'root', group: 'sre',
        size: '380', modified: 'Jan 12 09:00',
      },
    },
  },

  // ============================================================
  // 七个步骤（Boss Level — 综合运用全章技能）：
  // 步骤 0: cat/less 查看主脚本
  // 步骤 1: grep "^#" 提取所有注释行
  // 步骤 2: grep -n "TODO\|FIXME" 找出所有待办/已知问题
  // 步骤 3: sed -n '/BEGIN SECRET/,/END SECRET/p' 提取隐藏信息
  // 步骤 4: tr ROT13 解码隐藏消息
  // 步骤 5: awk+grep+sed 综合分析脚本关键逻辑
  // 步骤 6: tee+管道 将发现写入报告
  // ============================================================
  steps: [
    // --- 步骤 0: 查看主脚本 ---
    {
      id: 0,
      objective: '查看老王的核心脚本 legacy_master.sh 的内容',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['legacy_master.sh'] },
        { command: 'less', requiredArgs: ['legacy_master.sh'] },
        { command: 'cat', fullPattern: /cat\s+legacy_master\.sh/ },
        { command: 'less', fullPattern: /less\s+legacy_master\.sh/ },
      ],
      outputs: {
        'default':
          '#!/bin/bash\n'
          + '# ============================================================\n'
          + '# CloudPioneer Legacy Automation System - Master Controller\n'
          + '# ============================================================\n'
          + '# Author:  wang (w@cloudpioneer.com)\n'
          + '# Created: 2022-03-15\n'
          + '# Version: 3.7.2\n'
          + '#\n'
          + '# FIXME: 数据库连接池在高并发下会溢出，临时方案是凌晨跑\n'
          + '# TODO: 迁移到新的调度框架，别再用 cron 了\n'
          + '# TODO: 把密码从硬编码改成环境变量\n'
          + '# FIXME: legacy_sync 的错误处理基本没有，失败了就静默跳过\n'
          + '#\n'
          + '# === 给继任者的话 ===\n'
          + '# 如果你在看这段注释，说明你已经走了很远。\n'
          + '# 这个系统不是我一个人的成果——它是三年运维经验的结晶。\n'
          + '# ...\n'
          + '\n'
          + 'SYNC_HOST="203.0.113.42"\n'
          + 'SYNC_PORT=4444\n'
          + 'DB_PASS="Cp2022!Legacy"    # FIXME: 不应该硬编码密码\n'
          + '...\n'
          + '\n'
          + '# BEGIN SECRET\n'
          + '# Vs lbh pna ernq guvf, lbh ner ernql.\n'
          + '# Gur erny nhgbzngvba vf abg bar crefba jevgvat fpevcgf,\n'
          + '# ...(加密内容)...\n'
          + '# END SECRET\n'
          + '\n'
          + 'sync_data() { ... }\n'
          + 'rotate_and_analyze() { ... }\n'
          + 'main() { ... }\n'
          + 'main "$@"\n'
          + '\n'
          + '(完整内容已显示)',
      },
      reusedCommands: { 'cat': '查看文件内容' },
      successFeedback: {
        npc: 'chen',
        text: '这就是老王的核心脚本。注意看——中间有一段 BEGIN SECRET ... END SECRET，里面的文字像乱码。还有好几处 TODO 和 FIXME。他在"给继任者的话"里说这是三年运维经验的结晶...我们一个个拆解。',
      },
      errorFeedback: {
        generic: '用 cat 或 less 查看脚本内容。试试 cat legacy_master.sh',
      },
    },

    // --- 步骤 1: 提取所有注释行 ---
    {
      id: 1,
      objective: '用 grep 提取脚本中所有注释行（以 # 开头的行）',
      correctAnswers: [
        { command: 'grep', fullPattern: /grep\s+['"]?\^#['"]?\s+legacy_master\.sh/ },
        { command: 'grep', fullPattern: /grep\s+['"]#['"]?\s+legacy_master\.sh/ },
      ],
      outputs: {
        'default':
          '#!/bin/bash\n'
          + '# ============================================================\n'
          + '# CloudPioneer Legacy Automation System - Master Controller\n'
          + '# ============================================================\n'
          + '# Author:  wang (w@cloudpioneer.com)\n'
          + '# Created: 2022-03-15\n'
          + '# Version: 3.7.2\n'
          + '# License: Internal Use Only\n'
          + '#\n'
          + '# FIXME: 数据库连接池在高并发下会溢出，临时方案是凌晨跑\n'
          + '# TODO: 迁移到新的调度框架，别再用 cron 了\n'
          + '# TODO: 把密码从硬编码改成环境变量\n'
          + '# FIXME: legacy_sync 的错误处理基本没有，失败了就静默跳过\n'
          + '#\n'
          + '# === 给继任者的话 ===\n'
          + '# 如果你在看这段注释，说明你已经走了很远。\n'
          + '# 这个系统不是我一个人的成果——它是三年运维经验的结晶。\n'
          + '# 我离开的原因很复杂，但我不想让这些知识随我离开而消失。\n'
          + '#\n'
          + '# WARNING: 下面的代码看起来可能很可怕，但每一行都有它的道理。\n'
          + '# 请先读完所有注释，再决定要不要改动。\n'
          + '# ============================================================\n'
          + '# 模块加载\n'
          + '# 全局配置\n'
          + '# ============================================================\n'
          + '# BEGIN SECRET\n'
          + '# Vs lbh pna ernq guvf, lbh ner ernql.\n'
          + '# Gur erny nhgbzngvba vf abg bar crefba jevgvat fpevcgf,\n'
          + '# ohg gur ragver grnz hfvat gur pbzznaq yvar gb fbyir ceboyrzf.\n'
          + '# Xrrc yrneavat. Xrrc dhrfgvbavat.\n'
          + '# /bcg/yrtnpl/nex/ unf gur shyy znahny — rapelcgrq jvgu lbhe fgneg qngr.\n'
          + '# END SECRET\n'
          + '#\n'
          + '# ============================================================\n'
          + '# 核心函数\n'
          + '# ============================================================\n'
          + '# 数据同步主函数\n'
          + '# 从生产数据库导出关键指标，通过加密通道同步到备份服务器\n'
          + '    # 步骤1: 导出数据\n'
          + '    # 步骤2: 数据脱敏（删除敏感字段）\n'
          + '    # 用 awk 删除包含密码、token 的列\n'
          + '    # 步骤3: 通过 ssh 隧道同步到灾备服务器\n'
          + '    # FIXME: 这里用的是老王个人的 SSH key\n'
          + '    # 步骤4: 清理临时文件\n'
          + '# 日志分析与轮转\n'
          + '    # 生成摘要 —— 用 tee 同时输出到屏幕和日志\n'
          + '    # 错误率超过阈值则告警\n'
          + '    # 轮转日志\n'
          + '# 主入口',
      },
      reusedCommands: { 'grep': '用正则 ^# 匹配注释行' },
      successFeedback: {
        npc: 'chen',
        text: '注释量很大！老王虽然代码风格另类，但注释写得很认真。我看到了多个 FIXME 和 TODO，还有那段加密文字。先来精确定位那些标记。',
      },
      errorFeedback: {
        generic: '用 grep "^#" 匹配以 # 开头的行（即注释行）。试试 grep "^#" legacy_master.sh',
      },
    },

    // --- 步骤 2: 搜索 TODO 和 FIXME ---
    {
      id: 2,
      objective: '用 grep -n 搜索所有 TODO 和 FIXME 标记（显示行号）',
      correctAnswers: [
        { command: 'grep', fullPattern: /grep\s+-n\s+['"]TODO\\?\|FIXME['"]?\s+legacy_master\.sh/ },
        { command: 'grep', fullPattern: /grep\s+-n\s+['"]TODO['"]?\s+legacy_master\.sh/ },
        { command: 'grep', fullPattern: /grep\s+-n\s+['"]FIXME['"]?\s+legacy_master\.sh/ },
        { command: 'grep', fullPattern: /grep\s+-nE?\s+['"]TODO|FIXME['"]?\s+legacy_master\.sh/ },
        { command: 'grep', fullPattern: /grep\s+-n\s+['"](TODO|FIXME)['"]?\s+legacy_master\.sh/ },
        // Broad match for any grep -n with TODO or FIXME
        { command: 'grep', fullPattern: /grep\s+-n\s+.*TODO.*legacy_master\.sh/ },
        { command: 'grep', fullPattern: /grep\s+-n\s+.*FIXME.*legacy_master\.sh/ },
      ],
      outputs: {
        'default':
          '10:# FIXME: 数据库连接池在高并发下会溢出，临时方案是凌晨跑\n'
          + '11:# TODO: 迁移到新的调度框架，别再用 cron 了\n'
          + '12:# TODO: 把密码从硬编码改成环境变量\n'
          + '13:# FIXME: legacy_sync 的错误处理基本没有，失败了就静默跳过\n'
          + '32:DB_PASS="Cp2022!Legacy"    # FIXME: 不应该硬编码密码\n'
          + '56:    # FIXME: 这里用的是老王个人的 SSH key',
      },
      reusedCommands: { 'grep -n': '搜索并显示行号' },
      successFeedback: {
        npc: 'zhang',
        text: '6 个标记！3 个 FIXME、2 个 TODO。密码硬编码、缺少错误处理、用个人 SSH key...这些都是严重的安全和可靠性隐患。老王自己都知道这些问题，但他从没修过。现在来看那段加密信息——它可能解释了一切。',
      },
      errorFeedback: {
        generic: '用 grep -n 搜索并显示行号。\\| 可以同时匹配多个模式。试试 grep -n "TODO\\|FIXME" legacy_master.sh',
      },
    },

    // --- 步骤 3: sed 范围匹配提取隐藏信息 ---
    {
      id: 3,
      objective: '用 sed 提取 BEGIN SECRET 和 END SECRET 之间的隐藏信息',
      correctAnswers: [
        { command: 'sed', fullPattern: /sed\s+-n\s+'\/BEGIN SECRET\/,\/END SECRET\/p'\s+legacy_master\.sh/ },
        { command: 'sed', fullPattern: /sed\s+-n\s+"\/BEGIN SECRET\/,\/END SECRET\/p"\s+legacy_master\.sh/ },
        { command: 'sed', fullPattern: /sed\s+-n\s+'\/BEGIN.SECRET\/,\/END.SECRET\/p'\s+legacy_master\.sh/ },
      ],
      outputs: {
        'default':
          '# BEGIN SECRET\n'
          + '# Vs lbh pna ernq guvf, lbh ner ernql.\n'
          + '# Gur erny nhgbzngvba vf abg bar crefba jevgvat fpevcgf,\n'
          + '# ohg gur ragver grnz hfvat gur pbzznaq yvar gb fbyir ceboyrzf.\n'
          + '# Xrrc yrneavat. Xrrc dhrfgvbavat.\n'
          + '# /bcg/yrtnpl/nex/ unf gur shyy znahny — rapelcgrq jvgu lbhe fgneg qngr.\n'
          + '# END SECRET',
      },
      newCommands: ['sed -n (range)'],
      successFeedback: {
        npc: 'chen',
        text: '提取出来了！这段文字看起来像乱码，但仔细看——字母都是合法的英文字符，只是读不通。老王在 ark/modules/crypto_utils.sh 里有个 rot13 函数...这是 ROT13 加密！每个字母移位 13 格。',
      },
      errorFeedback: {
        generic: 'sed -n 配合范围模式可以提取两个标记之间的内容。试试 sed -n \'/BEGIN SECRET/,/END SECRET/p\' legacy_master.sh',
      },
    },

    // --- 步骤 4: tr ROT13 解码 ---
    {
      id: 4,
      objective: '用 tr 对提取出的加密文字进行 ROT13 解码（提示：管道连接上一步的 sed 和 tr）',
      correctAnswers: [
        // sed 提取 + 管道 + tr 解码
        { command: 'sed', fullPattern: /sed\s+-n\s+'\/BEGIN SECRET\/,\/END SECRET\/p'\s+legacy_master\.sh\s*\|\s*tr\s+'A-Za-z'\s+'N-ZA-Mn-za-m'/ },
        { command: 'sed', fullPattern: /sed\s+-n\s+'\/BEGIN.SECRET\/,\/END.SECRET\/p'\s+legacy_master\.sh\s*\|\s*tr\s+'A-Za-z'\s+'N-ZA-Mn-za-m'/ },
        // 也接受其他提取方式 + tr
        { command: 'grep', fullPattern: /grep\s+.*\|\s*tr\s+'A-Za-z'\s+'N-ZA-Mn-za-m'/ },
        { command: 'cat', fullPattern: /.*\|\s*tr\s+'A-Za-z'\s+'N-ZA-Mn-za-m'/ },
      ],
      outputs: {
        'default':
          '# BEGIN SECRET\n'
          + '# If you can read this, you are ready.\n'
          + '# The real automation is not one person writing scripts,\n'
          + '# but the entire team using the command line to solve problems.\n'
          + '# Keep learning. Keep questioning.\n'
          + '# /opt/legacy/ark/ has the full manual — encrypted with your start date.\n'
          + '# END SECRET',
      },
      newCommands: ['tr (ROT13)'],
      successFeedback: {
        npc: 'zhang',
        text: '解出来了！"如果你能读到这里，说明你已经准备好了。真正的自动化不是一个人写脚本，而是整个团队用命令行解决问题。继续学习，继续追问。/opt/legacy/ark/ 里有完整的手册——用你的入职日期加密。" 老王...他一直在找接班人。',
      },
      errorFeedback: {
        generic: 'ROT13 就是把每个字母往后移 13 位。用 tr 做字符映射：tr \'A-Za-z\' \'N-ZA-Mn-za-m\'。把上一步 sed 的输出通过管道传给 tr 即可。试试 sed -n \'/BEGIN SECRET/,/END SECRET/p\' legacy_master.sh | tr \'A-Za-z\' \'N-ZA-Mn-za-m\'',
      },
    },

    // --- 步骤 5: 综合分析脚本关键逻辑 ---
    {
      id: 5,
      objective: '用 grep + awk 组合分析脚本中的关键配置（提取所有变量赋值行：先排除注释再找含 = 的行）',
      correctAnswers: [
        // grep -v 排除注释 + grep =
        { command: 'grep', fullPattern: /grep\s+-v\s+['"]?\^#['"]?\s+legacy_master\.sh\s*\|\s*grep\s+['"]?=/ },
        // 直接 grep 关键变量
        { command: 'grep', fullPattern: /grep\s+['"]?(SYNC_HOST|DB_HOST|SYNC_PORT|HOST|PORT|PASS)['"]?\s+legacy_master\.sh/ },
        // awk 方案
        { command: 'awk', fullPattern: /awk\s+.*=.*legacy_master\.sh/ },
        // grep 包含 = 的行
        { command: 'grep', fullPattern: /grep\s+.*['"]?=.*legacy_master\.sh/ },
        // sed + grep 组合
        { command: 'sed', fullPattern: /sed\s+.*legacy_master\.sh\s*\|\s*grep/ },
      ],
      outputs: {
        'default':
          'SYNC_HOST="203.0.113.42"\n'
          + 'SYNC_PORT=4444\n'
          + 'DB_HOST="db.cloudpioneer.internal"\n'
          + 'DB_USER="legacy_admin"\n'
          + 'DB_PASS="Cp2022!Legacy"    # FIXME: 不应该硬编码密码\n'
          + 'LOG_DIR="/var/log/legacy"\n'
          + 'REPORT_DIR="/opt/legacy/reports"\n'
          + '    local timestamp=$(date +%Y%m%d_%H%M%S)\n'
          + '    local export_file="${REPORT_DIR}/sync_${timestamp}.dat"\n'
          + '    local error_count=$(grep -c "ERROR" ${LOG_DIR}/app.log)\n'
          + '    local warn_count=$(grep -c "WARN" ${LOG_DIR}/app.log)',
      },
      reusedCommands: {
        'grep': '搜索匹配模式',
        'awk': '提取和处理文本',
        'sed': '流编辑处理',
      },
      successFeedback: {
        npc: 'chen',
        text: '关键信息都在这了！SYNC_HOST 就是之前追踪到的 203.0.113.42，端口 4444。数据库密码 "Cp2022!Legacy" 直接硬编码...这是严重的安全隐患。不过现在我们完全看清了这套系统的架构。',
      },
      errorFeedback: {
        generic: '用 grep -v "^#" 先排除注释行，再用 grep "=" 找变量赋值。试试 grep -v "^#" legacy_master.sh | grep "="',
        specific: {
          'cat legacy_master.sh': '文件内容已经看过了，现在用 grep 组合精确提取关键配置信息。',
        },
      },
    },

    // --- 步骤 6: 写入报告 ---
    {
      id: 6,
      objective: '用管道和 tee 将发现写入调查报告 investigation_report.txt',
      correctAnswers: [
        { command: 'echo', fullPattern: /echo\s+.*\|\s*tee\s+investigation_report\.txt/ },
        { command: 'grep', fullPattern: /.*\|\s*tee\s+investigation_report\.txt/ },
        { command: 'awk', fullPattern: /.*\|\s*tee\s+investigation_report\.txt/ },
        { command: 'cat', fullPattern: /.*\|\s*tee\s+investigation_report\.txt/ },
        { command: 'printf', fullPattern: /.*\|\s*tee\s+investigation_report\.txt/ },
        // 也接受重定向
        { command: 'echo', fullPattern: /echo\s+.*>\s*investigation_report\.txt/ },
      ],
      outputs: {
        'default':
          '====================================================\n'
          + '  Legacy System Investigation Report\n'
          + '  Date: 2024-01-15\n'
          + '====================================================\n'
          + '\n'
          + '1. 系统概述:\n'
          + '   - 核心脚本: /opt/legacy/legacy_master.sh (v3.7.2)\n'
          + '   - 作者: wang, 创建于 2022-03-15\n'
          + '   - 功能: 数据同步、日志轮转分析、健康检查、告警分发\n'
          + '\n'
          + '2. 安全隐患 (FIXME x3, TODO x2):\n'
          + '   - 数据库密码硬编码在脚本中\n'
          + '   - 使用老王个人 SSH key 进行数据同步\n'
          + '   - 同步失败无重试机制，静默跳过\n'
          + '   - 数据库连接池溢出问题未修复\n'
          + '\n'
          + '3. 隐藏消息 (ROT13 解码):\n'
          + '   "If you can read this, you are ready.\n'
          + '    The real automation is not one person writing scripts,\n'
          + '    but the entire team using the command line to solve problems."\n'
          + '   /opt/legacy/ark/ 有完整手册，密码是入职日期\n'
          + '\n'
          + '4. 关键发现:\n'
          + '   - 203.0.113.42:4444 是老王自费租用的灾备服务器\n'
          + '   - 数据同步包含脱敏步骤（awk 过滤敏感字段）\n'
          + '   - 所有 cron 条目已于 2024-01-10 被不明身份者删除\n'
          + '   - 老王的真实意图：留下运维遗产给接班人\n'
          + '\n'
          + '(报告已保存到 investigation_report.txt)\n'
          + '====================================================',
      },
      reusedCommands: {
        'tee': '同时输出到屏幕和文件',
        'pipes': '管道串联命令',
        '>': '重定向输出',
      },
      successFeedback: {
        npc: 'zhang',
        text: '完美的调查报告。你用命令行读懂了一整套遗留系统——从架构到隐患到老王的意图。更重要的是，你现在掌握了他用过的每一个工具。',
      },
      errorFeedback: {
        generic: '用 echo 或其他命令将报告内容通过管道传给 tee 保存。试试 echo "调查报告" | tee investigation_report.txt',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'zhang', text: '今天是关键一战。所有线索都指向 /opt/legacy——老王的核心自动化系统。我们要彻底搞清楚它。' },
      { npc: 'chen', text: '老王写代码有个习惯——他喜欢在注释里藏彩蛋。我之前瞄过几眼这个脚本，看到过一些奇怪的"乱码"。' },
      { npc: 'xiaomei', text: '乱码？不会是 bug 吧？' },
      { npc: 'chen', text: '不是 bug，是加密。老王用了某种方式把信息藏在注释里。以他的性格，这不是恶作剧，是某种筛选机制。' },
      { npc: 'zhang', text: '今天要用上你们学过的所有文本处理技能——grep、sed、awk、tr、管道、重定向。这是第五章的 Boss 关，准备好了吗？' },
    ],
    stepDialogs: {
      1: [
        { npc: 'chen', text: '提取注释是代码审查的第一步。好的代码注释比代码本身更有价值——它告诉你"为什么"，而不只是"怎么做"。' },
      ],
      3: [
        { npc: 'zhang', text: 'sed -n 的范围匹配非常强大。/开始模式/,/结束模式/p 可以精确提取两个标记之间的内容。在日志分析、代码审查中都经常用到。' },
        { npc: 'chen', text: '你看到了吧？BEGIN SECRET 和 END SECRET 之间的文字，字母都是合法的但读不通。这不是乱码，是 ROT13——一种把每个字母移位 13 位的简单编码。' },
      ],
      4: [
        { npc: 'xiaomei', text: '老王连加密信息都留在代码里了...他离职前是不是早就知道会有人来接手？' },
        { npc: 'zhang', text: '看来他一直在等——一个能读懂他代码的人。ROT13 不是真正的加密，它是一道门槛：如果你连这都解不开，说明你还没准备好维护这套系统。' },
      ],
      6: [
        { npc: 'zhang', text: '写报告是 SRE 的核心技能。事故排查、系统审计、知识传承——都需要把发现清晰地记录下来。tee 让你边做边记录，一举两得。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '你们做到了。第五章的所有技能——cut、tr、awk、sed、grep、sort、uniq、tee、管道、重定向——全部派上了用场。' },
      { npc: 'chen', text: '老王的消息解出来了："真正的自动化不是一个人写脚本，而是整个团队用命令行解决问题。" 他不是在藏秘密，他是在等一个值得交接的人。' },
      { npc: 'xiaomei', text: '那 /opt/legacy/ark/ 里的加密文档呢？密码是"入职日期"——可他说的是谁的入职日期？' },
      { npc: 'chen', text: '注意他的措辞——"your start date"，你的入职日期。不是他自己的，是接班人的。他期望下一个人用自己的入职日期来解锁这份遗产。' },
      { npc: 'zhang', text: '不管怎样，这套系统的脉络我们已经完全摸清了。接下来的章节，我们要真正开始接管和改造它。文本处理的基本功，就是你们最锋利的武器。' },
      { npc: 'system', text: '[第五章完结] 老王的真实意图已揭晓——他留下的不是陷阱，而是一套完整的运维遗产。方舟等待着被打开...' },
    ],
  },

  storyClues: [
    {
      id: 'clue-5-4-rot13-message',
      title: '老王的 ROT13 遗言',
      content: '在 legacy_master.sh 的 BEGIN SECRET / END SECRET 标记中发现 ROT13 加密消息。解码后内容为："If you can read this, you are ready. The real automation is not one person writing scripts, but the entire team using the command line to solve problems. Keep learning. Keep questioning. /opt/legacy/ark/ has the full manual — encrypted with your start date."',
      triggerCommand: "sed -n '/BEGIN SECRET/,/END SECRET/p' legacy_master.sh | tr 'A-Za-z' 'N-ZA-Mn-za-m'",
      hidden: false,
    },
    {
      id: 'clue-5-4-hardcoded-creds',
      title: '硬编码的数据库密码',
      content: '老王在 legacy_master.sh 中硬编码了数据库密码 "Cp2022!Legacy"，并自己标注了 FIXME。数据同步函数使用 awk 做了敏感字段脱敏，但脚本本身却包含明文密码。',
      triggerCommand: 'grep FIXME legacy_master.sh',
      hidden: false,
    },
    {
      id: 'clue-5-4-203-confirmed',
      title: '203.0.113.42 的真相',
      content: '通过 README.wang 和 .wang_notes 确认：203.0.113.42 是老王自费租用的灾备服务器。"公司不批预算，我自己掏钱租的。每月 200 元，跑了两年。" 数据同步不是恶意外传，而是自费灾备。',
      triggerCommand: 'cat .wang_notes',
      hidden: false,
    },
    {
      id: 'clue-5-4-cron-mystery',
      title: '谁删了 cron？',
      content: 'cron_schedule.conf 记录显示所有自动化任务的 cron 条目在 2024-01-10 被删除，且没有审计记录。老陈在文件中追问"谁干的？"。老王 1 月 8 号写完交接文档就离职了，不太可能是他。',
      triggerCommand: 'cat conf/cron_schedule.conf',
      hidden: false,
    },
    {
      id: 'clue-5-4-ark-docs',
      title: 'ARK 方舟的秘密',
      content: '/opt/legacy/ark/ (Automated Recovery Kit) 包含完整的运维工具集和加密文档。MANIFEST.txt 说解密密码是"运维负责人的入职日期 (YYYYMMDD)"。老王在 .wang_notes 中记录了自己的入职日期 20220315。',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat README.wang',
      response:
        '# Legacy Automation System\n'
        + '# =======================\n'
        + '# 如果你在读这个文件，说明我已经不在了（指离职）。\n'
        + '# ...\n'
        + '# 有些注释里藏了东西，别怪我没提醒你 ;)\n'
        + '# 那个 203.0.113.42 不是什么可疑服务器，是我自费租的备份机\n'
        + '# 公司的备份方案太烂了，我自己加了一层保险\n'
        + '# ...\n'
        + '# 最后：如果你能把这套系统完全理解并改进，\n'
        + '# 那你就是这个团队需要的人。加油。\n'
        + '# —— Wang, 2024-01-08',
      npcReaction: {
        npc: 'chen',
        text: '他走之前两天写的...1月8号写的 README，1月10号 cron 就被删了。老王不太可能自己删——他刚写完交接文档。那到底是谁？',
      },
      achievement: 'wang-readme',
      xpBonus: 20,
    },
    {
      trigger: 'cat .wang_notes',
      response:
        '# 个人备忘 - 请勿外传\n'
        + '# Q: 为什么用 ROT13？\n'
        + '# A: 不是为了真正加密，只是为了筛选...\n'
        + '# Q: 203.0.113.42 到底是什么？\n'
        + '# A: 灾备服务器。公司不批预算，我自己掏钱租的。每月200元，跑了两年。\n'
        + '# ...\n'
        + '# 入职日期：20220315\n'
        + '# —— W',
      npcReaction: {
        npc: 'zhang',
        text: '每月 200 块自费租灾备服务器...跑了两年就是 4800 块。老王这个人，嘴上不说，但他对这套系统是真上心的。入职日期 20220315——先记下来，后面可能用到。',
      },
      achievement: 'wang-confidant',
      xpBonus: 30,
    },
    {
      trigger: 'cat ark/MANIFEST.txt',
      response:
        '# ARK (Automated Recovery Kit) - File Manifest\n'
        + '# =============================================\n'
        + '# legacy_sync.sh, data_export.sh, perf_analyzer.sh, health_check.sh\n'
        + '# ...\n'
        + '# 完整文档位于 /opt/legacy/ark/docs/ (encrypted)\n'
        + '# 解密密码：运维负责人的入职日期 (YYYYMMDD)\n'
        + '# "一个人撑起来的系统，终究需要交给团队。" —— W',
      npcReaction: {
        npc: 'xiaomei',
        text: '"一个人撑起来的系统，终究需要交给团队。" 老王从一开始就知道这套系统不应该只有一个人能维护...可他偏偏把它写成了只有他能看懂的样子。这算是一种矛盾吗？',
      },
      achievement: 'ark-manifest',
      xpBonus: 15,
    },
    {
      trigger: 'cat ark/modules/crypto_utils.sh',
      response:
        '#!/bin/bash\n'
        + '# Crypto Utilities\n'
        + '# 老王的加密哲学：\n'
        + '# "真正的安全不在于加密算法多复杂，而在于你是否理解你在保护什么。"\n'
        + '# "ROT13 不是加密，是门槛。能解开它的人，才有资格看到后面的内容。"\n'
        + 'rot13() { tr \'A-Za-z\' \'N-ZA-Mn-za-m\'; }',
      npcReaction: {
        npc: 'chen',
        text: '老王连工具函数都写好了——rot13() 就是 tr 的封装。他把 ROT13 当作"入门考试"：你连这个都不会解，就别碰我的系统。现在我们解开了。',
      },
      achievement: 'crypto-master',
      xpBonus: 20,
    },
    {
      trigger: 'cat conf/cron_schedule.conf',
      response:
        '# Cron Schedule for Legacy Automation\n'
        + '# 0 3 * * *  /opt/legacy/legacy_master.sh sync\n'
        + '# 0 5 * * *  /opt/legacy/legacy_master.sh rotate\n'
        + '# */5 * * * * /opt/legacy/legacy_master.sh health\n'
        + '#\n'
        + '# Status: ALL ENTRIES REMOVED on 2024-01-10\n'
        + '# Removed by: unknown (no audit trail)\n'
        + '# 谁干的？ —— chen, 2024-01-12',
      npcReaction: {
        npc: 'chen',
        text: '我当时发现 cron 条目全被清空了，没有任何操作记录。老王 1 月 8 号写完 README 就离职了，1 月 10 号 cron 就被删了。不是老王干的，也不是我们团队的人...那是谁？',
      },
      achievement: 'cron-mystery',
      xpBonus: 25,
    },
    {
      trigger: 'grep -r "203.0.113.42" .',
      response:
        './legacy_master.sh:SYNC_HOST="203.0.113.42"\n'
        + './ark/legacy_sync.sh:SYNC_TARGET="203.0.113.42"\n'
        + './conf/sync_targets.conf:203.0.113.42:4444:/data/backup:0 3 * * *\n'
        + './.wang_notes:# A: 灾备服务器。公司不批预算，我自己掏钱租的。',
      npcReaction: {
        npc: 'zhang',
        text: '所有关于 203.0.113.42 的引用都在这了。主脚本、同步脚本、配置文件、个人笔记——四处引用，一个人自费维护的灾备体系。说老王不负责任吧，他比谁都上心。说他负责任吧，这个做法完全不合规。',
      },
      xpBonus: 20,
    },
    {
      trigger: 'cat ark/legacy_sync.sh',
      response:
        '#!/bin/bash\n'
        + '# Legacy Data Sync\n'
        + '# Cron: 0 3 * * * (每天凌晨3点)\n'
        + '# TODO: 优化查询，减少对生产数据库的影响\n'
        + '# FIXME: 没有错误重试机制，失败直接跳过\n'
        + '...\n'
        + 'SYNC_TARGET="203.0.113.42"\n'
        + 'SYNC_PORT=4444',
      npcReaction: {
        npc: 'chen',
        text: '就是这个脚本！每天凌晨 3 点跑，吃光 CPU 和 IO，导致 5-3 关卡中看到的性能黑洞。老王自己也知道要优化——"TODO: 优化查询，减少对生产数据库的影响"——但他一直没做。',
      },
      xpBonus: 15,
    },
  ],
}
