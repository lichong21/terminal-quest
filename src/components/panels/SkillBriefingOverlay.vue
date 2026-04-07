<script setup lang="ts">
import type { SkillBriefing } from '@/types/level'

defineProps<{
  skills: SkillBriefing[]
  levelTitle: string
  levelId: string
}>()

const emit = defineEmits<{
  start: []
}>()
</script>

<template>
  <div class="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
    <div class="bg-gray-900 border border-gray-700 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col">
      <!-- Header -->
      <div class="px-6 pt-6 pb-4 border-b border-gray-800">
        <div class="text-xs text-gray-500 mb-1">{{ levelId }}</div>
        <h2 class="text-xl font-bold text-gray-100">{{ levelTitle }}</h2>
        <p class="text-sm text-gray-400 mt-1">本关你需要用到以下命令：</p>
      </div>

      <!-- Skill Cards -->
      <div class="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <div
          v-for="skill in skills"
          :key="skill.command"
          class="rounded-lg border p-4"
          :class="skill.isNew
            ? 'border-green-700 bg-green-900/20'
            : 'border-gray-700 bg-gray-800/50'"
        >
          <!-- Command Header -->
          <div class="flex items-center gap-2 mb-2">
            <span
              class="font-mono font-bold text-lg"
              :class="skill.isNew ? 'text-green-400' : 'text-blue-400'"
            >
              {{ skill.command }}
            </span>
            <span
              v-if="skill.isNew"
              class="text-xs px-1.5 py-0.5 rounded bg-green-700 text-green-100"
            >
              新命令
            </span>
            <span
              v-else
              class="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-300"
            >
              复习
            </span>
          </div>

          <!-- Description -->
          <p class="text-sm text-gray-300 mb-2">{{ skill.description }}</p>

          <!-- Syntax -->
          <div class="bg-black/40 rounded px-3 py-1.5 mb-3 font-mono text-sm text-yellow-300">
            {{ skill.syntax }}
          </div>

          <!-- Examples -->
          <div class="space-y-1.5">
            <div
              v-for="(ex, i) in skill.examples"
              :key="i"
              class="flex items-start gap-3 text-sm"
            >
              <code class="text-cyan-400 font-mono whitespace-nowrap bg-black/30 px-2 py-0.5 rounded">
                {{ ex.cmd }}
              </code>
              <span class="text-gray-400">{{ ex.desc }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Start Button -->
      <div class="px-6 py-4 border-t border-gray-800">
        <button
          class="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold text-lg transition-colors"
          @click="emit('start')"
        >
          开始挑战
        </button>
      </div>
    </div>
  </div>
</template>
