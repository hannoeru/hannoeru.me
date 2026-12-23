import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [cloudflare()],
  publicDir: '.output/public',
  // Nuxt links dist to the static input directory.
  build: { outDir: '.cloudflare/dist' },
})
