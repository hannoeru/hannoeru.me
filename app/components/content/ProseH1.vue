<template>
  <h1 :id="id" class="display-text text-[2.25rem] leading-[1.2] mb-1em next:mt-0">
    <a v-if="generate" :href="`#${id}`">
      <slot />
    </a>
    <slot v-else />
  </h1>
</template>

<script setup lang="ts">
import { useRuntimeConfig } from '#imports'

defineProps<{ id: string }>()
const heading = 1
// @ts-expect-error missing type
const { anchorLinks } = useRuntimeConfig().public.content
const generate = anchorLinks?.depth >= heading && !anchorLinks?.exclude.includes(heading)
</script>
