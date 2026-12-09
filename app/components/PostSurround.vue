<script setup lang="ts">
const props = defineProps<{
  path: string
}>()

const { data: posts } = await useAsyncData('post-surround', () => queryCollection('content')
  .where('type', '=', 'post')
  .order('date', 'DESC')
  .select('path', 'title')
  .all())

const neighbors = computed(() => {
  const list = posts.value ?? []
  const index = list.findIndex(post => post.path === props.path)
  if (index === -1)
    return []
  const entries = [
    { rel: 'prev', label: 'Older', post: list[index + 1] },
    { rel: 'next', label: 'Newer', post: list[index - 1] },
  ] as const
  return entries.flatMap(({ post, ...entry }) => post ? [{ ...entry, post }] : [])
})
</script>

<template>
  <nav v-if="neighbors.length" aria-label="More posts" class="grid gap-8 mt-16 sm:grid-cols-2">
    <NuxtLink
      v-for="{ rel, label, post } in neighbors"
      :key="rel"
      :to="post.path"
      :rel="rel"
      class="flex flex-col gap-1 leading-[1.5]"
      :class="rel === 'next' && 'sm:col-start-2 sm:items-end sm:text-right'"
    >
      <span class="small-label muted">
        <span v-if="rel === 'prev'" aria-hidden="true">← </span>{{ label }}<span v-if="rel === 'next'" aria-hidden="true"> →</span>
      </span>
      <span class="font-sans text-[1.125rem] tracking-[-.03em] heading-color underline decoration-1 underline-offset-[.2em] decoration-muted-light dark:decoration-muted-dark transition-colors duration-150 hover:decoration-heading-light dark:hover:decoration-heading-dark">{{ post.title }}</span>
    </NuxtLink>
  </nav>
</template>
