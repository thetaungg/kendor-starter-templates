import kendor from '@kendordev/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// kendor() makes the dev server reachable through the Kendor preview; it does nothing elsewhere.
export default defineConfig({
  plugins: [vue(), kendor()],
  test: { environment: 'jsdom' },
})
