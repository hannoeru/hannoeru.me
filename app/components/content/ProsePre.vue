<script setup lang="ts">
const props = withDefaults(defineProps<{
  code?: string
  language?: string | null
  filename?: string | null
  highlights?: number[]
  meta?: string | null
  class?: string | null
}>(), {
  code: '',
  language: null,
  filename: null,
  highlights: () => [],
  meta: null,
  class: null,
})

const label = computed(() => props.filename || props.language || 'Code')
const copyState = shallowRef<
  | { kind: 'idle' }
  | { kind: 'pending' }
  | { kind: 'error', message: string }
>({ kind: 'idle' })
const { copy, copied, isSupported } = useClipboardItems({ read: false })

async function copyCode() {
  if (!isSupported.value) {
    copyState.value = { kind: 'error', message: 'Copy is unavailable. Select the code to copy it.' }
    return
  }
  copyState.value = { kind: 'pending' }
  try {
    const item = new ClipboardItem({ 'text/plain': new Blob([props.code], { type: 'text/plain' }) })
    await copy([item])
    copyState.value = { kind: 'idle' }
  }
  catch {
    copyState.value = { kind: 'error', message: 'Could not copy. Select the code to copy it.' }
  }
}
</script>

<template>
  <div class="my-8 border line-color overflow-hidden code-surface tracking-normal">
    <div class="flex items-center gap-3 py-[.6rem] px-4 border-b line-color panel-surface text-[.75rem] leading-[1.5] [@media(max-width:560px)]:gap-2 [@media(max-width:560px)]:px-3">
      <span class="min-w-0 wrap-anywhere font-mono heading-color">{{ label }}</span>
      <span v-if="filename && language" class="muted">{{ language }}</span>
      <button
        type="button"
        class="inline-flex items-center gap-[.4rem] py-[.35rem] px-2 ml-auto shrink-0 muted small-label text-[.75rem] hover:heading-color disabled:cursor-wait disabled:opacity-60 [@media(max-width:560px)]:min-h-11"
        :aria-label="copied && copyState.kind === 'idle' ? `Copied ${label} code` : `Copy ${label} code`"
        :disabled="copyState.kind === 'pending'"
        @click="copyCode"
      >
        <span v-if="copied && copyState.kind === 'idle'" i-ri-check-line aria-hidden="true" />
        <span v-else i-ri-file-copy-line aria-hidden="true" />
        {{ copied && copyState.kind === 'idle' ? 'Copied' : 'Copy' }}
      </button>
      <span role="status" class="sr-only">{{ copied && copyState.kind === 'idle' ? 'Code copied to clipboard.' : '' }}</span>
    </div>
    <pre :class="['max-w-full overflow-x-auto m-0 py-4 code-surface font-mono text-[.8125rem] leading-[1.8] whitespace-pre wrap-normal tab-2 focus-visible:outline-offset-[-3px] focus-visible:rounded-none [&>code]:block [&>code]:w-max [&>code]:min-w-full [&>code]:[font:inherit] [&>code]:px-5 [@media(max-width:560px)]:[&>code]:px-4 [&_.line]:block [&_.line]:min-h-[1.8em] [&_.line]:-mx-5 [&_.line]:px-5 [@media(max-width:560px)]:[&_.line]:-mx-4 [@media(max-width:560px)]:[&_.line]:px-4 [&_.line.highlight]:bg-highlight-light dark:[&_.line.highlight]:bg-highlight-dark [&_.line.highlight]:shadow-[inset_2px_0_theme(colors.accent.light)] dark:[&_.line.highlight]:shadow-[inset_2px_0_theme(colors.accent.dark)]', props.class]" tabindex="0" :aria-label="`${label} code, scroll horizontally for long lines`"><slot /></pre>
    <p v-if="copyState.kind === 'error'" role="alert" class="m-0 py-[.65rem] px-4 border-t line-color body-color text-[.8125rem] leading-[1.6]">
      {{ copyState.message }}
    </p>
  </div>
</template>
