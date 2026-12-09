export function queryListedPosts() {
  return queryCollection('content')
    .where('type', '=', 'post')
    .where('archived', '=', false)
}
