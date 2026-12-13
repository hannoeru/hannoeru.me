function queryPosts() {
  return queryCollection('content')
    .where('type', '=', 'post')
    .order('date', 'DESC')
    .select('path', 'title', 'description', 'date', 'tags', 'lang')
    .all()
}

export async function usePostArchive() {
  const route = useRoute()
  const { data: posts } = await useAsyncData('posts', queryPosts)

  const selectedTags = computed(() => {
    const tags = route.query.tags
    return (Array.isArray(tags) ? tags : [tags]).filter((tag): tag is string => Boolean(tag))
  })

  const filteredPosts = computed(() => {
    if (!selectedTags.value.length)
      return posts.value ?? []
    return posts.value?.filter(post => selectedTags.value.every(tag => post.tags?.includes(tag))) ?? []
  })

  const postGroups = computed(() => {
    const groups = new Map<string, typeof filteredPosts.value>()
    for (const post of filteredPosts.value) {
      const year = post.date ? String(new Date(post.date).getFullYear()) : 'Undated'
      groups.set(year, [...groups.get(year) ?? [], post])
    }
    return Array.from(groups, ([year, entries]) => ({ year, entries }))
  })

  const status = computed(() => {
    const total = countLabel(posts.value?.length ?? 0, 'post')
    if (!selectedTags.value.length)
      return total
    return `${filteredPosts.value.length} of ${total} tagged ${selectedTags.value.join(' + ')}`
  })

  return { filteredPosts, postGroups, status }
}
