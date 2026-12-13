import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { test } from 'node:test'

const requireUno = createRequire(import.meta.resolve('@unocss/nuxt'))
const { createGenerator, expandVariantGroup } = await import(requireUno.resolve('unocss'))
const requireConfig = createRequire(requireUno.resolve('@unocss/config'))
const { createJiti } = await import(requireConfig.resolve('jiti'))
const jiti = createJiti(import.meta.url, { alias: { unocss: requireUno.resolve('unocss') } })
const config = await jiti.import('../uno.config.ts', { default: true })

const sources = new Map<string, string>()
for await (const path of glob('app/**/*.vue'))
  sources.set(path, await readFile(path, 'utf8'))

const uno = await createGenerator(config)
const { css, matched } = await uno.generate([...sources.values()].map(source => expandVariantGroup(source)).join('\n'))

async function classCss(path: string, pattern: RegExp) {
  const source = sources.get(path)
  assert.ok(source, `Missing source ${path}`)
  const match = source.match(pattern)
  assert.ok(match, `No class string in ${path} matches ${pattern}`)
  const tokens = expandVariantGroup(match[1]).split(/\s+/).filter(Boolean)
  return (await uno.generate(new Set(tokens), { preflights: false })).css
}

async function shortcutCss(name: string) {
  assert.ok(matched.has(name), `The app does not use ${name}`)
  return (await uno.generate(new Set([name]), { preflights: false })).css
}

function hasRule(generated: string, selector: RegExp, declaration: RegExp, message?: string) {
  const found = [...generated.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .some(([, selectors, body]) => selectors.trim().split(/,\n/).some(item => selector.test(item.trim())) && declaration.test(body))
  assert.ok(found, message ?? `No rule for ${selector} declares ${declaration}`)
}

function mobile(generated: string) {
  const blocks = [...generated.matchAll(/@media ?\(max-width: ?560px\)\{([^]*?)\n\}/g)].map(match => match[1])
  assert.ok(blocks.length, 'Missing @media (max-width:560px) rules')
  return blocks.join('\n')
}

const root = await classCss('app/app.vue', /htmlAttrs: \{ class: '([^']*)'/)
const body = await classCss('app/app.vue', /bodyAttrs: \{ class: String\.raw`([^`]*)`/)
const shell = await classCss('app/layouts/default.vue', /<div class="([^"]*)"/)
const navLink = await classCss('app/components/AppHeader.vue', /:to="command\.action\.path"\s+class="([^"]*)"/)
const dialog = await classCss('app/components/AppHeader.vue', /<DialogContent\s+class="([^"]*)"/)
const heroTitle = await classCss('app/components/content/AboutMe.vue', /<h1 id="hero-title" class="([^"]*)"/)
const heroLink = await classCss('app/components/content/AboutMe.vue', /<a\s[^>]*\sclass="([^"]*)"/)
const articleTitle = await classCss('app/pages/[...slug].vue', /<h1 v-if="isPost" class="([^"]*)"/)
const pageTitle = await classCss('app/pages/[...slug].vue', /<h1 class="([^"]*)"/)
const pageContent = await classCss('app/pages/[...slug].vue', /<article[^>]*\sclass="([^"]*)"/)
const postRow = await classCss('app/components/PostRow.vue', /<article class="([^"]*)"/)
const postRowTitle = await classCss('app/components/PostRow.vue', /<NuxtLink :to="post\.path" class="([^"]*)"/)
const talkTitle = await classCss('app/components/TalkList.vue', /<a\s[^>]*\sclass="([^"]*)"/)
const surroundTitle = await classCss('app/components/PostSurround.vue', /<span class="(title-link[^"]*)"/)
const codePanel = await classCss('app/components/content/ProsePre.vue', /<div class="([^"]*)"/)
const codeCopy = await classCss('app/components/content/ProsePre.vue', /<button[^>]*\sclass="([^"]*)"/)
const codeBody = await classCss('app/components/content/ProsePre.vue', /<pre :class="\['([^']*)'/)
const footerLinks = await classCss('app/components/AppFooter.vue', /<div class="([^"]*)"/)

test('Vue extraction generates the dark typographic tokens and body-owned root styling', async () => {
  assert.ok(matched.has('tooltip-panel'), 'Not extracted: tooltip-panel')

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

  assert.match(root, /min-height:100dvh/)
  assert.match(root, /color-scheme:light/)
  assert.match(root, /scrollbar-color:#cfcfcf transparent/)
  assert.match(root, /\.dark\{color-scheme:dark;?\}/)
  assert.match(root, /\.dark\{scrollbar-color:#373737 transparent;?\}/)
  assert.doesNotMatch(css, /--colors-scrollbar/)
  for (const reference of css.matchAll(/var\((--colors-[\w-]+)\)/g))
    assert.ok(css.includes(`${reference[1]}:`), `Unresolved generated theme token ${reference[1]}`)
  assert.match(body, /\.dark \.canvas-surface\{[^}]*var\(--colors-canvas-dark\)/)
  assert.match(body, /\.dark \.dark\\:scheme-dark\{color-scheme:dark;?\}/)
  hasRule(body, />#__nuxt$/, /min-height:100dvh/)
  hasRule(body, /^\.dark .*>#__nuxt$/, /var\(--colors-canvas-dark\)/)
  assert.match(dialog, /\.dark \.canvas-surface\{[^}]*var\(--colors-canvas-dark\)/)
  assert.match(await shortcutCss('tooltip-panel'), /\.dark \.tooltip-panel\{[^}]*var\(--colors-panel-dark\)/)
  assert.doesNotMatch(css, /--c-/)
})

test('real Wind4 dark variants need an ancestor, not the same html element', async () => {
  const result = await uno.generate(new Set(['dark:bg-canvas-dark']))
  assert.match(result.css, /\.dark \.dark\\:bg-canvas-dark\{/)
  assert.doesNotMatch(result.css, /\.dark\.dark\\:bg-canvas-dark/)
})

test('Geist Mono sets the wide-tracked body text and Geist sets display text', async () => {
  assert.match(css, /--font-mono: "Geist Mono"/)
  assert.match(css, /--font-sans: "Geist"/)
  assert.doesNotMatch(css, /Inter|Fira Code/)
  assert.match(body, /font-size:\.9375rem/)
  assert.match(body, /letter-spacing:\.04em/)
  assert.match(body, /line-height:1\.8/)
  assert.match(body, /font-family:var\(--font-mono\)/)
  assert.match(body, / :where\(:lang\(zh\),:lang\(ja\),:lang\(ko\)\)\{[^}]*letter-spacing:0 !important/, 'CJK text has no letter spacing, also inside elements that set their own tracking')
  for (const title of [heroTitle, pageTitle, articleTitle]) {
    assert.match(title, /\.display-text\{[^}]*font-family:var\(--font-sans\)/)
    assert.match(title, /\.display-text\{[^}]*font-weight:400/)
    assert.match(title, /\.display-text\{[^}]*letter-spacing:-\.03em/)
  }
  assert.match(heroTitle, /font-size:clamp\(3rem,9vw,6\.5rem\)/)
  assert.match(await shortcutCss('small-label'), /font-size:\.8125rem;[^}]*letter-spacing:\.08em;[^}]*text-transform:uppercase/)
  const postTime = await shortcutCss('post-time')
  assert.match(postTime, /letter-spacing:\.08em/)
  assert.doesNotMatch(postTime, /text-transform/)
})

test('links use underlines and gray levels instead of a color accent', async () => {
  assert.match(navLink, /var\(--colors-muted-light\)/)
  for (const declaration of [/text-decoration-line:underline/, /text-decoration-thickness:1px/, /text-underline-offset:\.25em/])
    assert.match(navLink, declaration)
  assert.match(navLink, /\.dark [^{]*\[aria-current\]\{[^}]*var\(--colors-heading-dark\)/)
  assert.match(navLink, /\[aria-current\]\{text-decoration(?:-line)?:none;?\}/, 'the current page link has no underline')
  assert.match(navLink, /\.dark [^{]*:hover\{[^}]*var\(--colors-heading-dark\)/)
  assert.match(heroLink, /text-decoration-thickness:\.045em/)
  assert.match(heroLink, /text-decoration-color:[^;]*var\(--colors-muted-light\)/)
  assert.match(heroLink, /\.dark [^{]*:hover\{[^}]*var\(--colors-heading-dark\)/)
  assert.match(postRowTitle, /text-decoration-color:[^;]*var\(--colors-muted-light\)/)
  assert.match(postRowTitle, /text-underline-offset:\.2em/)
  assert.match(postRowTitle, /\.dark [^{]*:hover\{[^}]*var\(--colors-heading-dark\)/)
  assert.match(await shortcutCss('prose-link'), /var\(--colors-heading-light\)[^}]*text-underline-offset:\.2em/)
  assert.match(await shortcutCss('underline-links'), /\.underline-links a:hover\{[^}]*var\(--colors-heading-light\)/)
  assert.match(await shortcutCss('underline-links'), /\.underline-links a\{[^}]*text-decoration-line:underline/)
  assert.match(footerLinks, / a:hover\{[^}]*var\(--colors-heading-light\)/)
  assert.doesNotMatch(css, /\.underline-links:hover/)
  assert.doesNotMatch(footerLinks, /[^a]:hover\{/)
})

test('generated code descendants retain lines, highlights, and scroll geometry without token overrides', async () => {
  for (const declaration of [/width:max-content/, /min-width:100%/, /display:block/, /font:inherit/])
    hasRule(codeBody, />code$/, declaration)
  hasRule(codeBody, / \.line$/, /min-height:1\.8em/)
  hasRule(codeBody, / \.line$/, /display:block/)
  hasRule(codeBody, />code$/, /padding-inline:calc\(var\(--spacing\) \* 5\)/, 'unhighlighted code has no .line spans, so the padding belongs to <code>')
  hasRule(codeBody, / \.line$/, /margin-inline:calc\(var\(--spacing\) \* -5\)/)
  hasRule(codeBody, / \.line$/, /padding-inline:calc\(var\(--spacing\) \* 5\)/)
  assert.match(codeBody, / \.line\.highlight\{[^}]*var\(--colors-highlight-light\)/)
  assert.match(codeBody, /\.dark [^{]* \.line\.highlight\{[^}]*inset 2px 0.*rgb\(242 242 242/)
  assert.doesNotMatch(css, /--shiki-|span\[style\]/)
  for (const declaration of ['white-space:pre', 'overflow-wrap:normal', 'tab-size:2', 'overflow-x:auto'])
    assert.ok(codeBody.includes(declaration), declaration)
  assert.match(pageContent, / :not\(pre\)>code\{[^}]*box-decoration-break:clone/)
  assert.match(pageContent, / :not\(pre\)>code\{[^}]*font-size:\.875em/)
  assert.match(pageContent, /\.dark [^{]* :not\(pre\)>code\{[^}]*var\(--colors-code-dark\)/)
  assert.doesNotMatch(codePanel, /border-radius/)
})

test('post rows have no thumbnail styles and stack their parts in one column', async () => {
  assert.doesNotMatch(css, /post-thumbnail/)
  assert.match(postRow, /display:flex/)
  assert.match(postRow, /flex-direction:column/)
  assert.match(await shortcutCss('entry-list'), /gap:calc\(var\(--spacing\) \* 14\)/)
})

test('post and talk lists share one list design without read more links', async () => {
  for (const path of ['app/components/content/ListPosts.vue', 'app/components/TalkList.vue']) {
    const source = sources.get(path) ?? ''
    for (const shortcut of ['list-group', 'list-group-heading', 'entry-list'])
      assert.match(source, new RegExp(`class="${shortcut}`), `${path} uses ${shortcut}`)
  }
  for (const path of ['app/components/PostRow.vue', 'app/components/TalkList.vue']) {
    const source = sources.get(path) ?? ''
    for (const shortcut of ['entry', 'entry-title', 'entry-description', 'post-time'])
      assert.match(source, new RegExp(`class="[^"]*\\b${shortcut}\\b`), `${path} uses ${shortcut}`)
  }
  assert.doesNotMatch([...sources.values()].join('\n'), /read more/i)

  const groupHeading = await shortcutCss('list-group-heading')
  assert.match(groupHeading, /justify-content:space-between/)
  assert.match(groupHeading, /border-bottom-width:1px/)
  assert.match(groupHeading, /\.dark \.list-group-heading\{[^}]*var\(--colors-line-dark\)/)
  assert.match(groupHeading, /\.dark \.list-group-heading\{[^}]*var\(--colors-heading-dark\)/)
  assert.match(await shortcutCss('list-total'), /text-transform:uppercase/)

  assert.equal(talkTitle, postRowTitle)
  for (const title of [postRowTitle, surroundTitle]) {
    assert.match(title, /font-family:var\(--font-sans\)/)
    assert.doesNotMatch(title, /font-weight/)
  }
  assert.match(postRowTitle, /font-size:1\.25rem/)
  assert.match(surroundTitle, /font-size:1\.125rem/)
})

test('generic generated media rules have zero element specificity', () => {
  assert.match(pageContent, / :where\(img,video\)\{max-width:100%;?\}/)
  assert.match(pageContent, / :where\(img,video\)\{height:auto;?\}/)
  assert.doesNotMatch(pageContent, / (?:img|video)\{/)
  assert.doesNotMatch(css, /\.avatar/)
})

test('generated media rules preserve the 560px boundary and compact controls', () => {
  assert.match(shell, /width:min\(calc\(100% - 3rem\),68rem\)/)
  assert.match(mobile(codeCopy), /min-height:calc\(var\(--spacing\) \* 11\)/)
  hasRule(mobile(codeBody), />code$/, /padding-inline:calc\(var\(--spacing\) \* 4\)/)
  hasRule(mobile(codeBody), / \.line$/, /margin-inline:calc\(var\(--spacing\) \* -4\)/)
  hasRule(mobile(codeBody), / \.line$/, /padding-inline:calc\(var\(--spacing\) \* 4\)/)
  assert.match(mobile(shell), /width:calc\(100% - 2\.5rem\)/)
})

test('generated navigation, focus, selection, scrollbars, and reduced motion remain active', async () => {
  assert.match(navLink, /\[aria-current\]\{[^}]*var\(--colors-heading-light\)/)
  assert.match(await shortcutCss('tool-button'), /\.dark \.tool-button:hover\{[^}]*var\(--colors-heading-dark\)/)
  assert.match(await shortcutCss('palette-item'), /\.dark \.palette-item\[data-highlighted\]\{[^}]*var\(--colors-hover-dark\)/)
  assert.match(body, / :where\(:focus-visible\)\{[^}]*outline-width:2px/)
  assert.match(body, / :where\(:focus-visible\)\{outline-offset:5px;?\}/)
  assert.match(body, /\.dark [^{]* :where\(:focus-visible\)\{[^}]*var\(--colors-accent-dark\)/)
  assert.match(codeBody, /:focus-visible\{outline-offset:-3px;?\}/)
  assert.ok(matched.has('focus:outline-none'))
  assert.match(css, /\.focus\\:outline-none:focus\{[^}]*outline-style:none/)
  assert.match(body, /::selection\{[^}]*var\(--colors-selection\)/)
  assert.match(body, /\.dark [^{]* \*\{scrollbar-color:#373737 transparent;?\}/)
  const reducedMotion = body.slice(body.indexOf('@media (prefers-reduced-motion: reduce){'), body.indexOf('\n}', body.indexOf('@media (prefers-reduced-motion: reduce){')))
  for (const target of [/ \*$/, / \*::before$/, / \*::after$/]) {
    for (const declaration of [/scroll-behavior:auto !important/, /transition:none !important/, /animation:none !important/])
      hasRule(reducedMotion, target, declaration)
  }
  assert.ok(matched.has('transition-opacity'))
  assert.ok(matched.has('opacity-0'))
  assert.ok(matched.has('motion-reduce:transition-none'))
})

test('every shortcut has two or more uses in the app or in other shortcuts', () => {
  const shortcuts = config.shortcuts as Record<string, string>
  const classSources = [...sources.values()].map(source => source.replace(/\s(?!:?class=)[\w:@.#-]+="[^"]*"/g, ''))
  for (const name of Object.keys(shortcuts)) {
    const token = new RegExp(`(?<=^|[\\s"'\`(:])${name}(?=$|[\\s"'\`)])`, 'g')
    const inApp = classSources.reduce((count, source) => count + (source.match(token)?.length ?? 0), 0)
    const inShortcuts = Object.entries(shortcuts).reduce((count, [other, value]) => count + (other === name ? 0 : value.match(token)?.length ?? 0), 0)
    assert.ok(inApp + inShortcuts >= 2, `Shortcut ${name} has ${inApp + inShortcuts} use(s). Write its utilities in place.`)
  }
})

test('plain CSS properties appear only where UnoCSS has no utility', async () => {
  const allowed = new Set(['scrollbar-color', 'text-decoration-skip-ink', 'font'])
  const used = new Set([await readFile('uno.config.ts', 'utf8'), ...sources.values()].join('\n').matchAll(/\[([a-z-]+):[^\]\s]+\]/g).map(match => match[1]))
  assert.deepEqual([...used].filter(property => !allowed.has(property)), [])
})
