import type { CSSProperties, ReactNode } from 'react'
import { ROUNDS } from './daily'
import { PanelCat } from './PanelCat'
import type { Sheet } from './sheet'
import { HUES } from './theme'
import type { Theme } from './theme'

type CalendarProps = { title: ReactNode; day: number; theme: Theme; points?: number[]; now?: number; children: ReactNode }

/** The tear-off calendar: a red board with the question, and the pages under it. */
export function Calendar({ title, day, theme, points, now, children }: CalendarProps) {
  return (
    <div className="calendar" style={{ '--hue': HUES[theme] } as CSSProperties}>
      <header>
        <PanelCat />
        <p className="top">
          <b>Longish</b> <span>#{day}</span>
        </p>
        {points && (
          <p className="marks" aria-label={`Question ${now! + 1} of ${ROUNDS}`}>
            {Array.from({ length: ROUNDS }, (_, i) => (
              <i key={i} className={i === now ? 'now' : ''}>
                {points[i]}
              </i>
            ))}
          </p>
        )}
        {title}
      </header>
      <div className="pad">{children}</div>
    </div>
  )
}

/** The large print on a page. Long numbers are smaller, so that they fit. */
export function Print({ sheet: { number, unit, rest } }: { sheet: Sheet }) {
  return (
    <>
      <span className={`number ${number.length > 6 ? 'tiny' : number.length > 4 ? 'short' : ''}`}>{number}</span>
      <span className="unit">{unit}</span>
      {rest && <span className="rest">{rest}</span>}
    </>
  )
}
