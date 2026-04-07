<script setup lang="ts">
import { ref } from 'vue'
import type { SkillBriefing } from '@/types/level'

defineProps<{
  skills: SkillBriefing[]
}>()

const collapsed = ref(false)
const expandedCmd = ref<string | null>(null)

function toggle(cmd: string) {
  expandedCmd.value = expandedCmd.value === cmd ? null : cmd
}
</script>

<template>
  <div class="border-t border-gray-800">
    <div
      class="flex items-center justify-between px-3 py-2 cursor-pointer text-xs text-gray-500 uppercase tracking-wider hover:text-gray-400"
      @click="collapsed = !collapsed"
    >
      <span>命令参考</span>
      <span>{{ collapsed ? '+' : '-' }}</span>
    </div>

    <div v-if="!collapsed" class="px-3 pb-3 space-y-1 max-h-48 overflow-y-auto">
      <div
        v-for="skill in skills"
        :key="skill.command"
        class="rounded text-sm"
      >
        <div
          class="flex items-center gap-2 py-1 cursor-pointer hover:bg-gray-800/50 rounded px-1"
          @click="toggle(skill.command)"
        >
          <span
            class="font-mono font-bold text-xs"
            :class="skill.isNew ? 'text-green-400' : 'text-blue-400'"
          >
            {{ skill.command }}
          </span>
          <span class="text-gray-500 text-xs truncate">{{ skill.description }}</span>
        </div>

        <!-- Expanded detail -->
        <div
          v-if="expandedCmd === skill.command"
          class="ml-2 pl-2 border-l border-gray-700 pb-1 space-y-1"
        >
          <div class="font-mono text-xs text-yellow-300 bg-black/30 px-2 py-0.5 rounded">
            {{ skill.syntax }}
          </div>
          <div
            v-for="(ex, i) in skill.examples"
            :key="i"
            class="text-xs"
          >
            <code class="text-cyan-400 font-mono">{{ ex.cmd }}</code>
            <span class="text-gray-500 ml-1">{{ ex.desc }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
