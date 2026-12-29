import assert from 'node:assert/strict'
import { glob, readFile } from 'node:fs/promises'
import { test } from 'node:test'

function runCommands(workflow: string) {
  const commands: string[] = []
  const lines = workflow.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i]!.match(/^(\s+)(?:-\s+)?run:\s*(.*)$/)
    if (!match)
      continue
    const indent = match[1]!.length
    const value = match[2]!.trim()
    if (value === '|' || value === '>' || value === '|-' || value === '>-' || value === '|+' || value === '>+') {
      const block: string[] = []
      for (i++; i < lines.length; i++) {
        const line = lines[i]!
        if (line.trim() === '') {
          block.push('')
          continue
        }
        const lineIndent = line.match(/^\s*/)?.[0].length ?? 0
        if (lineIndent <= indent)
          break
        block.push(line.trim())
      }
      i--
      commands.push(block.join('\n'))
    }
    else {
      commands.push(value.replace(/^['"]|['"]$/g, ''))
    }
  }
  return commands
}

function isPnpmInstall(command: string) {
  return command.split('\n').some(line => /(?:^|[;&|]\s*)pnpm(?:\s+[^\s]+)*\s+(?:install|i|ci)\b/.test(line.trim()))
}

function enforcesLockfile(command: string) {
  return /(?:^|\s)--frozen-lockfile(?:\s|=|$)/.test(command) || /(?:^|\s)pnpm(?:\s+[^\s]+)*\s+ci\b/.test(command)
}

test('every CI install enforces the lockfile', async () => {
  const files: string[] = []
  for await (const path of glob('.github/workflows/*.{yml,yaml}'))
    files.push(path)
  assert.ok(files.length, 'expected at least one GitHub workflow')

  const installs: { path: string, command: string }[] = []
  for (const path of files) {
    const workflow = await readFile(path, 'utf8')
    for (const command of runCommands(workflow)) {
      if (isPnpmInstall(command))
        installs.push({ path, command: command.replace(/\s+/g, ' ').trim() })
    }
  }

  assert.ok(installs.length, 'expected CI to install dependencies with pnpm')
  for (const { path, command } of installs) {
    assert.ok(
      enforcesLockfile(command),
      `${path} runs \`${command}\`. Use \`pnpm install --frozen-lockfile\` so CI fails when package.json and pnpm-lock.yaml disagree.`,
    )
  }
})
