import assert from 'node:assert/strict'
import { test } from 'node:test'
import { paletteCommands } from '../app/utils/commands.ts'
import { matchesPost } from '../app/utils/search.ts'

test('the palette offers the real routes and the theme toggle', () => {
  assert.deepEqual(paletteCommands, [
    { label: 'Home', action: { kind: 'navigate', path: '/' } },
    { label: 'Posts', action: { kind: 'navigate', path: '/posts' } },
    { label: 'Talks', action: { kind: 'navigate', path: '/talks' } },
    { label: 'Toggle theme', action: { kind: 'theme' } },
  ])
})

test('commands match their labels like post titles', () => {
  assert.deepEqual(paletteCommands.filter(command => matchesPost({ title: command.label }, 'THEME')).map(command => command.label), ['Toggle theme'])
  assert.equal(paletteCommands.filter(command => matchesPost({ title: command.label }, '')).length, 4)
})

test('metadata search matches ASCII case under the Turkish default locale', (t) => {
  const nativeToLocaleLowerCase = String.prototype.toLocaleLowerCase
  assert.equal(nativeToLocaleLowerCase.call('LINUX', 'tr-TR'), 'lınux')
  t.mock.method(String.prototype, 'toLocaleLowerCase', function (this: string) {
    return nativeToLocaleLowerCase.call(this, 'tr-TR')
  })

  assert.deepEqual([
    matchesPost({ title: 'LINUX tools' }, 'linux'),
    matchesPost({ description: 'Installing LINUX tools' }, 'linux'),
    matchesPost({ tags: ['LINUX'] }, 'linux'),
    matchesPost({ title: 'linux tools' }, 'LINUX'),
    matchesPost({ description: 'Installing linux tools' }, 'LINUX'),
    matchesPost({ tags: ['linux'] }, 'LINUX'),
  ], [true, true, true, true, true, true])
})

test('metadata search matches titles, descriptions, and tags without changing content', () => {
  const post = { title: '在 USG 上設定 VPN', description: 'OpenVPN on Linux', tags: ['Networking', '日本'] }
  assert.equal(matchesPost(post, 'usg'), true)
  assert.equal(matchesPost(post, '日本'), true)
  assert.equal(matchesPost(post, '上設定'), true)
  assert.equal(matchesPost(post, ' vpn  LINUX '), true)
  assert.equal(matchesPost(post, 'ｖｐｎ'), true)
  assert.equal(matchesPost(post, 'VPN Kubernetes'), false)
  assert.equal(matchesPost(post, ''), true)
  assert.equal(matchesPost({}, 'VPN'), false)
  assert.equal(matchesPost({}, ' '), true)
  assert.deepEqual(post, { title: '在 USG 上設定 VPN', description: 'OpenVPN on Linux', tags: ['Networking', '日本'] })
})
