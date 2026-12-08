<script setup lang="ts">
import dayjs from 'dayjs'

const year = dayjs().get('year')
</script>

<template>
  <footer class="site-footer">
    <div class="footer-links">
      <NuxtLink v-if="$route.path !== '/'" :to="$route.path.split('/').slice(0, -1).join('/') || '/'" class="normal-case">cd ..</NuxtLink>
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
    <p class="footer-license">
      <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> · {{ year }} © hannoeru
    </p>
  </footer>
</template>
