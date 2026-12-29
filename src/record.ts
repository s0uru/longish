import { ROUNDS } from './daily'

export type Stats = { played: number; best: number; streak: number; lastDay: number }

const GAME = 'longish:today'
const STATS = 'longish:stats'

export const isDone = (guesses: number[]) => guesses.length === ROUNDS

export function loadGuesses(day: number): number[] {
  const saved = load<{ day: number; guesses: number[] }>(GAME)
  return saved?.day === day ? saved.guesses : []
}

export function saveGuesses(day: number, guesses: number[]) {
  save(GAME, { day, guesses })
}

/** The streak is over when a whole day was skipped. */
export function loadStats(day: number): Stats {
  const stats = load<Stats>(STATS) ?? { played: 0, best: 0, streak: 0, lastDay: -1 }
  return stats.lastDay >= day - 1 ? stats : { ...stats, streak: 0 }
}

export function countGame(day: number, score: number): Stats {
  const stats = loadStats(day)
  if (stats.lastDay === day) return stats
  const next = {
    played: stats.played + 1,
    best: Math.max(stats.best, score),
    streak: stats.streak + 1,
    lastDay: day,
  }
  save(STATS, next)
  return next
}

function load<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Without storage the game lasts until the page is closed
  }
}
