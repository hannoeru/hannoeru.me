import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { lightCodeTheme } from '../shared/code-theme.ts'

const requireUno = createRequire(import.meta.resolve('@unocss/nuxt'))
const requireConfig = createRequire(requireUno.resolve('@unocss/config'))
const { createJiti } = await import(requireConfig.resolve('jiti'))
const jiti = createJiti(import.meta.url, { alias: { unocss: requireUno.resolve('unocss') } })
const config = await jiti.import('../uno.config.ts', { default: true })
const colors = config.theme.colors as Record<string, { light: string }>

function channels(hex: string) {
  return [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16))
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

// The highlighted line paints #0000000d over the code surface.
function overlay(hex: string, alpha: number) {
  return `#${channels(hex).map(value => Math.round(value * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`
}

function tokenColor(scope: string) {
  const rule = lightCodeTheme.settings.find(rule => [rule.scope].flat().includes(scope))
  const color = rule?.settings.foreground?.toLowerCase()
  assert.ok(color, `github-light has no color for ${scope}`)
  return lightCodeTheme.colorReplacements[color as keyof typeof lightCodeTheme.colorReplacements] ?? color
}

test('light syntax colors have at least 4.5:1 contrast on the code surface and on highlighted lines', () => {
  const surface = colors.code!.light
  const highlighted = overlay(surface, 0x0D / 255)
  const tokens = {
    'text': lightCodeTheme.colors!['editor.foreground']!,
    'comment': tokenColor('comment'),
    'keyword (red)': tokenColor('keyword'),
    'variable (orange)': tokenColor('variable'),
    'tag (green)': tokenColor('entity.name.tag'),
    'string': tokenColor('string'),
    'constant': tokenColor('constant'),
    'entity': tokenColor('entity'),
  }
  for (const [name, color] of Object.entries(tokens)) {
    for (const background of [surface, highlighted])
      assert.ok(contrast(color, background) >= 4.5, `${name} ${color} on ${background} is ${contrast(color, background).toFixed(2)}:1`)
  }
})
