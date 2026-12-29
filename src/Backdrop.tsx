import { useEffect, useRef, useState } from 'react'
import { createPrinter } from './printer'
import { createScenery } from './scenery'

const FRAME_INTERVAL = 1000 / 40
const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** What moves behind the whole page, made of characters. */
export function Backdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Without WebGL the painting is shown as it is
  const [plain, setPlain] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current!
    const printer = plain ? null : createPrinter(canvas)
    if (!printer && !plain) {
      setPlain(true)
      return
    }
    const scenery = createScenery()
    const context = plain ? canvas.getContext('2d') : null
    let size = ''
    let request = 0
    let last = 0
    const loop = (now: number) => {
      request = requestAnimationFrame(loop)
      if (now - last < FRAME_INTERVAL - 2) return
      last = now
      const width = document.documentElement.clientWidth
      const next = [width, innerHeight, devicePixelRatio].join()
      if (next !== size) {
        size = next
        const scale = Math.max(1, Math.min(2, devicePixelRatio))
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(innerHeight * scale)
        scenery.resize(width, innerHeight, width < 700 ? 1.5 : 1)
        printer?.resize(scale)
      }
      scenery.paint(now, calm.matches)
      if (printer) printer.print(scenery.canvas)
      else context?.drawImage(scenery.canvas, 0, 0, canvas.width, canvas.height)
    }
    request = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(request)
  }, [plain])

  return <canvas key={String(plain)} ref={canvasRef} className="backdrop" aria-hidden="true" />
}
