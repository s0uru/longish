import type { Question } from './questions.ts'
import { sayAnswer } from './say.ts'

/** What is printed on one page of the calendar: a large number, its unit, and what is left over. */
export type Sheet = { number: string; unit: string; rest?: string }

const LONG: Record<string, string> = { s: 'second', min: 'minute', h: 'hour', ms: 'millisecond' }
const plural = (unit: string, number: string) => (number === '1' ? unit : `${unit}s`)

/** The page with the right answer: "15 years 1 month" becomes 15, years, and 1 month. */
export function answerSheet(question: Question): Sheet {
  const [, number, unit, rest] = sayAnswer(question).match(/^([\d.,]+) (\S+) ?(.*)$/)!
  return {
    number,
    unit: plural(LONG[unit] ?? unit.replace(/s$/, ''), number),
    rest: rest && (rest.startsWith('(') ? rest.slice(1, -1) : `and ${rest}`),
  }
}

/** The pages that are torn off on the way to the answer. They all have the unit of the answer, so only the number changes. */
export function sheetsBetween(guess: number, real: number, answer: Sheet): Sheet[] {
  const last = Number(answer.number.replaceAll(',', ''))
  // A very wrong guess starts nearer, because nobody can read numbers with ten digits
  const first = Math.max(last / 30, Math.min(last * 30, (guess / real) * last))
  const numbers = [0.45, 0.75, 0.92].map((part) => Math.round(first * (last / first) ** part))
  return [...new Set(numbers)]
    .filter((number) => number > 0 && number !== Math.round(last))
    .map((number) => {
      const text = number.toLocaleString('en-US')
      return { number: text, unit: plural(answer.unit.replace(/s$/, ''), text) }
    })
}
