<script setup lang="ts">
const domain = useRuntimeConfig().public.domain
const router = useRouter()
const route = useRoute()
const { page } = await useContent()
const minTocSections = 4

const isHome = computed(() => route.path === '/')
const isPost = computed(() => page.value?.type === 'post')
const talks = computed(() => route.path === '/talks' && page.value ? talkYears(page.value.body.value) : undefined)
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
    class="wrap-anywhere [&_:where(img,video)]:max-w-full [&_:where(img,video)]:h-auto [&_:not(pre)>code]:(py-[.1em] px-[.35em] border line-color code-surface font-mono text-[.875em] tracking-normal box-decoration-clone) relative"
    :class="isHome ? '[&>div>:not(.hero)]:reading-column' : 'reading-column'"
  >
    <header v-if="page.title" :class="isPost && 'mb-16'">
      <time v-if="page.date" class="post-time" :datetime="new Date(page.date).toISOString()">
        {{ formatDate(page.date) }}
      </time>
      <h1 v-if="isPost" class="display-text text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.1] mt-3">
        {{ page.title }}
      </h1>
      <div v-else class="flex items-end flex-wrap gap-x-8 gap-y-4 mb-20 max-sm:mb-14">
        <h1 class="display-text text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.1]">
          {{ page.title }}
        </h1>
        <template v-if="route.path === '/posts'">
          <PostArchiveStatus />
          <TagSelectList />
        </template>
        <p v-else-if="talks" class="list-total">
          {{ countLabel(talks.reduce((count, year) => count + year.talks.length, 0), 'talk') }}
        </p>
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
    <TalkList v-if="talks" :years="talks" />
    <ContentRenderer v-else :value="page" />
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
