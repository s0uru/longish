import { QUESTIONS } from './questions.ts'
import type { Question } from './questions.ts'

export const ROUNDS = 10
const DAY = 864e5
/** The day of game number 1. */
const FIRST_DAY = Date.UTC(2026, 11, 29) / DAY
/** A day has no more questions of one kind than this. */
const SAME_KIND = 2
/** How far a question may move between two rounds through the list, as a part of the list. */
const MIX = 0.3

/** The number of today's game. It changes at midnight on the clock of the player. */
export function today(): number {
  const now = new Date()
  return Math.max(1, Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY - FIRST_DAY + 1)
}

export function untilTomorrow(): number {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
}

/** So many days use up the whole list. */
const CYCLE = Math.floor(QUESTIONS.length / ROUNDS)
const cycles = new Map<number, Question[][]>()

/** The same questions for everyone on that day. They come back only after most of the others. */
export function questionsOn(day: number): Question[] {
  const cycle = Math.floor((day - 1) / CYCLE)
  if (!cycles.has(cycle)) cycles.set(cycle, makeCycle(cycle))
  return cycles.get(cycle)![(day - 1) % CYCLE]
}

function makeCycle(cycle: number): Question[][] {
  // Every kind is spread evenly over the whole list. The places are the same each time, except for a little mixing.
  const kinds = [...new Set(QUESTIONS.map(({ kind }) => kind))].map((kind) => QUESTIONS.filter((question) => question.kind === kind))
  const [base, random] = [seeded(1), seeded(cycle + 2)]
  const line = kinds.flatMap((questions) => {
    const start = base()
    return shuffle(questions, base).map((question, index) => ({ question, at: (index + start) / questions.length + random() * MIX }))
  })
  line.sort((a, b) => a.at - b.at)
  const left = line.map(({ question }) => question)
  return Array.from({ length: CYCLE }, () => {
    const day: Question[] = []
    while (day.length < ROUNDS) {
      const next = left.findIndex(({ kind }) => day.filter((other) => other.kind === kind).length < SAME_KIND)
      day.push(...left.splice(Math.max(0, next), 1))
    }
    return shuffle(day, random)
  })
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Random numbers that are the same on every computer (mulberry32). */
export function seeded(seed: number): () => number {
  let state = Math.imul(seed, 0x9e3779b9)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 2 ** 32
  }
}
