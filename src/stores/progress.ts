import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LevelResult } from '@/types/player'

const STORAGE_KEY = 'tq-progress'

// All levels in order
const LEVEL_ORDER = [
  '1-1', '1-2', '1-3', '1-4',
  '2-1', '2-2', '2-3', '2-4',
  '3-1', '3-2', '3-3', '3-4',
  '4-1', '4-2', '4-3', '4-4',
  '5-1', '5-2', '5-3', '5-4',
  '6-1', '6-2', '6-3', '6-4',
  '7-1', '7-2', '7-3', '7-4',
]

export const useProgressStore = defineStore('progress', () => {
  const currentLevelId = ref('1-1')
  const completedLevels = ref<Record<string, LevelResult>>({})
  const chaptersCompleted = ref<number[]>([])

  const hasProgress = computed(() => Object.keys(completedLevels.value).length > 0)

  const progressPercent = computed(() => {
    const completed = Object.keys(completedLevels.value).length
    return Math.round((completed / LEVEL_ORDER.length) * 100)
  })

  function isUnlocked(levelId: string): boolean {
    if (levelId === '1-1') return true
    const idx = LEVEL_ORDER.indexOf(levelId)
    if (idx <= 0) return false
    const prevId = LEVEL_ORDER[idx - 1]
    return prevId in completedLevels.value
  }

  function completeLevel(levelId: string, result: LevelResult) {
    const existing = completedLevels.value[levelId]
    if (!existing || result.bestXP > existing.bestXP) {
      completedLevels.value[levelId] = result
    }

    // Update current level to next
    const nextId = getNextLevelId(levelId)
    if (nextId) {
      currentLevelId.value = nextId
    }

    // Check chapter completion
    const chapterId = parseInt(levelId.split('-')[0])
    const chapterLevels = LEVEL_ORDER.filter(id => id.startsWith(`${chapterId}-`))
    if (chapterLevels.every(id => id in completedLevels.value)) {
      if (!chaptersCompleted.value.includes(chapterId)) {
        chaptersCompleted.value.push(chapterId)
      }
    }

    save()
  }

  function getNextLevelId(currentId: string): string | null {
    const idx = LEVEL_ORDER.indexOf(currentId)
    if (idx < 0 || idx >= LEVEL_ORDER.length - 1) return null
    return LEVEL_ORDER[idx + 1]
  }

  function getLevelResult(levelId: string): LevelResult | undefined {
    return completedLevels.value[levelId]
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      currentLevelId: currentLevelId.value,
      completedLevels: completedLevels.value,
      chaptersCompleted: chaptersCompleted.value,
    }))
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      currentLevelId.value = data.currentLevelId ?? '1-1'
      completedLevels.value = data.completedLevels ?? {}
      chaptersCompleted.value = data.chaptersCompleted ?? []
    }
  }

  load()

  return {
    currentLevelId,
    completedLevels,
    chaptersCompleted,
    hasProgress,
    progressPercent,
    isUnlocked,
    completeLevel,
    getNextLevelId,
    getLevelResult,
    save,
    load,
  }
})
