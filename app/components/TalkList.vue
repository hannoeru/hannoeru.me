<script setup lang="ts">
import type { TalkYear } from '~/utils/talks'

defineProps<{
  years: TalkYear[]
}>()
</script>

<template>
  <div>
    <section
      v-for="group in years"
      :key="group.id"
      :aria-labelledby="group.id"
      class="list-group"
    >
      <ContentHeading :id="group.id" :level="2" class="list-group-heading">
        {{ group.year }}
        <span class="muted">{{ countLabel(group.talks.length, 'talk') }}</span>
      </ContentHeading>
      <ul class="entry-list">
        <li v-for="talk in group.talks" :key="talk.id">
          <article class="entry">
            <time class="post-time" :datetime="talk.date.replaceAll('.', '-')">{{ talk.date }}</time>
            <ContentHeading :id="talk.id" :level="3" class="mt-1">
              <a
                :href="talk.href"
                class="entry-title"
                target="_blank"
                rel="noopener noreferrer"
              >{{ talk.title }}</a>
            </ContentHeading>
            <p class="mt-1 post-time">
              {{ talk.details }}
            </p>
            <p class="entry-description">
              {{ talk.description }}
            </p>
          </article>
        </li>
      </ul>
    </section>
  </div>
</template>
