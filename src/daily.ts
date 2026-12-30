import { QUESTIONS } from './questions.ts'
import type { Question } from './questions.ts'

export const ROUNDS = 10
const DAY = 864e5
/** The day of game number 1. */
const FIRST_DAY = Date.UTC(2026, 11, 29) / DAY

/** The number of today's game. It changes at midnight on the clock of the player. */
export function today(): number {
  const now = new Date()
  return Math.max(1, Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY - FIRST_DAY + 1)
}

export function untilTomorrow(): number {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
}

/** The first games, from before the rules below. They stay as they were played. */
const FIRST_GAMES = [
  [
    'reign Benedict XVI the pope',
    'light from the Sun to Jupiter',
    'life Alexander the Great',
    'trip did Nellie Bly need to go around the world in 1889',
    'song Smells Like Teen Spirit',
    'event the Qin dynasty, the first of the Chinese Empire',
    'mission the flight of John Glenn around the Earth',
    'nature did the longest known lightning flash last, in 2020',
    'film Bambi',
    'sport did the longest rally of the first Dakar last, from Paris to Dakar',
  ],
  [
    'life Elvis Presley',
    'mission the flight of the Rutan Voyager around the world without a stop',
    'law a year on the calendar of Islam',
    'event World War II',
    'life Marie Curie',
    'song Billie Jean',
    'event the marriage of Charles and Diana',
    'pregnant a sperm whale',
    'show Breaking Bad',
    'pregnant a killer whale',
  ],
].map((ids) => ids.map((id) => QUESTIONS.find((question) => question.id === id)!))

/** The names and years in a question and its pages. */
const namesIn = ({ id, kind, articles }: Question) =>
  new Set([id.slice(kind.length), ...articles].join(' ').match(/\p{Lu}[\p{L}\d]{2,}|\d{4}/gu))
const names = new Map(QUESTIONS.map((question) => [question, namesIn(question)]))

/** Two questions that ask the same thing, or are about the same thing, never come on one day. */
export function areAlike(a: Question, b: Question): boolean {
  return a.kind === b.kind || a.articles.some((page) => b.articles.includes(page)) || [...names.get(a)!].some((name) => names.get(b)!.has(name))
}

const games = [...FIRST_GAMES]
/** The next questions. The ones that were asked go to the end. */
let line: Question[] | undefined

/** The same questions for everyone on that day. They come back only after most of the others. */
export function questionsOn(day: number): Question[] {
  line ??= [...makeLine().filter((question) => !FIRST_GAMES.flat().includes(question)), ...FIRST_GAMES.flat()]
  while (games.length < day) {
    const game: Question[] = []
    for (const question of line) {
      if (game.length < ROUNDS && !game.some((other) => areAlike(question, other))) game.push(question)
    }
    line = [...line.filter((question) => !game.includes(question)), ...game]
    games.push(shuffle(game, seeded(games.length + 2)))
  }
  return games[day - 1]
}

/** Every kind is spread evenly over the whole line. */
function makeLine(): Question[] {
  const random = seeded(1)
  const kinds = [...new Set(QUESTIONS.map(({ kind }) => kind))].map((kind) => QUESTIONS.filter((question) => question.kind === kind))
  const places = kinds.flatMap((questions) => {
    const start = random()
    return shuffle(questions, random).map((question, index) => ({ question, at: (index + start) / questions.length }))
  })
  return places.sort((a, b) => a.at - b.at).map(({ question }) => question)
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
