import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages serves the site at the root of https://zomisongs.github.io/
export default defineConfig({
  base: '/',
  plugins: [vue()]
})
