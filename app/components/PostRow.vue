<script setup lang="ts">
const props = defineProps<{
  post: {
    path: string
    title?: string
    description?: string
    date?: Date | string
    lang?: string
  }
}>()

function comparable(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

const description = computed(() => {
  const { title = '', description } = props.post
  if (!description || comparable(title).includes(comparable(description)))
    return undefined
  return description
})
</script>

<template>
  <article class="flex flex-col items-start" :lang="post.lang">
    <time v-if="post.date" class="post-time" :datetime="new Date(post.date).toISOString()">{{ formatDate(post.date) }}</time>
    <h3 class="mt-1">
      <NuxtLink :to="post.path" class="font-sans text-[1.25rem] leading-[1.45] tracking-[-.03em] heading-color underline decoration-1 underline-offset-[.2em] decoration-muted-light dark:decoration-muted-dark transition-colors duration-150 hover:decoration-heading-light dark:hover:decoration-heading-dark">
        {{ post.title }}
      </NuxtLink>
    </h3>
    <p v-if="description" class="mt-3 reading-column">
      {{ description }}
    </p>
    <NuxtLink
      :to="post.path"
      class="mt-2 small-label muted underline-link"
      :aria-label="`Read more: ${post.title}`"
      lang="en"
    >
      Read more
    </NuxtLink>
  </article>
</template>
