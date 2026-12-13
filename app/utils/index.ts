export const isClient = typeof window !== 'undefined'

export function countLabel(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}
