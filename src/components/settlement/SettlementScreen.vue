<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface SettlementProps {
  data: {
    rating: 'S' | 'A' | 'B' | 'C'
    xpEarned: number
    timeSpent: number
    newCommands: Array<{ name: string; shortDesc: string }>
    reusedCommands: Array<{ name: string; advancement: string }>
    cluesFound: Array<{ title: string }>
    npcComments: Array<{ npc: string; text: string }>
  }
}

const props = defineProps<SettlementProps>()
const emit = defineEmits<{ close: [] }>()

const phase = ref(0)
const displayXP = ref(0)

const ratingColors: Record<string, string> = {
  S: 'text-yellow-400',
  A: 'text-green-400',
  B: 'text-blue-400',
  C: 'text-gray-400',
}

onMounted(() => {
  // Phase 1: Rating + XP
  phase.value = 1
  animateXP()

  // Phase 2: Commands
  setTimeout(() => { phase.value = 2 }, 500)

  // Phase 3: Story + NPC
  setTimeout(() => { phase.value = 3 }, 1500)
})

function animateXP() {
  const target = props.data.xpEarned
  const duration = 400
  const start = performance.now()

  function tick(now: number) {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    displayXP.value = Math.round(target * progress)
    if (progress < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
</script>

<template>
  <div class="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
    <div class="bg-gray-900 border border-gray-700 rounded-xl p-8 max-w-lg w-full mx-4 space-y-6">
      <!-- Phase 1: Rating + XP -->
      <div v-if="phase >= 1" class="text-center fade-in-up">
        <div class="text-6xl font-bold mb-2" :class="ratingColors[data.rating]">
          {{ data.rating }}
        </div>
        <div class="text-gray-400 text-sm mb-4">
          用时 {{ formatTime(data.timeSpent) }}
        </div>
        <div class="text-2xl text-green-400 font-bold">
          +{{ displayXP }} XP
        </div>
      </div>

      <!-- Phase 2: Commands -->
      <div v-if="phase >= 2" class="space-y-3 fade-in-up">
        <div v-if="data.newCommands.length > 0">
          <h3 class="text-xs text-gray-500 uppercase tracking-wider mb-2">新解锁命令</h3>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="cmd in data.newCommands"
              :key="cmd.name"
              class="px-3 py-1.5 bg-green-900/30 border border-green-700 rounded text-sm card-fly-in"
            >
              <span class="text-green-400 font-mono font-bold">{{ cmd.name }}</span>
              <span class="text-gray-400 ml-2">{{ cmd.shortDesc }}</span>
            </div>
          </div>
        </div>

        <div v-if="data.reusedCommands.length > 0">
          <h3 class="text-xs text-gray-500 uppercase tracking-wider mb-2">技能进阶</h3>
          <div class="flex flex-wrap gap-2">
            <div
              v-for="cmd in data.reusedCommands"
              :key="cmd.name"
              class="px-3 py-1.5 bg-blue-900/30 border border-blue-700 rounded text-sm"
            >
              <span class="text-blue-400 font-mono">{{ cmd.name }}</span>
              <span class="text-gray-400 ml-2">{{ cmd.advancement }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Phase 3: Story + NPC -->
      <div v-if="phase >= 3" class="space-y-3 fade-in-up">
        <div v-if="data.cluesFound.length > 0">
          <h3 class="text-xs text-gray-500 uppercase tracking-wider mb-2">发现线索</h3>
          <div v-for="clue in data.cluesFound" :key="clue.title" class="text-sm text-purple-400">
            {{ clue.title }}
          </div>
        </div>

        <div v-if="data.npcComments.length > 0" class="text-sm text-gray-400 italic">
          "{{ data.npcComments[0].text }}"
        </div>
      </div>

      <!-- Continue Button -->
      <button
        class="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded font-bold transition-colors"
        @click="emit('close')"
      >
        继续
      </button>
    </div>
  </div>
</template>
