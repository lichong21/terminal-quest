import type { LevelConfig } from '@/types/level'

/**
 * Chapter 7, Level 3: Memory Leak Hunting
 *
 * A P0 timed scenario: the system is running out of memory, OOM killer is active,
 * and services are dying. Players must use dmesg, /proc filesystem, ps, grep, sort,
 * and kill to track down and stop the memory leak before the system crashes entirely.
 *
 * Story twist: The "memory leak" is actually Old Wang's ark_preloader — a process
 * that pre-loads the Ark system's knowledge base into shared memory for instant
 * activation. This is the penultimate step before the grand finale.
 */
export const level7_3: LevelConfig = {
  id: '7-3',
  chapterId: 7,
  title: '内存泄漏定位',
  type: 'timed',

  scene: {
    alert: {
      level: 'P0',
      title: '内存耗尽 — OOM Killer 已激活，服务持续崩溃',
      description:
        '系统可用内存降至 0，OOM Killer 已连续杀死 3 个业务进程。'
        + '一个未知进程 ark_preloader 持续申请大页内存，每分钟增长 200MB。'
        + '如果不在 10 分钟内处理，数据库将被 OOM 杀死，导致全面宕机。',
      impact: '3 个业务进程已被 OOM Kill，数据库面临被终止风险，预计 10 分钟内全面宕机',
      time: '23:45',
    },
    briefing:
      '深夜最危急的告警：P0 级内存耗尽。OOM Killer 已经开始杀进程了。'
      + '必须在系统完全崩溃前找到内存泄漏源头并处理掉。时间紧迫。',
    hostname: 'cloudpioneer-srv01',
    initialPath: '/home/sre',
  },

  skillBriefing: [
    {
      command: 'dmesg',
      description: '查看内核环形缓冲区日志 —— 内核级别事件的"黑匣子"',
      syntax: 'dmesg [选项]',
      examples: [
        { cmd: 'dmesg -T', desc: '以人类可读的时间戳显示（推荐）' },
        { cmd: 'dmesg -T | tail -20', desc: '查看最近 20 条内核消息' },
        { cmd: 'dmesg | grep -i oom', desc: '搜索 OOM（Out of Memory）相关事件' },
        { cmd: 'dmesg | grep -i kill', desc: '查看被内核杀死的进程' },
      ],
      isNew: true,
    },
    {
      command: '/proc 文件系统',
      description: '虚拟文件系统，实时反映内核和进程状态 —— Linux 的"X光机"',
      syntax: 'cat /proc/<PID>/status | cat /proc/meminfo',
      examples: [
        { cmd: 'cat /proc/meminfo', desc: '查看详细内存信息' },
        { cmd: 'cat /proc/<PID>/status', desc: '查看指定进程的内存使用详情' },
        { cmd: 'cat /proc/<PID>/oom_score', desc: '查看进程的 OOM 评分（越高越先被杀）' },
        { cmd: 'cat /proc/<PID>/cmdline', desc: '查看进程启动命令行' },
      ],
      isNew: true,
    },
    {
      command: 'ps aux',
      description: '查看所有进程的资源使用情况',
      syntax: 'ps aux [--sort=-%mem]',
      examples: [
        { cmd: 'ps aux --sort=-%mem | head', desc: '按内存使用率降序排列' },
      ],
      isNew: false,
    },
    {
      command: 'grep',
      description: '文本搜索过滤',
      syntax: 'grep [选项] 模式 [文件]',
      examples: [
        { cmd: 'grep -i oom /var/log/syslog', desc: '搜索 OOM 相关日志' },
      ],
      isNew: false,
    },
    {
      command: 'sort',
      description: '排序工具',
      syntax: 'sort [-k列 -rn]',
      examples: [
        { cmd: 'sort -k4 -rn', desc: '按第4列数值降序排列' },
      ],
      isNew: false,
    },
    {
      command: 'kill',
      description: '向进程发送信号',
      syntax: 'kill [-信号] <PID>',
      examples: [
        { cmd: 'kill -15 1234', desc: '优雅终止进程（SIGTERM）' },
        { cmd: 'kill -9 1234', desc: '强制杀死进程（SIGKILL）' },
      ],
      isNew: false,
    },
  ],

  virtualFS: {
    directories: {
      '/home/sre/': ['mem_debug/', '.ark_preloader_readme'],
      '/home/sre/mem_debug/': [
        'dmesg_snapshot.log', 'meminfo_snapshot.txt',
        'proc_status_19500.txt', 'oom_timeline.log',
      ],
      '/proc/': ['meminfo', '19500/', '18950/', '18900/'],
      '/proc/19500/': ['status', 'oom_score', 'cmdline', 'maps'],
      '/proc/18950/': ['status', 'oom_score'],
      '/proc/18900/': ['status', 'oom_score'],
      '/var/log/': ['syslog', 'kern.log'],
    },
    files: {
      // dmesg snapshot showing OOM events and the cascading kills
      '/home/sre/mem_debug/dmesg_snapshot.log':
        '[Thu Mar 28 23:40:12 2026] ark_preloader invoked oom-killer: '
        + 'gfp_mask=0x6200ca(GFP_HIGHUSER_MOVABLE), order=0, oom_score_adj=0\n'
        + '[Thu Mar 28 23:40:12 2026] Mem-Info:\n'
        + '[Thu Mar 28 23:40:12 2026]   Node 0 DMA: free:0kB\n'
        + '[Thu Mar 28 23:40:12 2026]   Node 0 Normal: free:15232kB low:30464kB\n'
        + '[Thu Mar 28 23:40:13 2026] [ pid ]   uid  total_vm      rss    pgtables_bytes  swapents oom_score_adj name\n'
        + '[Thu Mar 28 23:40:13 2026] [19500]  1000  8524800  7245824      62914560        0             0 ark_preloader\n'
        + '[Thu Mar 28 23:40:13 2026] [18950]    27   311420   131072       1048576        0             0 mysqld\n'
        + '[Thu Mar 28 23:40:13 2026] [18900]  1001   214060    62771        524288        0             0 java\n'
        + '[Thu Mar 28 23:40:13 2026] Out of memory: Killed process 19850 (api-worker) total-vm:524288kB, '
        + 'anon-rss:218400kB, file-rss:12800kB, shmem-rss:0kB\n'
        + '[Thu Mar 28 23:42:20 2026] Out of memory: Killed process 19860 (cache-manager) total-vm:262144kB, '
        + 'anon-rss:128000kB, file-rss:8400kB, shmem-rss:0kB\n'
        + '[Thu Mar 28 23:44:15 2026] Out of memory: Killed process 19870 (log-aggregator) total-vm:131072kB, '
        + 'anon-rss:64000kB, file-rss:4200kB, shmem-rss:0kB\n'
        + '[Thu Mar 28 23:44:30 2026] WARNING: mysqld (PID 18950) OOM score rising — next candidate for kill\n'
        + '[Thu Mar 28 23:45:00 2026] CRITICAL: System memory exhausted, swap full, OOM continuing',

      // Detailed memory info from /proc/meminfo
      '/home/sre/mem_debug/meminfo_snapshot.txt':
        'MemTotal:       16777216 kB\n'
        + 'MemFree:           15232 kB\n'
        + 'MemAvailable:      42880 kB\n'
        + 'Buffers:           10240 kB\n'
        + 'Cached:            28672 kB\n'
        + 'SwapCached:        82432 kB\n'
        + 'Active:         14524416 kB\n'
        + 'Inactive:        1842176 kB\n'
        + 'SwapTotal:       4194304 kB\n'
        + 'SwapFree:              0 kB\n'
        + 'Dirty:             45056 kB\n'
        + 'AnonPages:      14876672 kB\n'
        + 'Mapped:           524288 kB\n'
        + 'Shmem:            262144 kB\n'
        + 'Slab:             204800 kB\n'
        + 'PageTables:        81920 kB\n'
        + 'CommitLimit:    12582912 kB\n'
        + 'Committed_AS:   18874368 kB\n'
        + 'HugePages_Total:       0\n'
        + 'HugePages_Free:        0',

      // Process status for the memory-hogging ark_preloader
      '/home/sre/mem_debug/proc_status_19500.txt':
        'Name:\tark_preloader\n'
        + 'Umask:\t0022\n'
        + 'State:\tR (running)\n'
        + 'Tgid:\t19500\n'
        + 'Pid:\t19500\n'
        + 'PPid:\t1\n'
        + 'Uid:\t1000\t1000\t1000\t1000\n'
        + 'Gid:\t1001\t1001\t1001\t1001\n'
        + 'VmPeak:\t34099200 kB\n'
        + 'VmSize:\t34099200 kB\n'
        + 'VmRSS:\t28983296 kB\n'
        + 'VmData:\t28835840 kB\n'
        + 'VmStk:\t     136 kB\n'
        + 'VmExe:\t    2048 kB\n'
        + 'VmLib:\t   12288 kB\n'
        + 'Threads:\t16\n'
        + 'voluntary_ctxt_switches:\t85420\n'
        + 'nonvoluntary_ctxt_switches:\t245680',

      // OOM timeline showing the escalation — includes the crucial hint from ark_preloader itself
      '/home/sre/mem_debug/oom_timeline.log':
        '[23:00:00] MEM: ark_preloader started — RSS 512MB\n'
        + '[23:10:00] MEM: ark_preloader RSS 1.2GB — loading knowledge_base module\n'
        + '[23:15:00] MEM: ark_preloader RSS 2.8GB — loading monitoring_rules module\n'
        + '[23:20:00] MEM: ark_preloader RSS 5.1GB — loading automation_scripts module\n'
        + '[23:25:00] MEM: ark_preloader RSS 8.4GB — loading system_profiles module\n'
        + '[23:30:00] MEM: ark_preloader RSS 11.2GB — swap usage climbing\n'
        + '[23:32:00] MEM: ark_preloader RSS 13.8GB — FREE MEM < 500MB\n'
        + '[23:35:00] MEM: ark_preloader RSS 14.5GB — kswapd activated\n'
        + '[23:38:00] WARNING: swap 100% full, no more pages to evict\n'
        + '[23:40:12] OOM_KILL: api-worker (PID 19850) killed — freed 213MB\n'
        + '[23:42:20] OOM_KILL: cache-manager (PID 19860) killed — freed 125MB\n'
        + '[23:44:15] OOM_KILL: log-aggregator (PID 19870) killed — freed 62MB\n'
        + '[23:44:30] DANGER: mysqld is next OOM candidate — database at risk\n'
        + '[23:45:00] ARK_PRELOADER: Loaded 4/5 modules (training_scenarios pending)\n'
        + '[23:45:01] ARK_PRELOADER: NOTE — preload can be safely interrupted\n'
        + '[23:45:02] ARK_PRELOADER: Data is already synced to ark-server (see 7-2)\n'
        + '[23:45:03] ARK_PRELOADER: Kill this process, activate from ark-server instead',

      // /proc virtual files for the ark_preloader process
      '/proc/meminfo':
        'MemTotal:       16777216 kB\n'
        + 'MemFree:           15232 kB\n'
        + 'MemAvailable:      42880 kB\n'
        + 'SwapTotal:       4194304 kB\n'
        + 'SwapFree:              0 kB',

      '/proc/19500/status':
        'Name:\tark_preloader\n'
        + 'State:\tR (running)\n'
        + 'Pid:\t19500\n'
        + 'PPid:\t1\n'
        + 'Uid:\t1000\t1000\t1000\t1000\n'
        + 'VmPeak:\t34099200 kB\n'
        + 'VmSize:\t34099200 kB\n'
        + 'VmRSS:\t28983296 kB\n'
        + 'RssAnon:\t28835840 kB\n'
        + 'RssFile:\t  147456 kB\n'
        + 'Threads:\t16',

      '/proc/19500/oom_score': '982',

      '/proc/19500/cmdline':
        '/opt/legacy/ark/bin/ark_preloader'
        + ' --mode=full'
        + ' --modules=knowledge_base,monitoring_rules,automation_scripts,system_profiles,training_scenarios'
        + ' --target=local-shm'
        + ' --fallback=ark-server',

      '/proc/19500/maps':
        '00400000-00600000 r-xp 00000000 fd:01 2621441 /opt/legacy/ark/bin/ark_preloader\n'
        + '7f0000000000-7f0700000000 rw-p 00000000 00:00 0 [heap] (28GB)\n'
        + '7ffd00000000-7ffd00200000 rw-p 00000000 00:00 0 [stack]',

      '/proc/18950/status':
        'Name:\tmysqld\n'
        + 'State:\tS (sleeping)\n'
        + 'Pid:\t18950\n'
        + 'VmRSS:\t  524288 kB\n'
        + 'Threads:\t32',

      '/proc/18950/oom_score': '445',

      '/proc/18900/status':
        'Name:\tjava\n'
        + 'State:\tS (sleeping)\n'
        + 'Pid:\t18900\n'
        + 'VmRSS:\t  251084 kB\n'
        + 'Threads:\t48',

      '/proc/18900/oom_score': '210',

      // Hidden readme from Old Wang explaining ark_preloader's purpose
      '/home/sre/.ark_preloader_readme':
        '# ark_preloader 说明\n'
        + '# Author: Wang Lei (老王)\n'
        + '#\n'
        + '# ark_preloader 的作用是将方舟的知识库预加载到共享内存中，\n'
        + '# 这样激活方舟时可以实现毫秒级响应。\n'
        + '#\n'
        + '# 但是！这台服务器只有 16GB 内存，而完整预加载需要 32GB。\n'
        + '# 我本来计划升级内存后再启动预加载，但倒计时任务提前触发了。\n'
        + '#\n'
        + '# 如果你看到了这条消息，说明内存不够用了。\n'
        + '# 解决方案：kill 掉 ark_preloader，从 ark-server 远程激活即可。\n'
        + '# 数据已经全部同步到 ark-server 了，不需要本地预加载。\n'
        + '#\n'
        + '# 这是最后一个考验。通过了这关，你就准备好激活方舟了。\n'
        + '# 下一步：/opt/legacy/ark\n'
        + '#                                    —— W',

      '/var/log/syslog':
        'Mar 28 23:40:12 cloudpioneer-srv01 kernel: [19500]: ark_preloader invoked oom-killer\n'
        + 'Mar 28 23:40:13 cloudpioneer-srv01 kernel: Out of memory: Killed process 19850 (api-worker)\n'
        + 'Mar 28 23:42:20 cloudpioneer-srv01 kernel: Out of memory: Killed process 19860 (cache-manager)\n'
        + 'Mar 28 23:44:15 cloudpioneer-srv01 kernel: Out of memory: Killed process 19870 (log-aggregator)\n'
        + 'Mar 28 23:44:30 cloudpioneer-srv01 kernel: WARNING: mysqld approaching OOM threshold\n'
        + 'Mar 28 23:45:00 cloudpioneer-srv01 perf_monitor: CRITICAL — system memory exhausted',
    },
    metadata: {
      '/home/sre/mem_debug/dmesg_snapshot.log': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '1240', modified: 'Mar 28 23:45',
      },
      '/home/sre/mem_debug/meminfo_snapshot.txt': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '680', modified: 'Mar 28 23:45',
      },
      '/home/sre/mem_debug/proc_status_19500.txt': {
        permissions: '-rw-r--r--', owner: 'root', group: 'root',
        size: '520', modified: 'Mar 28 23:45',
      },
      '/home/sre/mem_debug/oom_timeline.log': {
        permissions: '-rw-r--r--', owner: 'sre', group: 'sre',
        size: '980', modified: 'Mar 28 23:45',
      },
      '/proc/meminfo': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/19500/status': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/19500/oom_score': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/19500/cmdline': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/19500/maps': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/18950/status': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/18950/oom_score': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/18900/status': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/proc/18900/oom_score': {
        permissions: '-r--r--r--', owner: 'root', group: 'root',
        size: '0', modified: 'Mar 28 23:45',
      },
      '/home/sre/.ark_preloader_readme': {
        permissions: '-rw-------', owner: 'wang', group: 'sre',
        size: '520', modified: 'Feb  4 00:00',
      },
      '/var/log/syslog': {
        permissions: '-rw-r-----', owner: 'root', group: 'adm',
        size: '2400', modified: 'Mar 28 23:45',
      },
    },
  },

  // ============================================================
  // 6 steps: Memory leak hunting under time pressure (timed mode)
  //
  // Step 0: dmesg — read the kernel's distress signals
  // Step 1: cat /proc/meminfo — confirm total memory exhaustion
  // Step 2: ps aux --sort=-%mem — find the memory hog
  // Step 3: cat /proc/19500/status — deep dive via /proc filesystem
  // Step 4: cat oom_timeline.log — understand escalation + find Wang's hint
  // Step 5: kill -15 19500 — terminate ark_preloader, save the system
  // ============================================================
  steps: [
    {
      id: 0,
      objective: '用 dmesg 查看内核日志，确认 OOM Killer 的活动（dmesg -T | grep -i oom）',
      correctAnswers: [
        { command: 'dmesg', requiredFlags: ['-T'],
          pipeNext: { command: 'grep', requiredFlags: ['-i'], requiredArgs: ['oom'] } },
        { command: 'dmesg',
          pipeNext: { command: 'grep', requiredFlags: ['-i'], requiredArgs: ['oom'] } },
        { command: 'dmesg',
          pipeNext: { command: 'grep', requiredArgs: ['OOM'] } },
        { command: 'dmesg', requiredFlags: ['-T'],
          pipeNext: { command: 'tail' } },
        { command: 'dmesg', requiredFlags: ['-T'] },
        { command: 'dmesg' },
        { command: 'cat', requiredArgs: ['mem_debug/dmesg_snapshot.log'] },
      ],
      outputs: {
        'default':
          '[Thu Mar 28 23:40:12 2026] ark_preloader invoked oom-killer: gfp_mask=0x6200ca(GFP_HIGHUSER_MOVABLE)\n'
          + '[Thu Mar 28 23:40:13 2026] [19500]  1000  8524800  7245824  62914560  0  0 ark_preloader\n'
          + '[Thu Mar 28 23:40:13 2026] Out of memory: Killed process 19850 (api-worker) total-vm:524288kB\n'
          + '[Thu Mar 28 23:42:20 2026] Out of memory: Killed process 19860 (cache-manager) total-vm:262144kB\n'
          + '[Thu Mar 28 23:44:15 2026] Out of memory: Killed process 19870 (log-aggregator) total-vm:131072kB\n'
          + '[Thu Mar 28 23:44:30 2026] WARNING: mysqld (PID 18950) OOM score rising — next candidate for kill\n'
          + '[Thu Mar 28 23:45:00 2026] CRITICAL: System memory exhausted, swap full, OOM continuing',
      },
      newCommands: ['dmesg'],
      successFeedback: {
        npc: 'zhang',
        text: 'dmesg 暴露了真相：ark_preloader（PID 19500）触发了 OOM Killer！'
          + '已经杀了三个业务进程——api-worker、cache-manager、log-aggregator。'
          + '下一个是 mysqld！数据库不能倒，必须快！',
      },
      errorFeedback: {
        generic: '用 dmesg 查看内核日志。dmesg -T 显示可读时间戳，配合 grep oom 过滤 OOM 事件。',
      },
    },

    {
      id: 1,
      objective: '查看 /proc/meminfo 确认系统内存状态（cat /proc/meminfo）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['/proc/meminfo'] },
        { command: 'cat', requiredArgs: ['mem_debug/meminfo_snapshot.txt'] },
        { command: 'cat', requiredArgs: ['/proc/meminfo'],
          pipeNext: { command: 'grep', requiredArgs: ['Mem'] } },
      ],
      outputs: {
        'default':
          'MemTotal:       16777216 kB\n'
          + 'MemFree:           15232 kB\n'
          + 'MemAvailable:      42880 kB\n'
          + 'Buffers:           10240 kB\n'
          + 'Cached:            28672 kB\n'
          + 'SwapTotal:       4194304 kB\n'
          + 'SwapFree:              0 kB\n'
          + 'AnonPages:      14876672 kB\n'
          + 'Committed_AS:   18874368 kB',
      },
      newCommands: ['/proc/meminfo'],
      successFeedback: {
        npc: 'zhang',
        text: '16GB 总内存，空闲只剩 15MB！Swap 4GB 也全部用光（SwapFree: 0）。'
          + 'Committed_AS 18GB 已经超过物理+Swap 的总量 20GB。系统在崩溃边缘。',
      },
      errorFeedback: {
        generic: 'cat /proc/meminfo 查看系统内存详细信息。/proc 是 Linux 的虚拟文件系统。',
      },
    },

    {
      id: 2,
      objective: '用 ps aux 按内存排序，找出内存占用最高的进程（ps aux --sort=-%mem | head）',
      correctAnswers: [
        { command: 'ps', requiredArgs: ['aux'], requiredFlags: ['--sort=-%mem'],
          pipeNext: { command: 'head' } },
        { command: 'ps', requiredArgs: ['aux'], requiredFlags: ['--sort=-%mem'] },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'sort', requiredFlags: ['-k4', '-rn'] } },
        { command: 'ps', requiredArgs: ['aux'],
          pipeNext: { command: 'grep', requiredArgs: ['ark_preloader'] } },
      ],
      outputs: {
        'default':
          'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n'
          + 'wang       19500  45.2 88.5 34099200 28983296 ?  R    23:00 120:15 ark_preloader --mode=full\n'
          + 'mysql      18950   8.2  3.1 1245680 524288 ?     S    00:15   8:45 /usr/sbin/mysqld\n'
          + 'sre        18900  12.5  1.5  856240 251084 ?     S    01:30   5:30 java -jar app-server.jar\n'
          + 'root        1024   2.1  0.5  245120  83968 ?     Ss   Feb04   1:20 /lib/systemd/systemd\n'
          + 'root         892   0.8  0.1   85420  18432 ?     Ss   Feb04   0:45 /usr/sbin/sshd -D',
      },
      reusedCommands: {
        'ps aux': '查看进程列表',
        'sort': '按指定列排序',
      },
      successFeedback: {
        npc: 'xiaomei',
        text: 'ark_preloader 占了 88.5% 的内存！RSS 28GB 对一台 16GB 的机器来说完全不可能——'
          + '它在疯狂 swap。运行用户又是 wang...PID 19500，锁定目标。',
      },
      errorFeedback: {
        generic: '用 ps aux --sort=-%mem | head 按内存使用率降序排列。',
      },
    },

    // Step 3: Deep dive using /proc — the new skill in action
    {
      id: 3,
      objective: '用 /proc 文件系统深入查看 ark_preloader 的内存详情（cat /proc/19500/status）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['/proc/19500/status'] },
        { command: 'cat', requiredArgs: ['mem_debug/proc_status_19500.txt'] },
        { command: 'cat', requiredArgs: ['/proc/19500/oom_score'] },
      ],
      outputs: {
        'default':
          'Name:\tark_preloader\n'
          + 'State:\tR (running)\n'
          + 'Pid:\t19500\n'
          + 'PPid:\t1\n'
          + 'Uid:\t1000\t1000\t1000\t1000\n'
          + 'VmPeak:\t34099200 kB\n'
          + 'VmSize:\t34099200 kB\n'
          + 'VmRSS:\t28983296 kB\n'
          + 'RssAnon:\t28835840 kB\n'
          + 'RssFile:\t  147456 kB\n'
          + 'Threads:\t16',
      },
      newCommands: ['/proc/<PID>/status'],
      successFeedback: {
        npc: 'zhang',
        text: '/proc 文件系统是 Linux 的"X光机"——不是真实文件，是内核实时生成的进程视图。'
          + 'VmRSS 28GB = VmPeak 28GB，说明内存一直在增长从未释放。'
          + 'PPid=1 说明它是后台守护进程，不会随终端退出。',
      },
      errorFeedback: {
        generic: '/proc/<PID>/status 包含进程的详细内存信息。试试 cat /proc/19500/status。',
      },
    },

    // Step 4: The timeline reveals the story and Wang's built-in hint
    {
      id: 4,
      objective: '查看 OOM 时间线日志，理解内存泄漏的完整过程（cat mem_debug/oom_timeline.log）',
      correctAnswers: [
        { command: 'cat', requiredArgs: ['mem_debug/oom_timeline.log'] },
        { command: 'cat', requiredArgs: ['/home/sre/mem_debug/oom_timeline.log'] },
        { command: 'grep', requiredArgs: ['ARK_PRELOADER', 'mem_debug/oom_timeline.log'] },
      ],
      outputs: {
        'default':
          '[23:00:00] MEM: ark_preloader started — RSS 512MB\n'
          + '[23:10:00] MEM: ark_preloader RSS 1.2GB — loading knowledge_base module\n'
          + '[23:15:00] MEM: ark_preloader RSS 2.8GB — loading monitoring_rules module\n'
          + '[23:20:00] MEM: ark_preloader RSS 5.1GB — loading automation_scripts module\n'
          + '[23:25:00] MEM: ark_preloader RSS 8.4GB — loading system_profiles module\n'
          + '[23:30:00] MEM: ark_preloader RSS 11.2GB — swap usage climbing\n'
          + '[23:32:00] MEM: ark_preloader RSS 13.8GB — FREE MEM < 500MB\n'
          + '[23:35:00] MEM: ark_preloader RSS 14.5GB — kswapd activated\n'
          + '[23:38:00] WARNING: swap 100% full, no more pages to evict\n'
          + '[23:40:12] OOM_KILL: api-worker (PID 19850) killed — freed 213MB\n'
          + '[23:42:20] OOM_KILL: cache-manager (PID 19860) killed — freed 125MB\n'
          + '[23:44:15] OOM_KILL: log-aggregator (PID 19870) killed — freed 62MB\n'
          + '[23:44:30] DANGER: mysqld is next OOM candidate — database at risk\n'
          + '[23:45:00] ARK_PRELOADER: Loaded 4/5 modules (training_scenarios pending)\n'
          + '[23:45:01] ARK_PRELOADER: NOTE — preload can be safely interrupted\n'
          + '[23:45:02] ARK_PRELOADER: Data is already synced to ark-server (see 7-2)\n'
          + '[23:45:03] ARK_PRELOADER: Kill this process, activate from ark-server instead',
      },
      reusedCommands: { 'cat': '查看文件内容' },
      successFeedback: {
        npc: 'zhang',
        text: '原来 ark_preloader 是在往内存里加载方舟的五大模块：知识库、监控规则、自动化脚本、系统画像...'
          + '但 16GB 内存装不下 32GB 的数据！而且它自己日志说"可以安全中断"、"从 ark-server 激活"。'
          + '老王连解决方案都提前写好了。kill 掉它！',
      },
      errorFeedback: {
        generic: '查看 mem_debug/oom_timeline.log，了解内存增长的完整时间线和 ark_preloader 的提示信息。',
      },
    },

    // Step 5: The decisive action — kill to save the system
    {
      id: 5,
      objective: '终止 ark_preloader 进程，拯救系统（kill -15 19500）',
      correctAnswers: [
        { command: 'kill', requiredFlags: ['-15'], requiredArgs: ['19500'] },
        { command: 'kill', requiredArgs: ['19500'] },
        { command: 'kill', requiredFlags: ['-9'], requiredArgs: ['19500'] },
        { command: 'kill', requiredFlags: ['-TERM'], requiredArgs: ['19500'] },
      ],
      outputs: {
        'default':
          '[23:45:30] SIGTERM sent to ark_preloader (PID 19500)\n'
          + '[23:45:31] ark_preloader: Graceful shutdown initiated...\n'
          + '[23:45:32] ark_preloader: Releasing shared memory segments...\n'
          + '[23:45:33] ark_preloader: 28GB memory released\n'
          + '[23:45:34] ark_preloader: Preload state saved to /opt/legacy/ark/cache/preload.state\n'
          + '[23:45:35] ark_preloader: Shutdown complete. Activate from ark-server instead.\n'
          + '\n'
          + '[23:45:36] SYSTEM: Memory reclaimed — MemFree: 12.8GB\n'
          + '[23:45:37] SYSTEM: Swap clearing — SwapFree: 3.2GB\n'
          + '[23:45:38] SYSTEM: OOM Killer deactivated\n'
          + '[23:45:40] SYSTEM: mysqld status: HEALTHY (crisis averted)\n'
          + '\n'
          + '[23:45:45] COUNTDOWN: Day 52 — Memory leak test: PASSED\n'
          + '[23:45:46] COUNTDOWN: All Phase 3 tests complete. Phase 4 unlocked.\n'
          + '[23:45:47] ARK: Preloader terminated. Remote activation path confirmed.\n'
          + '[23:45:48] ARK: Proceed to /opt/legacy/ark for final activation.',
      },
      reusedCommands: { 'kill': '发送信号终止进程' },
      successFeedback: {
        npc: 'zhang',
        text: '成功了！28GB 内存释放，系统恢复正常。数据库保住了！'
          + '"All Phase 3 tests complete"——老王的所有考验，我们都通过了。'
          + '下一步：/opt/legacy/ark。最终决战，方舟激活。',
      },
      errorFeedback: {
        generic: '用 kill 终止进程。kill -15 是优雅终止（SIGTERM），kill -9 是强制杀死（SIGKILL）。目标 PID: 19500。',
      },
    },
  ],

  dialogs: {
    opening: [
      { npc: 'system', text: '[P0 紧急] OOM Killer 已激活 — 3 个业务进程被终止，数据库即将被杀，10 分钟内全面宕机' },
      { npc: 'zhang', text: '这是 P0！OOM Killer 在连续杀进程了！如果数据库被杀，整个平台就完了。' },
      { npc: 'zhang', text: '内存泄漏排查速战速决：dmesg 看内核日志，/proc 看内存详情，ps 找进程，kill 止血。必须快！' },
      { npc: 'xiaomei', text: '张哥，这是我第一次处理 P0...好紧张。' },
      { npc: 'zhang', text: '深呼吸。P0 也是一步一步排查的。越紧急越不能乱。跟着方法论走，我们时间够。' },
    ],
    stepDialogs: {
      1: [
        { npc: 'zhang', text: '/proc 是 Linux 最强大的调试工具之一。它不是磁盘上的文件——是内核实时生成的虚拟文件系统。/proc/meminfo 给你系统内存的完整视图。' },
      ],
      2: [
        { npc: 'xiaomei', text: '88.5% 的内存！一个进程吃掉了几乎所有内存！' },
        { npc: 'zhang', text: 'ark_preloader...又是老王的程序。但这次不太像故意的压力测试，更像是一个计划中的意外——内存不够用了。' },
      ],
      4: [
        { npc: 'zhang', text: '看到了吗？ark_preloader 自己说了"可以安全中断"，"数据已同步到 ark-server"。老王连退路都帮我们想好了。' },
        { npc: 'chen', text: '老王从来不做没有后备方案的事。他看起来冒险，实际上每一步都有 Plan B。' },
      ],
      5: [
        { npc: 'xiaomei', text: '数据库保住了！我差点以为要全面宕机了...' },
        { npc: 'chen', text: '"Proceed to /opt/legacy/ark for final activation"...方舟准备好了。最后一关。' },
      ],
    },
    closing: [
      { npc: 'zhang', text: 'P0 解除。ark_preloader 试图把方舟的所有模块预加载到本机内存，但 16GB 装不下 32GB 的数据。' },
      { npc: 'chen', text: '老王原计划升级内存后再启动预加载，但倒计时任务提前触发了。这是他计划中唯一的变数。' },
      { npc: 'xiaomei', text: '不过老王连这种意外都考虑到了——他在日志里留了提示，让我们 kill 掉进程从 ark-server 激活。' },
      { npc: 'zhang', text: '压力测试、网络抓包、内存泄漏...90天倒计时的所有考核全部完成。' },
      { npc: 'chen', text: '张哥，是时候了。带新人去 /opt/legacy/ark。方舟在等他们。我有些东西...也该交出来了。' },
      { npc: 'zhang', text: '最终关卡。激活方舟，完成老王的传承。所有人，准备出发。' },
    ],
  },

  storyClues: [
    {
      id: 'clue-7-3-preloader-purpose',
      title: '方舟预加载器的真正目的',
      content:
        'ark_preloader 试图将方舟的五大模块（知识库、监控规则、自动化脚本、系统画像、培训题库）'
        + '全部预加载到共享内存中，实现毫秒级激活响应。但 16GB 内存装不下 32GB 的数据，'
        + '导致内存耗尽。老王原计划升级内存，但倒计时提前触发了预加载。',
      triggerCommand: 'cat mem_debug/oom_timeline.log',
      hidden: false,
    },
    {
      id: 'clue-7-3-ark-activation-path',
      title: '方舟远程激活路径',
      content:
        'ark_preloader 终止后的日志指向最终目标：/opt/legacy/ark。'
        + '方舟系统可以从 ark-server (10.0.8.88) 远程激活，不需要本地预加载。'
        + '所有数据已在 7-2 的同步过程中完整传输到 ark-server。',
      triggerCommand: 'kill -15 19500',
      hidden: false,
    },
    {
      id: 'clue-7-3-wang-readme',
      title: '老王的预加载器说明',
      content:
        '.ark_preloader_readme 中老王写道："这是最后一个考验。通过了这关，你就准备好激活方舟了。"'
        + '他为每一种可能的故障都预留了解决方案和隐藏文件引导。',
      triggerCommand: 'cat .ark_preloader_readme',
      hidden: true,
    },
    {
      id: 'clue-7-3-oom-mechanics',
      title: 'OOM Killer 的评分机制',
      content:
        '/proc/19500/oom_score 显示 ark_preloader 的 OOM 评分高达 982（满分 1000），'
        + '理论上应该最先被杀。但 OOM Killer 的实际行为更复杂——它会考虑进程释放内存后的收益，'
        + '有时会先杀较小的进程来快速释放空间。这是 Linux 内存管理的重要知识点。',
      triggerCommand: 'cat /proc/19500/oom_score',
      hidden: false,
    },
  ],

  easterEggs: [
    {
      trigger: 'cat .ark_preloader_readme',
      response:
        '# ark_preloader 说明 — Author: Wang Lei\n'
        + '# ark_preloader 将方舟知识库预加载到共享内存，实现毫秒级响应。\n'
        + '# 但 16GB 内存装不下 32GB 数据。\n'
        + '# 解决方案：kill 掉进程，从 ark-server 远程激活。\n'
        + '# 这是最后一个考验。通过了，你就准备好了。\n'
        + '# 下一步：/opt/legacy/ark\n'
        + '#                                    —— W',
      npcReaction: {
        npc: 'chen',
        text: '老王连"意外"都提前准备了应对方案。他离职前跟我说："如果预加载出了问题，新人自然会找到解决办法。找得到，说明他够格。"',
      },
      achievement: 'preloader-wisdom',
      xpBonus: 40,
    },
    {
      trigger: 'cat /proc/19500/cmdline',
      response:
        '/opt/legacy/ark/bin/ark_preloader --mode=full '
        + '--modules=knowledge_base,monitoring_rules,automation_scripts,system_profiles,training_scenarios '
        + '--target=local-shm --fallback=ark-server',
      npcReaction: {
        npc: 'zhang',
        text: '注意 --fallback=ark-server！老王设计了回退方案——本地加载失败就用远程服务器。五个模块名也恰好对应着五个考核阶段。',
      },
      xpBonus: 30,
    },
    {
      trigger: 'cat /proc/19500/oom_score',
      response: '982',
      npcReaction: {
        npc: 'zhang',
        text: 'OOM 评分 982/1000，几乎满分。但 OOM Killer 先杀了小进程来快速腾空间。这是 Linux OOM 机制的经典行为——了解它对 SRE 非常重要。',
      },
      achievement: 'oom-expert',
      xpBonus: 25,
    },
    {
      trigger: 'cat /proc/19500/maps',
      response:
        '00400000-00600000 r-xp 00000000 fd:01 2621441 /opt/legacy/ark/bin/ark_preloader\n'
        + '7f0000000000-7f0700000000 rw-p 00000000 00:00 0 [heap] (28GB)\n'
        + '7ffd00000000-7ffd00200000 rw-p 00000000 00:00 0 [stack]',
      npcReaction: {
        npc: 'zhang',
        text: '/proc/PID/maps 显示进程的内存映射。28GB 的堆空间全是方舟知识库数据。你能看懂 maps 文件，说明对 Linux 内存管理理解很深。',
      },
      achievement: 'memory-cartographer',
      xpBonus: 35,
    },
    {
      trigger: 'free -h',
      response:
        '              total        used        free      shared  buff/cache   available\n'
        + 'Mem:           16Gi       15.6Gi       14Mi       250Mi       380Mi        41Mi\n'
        + 'Swap:         4.0Gi       4.0Gi          0B',
      npcReaction: {
        npc: 'xiaomei',
        text: 'free 只剩 14MB，swap 也全用光了！free -h 的 human-readable 格式确实比 /proc/meminfo 更直观。',
      },
      xpBonus: 15,
    },
  ],
}
