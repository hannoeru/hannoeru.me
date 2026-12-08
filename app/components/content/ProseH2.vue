<script setup lang="ts">
defineProps<{ id: string }>()
</script>

<template>
  <ContentHeading :id="id" :level="2" class="prose-heading text-[1.75rem] mt-2em mb-.75em next:mt-0">
    <slot />
  </ContentHeading>
</template>
