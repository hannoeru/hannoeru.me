import type { MinimarkNode } from '@nuxt/content'

export interface Talk {
  id: string
  title: string
  href: string
  date: string
  details: string
  description: string
}

export interface TalkYear {
  id: string
  year: string
  talks: Talk[]
}

function text(node: MinimarkNode | undefined): string {
  if (node === undefined)
    return ''
  return typeof node === 'string' ? node : node.slice(2).map(child => text(child as MinimarkNode)).join('')
}

function element(node: MinimarkNode | undefined, tag: string) {
  if (typeof node !== 'string' && node?.[0] === tag)
    return node
  throw new Error(`talks.md: expected <${tag}>, found ${JSON.stringify(node)}`)
}

export function talkYears(nodes: MinimarkNode[]): TalkYear[] {
  const years: TalkYear[] = []
  for (let index = 0; index < nodes.length;) {
    const node = nodes[index]
    if (Array.isArray(node) && node[0] === 'h2') {
      years.push({ id: String(node[1].id), year: text(node), talks: [] })
      index += 1
      continue
    }
    const heading = element(node, 'h3')
    const link = element(heading[2] as MinimarkNode, 'a')
    const [date = '', ...details] = text(element(nodes[index + 1], 'p')).split(' · ')
    const year = years.at(-1)
    if (!year)
      throw new Error('talks.md: a talk comes before its year heading')
    year.talks.push({
      id: String(heading[1].id),
      title: text(link),
      href: String(link[1].href),
      date,
      details: details.join(' · '),
      description: text(element(nodes[index + 2], 'p')),
    })
    index += 3
  }
  return years
}
