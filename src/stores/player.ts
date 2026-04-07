import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const TITLES = [
  '',
  '实习运维',
  '初级 SRE',
  '中级 SRE',
  '高级 SRE',
  '资深 SRE',
  '首席 SRE',
  '运维架构师',
  '传说中的老王',
]

const XP_THRESHOLDS = [0, 500, 1500, 3500, 6000, 9000, 13000, 18000]

const STORAGE_KEY = 'tq-player'

export const usePlayerStore = defineStore('player', () => {
  const level = ref(1)
  const xp = ref(0)

  const title = computed(() => TITLES[level.value] || '未知')
  const nextLevelXP = computed(() => XP_THRESHOLDS[level.value] || Infinity)
  const xpProgress = computed(() => {
    const current = XP_THRESHOLDS[level.value - 1] || 0
    const next = XP_THRESHOLDS[level.value] || current + 1000
    return Math.min(((xp.value - current) / (next - current)) * 100, 100)
  })

  function addXP(amount: number) {
    xp.value += amount
    while (level.value < XP_THRESHOLDS.length && xp.value >= XP_THRESHOLDS[level.value]) {
      level.value++
    }
    save()
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: level.value, xp: xp.value }))
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      level.value = data.level ?? 1
      xp.value = data.xp ?? 0
    }
  }

  // Load on init
  load()

  return { level, xp, title, nextLevelXP, xpProgress, addXP, save, load }
})
