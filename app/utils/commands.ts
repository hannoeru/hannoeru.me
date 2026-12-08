export type PaletteCommand = {
  label: string
  action:
    | { kind: 'navigate', path: '/' | '/posts' }
    | { kind: 'theme' }
}

export const paletteCommands: readonly PaletteCommand[] = [
  { label: 'Home', action: { kind: 'navigate', path: '/' } },
  { label: 'Posts', action: { kind: 'navigate', path: '/posts' } },
  { label: 'Toggle theme', action: { kind: 'theme' } },
]
