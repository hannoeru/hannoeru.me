import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { test } from 'node:test'

const requireMdc = createRequire(import.meta.resolve('remark-mdc'))
const { parse } = await import(requireMdc.resolve('yaml'))

function runScripts(node: unknown): string[] {
  if (node === null || typeof node !== 'object')
    return []
  return Object.entries(node).flatMap(([key, value]) =>
    key === 'run' && typeof value === 'string' ? [value] : runScripts(value))
}

function pnpmCalls(script: string) {
  return script
    .replace(/^\s*#.*$/gm, '')
    .replace(/\\\n/g, ' ')
    .replace(/["']/g, '')
    .split(/[\n;&|()`]/)
    .flatMap((segment) => {
      const words = segment.replace(/(?:^|\s)#.*$/, '').split(/\s+/).filter(Boolean)
      return words.flatMap((word, i) => /^(?:.*\/)?pnpm(?:@.*)?$/.test(word) ? [words.slice(i + 1)] : [])
    })
}

function pnpmInstalls(script: string) {
  return pnpmCalls(script).flatMap((args) => {
    const last = args.findIndex((arg, i) => !arg.startsWith('-') && !args[i - 1]?.startsWith('-'))
    const subcommands = last === -1 ? args : args.slice(0, last + 1)
    const command = ['pnpm', ...args].join(' ')
    if (subcommands.some(arg => /^(?:ci|clean-install|ic|install-clean)$/.test(arg)))
      return [{ command, frozen: true }]
    if (!subcommands.some(arg => /^(?:install|i|install-test|it)$/.test(arg)))
      return []
    const flag = args.findLast(arg => /^--(?:no-)?frozen-lockfile(?:=|$)/.test(arg))
    return [{ command, frozen: flag === '--frozen-lockfile' || flag === '--frozen-lockfile=true' }]
  })
}

test('each pnpm install is checked for its own lockfile mode', () => {
  const cases: [script: string, frozen: boolean[]][] = [
    ['pnpm install --frozen-lockfile', [true]],
    ['pnpm install --frozen-lockfile=true', [true]],
    ['pnpm --frozen-lockfile install', [true]],
    ['pnpm install \\\n  --frozen-lockfile', [true]],
    ['pnpm ci', [true]],
    ['pnpm install', [false]],
    ['pnpm i', [false]],
    ['pnpm install-test', [false]],
    ['pnpm install --frozen-lockfile=false', [false]],
    ['pnpm install --frozen-lockfile --no-frozen-lockfile', [false]],
    ['pnpm install # --frozen-lockfile', [false]],
    ['echo --frozen-lockfile && pnpm install', [false]],
    ['pnpm install && pnpm ci', [false, true]],
    ['pnpm install --frozen-lockfile\npnpm install', [true, false]],
    ['CI=false pnpm install', [false]],
    ['corepack pnpm install', [false]],
    ['pnpm --filter web install', [false]],
    ['pnpm exec playwright install', []],
    ['pnpm run ci', []],
  ]
  for (const [script, frozen] of cases)
    assert.deepEqual(pnpmInstalls(script).map(install => install.frozen), frozen, script)
})

test('every CI install enforces the lockfile', async () => {
  const installs: { path: string, command: string, frozen: boolean }[] = []
  for await (const path of glob('.github/**/*.{yml,yaml}')) {
    for (const script of runScripts(parse(await readFile(path, 'utf8'))))
      installs.push(...pnpmInstalls(script).map(install => ({ path, ...install })))
  }

  assert.ok(installs.length, 'expected CI to install dependencies with pnpm')
  for (const { path, command, frozen } of installs) {
    assert.ok(
      frozen,
      `${path} runs \`${command}\`. Use \`pnpm install --frozen-lockfile\` so CI fails when package.json and pnpm-lock.yaml disagree.`,
    )
  }
})
