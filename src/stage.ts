import type { Theme } from './theme.ts'

/** What the page tells the painted background. The background reads it before every frame. */
export const stage = {
  /** What moves behind the calendar. */
  theme: 'time' as Theme,
  /** The cat is awake until then, in milliseconds of performance.now(). */
  cheer: 0,
}
