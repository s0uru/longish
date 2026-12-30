import { questionsOn, ROUNDS } from './daily'
import { QUESTIONS } from './questions'
import type { Question } from './questions'

export type Stats = { played: number; best: number; streak: number; lastDay: number }

const GAME = 'longish:today'
const STATS = 'longish:stats'

export const isDone = (guesses: number[]) => guesses.length === ROUNDS

export type Game = { questions: Question[]; guesses: number[] }

/** A game that has begun keeps its questions, even when an update of the page changes the list. */
export function loadGame(day: number): Game {
  const fresh = { questions: questionsOn(day), guesses: [] }
  const saved = load<{ day: number; guesses: number[]; ids?: string[] }>(GAME)
  if (saved?.day !== day) return fresh
  // Games #1 and #2 were saved without the questions
  if (!saved.ids) return day <= 2 ? { ...fresh, guesses: saved.guesses } : fresh
  const questions = saved.ids.flatMap((id) => QUESTIONS.find((question) => question.id === id) ?? [])
  return new Set(questions).size === ROUNDS ? { questions, guesses: saved.guesses } : fresh
}

export function saveGame(day: number, { questions, guesses }: Game) {
  save(GAME, { day, guesses, ids: questions.map(({ id }) => id) })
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
