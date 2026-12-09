<script setup lang="ts">
defineProps<{ id: string }>()
</script>

<template>
  <ContentHeading :id="id" :level="3" class="prose-heading text-[1.375rem] mt-1.8em mb-.6em next:mt-0">
    <slot />
  </ContentHeading>
</template>
