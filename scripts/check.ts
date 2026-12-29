// Looks for every answer in its pages of Wikipedia, and prints the questions where it is not found.
// That does not always mean a mistake: some pages write the time in another way.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { partsOf, QUESTIONS } from '../src/questions.ts'
import type { Question } from '../src/questions.ts'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const UNIT_WORDS: Record<string, string> = {
  ms: 'ms|milli', s: 's\\b|sec|"|″', min: 'min', hours: 'h\\b|hour|hr', days: 'd\\b|day', months: 'month', years: 'y\\b|yr|year|Ma\\b',
}

const API = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&redirects&prop=revisions&rvprop=content&rvslots=main&titles='
type Answer = { query: { normalized?: Move[]; redirects?: Move[]; pages: { title: string; missing?: boolean; revisions?: { slots: { main: { content: string } } }[] }[] } }
type Move = { from: string; to: string }

/** The pages that were loaded before. Delete the file to load them again. */
const CACHE = join(tmpdir(), 'longish-pages.json')
const pause = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000))

async function load(titles: string[]): Promise<Map<string, string>> {
  const pages = new Map<string, string>(existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : [])
  const left = titles.filter((title) => !pages.has(title))
  // One request after the other, because Wikipedia asks for that
  while (left.length) {
    const group = left.slice(0, 40)
    const response = await fetch(API + encodeURIComponent(group.join('|')), { headers: { 'User-Agent': 'longish-check/1.0' } })
    if (!response.ok) {
      const seconds = Number(response.headers.get('retry-after')) || 20
      console.log(`Wikipedia says ${response.status}, waiting ${seconds} s`)
      await pause(seconds)
      continue
    }
    const { query } = (await response.json()) as Answer
    const found = new Map(query.pages.map((page) => [page.title, page.revisions?.[0].slots.main.content]))
    let got = 0
    for (const title of group) {
      const normal = query.normalized?.find(({ from }) => from === title)?.to ?? title
      const last = query.redirects?.find(({ from }) => from === normal)?.to ?? normal
      const missing = query.pages.some((page) => page.title === last && page.missing)
      const text = found.get(last)
      // Long pages do not all fit into one answer. The rest is asked for again.
      if (text === undefined && !missing) continue
      pages.set(title, text ?? '')
      left.splice(left.indexOf(title), 1)
      got++
    }
    if (!got) throw new Error(`Nothing came for ${group.join(', ')}`)
    writeFileSync(CACHE, JSON.stringify([...pages]))
    await pause(1.5)
  }
  return pages
}

function hasDate(text: string, date: string): boolean {
  const [year, month, day] = partsOf(date)
  const written = `${Math.abs(year)}`
  if (!month) return new RegExp(`\\b${written}\\b`).test(text)
  const name = MONTHS[month - 1]
  if (!day) return new RegExp(`${name}[^\\n]{0,40}\\b${written}\\b|${written}\\|0?${month}\\b`).test(text)
  const near = `(${name.slice(0, 3)}[a-z]*\\.?(&nbsp;| )0?${day}\\b|\\b0?${day}(–\\d+)?(st|nd|rd|th)?(&nbsp;| )(of )?${name.slice(0, 3)})`
  return new RegExp(`\\b${written}\\s*\\|\\s*0?${month}\\s*\\|\\s*0?${day}\\b|${written}-0?${month}-0?${day}\\b|${near}`).test(text) && text.includes(written)
}

function hasTime(text: string, written: string): boolean {
  const [size, unit] = written.split(' ')
  const value = Number(size)
  const ways = new Set([size, Math.round(value).toString(), value.toFixed(1), value.toLocaleString('en-US')])
  if (value >= 1e6) for (const part of [1e6, 1e9]) ways.add(String(Number((value / part).toPrecision(5))))
  const words = value >= 1e6 ? 'million|billion|Ma|Ga|e6|e9|×' : UNIT_WORDS[unit]
  for (const way of ways) if (new RegExp(`(?<![\\d.,])${way.replaceAll('.', '\\.')}(?![\\d])[^\\n]{0,25}?(${words})`, 'i').test(text)) return true
  // Minutes and seconds, or hours and minutes, as in 5:55
  const small = unit === 'hours' || unit === 'min' ? Math.round(value * (unit === 'hours' ? 60 : 1)) : unit === 's' ? Math.floor(value) : 0
  const [big, rest] = [Math.floor(small / 60), small % 60]
  const pair = `\\b0?${big}(:|\\s*\\|\\s*|(&nbsp;| |-)?(h|min|m)[a-z]*\\.?,?(&nbsp;| )?(and )?)0?${rest}(?!\\d)`
  return small > 60 && new RegExp(pair, 'i').test(text)
}

function missing({ written, articles }: Question, pages: Map<string, string>): string[] {
  const empty = articles.filter((title) => !pages.get(title)).map((title) => `no page "${title}"`)
  const text = articles.map((title) => pages.get(title)).join('\n')
  const wrong = written.includes('/') ? written.split('/').filter((date) => !hasDate(text, date)) : hasTime(text, written) ? [] : [written]
  return [...empty, ...wrong]
}

const pages = await load([...new Set(QUESTIONS.flatMap(({ articles }) => articles))])
let bad = 0
for (const question of QUESTIONS) {
  const parts = missing(question, pages)
  if (!parts.length) continue
  bad++
  console.log(`${question.id} | ${question.written} | not found: ${parts.join(', ')}`)
}
console.log(`${QUESTIONS.length - bad} of ${QUESTIONS.length} found`)
