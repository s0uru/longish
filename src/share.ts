import { MOST } from './score'

/** One sign per question, without giving away the answers. */
export function shareText(day: number, points: number[]): string {
  const signs = points.map((got) => (got >= 80 ? '🟩' : got >= 50 ? '🟨' : got >= 20 ? '🟧' : '🟥')).join('')
  const lines = [`Longish #${day}: ${points.reduce((a, b) => a + b, 0)}/${points.length * MOST} ⏳`, signs]
  if (!import.meta.env.DEV) lines.push(location.origin + location.pathname)
  return lines.join('\n')
}

/** Opens the share sheet on phones and copies the text on computers. */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (matchMedia('(pointer: coarse)').matches && navigator.share) {
    try {
      await navigator.share({ text })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'shared'
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
