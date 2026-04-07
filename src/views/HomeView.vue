<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useProgressStore } from '@/stores/progress'

const router = useRouter()
const progressStore = useProgressStore()

function startGame() {
  router.push(`/level/${progressStore.currentLevelId}`)
}
</script>

<template>
  <div class="flex flex-col items-center justify-center h-screen gap-8 px-4">
    <div class="text-center">
      <h1 class="text-5xl font-bold text-green-400 mb-2">Terminal Quest</h1>
      <p class="text-lg text-gray-400">终端冒险 — 成为命令行大师</p>
    </div>

    <div class="text-center text-gray-500 text-sm max-w-md">
      <p>你是 CloudPioneer 新入职的 SRE 工程师。</p>
      <p>前任老王突然离职，留下一堆技术债务。</p>
      <p>告警不断响起，你能撑过去吗？</p>
    </div>

    <div class="flex flex-col gap-3">
      <button
        class="px-8 py-3 bg-green-600 hover:bg-green-500 text-white rounded font-bold text-lg transition-colors"
        @click="startGame"
      >
        {{ progressStore.hasProgress ? '继续冒险' : '开始冒险' }}
      </button>

      <div class="flex gap-3">
        <button
          class="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-sm transition-colors"
          @click="router.push('/codex')"
        >
          命令图鉴
        </button>
        <button
          class="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-sm transition-colors"
          @click="router.push('/settings')"
        >
          设置
        </button>
      </div>
    </div>

    <div v-if="progressStore.hasProgress" class="text-gray-500 text-xs">
      进度: {{ progressStore.progressPercent }}%
    </div>
  </div>
</template>
