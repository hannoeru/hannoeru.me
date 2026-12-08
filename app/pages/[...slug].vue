<script setup lang="ts">
const domain = useRuntimeConfig().public.domain
const router = useRouter()
const route = useRoute()
const { page } = await useContent()
const minTocSections = 4

const isHome = computed(() => route.path === '/')
const isPost = computed(() => page.value?.type === 'post')
const tocLinks = computed(() => {
  const links = page.value?.body.toc?.links ?? []
  return isPost.value && links.length >= minTocSections ? links : []
})

function searchTag(tag: string) {
  router.push({
    path: '/posts',
    query: {
      tags: tag,
    },
  })
}

useHead({
  title: page.value?.title || 'Han',
  ...(isHome.value ? { titleTemplate: '%s' } : {}),
  meta: [
    { property: 'og:title', content: page.value?.title || 'Han' },
    ...(page.value?.description
      ? [
          { property: 'og:description', content: page.value.description },
          { name: 'description', content: page.value.description },
        ]
      : []),
    ...(page.value?.image ? [{ property: 'og:image', content: new URL(page.value.image, domain).toString() }] : []),
    { property: 'og:type', content: isHome.value ? 'website' : 'article' },
  ],
})

if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    message: 'The requested page does not exist.',
  })
}
</script>

<template>
  <article
    v-if="page"
    :lang="page.lang"
    class="page-content relative"
    :class="isHome ? 'home-content' : 'reading-column'"
  >
    <header v-if="page.title" :class="isPost && 'page-heading'">
      <time v-if="page.date" class="post-time" :datetime="new Date(page.date).toISOString()">
        {{ formatDate(page.date) }}
      </time>
      <span v-if="page.archived" class="post-time uppercase ml-4">Archived</span>
      <h1 v-if="isPost" class="article-title">
        {{ page.title }}
      </h1>
      <div v-else class="page-title-row">
        <h1 class="page-title">
          {{ page.title }}
        </h1>
        <TagSelectList v-if="$route.path === '/posts'" />
      </div>
    </header>
    <ArticleToc v-if="tocLinks.length" :links="tocLinks" />
    <div v-if="page.image">
      <NuxtPicture
        format="webp"
        :src="page.image"
        :alt="page.title"
        :img-attrs="{
          class: 'w-full',
        }"
      />
    </div>
    <ContentRenderer :value="page" />
    <footer v-if="isPost || page.tags" class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 mt-16 pt-6 border-t line-color">
      <div v-if="page.tags" class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="small-label muted">Tags</span>
        <TagLabel
          v-for="tag in page.tags"
          :key="tag"
          @click="searchTag(tag)"
        >
          <span>{{ tag }}</span>
        </TagLabel>
      </div>
      <ShareButtons :page="page" />
    </footer>
    <PostSurround v-if="isPost" :path="page.path" />
  </article>
</template>
