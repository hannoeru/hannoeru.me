<script setup lang="ts">
const { filteredPosts, postGroups } = await usePostArchive()
</script>

<template>
  <div>
    <section
      v-for="group in postGroups"
      :key="group.year"
      :aria-labelledby="`posts-${group.year}`"
      class="list-group"
    >
      <h2 :id="`posts-${group.year}`" class="list-group-heading">
        {{ group.year }}
        <span class="muted">{{ countLabel(group.entries.length, 'post') }}</span>
      </h2>
      <ul class="entry-list">
        <li v-for="post in group.entries" :key="post.path">
          <PostRow :post="post" />
        </li>
      </ul>
    </section>
    <p v-if="!filteredPosts.length" class="muted">
      No posts match these tags.
      <NuxtLink to="/posts" class="prose-link">
        Show all posts
      </NuxtLink>
    </p>
  </div>
</template>
