import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { test } from 'node:test'

const requireUno = createRequire(import.meta.resolve('@unocss/nuxt'))
const { createGenerator } = await import(requireUno.resolve('unocss'))
const requireConfig = createRequire(requireUno.resolve('@unocss/config'))
const { createJiti } = await import(requireConfig.resolve('jiti'))
const jiti = createJiti(import.meta.url, { alias: { unocss: requireUno.resolve('unocss') } })
const config = await jiti.import('../uno.config.ts', { default: true })

async function generateApp() {
  const sources: string[] = []
  for await (const path of glob('app/**/*.vue'))
    sources.push(await readFile(path, 'utf8'))
  const uno = await createGenerator(config)
  return uno.generate(sources.join('\n'))
}

const { css, matched } = await generateApp()

function rule(selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}(?:,\\n[^{}]+)?\\{([^}]*)\\}`))
  assert.ok(match, `Missing generated selector ${selector}`)
  return match[0]
}

test('Vue extraction generates the dark typographic tokens and body-owned root styling', () => {
  for (const name of ['site-root', 'site-body', 'site-dialog', 'tooltip-panel', 'code-panel', 'code-header', 'code-body', 'hero-title', 'post-row-title', 'read-more'])
    assert.ok(matched.has(name), `Not extracted: ${name}`)

  for (const [name, value] of Object.entries({
    'canvas-dark': '#111111',
    'code-dark': '#181818',
    'panel-dark': '#1a1a1a',
    'hover-dark': '#1c1c1c',
    'line-dark': '#2e2e2e',
    'body-dark': '#e8e8e8',
    'muted-dark': '#8a8a8a',
    'heading-dark': '#f2f2f2',
    'accent-dark': '#f2f2f2',
    'highlight-dark': '#ffffff0f',
    'canvas-light': '#f3f2ef',
    'code-light': '#e9e8e4',
    'panel-light': '#e6e5e1',
    'hover-light': '#e8e7e3',
    'line-light': '#cfcdc8',
    'body-light': '#1c1c1c',
    'muted-light': '#66655f',
    'heading-light': '#111111',
    'accent-light': '#111111',
    'highlight-light': '#0000000d',
    'selection': '#8a8a8a55',
  }))
    assert.ok(css.includes(`--colors-${name}: ${value}`), `Missing generated token ${name}`)
  assert.doesNotMatch(css, /#83c5a0|#287858/)

  assert.match(rule('.site-root'), /min-height:100dvh/)
  assert.match(rule('.site-root'), /color-scheme:light/)
  assert.match(rule('.site-root'), /scrollbar-color:#cfcfcf transparent/)
  assert.match(rule('.site-root.dark'), /color-scheme:dark/)
  assert.match(rule('.site-root.dark'), /scrollbar-color:#373737 transparent/)
  assert.doesNotMatch(css, /--colors-scrollbar/)
  for (const reference of css.matchAll(/var\((--colors-[\w-]+)\)/g))
    assert.ok(css.includes(`${reference[1]}:`), `Unresolved generated theme token ${reference[1]}`)
  assert.match(rule('.dark .site-body'), /var\(--colors-canvas-dark\)/)
  assert.match(rule('.dark .site-body'), /color-scheme:dark/)
  assert.match(rule('.site-body>#__nuxt'), /min-height:100dvh/)
  assert.match(rule('.dark .site-body>#__nuxt'), /var\(--colors-canvas-dark\)/)
  assert.match(rule('.dark .site-dialog'), /var\(--colors-canvas-dark\)/)
  assert.match(rule('.dark .tooltip-panel'), /var\(--colors-panel-dark\)/)
  assert.doesNotMatch(css, /--c-/)
})

test('real Wind4 dark variants need an ancestor, not the same html element', async () => {
  const uno = await createGenerator(config)
  const result = await uno.generate(new Set(['dark:bg-canvas-dark']))
  assert.match(result.css, /\.dark \.dark\\:bg-canvas-dark\{/)
  assert.doesNotMatch(result.css, /\.dark\.dark\\:bg-canvas-dark/)
})

test('Geist Mono sets the wide-tracked body text and Geist sets display text', () => {
  assert.match(css, /--font-mono: "Geist Mono"/)
  assert.match(css, /--font-sans: "Geist"/)
  assert.doesNotMatch(css, /Inter|Fira Code/)
  const body = rule('.site-body')
  assert.match(body, /font-size:\.9375rem/)
  assert.match(body, /letter-spacing:\.04em/)
  assert.match(body, /line-height:1\.8/)
  assert.match(body, /font-family:var\(--font-mono\)/)
  assert.match(rule('.site-body :where(:lang(zh),:lang(ja),:lang(ko))'), /letter-spacing:0/)
  for (const selector of ['.hero-title', '.page-title', '.article-title']) {
    assert.match(rule(selector), /font-family:var\(--font-sans\)/)
    assert.match(rule(selector), /font-weight:400/)
    assert.match(rule(selector), /letter-spacing:-\.03em/)
  }
  assert.match(rule('.hero-title'), /font-size:clamp\(3rem,9vw,6\.5rem\)/)
  assert.match(rule('.small-label'), /font-size:\.8125rem;[^}]*letter-spacing:\.08em;[^}]*text-transform:uppercase/)
  assert.match(rule('.post-time'), /letter-spacing:\.08em/)
  assert.doesNotMatch(rule('.post-time'), /text-transform/)
})

test('links use underlines and gray levels instead of a color accent', () => {
  assert.match(rule('.nav-link'), /var\(--colors-muted-light\)[^}]*text-decoration-line:underline;text-decoration-thickness:1px;text-underline-offset:\.25em/)
  assert.match(rule('.dark .nav-link[aria-current]'), /var\(--colors-heading-dark\)/)
  assert.match(rule('.dark .nav-link:hover'), /var\(--colors-heading-dark\)/)
  assert.match(rule('.hero-link'), /text-decoration-thickness:\.045em;text-decoration-color:[^;]*var\(--colors-muted-light\)/)
  assert.match(rule('.dark .hero-link:hover'), /var\(--colors-heading-dark\)/)
  assert.match(rule('.post-row-title'), /text-decoration-color:[^;]*var\(--colors-muted-light\)[^}]*text-underline-offset:\.2em/)
  assert.match(rule('.dark .post-row-title:hover'), /var\(--colors-heading-dark\)/)
  assert.match(rule('.prose-link'), /var\(--colors-heading-light\)[^}]*text-underline-offset:\.2em/)
  assert.match(rule('.hero-link-list a:hover'), /var\(--colors-heading-light\)/)
  assert.doesNotMatch(css, /\.hero-link-list:hover|\.footer-links:hover/)
})

test('generated code descendants retain lines, highlights, and scroll geometry without token overrides', () => {
  assert.match(rule('.code-body>code'), /width:max-content;min-width:100%;display:block;font:inherit/)
  assert.match(rule('.code-body .line'), /min-height:1\.8em;display:block/)
  assert.match(css, /\.code-body>code\{[^}]*padding-inline:calc\(var\(--spacing\) \* 5\)/, 'unhighlighted code has no .line spans, so the padding belongs to <code>')
  assert.match(css, /\.code-body \.line\{margin-inline:calc\(var\(--spacing\) \* -5\);padding-inline:calc\(var\(--spacing\) \* 5\)/)
  assert.match(rule('.code-body .line.highlight'), /var\(--colors-highlight-light\)/)
  assert.match(rule('.dark .code-body .line.highlight'), /inset 2px 0.*rgb\(242 242 242/)
  assert.doesNotMatch(css, /--shiki-|\.code-body span\[style\]/)
  for (const declaration of ['white-space:pre;', 'overflow-wrap:normal;', 'tab-size:2;', 'overflow-x:auto;'])
    assert.ok(rule('.code-body').includes(declaration), declaration)
  assert.match(rule('.page-content :not(pre)>code'), /box-decoration-break:clone/)
  assert.doesNotMatch(rule('.code-panel'), /border-radius/)
})

test('post rows have no thumbnail styles and stack their parts in one column', () => {
  assert.doesNotMatch(css, /post-thumbnail/)
  assert.match(rule('.post-row'), /display:flex;flex-direction:column/)
  assert.match(rule('.post-list'), /gap:calc\(var\(--spacing\) \* 14\)/)
})

test('generic generated media rules have zero element specificity', () => {
  assert.match(rule('.page-content :where(img,video)'), /max-width:100%;height:auto/)
  assert.doesNotMatch(css, /\.page-content (?:img|video)\{/)
  assert.doesNotMatch(css, /\.avatar/)
})

test('generated media rules preserve the 560px boundary and compact controls', () => {
  assert.match(rule('.site-shell'), /width:min\(calc\(100% - 3rem\),68rem\)/)
  assert.match(rule('.hero-links'), /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/)
  const mobileStart = css.indexOf('@media(max-width:560px){')
  assert.notEqual(mobileStart, -1)
  const mobile = css.slice(mobileStart, css.indexOf('}\n}', mobileStart))
  assert.match(mobile, /\.hero-links\{[^}]*grid-template-columns:repeat\(1,minmax\(0,1fr\)\)/)
  assert.match(mobile, /\.code-copy\{[^}]*min-height:calc\(var\(--spacing\) \* 11\)/)
  assert.match(mobile, /\.code-body>code\{padding-inline:calc\(var\(--spacing\) \* 4\)/)
  assert.match(mobile, /\.code-body \.line\{margin-inline:calc\(var\(--spacing\) \* -4\);padding-inline:calc\(var\(--spacing\) \* 4\)/)
  assert.match(mobile, /\.site-shell\{width:calc\(100% - 2\.5rem\)/)
})

test('generated navigation, focus, selection, scrollbars, and reduced motion remain active', () => {
  assert.match(rule('.nav-link[aria-current]'), /var\(--colors-heading-light\)/)
  assert.match(rule('.dark .tool-button:hover'), /var\(--colors-heading-dark\)/)
  assert.match(rule('.dark .palette-item[data-highlighted]'), /var\(--colors-hover-dark\)/)
  assert.match(rule('.site-body :where(:focus-visible)'), /outline-width:2px/)
  assert.match(rule('.site-body :where(:focus-visible)'), /outline-offset:5px/)
  assert.match(rule('.dark .site-body :where(:focus-visible)'), /var\(--colors-accent-dark\)/)
  assert.match(rule('.code-body:focus-visible'), /outline-offset:-3px/)
  assert.ok(matched.has('focus:outline-none'))
  assert.match(css, /\.focus\\:outline-none:focus\{[^}]*outline-style:none/)
  assert.match(rule('.site-body::selection'), /var\(--colors-selection\)/)
  assert.match(rule('.dark .site-body *'), /scrollbar-color:#373737 transparent/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\{[^]*\.site-body \*::before\{scroll-behavior:auto !important;transition:none !important;animation:none !important/)
  assert.ok(matched.has('transition-opacity'))
  assert.ok(matched.has('opacity-0'))
  assert.ok(matched.has('motion-reduce:transition-none'))
})

test('every shortcut is used by the app or by another shortcut', async () => {
  const sources: string[] = []
  for await (const path of glob('app/**/*.vue'))
    sources.push(await readFile(path, 'utf8'))
  const shortcuts = config.shortcuts as Record<string, string>
  const inShortcuts = Object.values(shortcuts).join(' ')
  for (const name of Object.keys(shortcuts))
    assert.ok(matched.has(name) || new RegExp(`(?:^|[\\s:])${name}(?:$|\\s)`).test(inShortcuts), `Unused shortcut ${name}`)
})

test('plain CSS properties appear only where UnoCSS has no utility', async () => {
  const allowed = new Set(['scrollbar-color', 'text-decoration-skip-ink', 'font'])
  const sources = [await readFile('uno.config.ts', 'utf8')]
  for await (const path of glob('app/**/*.vue'))
    sources.push(await readFile(path, 'utf8'))
  const used = new Set(sources.join('\n').matchAll(/\[([a-z-]+):[^\]\s]+\]/g).map(match => match[1]))
  assert.deepEqual([...used].filter(property => !allowed.has(property)), [])
})
