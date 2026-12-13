<script setup lang="ts">
defineProps<{
  showClose?: boolean
}>()
</script>

<template>
  <button type="button" class="inline-flex items-center small-label muted underline-link">
    <span
      v-if="showClose"
      i-icon-park-outline-close-small
      class="mr-0.5 -ml-1"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
