import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages serves the site under /zomi-worship-collective/
export default defineConfig({
  base: '/zomi-worship-collective/',
  plugins: [vue()]
})
