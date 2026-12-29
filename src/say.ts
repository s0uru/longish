import { UNITS } from './questions.ts'

const number = (value: number, digits = 0) => value.toLocaleString('en-US', { maximumFractionDigits: digits })
const count = (value: number, unit: string, digits = 0) => {
  const text = number(value, digits)
  return `${text} ${unit}${text === '1' ? '' : 's'}`
}

/** Two units, like 5 min 55 s. The second one is left out when it is 0. */
function two(value: number, size: number, big: string, small: string, parts: number): string {
  const all = Math.round((value / size) * parts)
  const rest = all % parts
  return `${number(Math.floor(all / parts))} ${big}${rest ? ` ${rest} ${small}` : ''}`
}

function years(value: number): string {
  if (value >= 1e9) return `${number(value / 1e9, 2)} billion years`
  if (value >= 1e6) return `${number(value / 1e6, 1)} million years`
  if (value >= 150) return count(value, 'year')
  const months = Math.round(value * 12)
  return [count(Math.floor(months / 12), 'year'), ...(months % 12 ? [count(months % 12, 'month')] : [])].join(' ')
}

/** A time in words, with the units that fit it. */
export function say(time: number): string {
  if (time < 0.9995) return `${number(time * 1000, time < 0.01 ? 1 : 0)} ms`
  if (time < 99.5) return count(time, 'second', 2)
  if (time < UNITS.hours) return two(time, UNITS.min, 'min', 's', 60)
  if (time < 3 * UNITS.days) return two(time, UNITS.hours, 'h', 'min', 60)
  if (time < 100 * UNITS.days) return count(time / UNITS.days, 'day', time < 10 * UNITS.days ? 1 : 0)
  if (time < 1.95 * UNITS.years) return `${count(time / UNITS.months, 'month', 1)} (${count(time / UNITS.days, 'day')})`
  return years(time / UNITS.years)
}

/** The answer in the units of the list, because nobody counts the nine months of a cow in years. */
export function sayAnswer({ time, written }: { time: number; written: string }): string {
  const [size, unit] = written.split(' ')
  if (unit === 'days' || unit === 'months') return count(Number(size), unit.slice(0, -1), 1)
  return say(time)
}
