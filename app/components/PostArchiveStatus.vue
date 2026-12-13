<script setup lang="ts">
const { status } = await usePostArchive()
</script>

<template>
  <p class="list-total" role="status">
    {{ status }}
  </p>
</template>
