// What moves behind the calendar. Each theme has its own picture, painted with plain shapes in pixels of the
// page, and printer.ts turns it into characters.

import { seeded } from './daily'
import { stage } from './stage'
import type { Theme } from './theme'

type Pen = CanvasRenderingContext2D
type Scene = (g: Pen, W: number, H: number, t: number) => void

/** How long one picture needs to turn into the next one, in seconds. */
const FADE = 0.9
const TURN = Math.PI * 2

const dot = (g: Pen, x: number, y: number, radius: number, fill: string, flat = 1) => {
  g.fillStyle = fill
  g.beginPath()
  g.ellipse(x, y, radius, radius * flat, 0, 0, 7)
  g.fill()
}

const box = (g: Pen, x: number, y: number, w: number, h: number, fill: string, radius = 0) => {
  g.fillStyle = fill
  g.beginPath()
  g.roundRect(x, y, w, h, radius)
  g.fill()
}

const area = (g: Pen, points: number[], fill: string) => {
  g.fillStyle = fill
  g.beginPath()
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
  g.fill()
}

const line = (g: Pen, path: string, color: string, width: number) => {
  g.strokeStyle = color
  g.lineWidth = width
  g.lineCap = 'round'
  g.stroke(new Path2D(path))
}

const sky = (g: Pen, W: number, H: number, ...colors: string[]) => {
  const gradient = g.createLinearGradient(0, 0, 0, H)
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color))
  g.fillStyle = gradient
  g.fillRect(0, 0, W, H)
}

const glow = (g: Pen, x: number, y: number, radius: number, color: string, power: number) => {
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = power
  const light = g.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(0.4, color + '55')
  light.addColorStop(1, color + '00')
  g.fillStyle = light
  g.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  g.restore()
}

/** Paints something at a place, in a size and turned. */
const put = (g: Pen, x: number, y: number, size: number, turn: number, paint: () => void) => {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.scale(size, size)
  paint()
  g.restore()
}

/** Goes from 0 to 1 again and again. */
const loop = (value: number) => ((value % 1) + 1) % 1

const random = seeded(17)
/** Places for everything that floats. */
const bits = Array.from({ length: 170 }, () => ({ x: random(), y: random(), size: random(), way: random() * TURN }))

/** The size of the larger things, which are smaller on phones. */
const scaleOf = (W: number, H: number) => Math.max(0.5, Math.min(1.25, W / 1300, H / 760))

const space: Scene = (g, W, H, t) => {
  const k = scaleOf(W, H)
  sky(g, W, H, '#0a0926', '#22164f', '#4d2f8a')
  glow(g, W * 0.2, H * 0.75, 420 * k, '#7a3fd0', 0.4)
  glow(g, W * 0.85, H * 0.2, 380 * k, '#2f6fd0', 0.35)
  for (const { x, y, size, way } of bits) {
    g.globalAlpha = 0.45 + 0.45 * Math.sin(t * (0.6 + size) + way)
    dot(g, loop(x + t * 0.0016 * (0.4 + size)) * W, y * H, 0.9 + size * 1.7, size > 0.8 ? '#ffe2b0' : '#e4eaff')
  }
  g.globalAlpha = 1
  // A planet with a ring, and its moon
  put(g, W * 0.1, H * 0.27, k, 0, () => {
    const moon = t * 0.35
    const paintMoon = () => dot(g, Math.cos(moon) * 128, Math.sin(moon) * 34 - 8, 11, '#d6dbea')
    /** One half of the ring, from one angle to the other. The far half is behind the planet. */
    const paintRing = (from: number, to: number) => {
      for (const [size, wide, color] of [[94, 11, '#f7d9a4'], [80, 5, '#c98f5c']] as const) {
        g.strokeStyle = color
        g.lineWidth = wide
        g.beginPath()
        g.ellipse(0, 2, size, size * 0.27, -0.22, from, to)
        g.stroke()
      }
    }
    if (Math.sin(moon) < 0) paintMoon()
    paintRing(Math.PI - 0.02, TURN + 0.02)
    dot(g, 0, 0, 56, '#e8935a')
    g.save()
    g.beginPath()
    g.arc(0, 0, 56, 0, 7)
    g.clip()
    for (const [y, h, color] of [[-34, 13, '#f2b27c'], [-6, 10, '#c96f3f'], [16, 16, '#f0a468']] as const) box(g, -60, y, 120, h, color)
    dot(g, 34, 26, 62, '#5a245066')
    g.restore()
    paintRing(0, Math.PI)
    if (Math.sin(moon) >= 0) paintMoon()
  })
  // The Earth rises in the corner
  put(g, W * 0.95, H * 0.88, k, 0, () => {
    glow(g, 0, 0, 230, '#5ab0ff', 0.45)
    dot(g, 0, 0, 140, '#2f7fc4')
    g.save()
    g.beginPath()
    g.arc(0, 0, 140, 0, 7)
    g.clip()
    for (let i = 0; i < 5; i++) {
      const x = loop(i / 5 + t * 0.006) * 420 - 210
      dot(g, x, Math.sin(i * 2.4) * 80, 44, '#57a868', 0.7)
      dot(g, x + 34, Math.sin(i * 2.4) * 80 + 28, 28, '#57a868', 0.9)
      dot(g, x - 60, Math.cos(i * 3) * 90, 38, '#eef6fa99', 0.22)
    }
    dot(g, 70, 70, 150, '#0a0f3a55')
    g.restore()
  })
  // The rocket
  const way = loop(t / 17)
  const [x, y] = [W * (way * 1.4 - 0.2), H * (0.98 - way * 0.95)]
  put(g, x, y, k * 0.95, Math.atan2(W * 1.4, H * 0.95), () => {
    for (let i = 0; i < 9; i++) {
      g.globalAlpha = 0.6 - i * 0.06
      dot(g, Math.sin(t * 7 + i) * 2, 34 + i * 11, 8 - i * 0.6, i < 3 ? '#ffd36a' : '#c9b8ff')
    }
    g.globalAlpha = 1
    area(g, [-12, 6, -24, 30, -10, 24], '#e2443a')
    area(g, [12, 6, 24, 30, 10, 24], '#e2443a')
    g.fillStyle = '#f4f1ea'
    g.fill(new Path2D('M0-44C18-24 16 8 11 27H-11C-16 8-18-24 0-44Z'))
    g.fillStyle = '#e2443a'
    g.fill(new Path2D('M0-44C8-36 12-27 13-20H-13C-12-27-8-36 0-44Z'))
    dot(g, 0, -4, 7, '#3f8fc4')
  })
}

const hills = (g: Pen, W: number, H: number, y: number, wave: number, high: number, shift: number, color: string) => {
  const points = [0, H]
  for (let x = 0; x <= W + 10; x += 10) points.push(x, y - (Math.sin((x + shift) / wave) + Math.sin((x + shift) / wave / 2.3 + 1) * 0.6) * high)
  area(g, [...points, W + 10, H], color)
}

function elephant(g: Pen, t: number, color: string) {
  const step = Math.sin(t * 2.2) * 5
  for (const [x, way] of [[-30, 1], [-14, -1], [12, -1], [26, 1]]) put(g, x, 2, 1, (step * way) / 60, () => box(g, -6, 0, 12, 32, color, 3))
  dot(g, -2, -5, 38, color, 0.68)
  dot(g, 36, -15, 18, color)
  line(g, `M50-12C${60 + step * 0.4} 0 ${54 + step} 16 ${62 + step} 24`, color, 9)
  line(g, `M-38-6C-46 0-42 8-46 ${13 + step * 0.4}`, color, 3)
  dot(g, 24, -14, 13, '#ffffff22', 1.2)
}

const nature: Scene = (g, W, H, t) => {
  const k = scaleOf(W, H)
  sky(g, W, H, '#0e6a5c', '#46a874', '#dbe88e')
  glow(g, W * 0.84, H * 0.3, 360 * k, '#fff0a0', 0.6)
  dot(g, W * 0.84, H * 0.3, 52 * k, '#fff3b8')
  hills(g, W, H, H * 0.72, 210 * k, 26 * k, t * 4, '#3f9a68')
  hills(g, W, H, H * 0.82, 160 * k, 20 * k, t * 8 + 300, '#2b7d55')
  // Trees go by with the hill in front
  hills(g, W, H, H * 0.93, 260 * k, 9 * k, 0, '#175c43')
  for (let i = 0; i < 9; i++) {
    const x = loop(i / 9 + bits[i].x * 0.06 - t * 0.0035) * (W + 260) - 130
    const size = k * (0.8 + bits[i].size * 0.6)
    put(g, x, H * 0.945, size, Math.sin(t * 0.8 + i) * 0.015, () => {
      box(g, -6, -74, 12, 80, '#5a3b26')
      for (const [a, b, r] of [[-24, -84, 26], [24, -86, 25], [0, -112, 32]]) dot(g, a, b, r, i % 2 ? '#2f8a50' : '#3d9c56')
      dot(g, -8, -120, 16, '#66b766')
    })
  }
  // A family of elephants walks home
  const walk = loop(t / 80) * (W + 460) - 200
  put(g, walk, H * 0.955, k * 1.15, 0, () => elephant(g, t, '#4b5b66'))
  put(g, walk - 112 * k, H * 0.972, k * 0.6, 0, () => elephant(g, t * 1.5, '#5c6d78'))
  bits.slice(0, 34).forEach(({ x, y, size, way }, i) => {
    const px = loop(x + t * 0.012 * (0.5 + size) + Math.sin(t * 0.5 + way) * 0.012) * (W + 40) - 20
    const py = loop(y + t * 0.02 * (0.5 + size)) * (H + 40) - 20
    put(g, px, py, k * (0.8 + size * 0.7), t * 0.7 + way, () => dot(g, 0, 0, 9, ['#f2c14e', '#8fd06a', '#e8875a'][i % 3], 0.45))
  })
}

/** Old buildings, 100 pixels wide and standing on y = 0. */
const BUILDINGS: ((g: Pen, color: string, light: string) => void)[] = [
  (g, color, light) => {
    area(g, [-88, 0, 0, -120, 88, 0], color)
    area(g, [0, -120, 88, 0, 26, 0], light)
  },
  (g, color, light) => {
    box(g, -46, -72, 92, 72, color)
    for (const x of [-58, 34]) {
      box(g, x, -110, 24, 110, color)
      for (const a of [0, 9, 18]) box(g, x + a, -118, 6, 10, color)
    }
    for (const x of [-46, -30, -14, 2, 18]) box(g, x, -80, 9, 10, color)
    box(g, -11, -34, 22, 34, light, 10)
    for (const x of [-49, 43]) box(g, x, -88, 6, 14, light)
  },
  (g, color, light) => {
    area(g, [-64, -74, 0, -104, 64, -74], color)
    box(g, -60, -74, 120, 9, color)
    for (let i = 0; i < 6; i++) box(g, -54 + i * 19.4, -65, 11, 57, i % 2 ? light : color)
    box(g, -66, -9, 132, 9, color)
  },
  (g, color, light) => {
    area(g, [-34, 0, -9, -78, -4, -172, 4, -172, 9, -78, 34, 0, 21, 0, 0, -44, -21, 0], color)
    box(g, -21, -52, 42, 6, light)
    box(g, -11, -96, 22, 5, light)
  },
]

const history: Scene = (g, W, H, t) => {
  const k = scaleOf(W, H)
  sky(g, W, H, '#4a1c3a', '#b8482f', '#ffb85a')
  glow(g, W * 0.16, H * 0.5, 460 * k, '#ffd070', 0.55)
  dot(g, W * 0.16, H * 0.5, 74 * k, '#ffe29a')
  bits.slice(0, 9).forEach(({ x, y, size }) => {
    const px = loop(x + t * 0.004) * (W + 300) - 150
    g.globalAlpha = 0.35
    dot(g, px, H * (0.08 + y * 0.4), (60 + size * 70) * k, '#ffd9a0', 0.13)
    dot(g, px + 40 * k, H * (0.1 + y * 0.4), (50 + size * 40) * k, '#ff9a70', 0.13)
  })
  g.globalAlpha = 1
  // Three rows of buildings go by, the near ones faster
  for (const [row, y, size, speed, color, light] of [[0, 0.84, 0.75, 0.003, '#a04436', '#c0604a'], [1, 0.92, 1.05, 0.006, '#74283a', '#983c44'], [2, 1, 1.45, 0.011, '#43182f', '#7a2e3c']] as const) {
    const count = Math.ceil(W / (330 * size * k)) + 1
    const long = count * 330 * size * k
    for (let i = 0; i < count; i++) {
      const x = loop(i / count - (t * speed * W) / long) * long - 150 * size * k
      put(g, x, H * y + 2, size * k, 0, () => BUILDINGS[(i * 3 + row) % 4](g, color, light))
    }
    box(g, 0, H * y, W, H, color)
  }
  for (let i = 0; i < 7; i++) {
    const size = Math.max(0.85, k)
    const x = loop(t / 46) * (W + 400) - 50 - i * 44 * size
    const flap = Math.sin(t * 3.2 + i) * 6
    put(g, x, H * (0.2 + Math.abs(i - 3) * 0.022) + Math.sin(t * 0.7 + i) * 6, size, 0, () => {
      // The wings are thick at the body, which is always there
      const tip = -4 - flap
      g.fillStyle = '#43182f'
      g.fill(new Path2D(`M-19 ${tip}Q-9 ${tip * 0.5 - 7} 0-3Q9 ${tip * 0.5 - 7} 19 ${tip}Q9 ${tip * 0.5 + 1} 0 5Q-9 ${tip * 0.5 + 1}-19 ${tip}Z`))
      dot(g, 0, 0, 5, '#43182f', 0.8)
    })
  }
}

const show: Scene = (g, W, H, t) => {
  const k = scaleOf(W, H)
  sky(g, W, H, '#240a42', '#7a1a72', '#e8527c')
  // The lights of a stage
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (const [i, color] of ['#ff7ac0', '#7a8aff', '#ffc86a', '#7ae0ff'].entries()) {
    const x = W * [0.06, 0.3, 0.7, 0.94][i]
    const lean = Math.sin(t * 0.45 + i * 1.7) * 0.32
    put(g, x, -20, 1, lean, () => {
      const beam = g.createLinearGradient(0, 0, 0, H * 1.1)
      beam.addColorStop(0, color + '66')
      beam.addColorStop(1, color + '00')
      g.fillStyle = beam
      g.beginPath()
      g.moveTo(-12, 0)
      g.lineTo(12, 0)
      g.lineTo(H * 0.24, H * 1.15)
      g.lineTo(-H * 0.24, H * 1.15)
      g.fill()
    })
  }
  g.restore()
  // The sound at the bottom
  const wide = 34 * k
  for (let i = 0; i * wide < W; i++) {
    const loud = (0.5 + 0.5 * Math.sin(t * 1.5 + i * 0.7)) * 0.55 + (0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.9)) * 0.45
    const high = H * (0.05 + 0.24 * loud * (0.55 + 0.45 * Math.abs(i * wide - W / 2) / (W / 2)))
    for (let y = 0; y < high; y += 15 * k) box(g, i * wide + 4 * k, H - y - 12 * k, wide - 8 * k, 11 * k, y > H * 0.19 ? '#ffe07a' : y > H * 0.1 ? '#ff9a6a' : '#ff5f9a', 2)
  }
  bits.slice(0, 20).forEach(({ x, y, size, way }, i) => {
    const up = loop(y + t * 0.022 * (0.6 + size))
    g.globalAlpha = Math.sin(up * Math.PI) * 0.9
    put(g, x * W + Math.sin(t * 0.8 + way) * 22, H * (1 - up), k * (0.7 + size * 0.8), Math.sin(t + way) * 0.2, () => {
      const color = ['#ffe07a', '#ffffff', '#9ae8ff'][i % 3]
      dot(g, -9, 14, 8, color, 0.75)
      if (i % 2) {
        line(g, 'M-2 13V-20L22-26V7', color, 4)
        line(g, 'M-2-13L22-19', color, 4)
        dot(g, 15, 8, 8, color, 0.75)
      } else line(g, 'M-2 13V-24C2-14 14-12 10 0', color, 4)
    })
  })
  g.globalAlpha = 1
}

const travel: Scene = (g, W, H, t) => {
  const k = scaleOf(W, H)
  sky(g, W, H, '#1f6fc0', '#64b8e8', '#fbeecb')
  glow(g, W * 0.12, H * 0.2, 300 * k, '#fff2b0', 0.7)
  dot(g, W * 0.12, H * 0.2, 46 * k, '#fff6c8')
  bits.slice(0, 9).forEach(({ x, y, size }) => {
    const px = loop(x + t * 0.005 * (0.5 + size)) * (W + 360) - 180
    const s = k * (0.7 + size * 0.8)
    for (const [a, b, r] of [[-52, 8, 24], [-20, -8, 34], [18, -3, 30], [52, 9, 20]]) dot(g, px + a * s, H * (0.06 + y * 0.5) + b * s, r * s, '#ffffffd0', 0.8)
  })
  // Hot air balloons
  for (const [i, [x, colors]] of ([[0.09, ['#e2443a', '#ffd36a']], [0.9, ['#6a4fc0', '#ffffff']], [0.76, ['#2f9a6a', '#ffe07a']], [0.24, ['#f08a34', '#fff0d0']]] as [number, string[]][]).entries()) {
    const y = H * (1.2 - loop(t / 70 + i * 0.29) * 1.45)
    put(g, x * W + Math.sin(t * 0.3 + i * 2) * 26, y, k * [1.35, 1.1, 0.7, 0.6][i], Math.sin(t * 0.5 + i) * 0.04, () => {
      line(g, 'M-24 40L-9 74M24 40L9 74', '#6a4a30', 2)
      box(g, -11, 72, 22, 16, '#8a5a30', 3)
      const shape = new Path2D('M0 56C-14 44-50 22-50-12A50 50 0 0 1 50-12C50 22 14 44 0 56Z')
      g.fillStyle = colors[0]
      g.fill(shape)
      g.save()
      g.clip(shape)
      for (const a of [-34, 0, 34]) box(g, a - 8, -70, 16, 140, colors[1])
      g.restore()
    })
  }
  // The sea, with a boat
  const sea = (row: number) => (x: number) => H * (0.86 + row * 0.045) + Math.sin(x / (52 * k) + t * (0.7 + row * 0.25) + row * 2) * 6 * k
  const water = (row: number, color: string) => {
    const points = [0, H]
    for (let x = 0; x <= W + 8; x += 8) points.push(x, sea(row)(x))
    area(g, [...points, W + 8, H], color)
  }
  water(0, '#4aa4d4')
  const x = loop(t / 95 + 0.1) * (W + 300) - 150
  put(g, x, sea(0)(x) + 6 * k, k * 1.25, Math.cos(x / (52 * k) + t * 0.7) * 0.07, () => {
    area(g, [-46, -10, 46, -10, 32, 12, -32, 12], '#8a3f2c')
    box(g, -2, -92, 4, 84, '#5a3424')
    area(g, [5, -90, 5, -18, 48, -18], '#ffffff')
    area(g, [-5, -76, -5, -18, -36, -18], '#ffd9a0')
    area(g, [2, -92, 20, -86, 2, -80], '#e2443a')
  })
  water(1, '#2f86c0')
  water(2, '#1f69a6')
}

function gear(g: Pen, r: number, color: string, hole: string) {
  const teeth = Math.round(r / 7)
  g.fillStyle = color
  g.beginPath()
  for (let i = 0; i < teeth * 4; i++) {
    const far = i % 4 < 2 ? r : r * 0.85
    const angle = (i / (teeth * 4)) * TURN
    g.lineTo(Math.cos(angle) * far, Math.sin(angle) * far)
  }
  g.fill()
  for (let i = 0; i < 6; i++) dot(g, Math.cos((i / 6) * TURN) * r * 0.52, Math.sin((i / 6) * TURN) * r * 0.52, r * 0.16, hole)
  dot(g, 0, 0, r * 0.15, hole)
}

const time: Scene = (g, W, H, t) => {
  const k = scaleOf(W, H)
  sky(g, W, H, '#1c1450', '#5a34a4', '#ec8cb8')
  glow(g, W * 0.86, H * 0.22, 380 * k, '#ff9ad0', 0.4)
  for (const { x, y, size, way } of bits.slice(0, 70)) {
    g.globalAlpha = (0.4 + 0.4 * Math.sin(t * (0.5 + size) + way)) * (1 - y * 0.8)
    dot(g, x * W, y * H * 0.8, 0.9 + size * 1.5, '#ffffff')
  }
  g.globalAlpha = 1
  // Large gears turn each other in the corners
  for (const [x, y, r, way, color] of [[0.02, 0.9, 170, 1, '#3f2388'], [0.155, 0.985, 92, -1.85, '#5c36a8'], [0.99, 0.12, 150, -1, '#38207c'], [0.875, 0.015, 80, 1.9, '#5230a0']] as const) {
    put(g, x * W, y * H, k, t * 0.12 * way, () => gear(g, r, color, '#2a1866'))
  }
  // The pages of old calendars fly by
  bits.slice(0, 22).forEach(({ x, y, size, way }, i) => {
    const px = loop(x + t * 0.009 * (0.5 + size)) * (W + 140) - 70
    const py = loop(y - t * 0.012 * (0.5 + size) + Math.sin(t * 0.4 + way) * 0.012) * (H + 140) - 70
    put(g, px, py, k * (0.55 + size * 0.75), Math.sin(t * 0.5 + way) * 0.5, () => {
      // They turn over while they fly
      g.scale(Math.max(0.12, Math.abs(Math.cos(t * 0.55 + way))), 1)
      box(g, -23, -27, 46, 54, '#fff6ff', 6)
      box(g, -23, -27, 46, 14, ['#ff6a8a', '#ffb84a', '#5ac8e0', '#8a6af0'][i % 4], 4)
      g.fillStyle = '#3a2470'
      g.font = "38px 'VT323', monospace"
      g.textAlign = 'center'
      g.fillText(String(((i * 7) % 31) + 1), 0, 20)
    })
  })
}

const SCENES: Record<Theme, Scene> = { space, nature, history, stage: show, travel, time }

export function createScenery() {
  const canvas = document.createElement('canvas')
  const g = canvas.getContext('2d')!
  let W = 0
  let H = 0
  let detail = 1
  let theme = stage.theme
  let before = theme
  let changed = -Infinity

  function resize(width: number, height: number, sharp: number) {
    W = width
    H = height
    detail = sharp
    canvas.width = Math.round(width * detail)
    canvas.height = Math.round(height * detail)
  }

  /** Paints one frame. Nothing moves when calm. */
  function paint(now: number, calm: boolean) {
    const t = calm ? 27 : now / 1000
    if (stage.theme !== theme) {
      before = theme
      theme = stage.theme
      changed = now
    }
    g.setTransform(detail, 0, 0, detail, 0, 0)
    SCENES[theme](g, W, H, t)
    const fade = calm ? 1 : (now - changed) / 1000 / FADE
    if (fade < 1) {
      // The old picture goes up like a page, and the new one is under it
      const up = fade * fade * (3 - 2 * fade)
      g.save()
      g.beginPath()
      g.rect(0, 0, W, H * (1 - up))
      g.clip()
      g.translate(0, -H * up * 0.25)
      SCENES[before](g, W, H, t)
      g.restore()
    }
  }

  return { canvas, resize, paint }
}
