import { useEffect, useRef } from 'react'
import { createCat } from './cat'
import { cellNow } from './printer'
import { stage } from './stage'

const FRAME_INTERVAL = 1000 / 40
const calm = matchMedia('(prefers-reduced-motion: reduce)')
/** The part of the painting that is shown, in the units of cat.ts. The cat lies on y = 0. */
const [LEFT, TOP, WIDTH, HEIGHT] = [-160, -120, 306, 180]

/** The cat that lies on the upper edge of a panel. Its paws and its tail hang over the edge. */
export function PanelCat() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const context = canvas.getContext('2d')!
    // One pixel of this painting is one character, just as large as those of the background
    const painting = document.createElement('canvas')
    const g = painting.getContext('2d')!
    const cat = createCat()
    let size = ''
    let request = 0
    let last = 0
    const loop = (now: number) => {
      request = requestAnimationFrame(loop)
      if (now - last < FRAME_INTERVAL - 2) return
      last = now
      const scale = Math.max(1, Math.min(2, devicePixelRatio))
      const [w, h] = cellNow().map((side) => Math.round(side * scale))
      const next = [canvas.clientWidth, canvas.clientHeight, w, h].join()
      if (next !== size) {
        size = next
        painting.width = Math.round((canvas.clientWidth * scale) / w)
        painting.height = Math.round((canvas.clientHeight * scale) / h)
        canvas.width = painting.width * w
        canvas.height = painting.height * h
      }
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, painting.width, painting.height)
      g.scale(painting.width / WIDTH, painting.height / HEIGHT)
      g.translate(-LEFT, -TOP)
      cat.paint(g, calm.matches ? 27 : now / 1000, now < stage.cheer, 46)

      context.globalCompositeOperation = 'copy'
      context.imageSmoothingEnabled = false
      context.drawImage(painting, 0, 0, canvas.width, canvas.height)
      // The dark gaps between the characters
      context.globalCompositeOperation = 'source-atop'
      context.fillStyle = '#0003'
      for (let x = w - 1; x < canvas.width; x += w) context.fillRect(x, 0, 1, canvas.height)
      for (let y = h - 1; y < canvas.height; y += h) context.fillRect(0, y, canvas.width, 1)
    }
    request = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(request)
  }, [])

  return <canvas ref={canvasRef} className="cat" aria-hidden="true" />
}
