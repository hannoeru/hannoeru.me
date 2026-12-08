export type PaletteCommand = {
  label: string
  action:
    | { kind: 'navigate', path: '/' | '/posts' | '/talks' }
    | { kind: 'theme' }
}

export const paletteCommands: readonly PaletteCommand[] = [
  { label: 'Home', action: { kind: 'navigate', path: '/' } },
  { label: 'Posts', action: { kind: 'navigate', path: '/posts' } },
  { label: 'Talks', action: { kind: 'navigate', path: '/talks' } },
  { label: 'Toggle theme', action: { kind: 'theme' } },
]
