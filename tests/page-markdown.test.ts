import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import type { ListedPost } from '../modules/page-markdown/render.ts'
import { expandPageComponents, readPosts, renderPostArchive } from '../modules/page-markdown/render.ts'

const siteUrl = 'https://hannoeru.me'
const posts: ListedPost[] = Array.from({ length: 7 }, (_, index) => ({
  path: `/posts/p${index}`,
  title: `Post ${index}`,
  date: `${index < 3 ? 2026 : 2025}-01-0${7 - index}T00:00:00.000Z`,
}))

test('home replaces the identity component and puts the authored bio under the heading', () => {
  const generated = '---\ncanonical_url: "https://hannoeru.me/"\n---\n\n<about-me>\n\nI build developer tools.\n\n</about-me>\n'
  const markdown = expandPageComponents(generated, posts, siteUrl)
  assert.match(markdown, /^---\ncanonical_url/)
  assert.ok(markdown.includes([
    '# Han is building developer tools in Tokyo.',
    'I build developer tools.',
    'Software Engineer · Tokyo, Japan',
    '- [Read posts](https://hannoeru.me/posts)\n- [Talks](https://hannoeru.me/talks)',
    'Open source:',
    '- [vite-plugin-pages](https://github.com/hannoeru/vite-plugin-pages)\n- [UnoCSS](https://unocss.dev/)\n- [More](https://github.com/hannoeru)',
  ].join('\n\n')))
  assert.doesNotMatch(markdown, /Han（ハン）/)
  assert.doesNotMatch(markdown, /Recent posts|\/posts\/p0\)/)
  assert.doesNotMatch(markdown, /<about-me>/)
})

test('archive replaces the list component with dated links grouped by year in the given order', () => {
  const markdown = expandPageComponents('# Posts\n\n<list-posts>\n\n\n\n</list-posts>\n', posts, siteUrl)
  assert.match(markdown, /^# Posts\n\n## 2026\n\n- 2026-01-07\. \[Post 0\]/)
  assert.equal(markdown.match(/## 2025/g)?.length, 1)
  assert.ok(markdown.indexOf('/posts/p2)') < markdown.indexOf('/posts/p3)'))
  assert.doesNotMatch(markdown, /<list-posts>/)
})

test('archive link metadata cannot break labels or destinations', () => {
  const markdown = renderPostArchive([{ path: '/posts/a(b)', title: '[A]\\B\nC', description: '<ListPosts />' }], siteUrl)
  assert.match(markdown, /\(https:\/\/hannoeru\.me\/posts\/a%28b%29\)/)
  assert.match(markdown, /\\\[A\\\]\\\\B C/)
  assert.match(markdown, /\\<ListPosts \/\\>/)
})

test('real posts are read from content with Nuxt Content paths, newest first', async () => {
  const real = await readPosts(new URL('../content/posts/', import.meta.url).pathname)
  assert.equal(real.length, 35)
  assert.equal(real.filter(post => post.archived).length, 20)
  assert.ok(real.some(post => post.path === '/posts/vue-js-veevalidate-3-chinese-language'))
  assert.ok(real.every(post => post.title && post.date))
  const dates = real.map(post => post.date ?? '')
  assert.deepEqual(dates, [...dates].sort().reverse())
})

test('archived posts are read with their flag and stay out of the Markdown post list', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'posts-'))
  await writeFile(join(directory, '1.kept.md'), '---\ntype: post\ntitle: Kept\ndate: 2024-01-01\n---\n')
  await writeFile(join(directory, '2.old.md'), '---\ntype: post\ntitle: Old\ndate: 2020-01-01\narchived: true\n---\n')
  const read = await readPosts(directory)
  assert.deepEqual(read.map(post => [post.path, post.archived]), [['/posts/kept', false], ['/posts/old', true]])
  const markdown = expandPageComponents('<list-posts></list-posts>', read, siteUrl)
  assert.match(markdown, /\/posts\/kept\)/)
  assert.doesNotMatch(markdown, /\/posts\/old\)/)
})
