import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { test } from 'node:test'

const require = createRequire(import.meta.url)

async function resolvedVersion(specifier: string) {
  const manifest = JSON.parse(await readFile(require.resolve(`${specifier}/package.json`), 'utf8')) as { version: string }
  return manifest.version
}

test('@nuxt/docs matches the resolved nuxt version', async () => {
  const pkg = JSON.parse(await readFile('package.json', 'utf8')) as {
    devDependencies: Record<string, string>
  }
  const nuxtVersion = await resolvedVersion('nuxt')
  const docsVersion = await resolvedVersion('@nuxt/docs')
  const docsSpecifier = pkg.devDependencies['@nuxt/docs']

  assert.equal(
    docsVersion,
    nuxtVersion,
    `@nuxt/docs resolved to ${docsVersion} but nuxt resolved to ${nuxtVersion}. Set "@nuxt/docs" to "${nuxtVersion}" and run pnpm install.`,
  )
  assert.equal(
    docsSpecifier,
    nuxtVersion,
    `"@nuxt/docs" is specified as ${JSON.stringify(docsSpecifier)}. Pin it to the exact resolved nuxt version "${nuxtVersion}".`,
  )
})
