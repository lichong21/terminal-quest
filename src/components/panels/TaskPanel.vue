<script setup lang="ts">
import type { LevelStep } from '@/types/level'

defineProps<{
  steps: LevelStep[]
  currentStep: number
}>()
</script>

<template>
  <div class="flex-1 overflow-auto p-3">
    <h3 class="text-xs text-gray-500 uppercase tracking-wider mb-3">任务目标</h3>
    <ol class="space-y-2">
      <li
        v-for="step in steps"
        :key="step.id"
        class="flex items-start gap-2 text-sm"
        :class="{
          'text-green-400': step.id < currentStep,
          'text-white font-bold': step.id === currentStep,
          'text-gray-600': step.id > currentStep,
        }"
      >
        <span class="mt-0.5 flex-shrink-0">
          <template v-if="step.id < currentStep">&#10003;</template>
          <template v-else-if="step.id === currentStep">&#9654;</template>
          <template v-else>&#9675;</template>
        </span>
        <span>{{ step.objective }}</span>
      </li>
    </ol>
  </div>
</template>
