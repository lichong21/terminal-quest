import type { AnalyticsData, AnalyticsEvent } from '@/types/player'

const STORAGE_KEY = 'tq-analytics'

function createDefaultData(): AnalyticsData {
  return {
    totalPlayTime: 0,
    sessionsCount: 0,
    levelAttempts: {},
    hintUsageRate: 0,
    averageRating: 0,
    commandUsageCount: {},
    hardestLevels: [],
  }
}

class Analytics {
  private data: AnalyticsData

  constructor() {
    const raw = localStorage.getItem(STORAGE_KEY)
    this.data = raw ? JSON.parse(raw) : createDefaultData()
  }

  track(event: AnalyticsEvent) {
    switch (event.type) {
      case 'session_start':
        this.data.sessionsCount++
        break
      case 'session_end':
        this.data.totalPlayTime += event.duration
        break
      case 'level_start':
        this.data.levelAttempts[event.levelId] = (this.data.levelAttempts[event.levelId] || 0) + 1
        break
      case 'command_used':
        this.data.commandUsageCount[event.command] = (this.data.commandUsageCount[event.command] || 0) + 1
        break
      case 'level_complete':
        this.updateHardestLevels(event.levelId, this.data.levelAttempts[event.levelId] || 1)
        break
      default:
        break
    }
    this.save()
  }

  getStats(): AnalyticsData {
    return { ...this.data }
  }

  dump() {
    console.table(this.data)
    console.log('Command Usage:', this.data.commandUsageCount)
    console.log('Hardest Levels:', this.data.hardestLevels)
  }

  private updateHardestLevels(levelId: string, attempts: number) {
    const existing = this.data.hardestLevels.find(l => l.levelId === levelId)
    if (existing) {
      existing.attempts = Math.max(existing.attempts, attempts)
    } else {
      this.data.hardestLevels.push({ levelId, attempts })
    }
    this.data.hardestLevels.sort((a, b) => b.attempts - a.attempts)
    this.data.hardestLevels = this.data.hardestLevels.slice(0, 5)
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
  }
}

// Singleton
export const analytics = new Analytics()

// Expose to window for dev debugging
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__TQ_ANALYTICS__ = analytics
}
