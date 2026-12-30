// Makes the games of the next ten years, and fails when a day asks the same thing twice.

import { areAlike, questionsOn, ROUNDS } from '../src/daily.ts'
import { QUESTIONS } from '../src/questions.ts'

const DAYS = 3650
/** Games #1 and #2 were made before the rules. */
const FIRST = 3

const wrong: string[] = []
for (const key of ['id', 'text'] as const) {
  if (new Set(QUESTIONS.map((question) => question[key])).size < QUESTIONS.length) wrong.push(`Two questions have the same ${key}`)
}
const last = new Map<string, number>()
let rest = Infinity
for (let day = 1; day <= DAYS; day++) {
  const game = questionsOn(day)
  if (new Set(game).size !== ROUNDS) wrong.push(`Game #${day} does not have ${ROUNDS} different questions`)
  if (day >= FIRST) {
    game.forEach((a, index) => {
      for (const b of game.slice(index + 1)) if (areAlike(a, b)) wrong.push(`Game #${day}: "${a.text}" and "${b.text}"`)
    })
  }
  for (const { id } of game) {
    rest = Math.min(rest, day - (last.get(id) ?? -Infinity))
    last.set(id, day)
  }
}
if (last.size < QUESTIONS.length) wrong.push(`${QUESTIONS.length - last.size} questions never come`)
console.log(wrong.join('\n') || `${DAYS} games without a repeat. A question comes back after ${rest} days or more.`)
if (wrong.length) process.exit(1)
