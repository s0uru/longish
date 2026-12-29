import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { Calendar, Print } from './Calendar'
import { ROUNDS } from './daily'
import { UNITS } from './questions'
import type { Question } from './questions'
import { sayAnswer } from './say'
import { pointsFor, verdict } from './score'
import { answerSheet, sheetsBetween } from './sheet'
import type { Sheet } from './sheet'
import { stage } from './stage'
import { HUES, themeOf } from './theme'

const still = matchMedia('(prefers-reduced-motion: reduce)')
const touch = matchMedia('(pointer: coarse)')
const CHOICES: [string, number][] = [
  ['seconds', UNITS.s], ['minutes', UNITS.min], ['hours', UNITS.hours], ['days', UNITS.days], ['months', UNITS.months], ['years', UNITS.years],
]
/** Nothing in the game is longer than this. */
const LONGEST = 1e6 * UNITS.years
/** How long each page stays before it is torn off, in milliseconds. The last ones stay longer. */
const STAYS = [120, 420, 520, 640]
/** How long a page falls. */
const FALL = 700

/** The page of a finished question. It falls down while the next question is already there. */
export type Finished = { sheet: Sheet; score: number; said: string; button: string; hue: number }

type RoundProps = { before: Finished | null; day: number; question: Question; index: number; points: number[]; onAnswer: (guess: number) => void; onNext: (page: Finished) => void }

export function Round({ before, day, question, index, points, onAnswer, onNext }: RoundProps) {
  const [text, setText] = useState('')
  const [unit, setUnit] = useState<string | null>(null)
  /** All pages from the guess to the answer, once it is locked in. */
  const [sheets, setSheets] = useState<Sheet[] | null>(null)
  /** The page that is on top now. */
  const [top, setTop] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const theme = themeOf(question.kind)
  const guess = Number(text) * (CHOICES.find(([name]) => name === unit)?.[1] ?? 0)
  const fits = guess > 0 && guess <= LONGEST
  const done = sheets !== null && top === sheets.length - 1
  const score = pointsFor(guess || 1, question.time)
  const said = `${Number(text).toLocaleString('en-US')} ${Number(text) === 1 ? unit?.slice(0, -1) : unit}`

  function lock(event: FormEvent) {
    event.preventDefault()
    if (sheets || !fits) return
    const answer = answerSheet(question)
    const next = [{ number: said.split(' ')[0], unit: said.split(' ')[1] }, ...sheetsBetween(guess, question.time, answer), answer]
    setSheets(next)
    if (still.matches) setTop(next.length - 1)
    onAnswer(guess)
  }

  useEffect(() => {
    stage.theme = theme
  }, [theme])

  // One page after the other is torn off, until the answer is on top
  useEffect(() => {
    if (!sheets) return
    if (top === sheets.length - 1) {
      if (score >= 50) stage.cheer = performance.now() + 4000
      return
    }
    const timer = setTimeout(() => setTop(top + 1), STAYS[top])
    return () => clearTimeout(timer)
  }, [sheets, top, score])

  const finished = done && {
    sheet: sheets[top],
    score,
    said: `You said ${said}. ${verdict(guess, question.time)}`,
    hue: HUES[theme],
    button: index + 1 < ROUNDS ? 'Next question' : 'See your score',
  }

  return (
    <main className="round">
      {/* The points of this question wait until the answer is seen */}
      <Calendar day={day} theme={theme} points={done ? points : points.slice(0, index)} now={index} title={<h1>{question.text}</h1>}>
        {before && !sheets && (
          <div className="page answer torn" style={{ '--hue': before.hue } as CSSProperties} aria-hidden="true">
            <Answer {...before} />
          </div>
        )}
        {!sheets && (
          <form className="page" onSubmit={lock}>
            <input
              ref={input}
              className={`number ${text.length > 6 ? 'tiny' : text.length > 4 ? 'short' : ''}`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              aria-label="Your guess, as a number"
              placeholder="?"
              // On phones the keyboard would cover the page
              autoFocus={!touch.matches}
              value={text}
              onChange={(event) => {
                const next = event.target.value.replace(',', '.').replace(/[^\d.]/g, '')
                if (/^\d{0,7}(\.\d{0,2})?$/.test(next) && next.length < 9) setText(next)
              }}
            />
            <fieldset>
              <legend className="sr">Unit</legend>
              {CHOICES.map(([name]) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={unit === name}
                  onClick={() => {
                    setUnit(name)
                    // Enter locks the guess in from there
                    if (!touch.matches) input.current?.focus()
                  }}
                >
                  {name}
                </button>
              ))}
            </fieldset>
            <button type="submit" className="go" disabled={!fits}>
              Lock in
            </button>
            <p className="small" role="status">
              {guess > LONGEST ? 'Too long! Nothing here is that old.' : text && !unit ? 'Now pick the unit.' : !text ? 'Write a number on the page.' : ''}
            </p>
          </form>
        )}
        {sheets?.map((sheet, i) => {
          const last = i === sheets.length - 1
          // The pages below the next one cannot be seen
          if (i > top + 1) return null
          return (
            <div key={i} className={`page${i < top ? ' torn' : ''}${last ? ' answer' : ''}`} style={{ zIndex: sheets.length - i, animationDuration: `${FALL}ms` }} aria-hidden={i !== top}>
              {last && finished ? (
                <>
                  <p className="sr" role="status">
                    {sayAnswer(question)}. {finished.said}
                  </p>
                  <Answer {...finished} onNext={() => onNext(finished)} />
                </>
              ) : (
                <Print sheet={sheet} />
              )}
            </div>
          )
        })}
      </Calendar>
    </main>
  )
}

/** The red print, the points and the button. Without onNext the page is only a picture. */
export function Answer({ sheet, score, said, button, onNext }: Finished & { onNext?: () => void }) {
  return (
    <>
      <Print sheet={sheet} />
      <p className="small">
        <b className="stamp">+{score}</b> {said}
      </p>
      {onNext ? (
        <button type="button" className="go" autoFocus onClick={onNext}>
          {button}
        </button>
      ) : (
        <span className="go">{button}</span>
      )}
    </>
  )
}
