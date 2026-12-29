import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Answer } from './Round'
import { PanelCat } from './PanelCat'
import type { Finished } from './Round'
import { today, untilTomorrow } from './daily'
import type { Question } from './questions'
import type { Stats } from './record'
import { say, sayAnswer } from './say'
import { MOST } from './score'
import { share, shareText } from './share'
import { stage } from './stage'
import { HUES, themeOf } from './theme'

const SHARE_TEXT = { idle: 'Share your score', shared: 'Share your score', copied: 'Copied!', failed: 'Could not copy' }

type ResultsProps = {
  before: Finished | null
  day: number
  questions: Question[]
  guesses: number[]
  points: number[]
  stats: Stats
  onNewDay: () => void
  onReplay: () => void
}

export function Results({ before, day, questions, guesses, points, stats, onNewDay, onReplay }: ResultsProps) {
  const [shared, setShared] = useState<keyof typeof SHARE_TEXT>('idle')

  useEffect(() => {
    stage.theme = 'time'
  }, [])

  return (
    <main className="results">
      {before && (
        <div className="calendar last" style={{ '--hue': before.hue } as CSSProperties} aria-hidden="true">
          <header />
          <div className="pad">
            <div className="page answer torn">
              <Answer {...before} />
            </div>
          </div>
        </div>
      )}
      <header>
        <PanelCat />
        <h1 className="score">
          {points.reduce((a, b) => a + b, 0)} <small>of {points.length * MOST}</small>
        </h1>
        <p className="small">
          Game #{day} · Streak {stats.streak} · Played {stats.played} · Best {stats.best}
        </p>
        <button type="button" className="go" onClick={async () => setShared(await share(shareText(day, points)))}>
          <span aria-live="polite">{SHARE_TEXT[shared]}</span>
        </button>
        <Next day={day} onNewDay={onNewDay} onReplay={onReplay} />
      </header>
      {/* All pages of the day, side by side on the wall */}
      <ol>
        {questions.map((question, index) => (
          <li key={question.id} style={{ '--hue': HUES[themeOf(question.kind)] } as CSSProperties}>
            <h2>{question.text}</h2>
            <strong>{sayAnswer(question)}</strong>
            <span>You said {say(guesses[index])}</span>
            <span className="more">
              {question.articles.map((article, i) => (
                <a key={article} href={`https://en.wikipedia.org/wiki/${encodeURIComponent(article.replaceAll(' ', '_'))}`} title={article} target="_blank" rel="noreferrer">
                  Wikipedia{question.articles.length > 1 && ` ${i + 1}`}
                </a>
              ))}
            </span>
            <b className="stamp">+{points[index]}</b>
          </li>
        ))}
      </ol>
    </main>
  )
}

/** Counts down to the next questions, then lets the player start them. */
function Next({ day, onNewDay, onReplay }: Pick<ResultsProps, 'day' | 'onNewDay' | 'onReplay'>) {
  const [left, setLeft] = useState(untilTomorrow)

  useEffect(() => {
    const timer = setInterval(() => setLeft(untilTomorrow()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (today() !== day) {
    return (
      <button type="button" className="plain" onClick={onNewDay}>
        Play today's questions
      </button>
    )
  }
  const seconds = Math.floor(left / 1000)
  const time = [seconds / 3600, (seconds / 60) % 60, seconds % 60]
    .map((part) => String(Math.floor(part)).padStart(2, '0'))
    .join(':')
  return (
    <p className="small">
      Next questions in <time>{time}</time>
      {/* Only on the own computer, for trying changes: players get one game a day */}
      {import.meta.env.DEV && (
        <button type="button" className="plain" onClick={onReplay}>
          Play again (test)
        </button>
      )}
    </p>
  )
}
