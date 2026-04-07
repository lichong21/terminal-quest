import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/xterm') || id.includes('node_modules/@xterm')) {
            return 'xterm'
          }
          if (id.includes('node_modules/howler')) {
            return 'howler'
          }
        },
      },
    },
  },
})
