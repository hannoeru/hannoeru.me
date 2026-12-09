import dayjs from 'dayjs'

export function formatDate(d: string | Date) {
  return dayjs(d).format('YYYY.MM.DD')
}
