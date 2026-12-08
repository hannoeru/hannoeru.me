<script setup lang="ts">
import { ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxRoot } from 'reka-ui'
import type { PaletteCommand } from '~/utils/commands'
import { paletteCommands } from '~/utils/commands'
import { matchesPost } from '~/utils/search'

const emit = defineEmits<{
  command: [command: PaletteCommand]
  post: [path: string]
}>()
const query = shallowRef('')

function selectPost(event: MouseEvent, path: string) {
  if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
    event.preventDefault()
    emit('post', path)
  }
}

const { data: posts, status, error, refresh } = useAsyncData('search-posts', () => queryCollection('content')
  .where('type', '=', 'post')
  .order('date', 'DESC')
  .select('path', 'title', 'description', 'tags', 'date')
  .all(), { server: false })

const commands = computed(() => paletteCommands.filter(command => matchesPost({ title: command.label }, query.value)))
const results = computed(() => {
  const matches = posts.value?.filter(post => matchesPost(post, query.value)) ?? []
  return query.value.trim() ? matches : matches.slice(0, 8)
})
const resultCount = computed(() => commands.value.length + results.value.length)
</script>

<template>
  <ListboxRoot class="contents" highlight-on-hover selection-behavior="replace">
    <ListboxFilter
      id="palette-input"
      v-model="query"
      class="w-full py-4 px-5 bg-transparent border-b line-color heading-color text-[.9375rem] placeholder:muted focus:outline-none"
      type="search"
      placeholder="Search posts or type a command…"
      aria-label="Search posts and commands"
      autocomplete="off"
      spellcheck="false"
    />
    <p role="status" class="sr-only">
      {{ resultCount }} {{ resultCount === 1 ? 'result' : 'results' }}
    </p>
    <ListboxContent class="overflow-y-auto p-2">
      <ListboxGroup v-if="commands.length">
        <ListboxGroupLabel class="palette-label">
          Commands
        </ListboxGroupLabel>
        <ListboxItem
          v-for="command in commands"
          :key="command.label"
          :value="`command:${command.label}`"
          class="palette-item"
          @select="event => { event.preventDefault(); emit('command', command) }"
        >
          {{ command.label }}
        </ListboxItem>
      </ListboxGroup>
      <ListboxGroup v-if="results.length">
        <ListboxGroupLabel class="palette-label">
          {{ query.trim() ? 'Posts' : 'Recent posts' }}
        </ListboxGroupLabel>
        <ListboxItem
          v-for="post in results"
          :key="post.path"
          :value="post.path"
          as-child
          @select="event => event.preventDefault()"
        >
          <NuxtLink :to="post.path" class="palette-item" @click="event => selectPost(event, post.path)">
            <span>{{ post.title }}</span>
            <time v-if="post.date" class="post-time" :datetime="new Date(post.date).toISOString()">{{ formatDate(post.date) }}</time>
          </NuxtLink>
        </ListboxItem>
      </ListboxGroup>
      <p v-if="status === 'pending'" class="palette-status">
        Loading posts…
      </p>
      <p v-else-if="error" class="palette-status">
        Posts could not load.
        <button type="button" class="heading-color underline decoration-1 underline-offset-[.25em]" @click="refresh()">
          Try again
        </button>
      </p>
      <p v-else-if="!resultCount" class="palette-status">
        No results. Try another title, tag, or command.
      </p>
    </ListboxContent>
  </ListboxRoot>
</template>
