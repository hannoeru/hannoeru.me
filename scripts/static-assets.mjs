import { Miniflare } from 'miniflare'
import config from '../cloudflare.config.ts'

export function serveAssets() {
  const { worker } = config
  return new Miniflare({
    cf: false,
    workers: [{
      config: {
        ...worker,
        assets: { ...worker.assets, directory: '.output/public' },
        // Miniflare requires a module even when its asset router handles every request.
        manifest: { mainModule: 'empty.js', modules: { 'empty.js': { type: 'esm', contents: 'export default {}' } } },
      },
    }],
  })
}
