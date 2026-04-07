<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Terminal } from 'xterm'
import { FitAddon } from '@xterm/addon-fit'

const props = defineProps<{
  hostname: string
  initialPath: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  command: [raw: string]
}>()

const containerRef = ref<HTMLDivElement | null>(null)
let terminal: Terminal | null = null
let fitAddon: FitAddon | null = null
let currentInput = ''
let commandHistory: string[] = []
let historyIndex = -1
let currentPath = props.initialPath
let resizeObserver: ResizeObserver | null = null

const THEME = {
  background: '#0d1117',
  foreground: '#c9d1d9',
  cursor: '#58a6ff',
  selectionBackground: '#264f78',
  black: '#0d1117',
  red: '#ff7b72',
  green: '#3fb950',
  yellow: '#d29922',
  blue: '#58a6ff',
  magenta: '#bc8cff',
  cyan: '#39d353',
  white: '#c9d1d9',
}

function getPrompt(): string {
  return `\x1b[32m${props.hostname}\x1b[0m:\x1b[34m${currentPath}\x1b[0m$ `
}

function writePrompt() {
  terminal?.write(getPrompt())
}

onMounted(() => {
  if (!containerRef.value) return

  terminal = new Terminal({
    theme: THEME,
    fontFamily: '"JetBrains Mono", "Fira Code", "Cascadia Code", monospace',
    fontSize: 14,
    lineHeight: 1.4,
    cursorBlink: true,
    cursorStyle: 'block',
    scrollback: 5000,
    convertEol: true,
    scrollOnUserInput: true,
  })

  fitAddon = new FitAddon()
  terminal.loadAddon(fitAddon)
  terminal.open(containerRef.value)
  fitAddon.fit()

  // Welcome message
  terminal.writeln('\x1b[33m=== Terminal Quest ===\x1b[0m')
  terminal.writeln('')
  writePrompt()

  // Handle input
  terminal.onKey(({ key, domEvent }) => {
    if (props.disabled) return

    const keyCode = domEvent.keyCode

    // Shift + Arrow Up/Down → scroll terminal
    if (domEvent.shiftKey && (keyCode === 38 || keyCode === 40)) {
      if (keyCode === 38) {
        terminal!.scrollLines(-3)
      } else {
        terminal!.scrollLines(3)
      }
      return
    }

    // PageUp / PageDown → scroll terminal
    if (keyCode === 33) { // PageUp
      terminal!.scrollPages(-1)
      return
    }
    if (keyCode === 34) { // PageDown
      terminal!.scrollPages(1)
      return
    }

    if (keyCode === 13) {
      // Enter → submit command
      terminal!.write('\r\n')
      const cmd = currentInput.trim()
      if (cmd) {
        commandHistory.push(cmd)
        historyIndex = commandHistory.length
        emit('command', cmd)
      } else {
        writePrompt()
      }
      currentInput = ''
    } else if (keyCode === 8) {
      // Backspace
      if (currentInput.length > 0) {
        currentInput = currentInput.slice(0, -1)
        terminal!.write('\b \b')
      }
    } else if (keyCode === 38) {
      // Arrow Up → command history
      if (historyIndex > 0) {
        clearInput()
        historyIndex--
        currentInput = commandHistory[historyIndex]
        terminal!.write(currentInput)
      }
    } else if (keyCode === 40) {
      // Arrow Down → command history
      clearInput()
      if (historyIndex < commandHistory.length - 1) {
        historyIndex++
        currentInput = commandHistory[historyIndex]
        terminal!.write(currentInput)
      } else {
        historyIndex = commandHistory.length
        currentInput = ''
      }
    } else if (domEvent.key === 'c' && domEvent.ctrlKey) {
      // Ctrl+C
      terminal!.write('^C\r\n')
      currentInput = ''
      writePrompt()
    } else if (domEvent.key === 'l' && domEvent.ctrlKey) {
      // Ctrl+L → clear
      terminal!.clear()
      currentInput = ''
      writePrompt()
    } else if (keyCode >= 32 && !domEvent.ctrlKey && !domEvent.metaKey) {
      // Printable characters (exclude ctrl/meta combos)
      currentInput += key
      terminal!.write(key)
    }
  })

  // Mouse wheel scrolling is handled natively by Xterm.js
  // Ensure the container allows it by attaching a wheel listener for focus
  containerRef.value.addEventListener('wheel', () => {
    // Xterm.js handles wheel events internally
    // This listener just ensures the container stays interactive
  }, { passive: true })

  // Handle resize
  resizeObserver = new ResizeObserver(() => {
    fitAddon?.fit()
  })
  resizeObserver.observe(containerRef.value)
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  terminal?.dispose()
})

function clearInput() {
  const len = currentInput.length
  for (let i = 0; i < len; i++) {
    terminal!.write('\b \b')
  }
  currentInput = ''
}

/** Write output text and show new prompt */
function writeOutput(text: string) {
  if (!terminal) return
  if (text) {
    terminal.writeln(text)
  }
  writePrompt()
  // Auto-scroll to bottom after output
  terminal.scrollToBottom()
}

/** Write text without adding a prompt after */
function writeRaw(text: string) {
  terminal?.writeln(text)
}

/** Update the displayed path (after cd) */
function updatePath(newPath: string) {
  currentPath = newPath
}

/** Clear terminal */
function clear() {
  terminal?.clear()
  writePrompt()
}

defineExpose({ writeOutput, writeRaw, updatePath, clear })
</script>

<template>
  <div
    ref="containerRef"
    class="terminal-container flex-1 min-h-0 bg-[#0d1117] overflow-hidden"
    :class="{ 'opacity-50 pointer-events-none': disabled }"
  />
</template>
