/** What a question is about. It decides the color of the page and what moves behind it. */
export type Theme = 'space' | 'nature' | 'history' | 'stage' | 'travel' | 'time'

const KINDS: Record<string, Theme> = {
  space: 'space', light: 'space', atom: 'space', mission: 'space',
  pregnant: 'nature', hatch: 'nature', nature: 'nature',
  event: 'history', state: 'history', reign: 'history', life: 'history', build: 'history',
  film: 'stage', song: 'stage', show: 'stage', work: 'stage',
  sport: 'travel', trip: 'travel',
}

export const themeOf = (kind: string): Theme => KINDS[kind] ?? 'time'

/** The hue of the pages. The other colors are mixed from it in index.css. */
export const HUES: Record<Theme, number> = { space: 275, nature: 155, history: 40, stage: 350, travel: 240, time: 305 }
