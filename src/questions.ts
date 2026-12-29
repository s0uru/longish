import { HISTORY } from './list-1.ts'
import { WORLD } from './list-2.ts'
import { PEOPLE } from './list-3.ts'

export type Question = {
  id: string
  /** What the question is about. A day has no more than two questions of one kind. */
  kind: string
  text: string
  /** The answer, in seconds. */
  time: number
  /** The answer as it is written in the list: a time, or two dates. */
  written: string
  /** The pages of Wikipedia with the answer. */
  articles: string[]
}

export const UNITS = {
  ms: 0.001,
  s: 1,
  min: 60,
  hours: 3600,
  days: 86400,
  months: (86400 * 365.2425) / 12,
  years: 86400 * 365.2425,
}

/** A date as [year, month, day]. The month and the day are 0 when nobody knows them. */
export function partsOf(date: string): number[] {
  const [, year, month, day] = /^(-?\d+)(?:-(\d+))?(?:-(\d+))?$/.exec(date)!
  return [Number(year), Number(month ?? 0), Number(day ?? 0)]
}

function daysTo(date: string): number {
  const [year, month, day] = partsOf(date)
  const time = new Date(0)
  // There was no year 0, so the year -44 is the 43rd one before the year 0 of JavaScript
  time.setUTCFullYear(year < 0 ? year + 1 : year, Math.max(0, month - 1), day || 1)
  return time.getTime() / 864e5
}

function timeOf(written: string): number {
  if (written.includes('/')) {
    const [from, to] = written.split('/')
    return (daysTo(to) - daysTo(from)) * UNITS.days
  }
  const [size, unit] = written.split(' ')
  return Number(size) * UNITS[unit as keyof typeof UNITS]
}

/** Puts the text into the question. An addition like ", used in hospitals" gets its second comma. */
const ask = (form: string, about: string) => form.replace('{}', about.includes(', ') && form.includes('{} ') ? `${about},` : about)

export const QUESTIONS: Question[] = [HISTORY, WORLD, PEOPLE].flatMap((list) => {
  let kind = ''
  let form = ''
  return list
    .trim()
    .split('\n')
    .flatMap((line): Question[] => {
      const parts = line.split(' | ')
      if (line.startsWith('# ')) {
        kind = parts[0].slice(2)
        form = parts[1]
        return []
      }
      const [about, written, articles] = parts
      return [{ id: `${kind} ${about}`, kind, text: ask(form, about), time: timeOf(written), written, articles: articles.split(', ').map((name) => name.replaceAll('~', ',')) }]
    })
})
