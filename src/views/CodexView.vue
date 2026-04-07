<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="flex flex-col h-screen">
    <header class="flex items-center px-4 py-3 bg-gray-900 border-b border-gray-800">
      <button class="text-gray-500 hover:text-gray-300 mr-4" @click="router.push('/')">
        &lt; 返回
      </button>
      <h1 class="font-bold text-lg">命令图鉴</h1>
    </header>
    <div class="flex-1 flex items-center justify-center text-gray-500">
      命令图鉴 - 开发中
    </div>
  </div>
</template>
