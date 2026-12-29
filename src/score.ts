export const MOST = 100

/** 100 points within 3%, about 90 when 10% off, about 32 when twice as long or half as long. */
export function pointsFor(guess: number, real: number): number {
  const off = Math.abs(Math.log(guess / real))
  return Math.round(MOST * Math.exp(-1.7 * Math.max(0, off - 0.03)))
}

export function verdict(guess: number, real: number): string {
  const ratio = Math.max(guess / real, real / guess)
  const way = guess > real ? 'long' : 'short'
  if (ratio < 1.005) return 'Spot on!'
  if (ratio < 1.95) return `${Math.max(1, Math.round(Math.abs(guess / real - 1) * 100))}% too ${way}`
  if (ratio >= 1e6) return `Millions of times too ${way}`
  return `${ratio.toLocaleString('en-US', { maximumFractionDigits: ratio < 10 ? 1 : 0 })} times too ${way}`
}
