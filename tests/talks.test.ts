import type { MinimarkNode } from '@nuxt/content'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { talkYears } from '../app/utils/talks.ts'

const body: MinimarkNode[] = [
  ['h2', { id: '_2026' }, '2026'],
  ['h3', { id: 'talk-a' }, ['a', { href: 'https://talks.example/a/' }, 'Talk A']],
  ['p', {}, '2026.01.02 · Event A · English'],
  ['p', {}, 'About A.'],
]

test('talks keep their heading ids, slide links, dates, details, and descriptions', () => {
  assert.deepEqual(talkYears(body), [{
    id: '_2026',
    year: '2026',
    talks: [{ id: 'talk-a', title: 'Talk A', href: 'https://talks.example/a/', date: '2026.01.02', details: 'Event A · English', description: 'About A.' }],
  }])
})

test('a talk without its date line or description fails instead of losing content', () => {
  assert.throws(() => talkYears(body.slice(0, 3)), /expected <p>/)
})
