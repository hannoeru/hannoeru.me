<script setup lang="ts">
import dayjs from 'dayjs'

const year = dayjs().get('year')
</script>

<template>
  <footer class="pt-32 pb-12 max-sm:pt-24">
    <div class="flex flex-col gap-y-2 mb-3 small-label [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-[.25em] [&_a:hover]:heading-color max-sm:[&_a]:inline-flex max-sm:[&_a]:items-center max-sm:[&_a]:min-h-10">
      <NuxtLink v-if="$route.path !== '/'" :to="$route.path.split('/').slice(0, -1).join('/') || '/'" class="self-start normal-case">cd ..</NuxtLink>
      <div class="flex flex-wrap gap-x-6 gap-y-2">
        <a
          href="https://github.com/hannoeru"
          target="_blank"
          rel="noopener noreferrer"
          class="sns-link"
        ><span i-ri-github-line aria-hidden="true" />GitHub</a>
        <a
          href="https://x.com/hannoeru"
          target="_blank"
          rel="noopener noreferrer"
          class="sns-link"
        ><span i-ri-twitter-x-line aria-hidden="true" />X</a>
        <a href="/feed.xml" class="sns-link"><span i-ri-rss-line aria-hidden="true" />RSS</a>
      </div>
    </div>
    <p class="text-[.75rem] muted [&_a]:underline [&_a]:underline-offset-[.25em] [&_a:hover]:heading-color">
      <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> · {{ year }} © hannoeru
    </p>
  </footer>
</template>
