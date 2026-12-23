import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { serveAssets } from './static-assets.mjs'

const server = process.env.BLOG_URL ? undefined : serveAssets()
after(() => server?.dispose())
const baseUrl = process.env.BLOG_URL || await server.ready

async function markdown(path) {
  const response = await fetch(new URL(path, baseUrl), { redirect: 'manual' })
  assert.equal(response.status, 200, path)
  assert.match(response.headers.get('content-type') ?? '', /^text\/markdown\b/i, path)
  return response.text()
}

test('every HTML page links to its static Markdown file', async () => {
  const sitemap = await readFile('.output/public/sitemap.xml', 'utf8')
  const pages = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname)
  assert.ok(pages.includes('/'))
  for (const path of pages) {
    const response = await fetch(new URL(path, baseUrl), { headers: { Accept: 'text/markdown' }, redirect: 'manual' })
    assert.equal(response.status, 200, path)
    assert.match(response.headers.get('content-type') ?? '', /^text\/html\b/i, path)
    const file = path === '/' ? '/index.md' : `${path}.md`
    const html = await response.text()
    assert.ok(html.includes(`<link rel="alternate" type="text/markdown" href="${file}"`), path)
    assert.equal(await markdown(file), await readFile(`.output/public${file}`, 'utf8'), file)
  }
})

test('Markdown expands the home page and archive and preserves talk links and code fences', async () => {
  const home = await markdown('/index.md')
  assert.match(home, /^# Han is building developer tools in Tokyo\.\n\n- \[Read posts\]\(https:\/\/hannoeru\.me\/posts\)\n- \[Talks\]\(https:\/\/hannoeru\.me\/talks\)\n\nI build developer tools, web platforms, and the infrastructure under them, from TypeScript to Kubernetes\.\n\n[^]*\n\nSoftware Engineer · Tokyo, Japan\n\nOpen source:\n\n- \[vite-plugin-pages\]\(https:\/\/github\.com\/hannoeru\/vite-plugin-pages\)\n- \[UnoCSS\]\(https:\/\/unocss\.dev\/\)\n- \[More\]\(https:\/\/github\.com\/hannoeru\)$/m)
  assert.doesNotMatch(home, /Recent posts/)
  const archive = await markdown('/posts.md')
  assert.equal(archive.match(/^- \d{4}-\d{2}-\d{2}\. \[/gm)?.length, 35)
  const talks = await markdown('/talks.md')
  assert.deepEqual(talks.match(/^## .+$/gm)?.slice(0, 3), ['## 2026', '## 2025', '## 2024'])
  assert.deepEqual(talks.match(/^### .+$/gm), ['### [Why Your Agent Writes Trash](https://talks.hannoeru.me/2026/agent-writes-trash/)', '### [Bringing OpenTelemetry to Nuxt 3](https://talks.hannoeru.me/2025/opentelemetry-nuxt/)', '### [Trunk-based Development with AWS CDK](https://talks.hannoeru.me/2025/trunk-based-cdk/)', '### [Journey to becoming an Open Source Contributor](https://talks.hannoeru.me/2024/open-source-contributor/)'])
  const chinese = await markdown('/posts/vue-js-veevalidate-3-chinese-language.md')
  assert.match(chinese, /```js \[main.js\]/)
  for (const text of [home, archive])
    assert.doesNotMatch(text, /<about-me>|<list-posts>/)
})

test('robots keeps the author Content-Signal directive', async () => {
  const text = await (await fetch(new URL('/robots.txt', baseUrl))).text()
  assert.match(text, /^Content-Signal:\s*ai-train=no,\s*search=yes,\s*ai-input=no\s*$/m)
})
