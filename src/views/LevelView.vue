<script setup lang="ts">
import { ref, watch, onMounted, nextTick, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProgressStore } from '@/stores/progress'
import { usePlayerStore } from '@/stores/player'
import { LevelRunner } from '@/engine/levelRunner'
import { getLevelConfig } from '@/data/levels'
import GameTerminal from '@/components/terminal/GameTerminal.vue'
import AlertPanel from '@/components/panels/AlertPanel.vue'
import TaskPanel from '@/components/panels/TaskPanel.vue'
import SkillBriefingOverlay from '@/components/panels/SkillBriefingOverlay.vue'
import SkillRefPanel from '@/components/panels/SkillRefPanel.vue'
import NPCDialog from '@/components/npc/NPCDialog.vue'
import SettlementScreen from '@/components/settlement/SettlementScreen.vue'

const route = useRoute()
const router = useRouter()
const progressStore = useProgressStore()
const playerStore = usePlayerStore()

const levelId = computed(() => route.params.id as string)
const levelConfig = computed(() => getLevelConfig(levelId.value))
const runner = ref<LevelRunner | null>(null)
const terminalRef = ref<InstanceType<typeof GameTerminal> | null>(null)

const currentStep = ref(0)
const showNPC = ref(false)
const npcLines = ref<Array<{ npc: string; text: string }>>([])
const showSettlement = ref(false)
const settlementData = ref<ReturnType<LevelRunner['getSettlement']> | null>(null)
const incidentLevel = ref<string>('P3')
const levelComplete = ref(false)
const showSkillBriefing = ref(false)
const pendingOpeningDialog = ref(false)

/** Initialize or re-initialize the level */
function initLevel() {
  if (!levelConfig.value) {
    router.replace('/')
    return
  }

  // Reset all state
  currentStep.value = 0
  showNPC.value = false
  showSettlement.value = false
  settlementData.value = null
  incidentLevel.value = levelConfig.value.scene.alert.level
  levelComplete.value = false
  npcLines.value = []
  pendingOpeningDialog.value = false

  // Create new runner
  runner.value = new LevelRunner(levelConfig.value)
  runner.value.start()

  // Show skill briefing first
  if (levelConfig.value.skillBriefing && levelConfig.value.skillBriefing.length > 0) {
    showSkillBriefing.value = true
    pendingOpeningDialog.value = true
  } else {
    showSkillBriefing.value = false
    showOpeningDialog()
  }
}

function showOpeningDialog() {
  if (!levelConfig.value) return
  const openingLines = levelConfig.value.dialogs.opening.filter(
    l => !l.condition || l.condition === 'first_try'
  )
  if (openingLines.length > 0) {
    npcLines.value = openingLines
    showNPC.value = true
  }
}

function handleSkillBriefingStart() {
  showSkillBriefing.value = false
  if (pendingOpeningDialog.value) {
    pendingOpeningDialog.value = false
    showOpeningDialog()
  }
}

// Init on mount
onMounted(initLevel)

// Re-init when route param changes (same component, different level)
watch(levelId, () => {
  nextTick(initLevel)
})

function handleCommand(raw: string) {
  if (!runner.value || levelComplete.value) return

  const result = runner.value.handleInput(raw)

  // Write output to terminal
  if (terminalRef.value) {
    if (result.output) {
      terminalRef.value.writeOutput(result.output)
    } else {
      terminalRef.value.writeOutput('')
    }
  }

  // Step advanced
  if (result.stepAdvanced) {
    currentStep.value = result.newStep ?? currentStep.value + 1

    if (result.npcDialog && !runner.value.isComplete()) {
      npcLines.value = [result.npcDialog]
      showNPC.value = true
    }
  }

  // Incident level change
  if (result.incidentChange) {
    incidentLevel.value = result.incidentChange
  }

  // Easter egg NPC reaction (when step didn't advance)
  if (!result.stepAdvanced && result.npcDialog) {
    npcLines.value = [result.npcDialog]
    showNPC.value = true
  }

  // Level complete
  if (runner.value.isComplete()) {
    levelComplete.value = true
    settlementData.value = runner.value.getSettlement()

    const closingLines = levelConfig.value?.dialogs.closing.filter(
      l => !l.condition || l.condition === 'first_try'
    ) || []

    if (closingLines.length > 0) {
      npcLines.value = closingLines
      showNPC.value = true
    } else {
      showSettlement.value = true
    }
  }
}

function handleSettlementClose() {
  if (!levelConfig.value || !settlementData.value) return

  progressStore.completeLevel(levelConfig.value.id, {
    rating: settlementData.value.rating,
    bestXP: settlementData.value.xpEarned,
    hintsUsed: 0,
    errorsCount: 0,
    timeSpent: settlementData.value.timeSpent,
    completedAt: Date.now(),
    solutionPath: [],
  })

  playerStore.addXP(settlementData.value.xpEarned)

  const nextId = progressStore.getNextLevelId(levelConfig.value.id)
  if (nextId) {
    router.push(`/level/${nextId}`)
  } else {
    router.push('/')
  }
}

function dismissNPC() {
  showNPC.value = false

  if (levelComplete.value && !showSettlement.value && settlementData.value) {
    showSettlement.value = true
  }
}
</script>

<template>
  <div v-if="levelConfig" class="flex flex-col h-screen min-h-0">
    <!-- Header -->
    <header class="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800">
      <div class="flex items-center gap-3">
        <button class="text-gray-500 hover:text-gray-300" @click="router.push('/')">
          &lt; 返回
        </button>
        <span class="text-gray-400">{{ levelConfig.id }}</span>
        <span class="font-bold">{{ levelConfig.title }}</span>
      </div>
      <div class="flex items-center gap-4 text-sm">
        <span class="text-gray-400">Lv.{{ playerStore.level }} {{ playerStore.title }}</span>
        <span :class="['font-bold', {
          'text-yellow-400': incidentLevel === 'P3',
          'text-orange-400': incidentLevel === 'P2',
          'text-red-400': incidentLevel === 'P1',
          'text-red-600 animate-pulse': incidentLevel === 'P0',
        }]">
          {{ incidentLevel }}
        </span>
      </div>
    </header>

    <!-- Main Content -->
    <div class="flex flex-1 min-h-0 overflow-hidden">
      <!-- Terminal Area -->
      <div class="flex-1 flex flex-col min-h-0">
        <GameTerminal
          :key="levelId"
          ref="terminalRef"
          :hostname="levelConfig.scene.hostname"
          :initial-path="levelConfig.scene.initialPath"
          :disabled="showNPC || showSettlement || showSkillBriefing"
          @command="handleCommand"
        />
      </div>

      <!-- Side Panel -->
      <div class="w-80 flex flex-col min-h-0 border-l border-gray-800 bg-gray-900/50">
        <AlertPanel :alert="levelConfig.scene.alert" />
        <TaskPanel
          :steps="levelConfig.steps"
          :current-step="currentStep"
        />
        <SkillRefPanel
          v-if="levelConfig.skillBriefing?.length"
          :skills="levelConfig.skillBriefing"
        />
      </div>
    </div>

    <!-- Skill Briefing Overlay (shown first before everything) -->
    <SkillBriefingOverlay
      v-if="showSkillBriefing && levelConfig.skillBriefing"
      :skills="levelConfig.skillBriefing"
      :level-title="levelConfig.title"
      :level-id="levelConfig.id"
      @start="handleSkillBriefingStart"
    />

    <!-- NPC Dialog Overlay -->
    <NPCDialog
      v-if="showNPC && !showSkillBriefing"
      :lines="npcLines"
      @dismiss="dismissNPC"
    />

    <!-- Settlement Screen Overlay -->
    <SettlementScreen
      v-if="showSettlement && settlementData && !showNPC && !showSkillBriefing"
      :data="settlementData"
      @close="handleSettlementClose"
    />
  </div>

  <div v-else class="flex items-center justify-center h-screen text-gray-500">
    关卡未找到
  </div>
</template>
