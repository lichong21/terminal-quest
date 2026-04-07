import type { LevelStep, NPCLine } from '@/types/level'

export interface HintResult {
  level: 1 | 2 | 3
  content: string
  xpPenalty: number
  npcHint?: NPCLine
}

export class HintSystem {
  private hintsUsed = 0
  private errorsSinceLastHint = 0

  /** Get current hint level without consuming it */
  getAvailableHintLevel(): 1 | 2 | 3 {
    if (this.hintsUsed >= 3) return 3
    return (this.hintsUsed + 1) as 1 | 2 | 3
  }

  /** Consume a hint */
  useHint(step: LevelStep): HintResult {
    this.hintsUsed = Math.min(this.hintsUsed + 1, 3)
    this.errorsSinceLastHint = 0
    return this.generateHint(step, this.hintsUsed as 1 | 2 | 3)
  }

  /** Record an error, returns auto-hint if threshold reached */
  recordError(step: LevelStep): HintResult | null {
    this.errorsSinceLastHint++

    // Auto-hint thresholds: 4, 6, 8 consecutive errors
    const thresholds = [4, 6, 8]
    const hintLevel = thresholds.findIndex(t => this.errorsSinceLastHint === t) + 1
    if (hintLevel > 0 && hintLevel <= 3) {
      const level = Math.min(hintLevel, 3) as 1 | 2 | 3
      if (level > this.hintsUsed) {
        this.hintsUsed = level
        return this.generateHint(step, level)
      }
    }
    return null
  }

  /** Reset error counter (called when player answers correctly) */
  resetErrors() {
    this.errorsSinceLastHint = 0
  }

  getHintsUsed(): number {
    return this.hintsUsed
  }

  private generateHint(step: LevelStep, level: 1 | 2 | 3): HintResult {
    const answer = step.correctAnswers[0]
    const penalties = { 1: 30, 2: 60, 3: 80 }

    switch (level) {
      case 1:
        return {
          level: 1,
          content: this.getCategoryHint(answer.command),
          xpPenalty: penalties[1],
          npcHint: { npc: 'xiaomei', text: `试试${this.getCategoryName(answer.command)}类的命令？` },
        }
      case 2: {
        const flags = answer.requiredFlags?.join(' ') || ''
        const argHint = answer.requiredArgs ? `'...' ${answer.requiredArgs.length > 1 ? '文件/路径' : '参数'}` : ''
        return {
          level: 2,
          content: `${answer.command} ${flags} ${argHint}`.trim(),
          xpPenalty: penalties[2],
          npcHint: { npc: 'zhang', text: `用 ${answer.command} 命令，注意参数。` },
        }
      }
      case 3: {
        const flags = answer.requiredFlags?.join(' ') || ''
        const args = answer.requiredArgs?.join(' ') || ''
        return {
          level: 3,
          content: `${answer.command} ${flags} ${args}`.trim(),
          xpPenalty: penalties[3],
          npcHint: { npc: 'chen', text: `直接输入: ${answer.command} ${flags} ${args}`.trim() },
        }
      }
    }
  }

  private getCategoryHint(command: string): string {
    const categories: Record<string, string> = {
      ls: '查看目录内容的命令',
      cd: '切换目录的命令',
      pwd: '查看当前路径的命令',
      cat: '查看文件内容的命令',
      grep: '搜索文本内容的命令',
      find: '查找文件的命令',
      chmod: '修改权限的命令',
      ps: '查看进程的命令',
      kill: '终止进程的命令',
      tail: '查看文件尾部的命令',
      head: '查看文件开头的命令',
      sort: '排序的命令',
      uniq: '去重的命令',
      wc: '统计的命令',
      df: '查看磁盘的命令',
      du: '查看目录大小的命令',
      top: '查看系统资源的命令',
      netstat: '查看网络的命令',
      curl: '发送HTTP请求的命令',
    }
    return categories[command] || '试试其他命令'
  }

  private getCategoryName(command: string): string {
    const names: Record<string, string> = {
      ls: '文件浏览', cd: '目录导航', pwd: '路径查看',
      cat: '文件读取', grep: '文本搜索', find: '文件查找',
      chmod: '权限管理', ps: '进程管理', kill: '进程控制',
      tail: '日志查看', head: '文件预览', sort: '排序',
      uniq: '去重', wc: '统计', df: '磁盘管理',
      du: '空间分析', top: '资源监控', netstat: '网络',
      curl: 'HTTP 请求',
    }
    return names[command] || '系统操作'
  }
}
