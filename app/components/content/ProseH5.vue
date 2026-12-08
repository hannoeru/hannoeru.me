<script setup lang="ts">
defineProps<{ id: string }>()
</script>

<template>
  <ContentHeading :id="id" :level="5" class="prose-heading text-[1rem] mt-1.5em mb-.5em next:mt-0">
    <slot />
  </ContentHeading>
</template>
