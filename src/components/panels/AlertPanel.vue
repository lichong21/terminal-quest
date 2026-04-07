<script setup lang="ts">
import { ref } from 'vue'
import type { AlertConfig } from '@/types/level'

defineProps<{
  alert: AlertConfig
}>()

const collapsed = ref(false)

const levelColors: Record<string, string> = {
  P3: 'border-yellow-500 bg-yellow-500/10',
  P2: 'border-orange-500 bg-orange-500/10',
  P1: 'border-red-500 bg-red-500/10',
  P0: 'border-red-600 bg-red-600/10',
}

const levelBadge: Record<string, string> = {
  P3: 'bg-yellow-600',
  P2: 'bg-orange-600',
  P1: 'bg-red-600',
  P0: 'bg-red-700 animate-pulse',
}
</script>

<template>
  <div
    class="border-l-4 m-2 rounded-r p-3 text-sm transition-all"
    :class="levelColors[alert.level]"
  >
    <div class="flex items-center justify-between cursor-pointer" @click="collapsed = !collapsed">
      <div class="flex items-center gap-2">
        <span class="px-2 py-0.5 rounded text-xs font-bold text-white" :class="levelBadge[alert.level]">
          {{ alert.level }}
        </span>
        <span class="font-bold text-gray-200">{{ alert.title }}</span>
      </div>
      <span class="text-gray-500 text-xs">{{ collapsed ? '+' : '-' }}</span>
    </div>

    <div v-if="!collapsed" class="mt-2 space-y-1 text-gray-400">
      <p>{{ alert.description }}</p>
      <p class="text-xs">
        <span class="text-gray-500">影响:</span> {{ alert.impact }}
      </p>
      <p class="text-xs">
        <span class="text-gray-500">时间:</span> {{ alert.time }}
      </p>
    </div>
  </div>
</template>
