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
  <article class="entry" :lang="post.lang">
    <time v-if="post.date" class="post-time" :datetime="new Date(post.date).toISOString()">{{ formatDate(post.date) }}</time>
    <h3 class="mt-1">
      <NuxtLink :to="post.path" class="entry-title">
        {{ post.title }}
      </NuxtLink>
    </h3>
    <p v-if="description" class="entry-description">
      {{ description }}
    </p>
  </article>
</template>
