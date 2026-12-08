<script setup lang="ts">
import { TooltipProvider } from 'reka-ui'

useHead({
  htmlAttrs: { class: 'min-h-100dvh font-mono antialiased scheme-light [&.dark]:scheme-dark scrollbar-thin [scrollbar-color:#cfcfcf_transparent] [&.dark]:[scrollbar-color:#373737_transparent]' },
  bodyAttrs: { class: String.raw`min-h-100dvh m-0 canvas-surface body-color font-mono text-[.9375rem] tracking-[.04em] leading-[1.8] [&>#\_\_nuxt]:(min-h-100dvh canvas-surface) scheme-light dark:scheme-dark selection:bg-selection [&_:where(:lang(zh),:lang(ja),:lang(ko))]:!tracking-[0] [&_button]:cursor-pointer [&_:where(:focus-visible)]:outline-2 [&_:where(:focus-visible)]:outline-solid [&_:where(:focus-visible)]:outline-accent-light dark:[&_:where(:focus-visible)]:outline-accent-dark [&_:where(:focus-visible)]:outline-offset-5 [&_:where(:focus-visible)]:rounded-2px scrollbar-thin [&_*]:scrollbar-thin [&_*]:[scrollbar-color:#cfcfcf_transparent] dark:[&_*]:[scrollbar-color:#373737_transparent] motion-reduce:[&_*]:!scroll-auto motion-reduce:[&_*]:!transition-none motion-reduce:[&_*]:!animate-none motion-reduce:[&_*::before]:!scroll-auto motion-reduce:[&_*::before]:!transition-none motion-reduce:[&_*::before]:!animate-none motion-reduce:[&_*::after]:!scroll-auto motion-reduce:[&_*::after]:!transition-none motion-reduce:[&_*::after]:!animate-none` },
})
</script>

<template>
  <TooltipProvider>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage
        :transition="{
          mode: 'out-in',
          enterActiveClass: 'transition-opacity duration-150 ease-[ease] motion-reduce:transition-none',
          leaveActiveClass: 'transition-opacity duration-150 ease-[ease] motion-reduce:transition-none',
          enterFromClass: 'opacity-0',
          leaveToClass: 'opacity-0',
        }"
      />
    </NuxtLayout>
  </TooltipProvider>
</template>
