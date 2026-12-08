<script setup lang="ts">
defineProps<{ id: string }>()
</script>

<template>
  <ContentHeading :id="id" :level="4" class="prose-heading text-[1.125rem] mt-1.6em mb-.5em next:mt-0">
    <slot />
  </ContentHeading>
</template>
