import { useEffect, useState } from 'react'
import { Backdrop } from './Backdrop'
import { Calendar } from './Calendar'
import { ROUNDS, today } from './daily'
import { countGame, isDone, loadGame, loadStats, saveGame } from './record'
import { Results } from './Results'
import { Round } from './Round'
import type { Finished } from './Round'
import { pointsFor } from './score'
import { stage } from './stage'

type View = 'start' | 'results' | number

export default function App() {
  const [day, setDay] = useState(today)
  const [game, setGame] = useState(() => loadGame(day))
  const { questions, guesses } = game
  const [stats, setStats] = useState(() => loadStats(day))
  const [view, setView] = useState<View>(isDone(guesses) ? 'results' : 'start')
  /** The page that falls down in front of the next screen. */
  const [before, setBefore] = useState<Finished | null>(null)
  const points = guesses.map((guess, index) => pointsFor(guess, questions[index].time))

  function start() {
    // The page may have been open since yesterday
    const next = today()
    const saved = loadGame(next)
    setDay(next)
    setGame(saved)
    setStats(loadStats(next))
    setBefore(null)
    setView(isDone(saved.guesses) ? 'results' : saved.guesses.length)
  }

  function answer(guess: number) {
    const next = [...guesses, guess]
    setGame({ questions, guesses: next })
    saveGame(day, { questions, guesses: next })
    if (isDone(next)) setStats(countGame(day, next.reduce((sum, time, index) => sum + pointsFor(time, questions[index].time), 0)))
  }

  function replay() {
    saveGame(day, { questions, guesses: [] })
    start()
  }

  return (
    <div className="app">
      <Backdrop />
      {view === 'start' && <Start day={day} streak={stats.streak} begun={guesses.length > 0} onStart={start} />}
      {typeof view === 'number' && (
        <Round
          before={before}
          day={day}
          key={`${day} ${view}`}
          question={questions[view]}
          index={view}
          points={points}
          onAnswer={answer}
          onNext={(page) => {
            setBefore(page)
            setView(view + 1 < ROUNDS ? view + 1 : 'results')
          }}
        />
      )}
      {view === 'results' && (
        <Results before={before} day={day} questions={questions} guesses={guesses} points={points} stats={stats} onNewDay={start} onReplay={replay} />
      )}
    </div>
  )
}

function Start({ day, streak, begun, onStart }: { day: number; streak: number; begun: boolean; onStart: () => void }) {
  const [date] = useState(() => new Date())
  useEffect(() => {
    stage.theme = 'time'
  }, [])
  return (
    <main className="start">
      <Calendar day={day} theme="time" title={<h1>Longish</h1>}>
        <div className="page">
          <span className="unit">{date.toLocaleDateString('en-US', { month: 'long' })}</span>
          <span className="number">{date.getDate()}</span>
          <p>How long is an elephant pregnant? Guess ten new times every day.</p>
          <button type="button" className="go" onClick={onStart}>
            {begun ? 'Continue' : 'Play'} game #{day}
          </button>
          <p className="small">
            {streak > 0 ? `Your streak: ${streak} ${streak === 1 ? 'day' : 'days'}` : 'Everyone gets the same questions.'}
          </p>
        </div>
      </Calendar>
    </main>
  )
}
