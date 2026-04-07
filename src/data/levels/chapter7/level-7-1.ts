import type { LevelConfig } from '@/types/level'

/**
 * Chapter 7, Level 1: Full-Stack Performance Investigation
 *
 * The system exhibits serious performance degradation across CPU, memory, and I/O.
 * Players learn vmstat and iostat to perform comprehensive performance triage.
 *
 * Story revelation: The "incidents" are Old Wang's carefully designed stress tests
 * as part of his 90-day countdown to find a worthy successor.
 */
export const level7_1: LevelConfig = {
  id: '7-1',
  chapterId: 7,
  title: '全链路性能排查',
  type: 'standard',

  scene: {
    alert: {
      level: 'P1',
      title: '系统全面性能劣化 — CPU/内存/I/O 多维异常',
      description:
        '生产环境 CPU 使用率飙至 95%，磁盘 I/O 延迟激增至 60ms，内存 swap 频繁。'
        + '多个核心服务响应超时，用户投诉量激增。需要全链路排查定位瓶颈源头。',
      impact: '核心业务接口响应时间从 50ms 飙升至 8s，影响全部用户，SLA 已被击穿',
      time: '02:15',
    },
    briefing:
      '凌晨两点告警风暴，系统全面变慢。张哥让你从 CPU、内存、磁盘三个维度做全链路排查。'
      + '这是第七章的开端——性能猎手的第一场战斗。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'vmstat',
      description: '报告虚拟内存、CPU、I/O 等系统综合统计信息 —— 性能排查第一刀',
      syntax: 'vmstat [间隔秒数] [采样次数]',
      examples: [
        { cmd: 'vmstat 1 5', desc: '每秒采样一次，共 5 次，观察趋势' },
        { cmd: 'vmstat -w 2 3', desc: '宽格式输出，列对齐更清晰' },
        { cmd: 'vmstat -s', desc: '显示内存统计摘要（一次性快照）' },
      ],
      isNew: true,
    },
    {
      command: 'iostat',
      description: '报告磁盘 I/O 统计信息 —— 定位磁盘瓶颈的利器',
      syntax: 'iostat [选项] [间隔] [次数]',
      examples: [
        { cmd: 'iostat -x 1 3', desc: '扩展模式，显示 %util、await 等关键指标' },
        { cmd: 'iostat -d sda 2 5', desc: '只看指定磁盘' },
        { cmd: 'iostat -p', desc: '显示所有分区统计' },
      ],
      isNew: true,
    },
    {
      command: 'top',
      description: '实时查看系统进程和资源使用情况',
      syntax: 'top [-b -n 次数]',
      examples: [
        { cmd: 'top -b -n 1', desc: '批处理模式输出一次快照（适合脚本采集）' },
      ],
      isNew: false,
    },
    {
      command: 'ps aux',
      description: '查看所有进程的详细信息',
      syntax: 'ps aux [--sort=-%cpu]',
      examples: [
        { cmd: 'ps aux --sort=-%cpu', desc: '按 CPU 使用率降序排列' },
        { cmd: 'ps aux --sort=-%mem', desc: '按内存使用率降序排列' },
      ],
      isNew: false,
    },
    {
      command: 'grep',
      description: '文本搜索过滤',
      syntax: 'grep [选项] 模式 [文件]',
      examples: [
        { cmd: 'grep -i error /var/log/syslog', desc: '不区分大小写搜索错误' },
      ],
      isNew: false,
    },
    {
      command: 'awk',
      description: '文本处理与数据提取',
      syntax: "awk '条件 {动作}' 文件",
      examples: [
        { cmd: "awk '$3>80 {print $0}'", desc: '打印第 3 列大于 80 的行' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/': ['perf_logs/', 'scripts/', '.wang_note'],
      '/home/sre/perf_logs/': [
        'vmstat_snapshot.log', 'iostat_report.log',
        'top_snapshot.txt', 'recovery.log', 'mem_pressure.log',
      ],
      '/home/sre/scripts/': ['stress_test.sh', 'countdown.conf'],
      '/var/log/': ['syslog', 'kern.log'],
    },
    files: {
      // Hidden note from Old Wang — the first revelation of chapter 7
      '/home/sre/.wang_note':
        '# 压力测试说明\n'
        + '# 如果你能看到这个文件，说明你已经走到了最后一章。\n'
        + '# 这些"故障"都是我设计的压力测试，不是真的事故。\n'
        + '# 90天倒计时已过半，系统会逐步加压。\n'
        + '# 能解决这些问题的人，才是合格的接班人。\n'
        + '# 我在方舟里等你。\n'
        + '#                                    —— 老王',

      '/home/sre/perf_logs/vmstat_snapshot.log':
        'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n'
        + ' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n'
        + '15  8  51200  82456  12048 245680   24   48  8520 12400 3842 6521 78 14  2  6  0\n'
        + '18  9  52480  71232  11920 243200   32   56  9200 13800 4120 7200 82 12  1  5  0\n'
        + '22 11  54016  63104  11648 240960   40   64  9840 14560 4580 8100 88 10  0  2  0\n'
        + '19 10  55040  58240  11200 238720   48   80 10200 15200 4820 8640 91  7  0  2  0\n'
        + '24 12  56320  52160  10880 236480   56   96 10800 16000 5100 9200 95  4  0  1  0',

      '/home/sre/perf_logs/iostat_report.log':
        'Linux 5.4.0 (cloudpioneer-srv01)     03/28/2026\n'
        + '\n'
        + 'Device            r/s     rMB/s   rrqm/s  %rrqm r_await rareq-sz     w/s     wMB/s   wrqm/s  %wrqm w_await wareq-sz     d/s     dMB/s   drqm/s  %drqm d_await dareq-sz  aqu-sz  %util\n'
        + 'sda            385.00     12.50     8.00   2.04   45.20    33.27   520.00     16.80    24.00   4.41   62.40    33.08    0.00      0.00     0.00   0.00    0.00     0.00   58.20  99.80\n'
        + 'sdb             12.00      0.40     0.00   0.00    1.20    34.13     8.00      0.10     0.00   0.00    2.10    12.80    0.00      0.00     0.00   0.00    0.00     0.00    0.03   1.20\n'
        + 'nvme0n1          2.00      0.08     0.00   0.00    0.30    40.00     4.00      0.02     0.00   0.00    0.50     5.12    0.00      0.00     0.00   0.00    0.00     0.00    0.00   0.10',

      '/home/sre/perf_logs/top_snapshot.txt':
        'top - 02:15:30 up 45 days, 12:30,  3 users,  load average: 18.52, 15.73, 12.40\n'
        + 'Tasks: 256 total,   8 running, 245 sleeping,   0 stopped,   3 zombie\n'
        + '%Cpu(s): 91.2 us,  6.8 sy,  0.0 ni,  0.5 id,  1.2 wa,  0.0 hi,  0.3 si,  0.0 st\n'
        + 'MiB Mem :  16384.0 total,    320.5 free,  14820.8 used,   1242.7 buff/cache\n'
        + 'MiB Swap:   4096.0 total,   2048.0 free,   2048.0 used.    980.2 avail Mem\n'
        + '\n'
        + '    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n'
        + '  18842 root      20   0 4852364 3.2g  12840 R  185.0  20.0  48:22.15 stress_worker\n'
        + '  18843 root      20   0 4852364 2.8g  12840 R  142.0  17.5  45:10.33 stress_worker\n'
        + '  18844 root      20   0 2426180 1.6g   8420 R   98.0  10.0  32:15.60 stress_worker\n'
        + '  18900 sre       20   0  856240 245m  18200 S   12.5   1.5   5:30.22 java\n'
        + '  18950 mysql     20   0 1245680 512m  24800 S    8.2   3.1   8:45.10 mysqld\n'
        + '   1024 root      20   0  245120  82m  12400 S    2.1   0.5   1:20.05 systemd\n'
        + '    892 root      20   0   85420  18m   8200 S    0.8   0.1   0:45.30 sshd',

      // Memory pressure log showing swap storm correlation
      '/home/sre/perf_logs/mem_pressure.log':
        '[02:10:00] MEM_MONITOR: free=2048MB swap_used=512MB — normal\n'
        + '[02:12:00] MEM_MONITOR: free=1024MB swap_used=1024MB — warning\n'
        + '[02:13:00] MEM_MONITOR: free=512MB swap_used=1536MB — critical\n'
        + '[02:14:00] MEM_MONITOR: free=320MB swap_used=2048MB — EMERGENCY\n'
        + '[02:14:10] MEM_MONITOR: kswapd activated, heavy paging detected\n'
        + '[02:14:30] MEM_MONITOR: OOM score adjustment for stress_worker PIDs\n'
        + '[02:15:00] MEM_MONITOR: 3 stress_worker processes consuming 7.6GB total\n'
        + '[02:15:05] CORRELATION: I/O spike on sda coincides with swap storm\n'
        + '[02:15:10] CORRELATION: CPU wa% rising due to I/O wait from swapping',

      '/home/sre/perf_logs/recovery.log':
        '[02:15:00] PERF_MONITOR: CPU usage exceeded 90% threshold\n'
        + '[02:15:05] PERF_MONITOR: Disk I/O on sda reaching saturation\n'
        + '[02:15:10] STRESS_TEST: Phase 3 of 5 initiated by countdown timer\n'
        + '[02:15:15] PERF_MONITOR: Load average climbing: 18.52\n'
        + '[02:15:30] STRESS_TEST: stress_worker processes consuming resources as designed\n'
        + '[02:16:00] PERF_MONITOR: Monitoring recovery sequence...\n'
        + '[02:16:30] STRESS_TEST: Awaiting operator intervention for phase completion\n'
        + '[02:17:00] PERF_MONITOR: System still under stress, operator action required\n'
        + '[02:18:00] RECOVERY: Operator identified bottleneck processes\n'
        + '[02:18:30] RECOVERY: stress_worker processes terminated\n'
        + '[02:19:00] RECOVERY: CPU usage dropping: 95% -> 45% -> 12%\n'
        + '[02:19:30] RECOVERY: Disk I/O normalizing on sda\n'
        + '[02:20:00] RECOVERY: System performance restored to normal parameters\n'
        + '[02:20:05] STRESS_TEST: Phase 3 PASSED — operator responded within 5 minutes\n'
        + '[02:20:10] COUNTDOWN: Day 52 of 90 — stress test score: A',

      // Old Wang's stress test script — the mechanism behind the "incidents"
      '/home/sre/scripts/stress_test.sh':
        '#!/bin/bash\n'
        + '# stress_test.sh — 老王的压力测试脚本\n'
        + '# 警告：此脚本由 countdown.conf 自动触发\n'
        + '# 目的：测试新人的全链路排查能力\n'
        + '#\n'
        + '# 阶段说明：\n'
        + '# Phase 1: CPU 压力（Day 30-40）\n'
        + '# Phase 2: 内存压力（Day 40-50）\n'
        + '# Phase 3: 全链路压力（Day 50-60） <-- 当前阶段\n'
        + '# Phase 4: 网络异常（Day 60-70）\n'
        + '# Phase 5: 终极考验（Day 80-90）\n'
        + '#\n'
        + '# 这不是恶意脚本。这是培训系统。\n'
        + '# 每个阶段对应一种必备的排查能力。\n'
        + '# 通过所有阶段的人，就是合格的 SRE。\n'
        + '#                           —— W\n'
        + '\n'
        + 'STRESS_LEVEL=$(cat /home/sre/scripts/countdown.conf | grep LEVEL | cut -d= -f2)\n'
        + 'WORKERS=$((STRESS_LEVEL * 3))\n'
        + '\n'
        + 'for i in $(seq 1 $WORKERS); do\n'
        + '  stress --cpu 2 --io 1 --vm 1 --vm-bytes 1G --timeout 600s &\n'
        + 'done\n'
        + '\n'
        + 'echo "[$(date)] Stress test phase $STRESS_LEVEL started with $WORKERS workers"',

      '/home/sre/scripts/countdown.conf':
        '# 老王的90天倒计时配置\n'
        + 'START_DATE=2026-02-04\n'
        + 'CURRENT_DAY=52\n'
        + 'TOTAL_DAYS=90\n'
        + 'LEVEL=3\n'
        + 'NEXT_PHASE=4\n'
        + 'PHASE_DESC=全链路压力测试\n'
        + 'TARGET_SCORE=B+\n'
        + 'AUTO_ESCALATE=true\n'
        + 'ARK_PREP=true\n'
        + '# 90天后，方舟将自动激活\n'
        + '# 如果没有人能走到最后，方舟将以安全模式运行\n'
        + '# 但如果有人通过了所有考验...他将获得完整控制权',

      '/var/log/syslog':
        'Mar 28 02:14:50 cloudpioneer-srv01 kernel: [stress_worker] forked 3 child processes\n'
        + 'Mar 28 02:14:55 cloudpioneer-srv01 stress: info: dispatching hogs: 2 cpu, 1 io, 1 vm\n'
        + 'Mar 28 02:15:00 cloudpioneer-srv01 perf_monitor: CPU threshold exceeded\n'
        + 'Mar 28 02:15:10 cloudpioneer-srv01 countdown: Phase 3 stress test active\n'
        + 'Mar 28 02:15:30 cloudpioneer-srv01 kernel: kswapd0: page allocation failure\n'
        + 'Mar 28 02:16:00 cloudpioneer-srv01 kernel: [sda] I/O scheduler deadline registered',
    },
    metadata: {
      '/home/sre/.wang_note': {
        permissions: '-rw-------', owner: 'wang', group: 'sre',
        size: '280', modified: 'Feb  4 00:00',
      },
      '/home/sre/perf_logs/vmstat_snapshot.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '680', modified: 'Mar 28 02:15',
      },
      '/home/sre/perf_logs/iostat_report.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '520', modified: 'Mar 28 02:15',
      },
      '/home/sre/perf_logs/top_snapshot.txt': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '890', modified: 'Mar 28 02:15',
      },
      '/home/sre/perf_logs/mem_pressure.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '620', modified: 'Mar 28 02:15',
      },
      '/home/sre/perf_logs/recovery.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '820', modified: 'Mar 28 02:20',
      },
      '/home/sre/scripts/stress_test.sh': {
        permissions: '-rwxr-x---', owner: 'wang', group: 'sre',
        size: '780', modified: 'Feb  4 00:00',
      },
      '/home/sre/scripts/countdown.conf': {
        permissions: '-rw-r-----', owner: 'wang', group: 'sre',
        size: '310', modified: 'Mar 28 00:00',
      },
      '/var/log/syslog': {
        permissions: '-rw-r-----', owner: 'root', group: 'adm',
        size: '4520', modified: 'Mar 28 02:16',
      },
    },
  },

  // ============================================================
  // 6 steps: Full-stack performance investigation
  //
  // Step 0: vmstat — system-wide overview (CPU, mem, swap, I/O)
  // Step 1: iostat — disk I/O deep dive
  // Step 2: ps aux — identify resource-hogging processes
  // Step 3: ps aux | grep | awk — extract precise metrics
  // Step 4: correlate memory pressure with I/O storm
  // Step 5: tail recovery log — discover the stress test truth
  // ============================================================
  steps: [
    {
      id: 0,
      objective: '使用 vmstat 采样系统状态，观察 CPU、内存、I/O 综合指标（vmstat 1 5）',
      correctAnswers: [
        { command: 'vmstat', requiredArgs: ['1', '5'] },
        { command: 'vmstat', requiredArgs: ['1', '3'] },
        { command: 'vmstat', requiredArgs: ['2', '5'] },
        { command: 'vmstat', requiredArgs: ['1'] },
      ],
      outputs: {
        'default':
          'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n'
          + ' r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n'
          + '15  8  51200  82456  12048 245680   24   48  8520 12400 3842 6521 78 14  2  6  0\n'
          + '18  9  52480  71232  11920 243200   32   56  9200 13800 4120 7200 82 12  1  5  0\n'
          + '22 11  54016  63104  11648 240960   40   64  9840 14560 4580 8100 88 10  0  2  0\n'
          + '19 10  55040  58240  11200 238720   48   80 10200 15200 4820 8640 91  7  0  2  0\n'
          + '24 12  56320  52160  10880 236480   56   96 10800 16000 5100 9200 95  4  0  1  0',
      },
      newCommands: ['vmstat'],
      successFeedback: {
        npc: 'zhang',
        text: '看几个关键指标：r 列（运行队列）从 15 涨到 24，大量进程排队抢 CPU；'
          + 'us（用户态 CPU）从 78% 一路飙到 95%；swpd 持续增长说明内存不够在换页；'
          + 'free 从 82MB 降到 52MB。系统三条线都在告急。',
      },
      errorFeedback: {
        generic: '使用 vmstat 命令采样系统状态。语法：vmstat 间隔秒数 采样次数，比如 vmstat 1 5。',
      },
    },

    {
      id: 1,
      objective: '使用 iostat 扩展模式分析磁盘 I/O 情况（iostat -x 1 3）',
      correctAnswers: [
        { command: 'iostat', requiredFlags: ['-x'], requiredArgs: ['1', '3'] },
        { command: 'iostat', requiredFlags: ['-x'], requiredArgs: ['1', '5'] },
        { command: 'iostat', requiredFlags: ['-x'] },
      ],
      outputs: {
        'default':
          'Linux 5.4.0 (cloudpioneer-srv01)     03/28/2026\n'
          + '\n'
          + 'Device            r/s     rMB/s   rrqm/s  %rrqm r_await rareq-sz     w/s     wMB/s   wrqm/s  %wrqm w_await wareq-sz     d/s     dMB/s   drqm/s  %drqm d_await dareq-sz  aqu-sz  %util\n'
          + 'sda            385.00     12.50     8.00   2.04   45.20    33.27   520.00     16.80    24.00   4.41   62.40    33.08    0.00      0.00     0.00   0.00    0.00     0.00   58.20  99.80\n'
          + 'sdb             12.00      0.40     0.00   0.00    1.20    34.13     8.00      0.10     0.00   0.00    2.10    12.80    0.00      0.00     0.00   0.00    0.00     0.00    0.03   1.20\n'
          + 'nvme0n1          2.00      0.08     0.00   0.00    0.30    40.00     4.00      0.02     0.00   0.00    0.50     5.12    0.00      0.00     0.00   0.00    0.00     0.00    0.00   0.10',
      },
      newCommands: ['iostat'],
      successFeedback: {
        npc: 'zhang',
        text: 'sda 磁盘 %util 99.80%，完全饱和！aqu-sz（平均队列深度）58.20，大量请求堆积。'
          + 'w_await 62ms，写延迟是正常值的 30 倍。sdb 和 nvme0n1 正常——瓶颈锁定在 sda。',
      },
      errorFeedback: {
        generic: '使用 iostat -x 查看磁盘扩展统计。语法：iostat -x 间隔 次数，比如 iostat -x 1 3。',
      },
    },

    {
      id: 2,
      objective: '用 ps aux 按 CPU 排序，找出吃资源的进程（ps aux --sort=-%cpu）',
      correctAnswers: [
        { command: 'ps', requiredArgs: ['aux'], requiredFlags: ['--sort=-%cpu'] },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'sort', requiredFlags: ['-k3', '-rn'] } },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'head' } },
      ],
      bonusAnswers: [
        { command: 'top', requiredFlags: ['-b', '-n'], requiredArgs: ['1'] },
      ],
      outputs: {
        'default':
          'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n'
          + 'root       18842 185.0 20.0 4852364 3355648 ?   R    02:14  48:22 stress_worker --cpu 2 --io 1\n'
          + 'root       18843 142.0 17.5 4852364 2936012 ?   R    02:14  45:10 stress_worker --cpu 2 --io 1\n'
          + 'root       18844  98.0 10.0 2426180 1677722 ?   R    02:14  32:15 stress_worker --vm 1 --vm-bytes 1G\n'
          + 'sre        18900  12.5  1.5  856240 251084 ?    S    01:30   5:30 java -jar app-server.jar\n'
          + 'mysql      18950   8.2  3.1 1245680 524288 ?    S    00:15   8:45 /usr/sbin/mysqld\n'
          + 'root        1024   2.1  0.5  245120  83968 ?    Ss   Feb04   1:20 /lib/systemd/systemd\n'
          + 'root         892   0.8  0.1   85420  18432 ?    Ss   Feb04   0:45 /usr/sbin/sshd -D',
      },
      reusedCommands: { 'ps aux': '查看所有进程，找出资源占用大户' },
      successFeedback: {
        npc: 'zhang',
        text: '抓到了！三个 stress_worker 进程吃掉了 CPU 425%、内存 47.5%。'
          + 'PID 18842/18843/18844。这不是正常业务进程——stress_worker，这名字太明显了。',
      },
      errorFeedback: {
        generic: '用 ps aux --sort=-%cpu 按 CPU 使用率降序排列，找出最耗资源的进程。',
      },
    },

    {
      id: 3,
      objective: '用 ps aux | grep stress_worker | awk 提取 stress_worker 进程的 PID 和 CPU',
      correctAnswers: [
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['stress_worker'],
            pipeNext: { command: 'awk', requiredArgs: ['{print $2, $3}'] } } },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['stress_worker'] } },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['stress'],
            pipeNext: { command: 'awk' } } },
      ],
      outputs: {
        'default': '18842 185.0\n18843 142.0\n18844 98.0',
      },
      reusedCommands: {
        'grep': '过滤包含关键词的行',
        'awk': '提取特定列的数据',
      },
      successFeedback: {
        npc: 'xiaomei',
        text: '三个进程 PID 确认：18842、18843、18844。总 CPU 425%！但谁启动的？'
          + '我看到进程参数里有 --cpu、--io、--vm...这是 stress 压测工具的参数啊。',
      },
      errorFeedback: {
        generic: "用管道组合：ps aux | grep stress_worker | awk '{print $2, $3}' 提取 PID 和 CPU 列。",
      },
    },

    // Step 4: Correlate memory + I/O — the key insight
    {
      id: 4,
      objective: '查看内存压力日志，理解 CPU、内存、I/O 之间的关联（cat perf_logs/mem_pressure.log）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['perf_logs/mem_pressure.log'] },
        { command: 'cat', requiredArgs: ['/home/sre/perf_logs/mem_pressure.log'] },
        { command: 'grep', requiredArgs: ['CORRELATION', 'perf_logs/mem_pressure.log'] },
      ],
      outputs: {
        'default':
          '[02:10:00] MEM_MONITOR: free=2048MB swap_used=512MB — normal\n'
          + '[02:12:00] MEM_MONITOR: free=1024MB swap_used=1024MB — warning\n'
          + '[02:13:00] MEM_MONITOR: free=512MB swap_used=1536MB — critical\n'
          + '[02:14:00] MEM_MONITOR: free=320MB swap_used=2048MB — EMERGENCY\n'
          + '[02:14:10] MEM_MONITOR: kswapd activated, heavy paging detected\n'
          + '[02:14:30] MEM_MONITOR: OOM score adjustment for stress_worker PIDs\n'
          + '[02:15:00] MEM_MONITOR: 3 stress_worker processes consuming 7.6GB total\n'
          + '[02:15:05] CORRELATION: I/O spike on sda coincides with swap storm\n'
          + '[02:15:10] CORRELATION: CPU wa% rising due to I/O wait from swapping',
      },
      reusedCommands: { 'cat': '查看文件内容' },
      successFeedback: {
        npc: 'zhang',
        text: '关键线索！CORRELATION 日志揭示了因果链：stress_worker 吃光内存 -> 触发 swap -> '
          + 'swap 产生大量磁盘 I/O -> sda 饱和 -> CPU 等待 I/O。这不是三个独立问题，是一个问题的连锁反应。'
          + '性能排查最重要的能力就是找到这种因果关系。',
      },
      errorFeedback: {
        generic: '查看 perf_logs/mem_pressure.log 文件，分析内存压力与 I/O 风暴之间的关联。',
      },
    },

    // Step 5: The big reveal — it's all a stress test
    {
      id: 5,
      objective: '追踪恢复日志，确认系统恢复并发现真相（tail perf_logs/recovery.log）',
      correctAnswers: [
        { command: 'tail', requiredArgs: ['perf_logs/recovery.log'] },
        { command: 'tail', requiredFlags: ['-f'], requiredArgs: ['perf_logs/recovery.log'] },
        { command: 'tail', requiredArgs: ['perf_logs/recovery.log'],
          pipeNext: { command: 'grep', requiredArgs: ['RECOVERY'] } },
        { command: 'cat', requiredArgs: ['perf_logs/recovery.log'],
          pipeNext: { command: 'grep', requiredArgs: ['RECOVERY'] } },
        { command: 'cat', requiredArgs: ['perf_logs/recovery.log'] },
      ],
      outputs: {
        'default':
          '[02:18:00] RECOVERY: Operator identified bottleneck processes\n'
          + '[02:18:30] RECOVERY: stress_worker processes terminated\n'
          + '[02:19:00] RECOVERY: CPU usage dropping: 95% -> 45% -> 12%\n'
          + '[02:19:30] RECOVERY: Disk I/O normalizing on sda\n'
          + '[02:20:00] RECOVERY: System performance restored to normal parameters\n'
          + '[02:20:05] STRESS_TEST: Phase 3 PASSED — operator responded within 5 minutes\n'
          + '[02:20:10] COUNTDOWN: Day 52 of 90 — stress test score: A',
      },
      reusedCommands: { 'tail': '查看文件末尾内容' },
      successFeedback: {
        npc: 'zhang',
        text: '等等..."STRESS_TEST: Phase 3 PASSED"？"COUNTDOWN: Day 52 of 90"？'
          + '这不是真正的故障——是老王设计的压力测试！他在用这种方式考核接班人。Score: A...他给了满分。',
      },
      errorFeedback: {
        generic: '用 tail 查看 perf_logs/recovery.log 的末尾内容，确认系统恢复状态。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[告警风暴] 连续收到 47 条 P1 告警 — CPU 95%, 磁盘 I/O 99%, 内存 swap 激增' },
      { npc: 'zhang', text: '凌晨两点被叫起来...系统全面变慢，CPU、磁盘、内存指标都在飙。这是最严重的一次。' },
      { npc: 'zhang', text: '性能排查有方法论：先看全局（vmstat），再看磁盘（iostat），最后定位进程（ps/top）。跟我来。' },
      { npc: 'xiaomei', text: '张哥，我也来了！这种大范围性能问题之前老王在的时候出现过吗？' },
      { npc: 'zhang', text: '老王在的时候...从来没出过这种全面劣化。他走了之后反而频繁出事，太蹊跷了。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: 'vmstat 看完了，CPU 快满了。现在用 iostat 看磁盘——性能问题经常是 CPU 和 I/O 互相影响，要找到根因。' },
      ],
      3: [
        { npc: 'xiaomei', text: 'stress_worker？这名字一看就不是正常业务进程...是谁在跑压力测试？凌晨两点？' },
        { npc: 'zhang', text: '先别管是谁，把指标拿到。管道命令组合用得不错。' },
      ],
      4: [
        { npc: 'zhang', text: '这一步是性能排查的精髓——找到因果链。不是 CPU 有问题、内存也有问题、磁盘也有问题，而是它们之间有因果关系。' },
      ],
      5: [
        { npc: 'chen', text: '小张，你们在处理凌晨的告警？我刚看到日志里有些...有意思的东西。你们自己看看。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: '"Phase 3 PASSED"..."Day 52 of 90"..."stress test score: A"...这一切都是设计好的？！' },
      { npc: 'xiaomei', text: '我在 home 目录发现了一个隐藏文件 .wang_note！上面写着"这些故障都是我设计的压力测试"！' },
      { npc: 'zhang', text: '老王啊老王...你离职了还在考验我们。不——是在考验接班人。90天倒计时，现在是第52天。' },
      { npc: 'chen', text: '张哥，老王走之前跟我交代过一些事。我觉得...是时候告诉你们了。但先把后面的考验也过了再说。' },
      { npc: 'zhang', text: '老陈你一直知道？！...算了，先处理完再算账。按老王的节奏，后面还有网络和终极考验。准备好了吗？' },
    ],
  },

  storyClues: [
    {
      id: 'clue-7-1-countdown',
      title: '90天倒计时',
      content:
        'countdown.conf 显示压力测试从 2026-02-04 开始，共 90 天，分 5 个阶段。'
        + '当前是第 52 天，Phase 3（全链路压力测试）。倒计时结束时间是 5 月 5 日——'
        + '那一天会发生什么？',
      triggerCommand: 'cat scripts/countdown.conf',
      hidden: false,
    },
    {
      id: 'clue-7-1-stress-phases',
      title: '老王的五阶段考核体系',
      content:
        'stress_test.sh 揭示了五个测试阶段：CPU压力、内存压力、全链路压力、网络异常、终极考验。'
        + '每个阶段精确对应一种 SRE 必备的排查能力。这不是破坏——这是一套完整的培训考核系统。'
        + '脚本注释写着："通过所有阶段的人，就是合格的 SRE。"',
      triggerCommand: 'cat scripts/stress_test.sh',
      hidden: false,
    },
    {
      id: 'clue-7-1-wang-message',
      title: '老王的隐藏留言',
      content:
        '老王在 .wang_note 中写道："能解决这些问题的人，才是合格的接班人。我在方舟里等你。"'
        + '他不是在搞破坏——他在寻找一个能继承方舟系统的人。',
      triggerCommand: 'cat .wang_note',
      hidden: true,
    },
    {
      id: 'clue-7-1-correlation',
      title: '全链路因果分析',
      content:
        '内存压力日志揭示了性能劣化的因果链：进程吃光内存 -> 触发 swap -> 磁盘 I/O 饱和 -> CPU 等 I/O。'
        + '这是老王刻意设计的多维压力——考验排查者能否看穿表象找到根因。',
      triggerCommand: 'cat perf_logs/mem_pressure.log',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat .wang_note',
      response:
        '# 压力测试说明\n'
        + '# 如果你能看到这个文件，说明你已经走到了最后一章。\n'
        + '# 这些"故障"都是我设计的压力测试，不是真的事故。\n'
        + '# 90天倒计时已过半，系统会逐步加压。\n'
        + '# 能解决这些问题的人，才是合格的接班人。\n'
        + '# 我在方舟里等你。\n'
        + '#                                    —— 老王',
      npcReaction: {
        npc: 'zhang',
        text: '老王...原来你一直在看着我们。这些故障全是你设计的考验。"我在方舟里等你"——方舟到底是什么？',
      },
      achievement: 'wang-truth-revealed',
      xpBonus: 50,
    },
    {
      trigger: 'cat scripts/countdown.conf',
      response:
        '# 老王的90天倒计时配置\n'
        + 'START_DATE=2026-02-04\nCURRENT_DAY=52\nTOTAL_DAYS=90\nLEVEL=3\n'
        + 'NEXT_PHASE=4\nPHASE_DESC=全链路压力测试\nTARGET_SCORE=B+\n'
        + 'AUTO_ESCALATE=true\nARK_PREP=true\n'
        + '# 90天后，方舟将自动激活',
      npcReaction: {
        npc: 'xiaomei',
        text: 'ARK_PREP=true...方舟准备就绪？90天后自动激活？老王到底在计划什么？！',
      },
      xpBonus: 30,
    },
    {
      trigger: 'vmstat -s',
      response:
        '     16777216 K total memory\n'
        + '     15180800 K used memory\n'
        + '      8912384 K active memory\n'
        + '      5242880 K inactive memory\n'
        + '      1596416 K free memory\n'
        + '       143360 K buffer memory\n'
        + '      1273856 K swap cache\n'
        + '      4194304 K total swap\n'
        + '      2097152 K used swap\n'
        + '      2097152 K free swap',
      npcReaction: {
        npc: 'zhang',
        text: '你还知道 vmstat -s 看内存摘要，基础很扎实。swap 用了一半——跟 vmstat 动态数据吻合。',
      },
      xpBonus: 20,
    },
    {
      trigger: 'uptime',
      response: ' 02:15:30 up 45 days, 12:30,  3 users,  load average: 18.52, 15.73, 12.40',
      npcReaction: {
        npc: 'zhang',
        text: '4 核机器 load average 18.52...是核数的 4.6 倍。1分钟(18.52)>5分钟(15.73)>15分钟(12.40)，说明压力还在上升。',
      },
      xpBonus: 15,
    },
  ],
}
