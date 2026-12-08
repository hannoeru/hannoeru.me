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
  <header class="site-header">
    <nav v-if="route.path !== '/'" aria-label="Main navigation" class="site-nav">
      <template v-for="command in navigationCommands" :key="command.label">
        <NuxtLink
          v-if="command.action.kind === 'navigate'"
          :to="command.action.path"
          class="nav-link"
          :aria-current="route.path === command.action.path || (command.action.path === '/posts' && route.path.startsWith('/posts/')) ? 'page' : undefined"
        >
          {{ command.label }}
        </NuxtLink>
      </template>
    </nav>
    <div class="site-tools">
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
      <DialogOverlay class="dialog-overlay" />
      <DialogContent
        class="site-dialog"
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
