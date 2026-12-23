import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'blog',
    compatibilityDate: '2026-05-26',
    entrypoint: './worker/index.ts',
    assets: {
      htmlHandling: 'drop-trailing-slash',
      notFoundHandling: '404-page',
      runWorkerFirst: ['/', '/posts', '/posts/*', '/talks'],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
})
