<script setup lang="ts">
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import type { PaletteCommand } from '~/utils/commands'
import { paletteCommands } from '~/utils/commands'

const route = useRoute()
const router = useRouter()
const nuxtApp = useNuxtApp()
const colorMode = useColorMode()
const paletteOpen = shallowRef(false)
const navigationError = shallowRef('')
const navigationCommands = paletteCommands.filter(command => command.action.kind === 'navigate')
let returnFocus: HTMLElement | null = null

function openPalette() {
  returnFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null
  navigationError.value = ''
  paletteOpen.value = true
}

function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

function focusPalette(event: Event) {
  event.preventDefault()
  nextTick(() => document.getElementById('palette-input')?.focus())
}

function restoreFocus(event: Event) {
  event.preventDefault()
  if (returnFocus?.isConnected)
    returnFocus.focus()
  else
    document.getElementById('site-search-button')?.focus()
}

function closeForNavigation() {
  returnFocus = document.getElementById('main-content')
  paletteOpen.value = false
}

async function openPath(path: string) {
  navigationError.value = ''
  const destination = router.resolve(path)
  if (router.currentRoute.value.fullPath === destination.fullPath) {
    closeForNavigation()
    return
  }

  let removeHook: (() => void) | undefined
  const pageReady = router.currentRoute.value.path === destination.path
    ? Promise.resolve()
    : new Promise<void>((resolve) => {
        removeHook = nuxtApp.hook('page:finish', () => resolve())
      })
  try {
    const failure = await router.push(path)
    if (failure)
      return
    await pageReady
    closeForNavigation()
  }
  catch {
    navigationError.value = 'This page could not open. Try again.'
  }
  finally {
    removeHook?.()
  }
}

function runCommand(command: PaletteCommand) {
  const action = command.action
  switch (action.kind) {
    case 'navigate':
      void openPath(action.path)
      break
    case 'theme':
      toggleTheme()
      paletteOpen.value = false
      break
    default: {
      const exhaustive: never = action
      return exhaustive
    }
  }
}
</script>

<template>
  <header class="flex items-center gap-8 pt-10 pb-24 max-sm:gap-4 max-sm:pt-6 max-sm:pb-14">
    <nav v-if="route.path !== '/'" aria-label="Main navigation" class="flex gap-6 small-label max-sm:gap-4">
      <template v-for="command in navigationCommands" :key="command.label">
        <NuxtLink
          v-if="command.action.kind === 'navigate'"
          :to="command.action.path"
          class="muted underline decoration-1 underline-offset-[.25em] py-[.65rem] transition-colors duration-150 hover:heading-color [&[aria-current]]:heading-color"
          :aria-current="route.path === command.action.path || (command.action.path === '/posts' && route.path.startsWith('/posts/')) ? 'page' : undefined"
        >
          {{ command.label }}
        </NuxtLink>
      </template>
    </nav>
    <div class="flex items-center gap-1 ml-auto -mr-2">
      <button
        id="site-search-button"
        type="button"
        class="tool-button"
        aria-label="Search"
        title="Search"
        @click="openPalette"
      >
        <span i-ri-search-line aria-hidden="true" />
      </button>
      <button
        type="button"
        class="tool-button"
        aria-label="Toggle theme"
        title="Toggle theme"
        @click="toggleTheme"
      >
        <span i-ri-sun-line class="dark:hidden" aria-hidden="true" />
        <span i-ri-moon-line class="hidden dark:block" aria-hidden="true" />
      </button>
    </div>
  </header>
  <DialogRoot v-model:open="paletteOpen">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 bg-overlay z-50" />
      <DialogContent
        class="fixed top-[min(15vh,7rem)] left-1/2 -translate-x-1/2 w-[min(calc(100%-2rem),36rem)] max-h-75dvh flex flex-col canvas-surface border line-color shadow-[0_1rem_4rem_#0006] z-51"
        @open-auto-focus="focusPalette"
        @close-auto-focus="restoreFocus"
        @escape-key-down="event => { if (event.isComposing) event.preventDefault() }"
      >
        <DialogTitle class="sr-only">
          Search
        </DialogTitle>
        <DialogDescription class="sr-only">
          Search posts by title, description, or tag, or run a command. Use the arrow keys to choose and Enter to open.
        </DialogDescription>
        <CommandPalette @command="runCommand" @post="openPath" />
        <p v-if="navigationError" role="alert" class="palette-status">
          {{ navigationError }}
        </p>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
