<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { NPC_CONFIGS } from '@/types/npc'

const props = defineProps<{
  lines: Array<{ npc: string; text: string }>
}>()

const emit = defineEmits<{
  dismiss: []
}>()

const currentLineIndex = ref(0)
const displayedText = ref('')
const typing = ref(true)

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    advance()
  }
}

onMounted(() => {
  typeCurrentLine()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

function typeCurrentLine() {
  const line = props.lines[currentLineIndex.value]
  if (!line) return

  typing.value = true
  displayedText.value = ''
  const fullText = line.text
  let i = 0

  const timer = setInterval(() => {
    if (i < fullText.length) {
      displayedText.value += fullText[i]
      i++
    } else {
      clearInterval(timer)
      typing.value = false
    }
  }, 30)
}

function advance() {
  if (typing.value) {
    // Skip typing animation
    const line = props.lines[currentLineIndex.value]
    if (line) {
      displayedText.value = line.text
      typing.value = false
    }
    return
  }

  if (currentLineIndex.value < props.lines.length - 1) {
    currentLineIndex.value++
    typeCurrentLine()
  } else {
    emit('dismiss')
  }
}

function getNPC(id: string) {
  return NPC_CONFIGS[id] || NPC_CONFIGS.system
}
</script>

<template>
  <div
    class="fixed inset-0 bg-black/40 flex items-end justify-center p-4 z-50"
    @click="advance"
  >
    <div
      class="w-full max-w-2xl bg-gray-900 border border-gray-700 rounded-lg p-4 fade-in-up"
      @click.stop="advance"
    >
      <div class="flex items-start gap-3">
        <div class="text-3xl flex-shrink-0">
          {{ getNPC(lines[currentLineIndex].npc).emoji }}
        </div>
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-1">
            <span
              class="font-bold text-sm"
              :style="{ color: getNPC(lines[currentLineIndex].npc).color }"
            >
              {{ getNPC(lines[currentLineIndex].npc).name }}
            </span>
            <span class="text-xs text-gray-600">
              {{ getNPC(lines[currentLineIndex].npc).role }}
            </span>
          </div>
          <p class="text-gray-300">
            {{ displayedText }}<span v-if="typing" class="animate-pulse">|</span>
          </p>
        </div>
      </div>
      <div class="text-right mt-2 text-xs text-gray-600">
        {{ currentLineIndex + 1 }} / {{ lines.length }}
        <span v-if="!typing"> - 点击或按回车继续</span>
      </div>
    </div>
  </div>
</template>
