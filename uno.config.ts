import {
  defineConfig,
  extractorDefault,
  presetAttributify,
  presetWind4,
  transformerVariantGroup,
} from 'unocss'
import { presetIcons } from '@unocss/preset-icons'

export default defineConfig({
  presets: [
    presetWind4({ preflights: { reset: true } }),
    presetAttributify({ strict: true }),
    presetIcons({ scale: 1.2, warn: true }),
  ],
  // Strict attributify disables script extraction, including useHead and transition classes.
  extractorDefault,
  theme: {
    colors: {
      canvas: { light: '#f3f2ef', dark: '#111111' },
      code: { light: '#e9e8e4', dark: '#181818' },
      panel: { light: '#e6e5e1', dark: '#1a1a1a' },
      hover: { light: '#e8e7e3', dark: '#1c1c1c' },
      line: { light: '#cfcdc8', dark: '#2e2e2e' },
      body: { light: '#1c1c1c', dark: '#e8e8e8' },
      muted: { light: '#66655f', dark: '#8a8a8a' },
      heading: { light: '#111111', dark: '#f2f2f2' },
      accent: { light: '#111111', dark: '#f2f2f2' },
      highlight: { light: '#0000000d', dark: '#ffffff0f' },
      selection: '#8a8a8a55',
      overlay: '#10101088',
    },
    font: {
      sans: '"Geist", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"',
      mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    },
  },
  transformers: [transformerVariantGroup()],
  shortcuts: {
    'canvas-surface': 'bg-canvas-light dark:bg-canvas-dark',
    'code-surface': 'bg-code-light dark:bg-code-dark',
    'panel-surface': 'bg-panel-light dark:bg-panel-dark',
    'line-color': 'border-line-light dark:border-line-dark',
    'body-color': 'text-body-light dark:text-body-dark',
    'heading-color': 'text-heading-light dark:text-heading-dark',
    'muted': 'text-muted-light dark:text-muted-dark',
    'small-label': 'font-mono text-[.8125rem] leading-[1.6] uppercase tracking-[.08em]',
    'display-text': 'font-sans font-400 tracking-[-.03em] heading-color',
    'underline-link': 'underline decoration-1 underline-offset-[.25em] transition-colors duration-150 hover:heading-color',
    'reading-column': 'max-w-40rem',
    'tool-button': 'inline-flex justify-center items-center size-10 muted shrink-0 transition-colors duration-150 hover:heading-color',
    'hero-link-list': 'flex flex-col list-none m-0 p-0 [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[.25em] [&_a:hover]:heading-color',
    'post-list': 'flex flex-col gap-14 list-none m-0 p-0',
    'post-time': 'font-mono text-[.8125rem] leading-[1.6] tracking-[.08em] muted shrink-0',
    'sns-link': 'inline-flex items-center gap-1.5',
    'prose-heading': 'font-sans font-500 tracking-[-.03em] heading-color leading-[1.3]',
    'palette-label': 'small-label muted pt-3 pb-1 px-3',
    'palette-item': 'flex items-baseline justify-between gap-4 py-[.6rem] px-3 text-[.875rem] leading-[1.65] cursor-pointer [&[data-highlighted]]:heading-color [&[data-highlighted]]:(bg-hover-light dark:bg-hover-dark) [@media(max-width:560px)]:flex-col [@media(max-width:560px)]:gap-1',
    'palette-status': 'small-label muted py-6 px-3 text-center',
    'prose-link': 'heading-color underline decoration-1 underline-offset-[.2em] decoration-muted-light dark:decoration-muted-dark transition-colors duration-150 hover:decoration-heading-light dark:hover:decoration-heading-dark',
    'icon-link': 'block muted transition-colors duration-150 hover:heading-color',
    'tooltip-panel': 'z-50 panel-surface heading-color border line-color px-2 py-1 text-[.75rem] shadow',
  },
})
