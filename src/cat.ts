// The brown tabby cat that lives in Guesscii, Hundredish, Heavyish and Longish. This file is
// the same in all these games, so that it is always the same cat.
// Units: the cat lies on y = 0, its body is about 170 wide around x = 20, and its head is on the left.

type Pen = CanvasRenderingContext2D
type Hair = [x: number, y: number, long: number, turn: number]

const DARK = '#38210f'
const BROWN = '#8c6038'
const LIGHT = '#bd9468'
const GINGER = '#b56c34'
const WHITE = '#fbf1e2'
const LINE = '#24140a'

/** One round of what the cat does on its own, in seconds. */
const ROUND = 60

const BODY = new Path2D('M-64 0C-74-34-54-60-22-66C22-78 76-72 99-42C113-22 109-2 92 0Z')
const HEAD = new Path2D('M0-28C16-29 29-21 34-5C38 8 31 17 21 22C13 29 7 32 0 32C-7 32-13 29-21 22C-31 17-38 8-34-5C-29-21-16-29 0-28Z')
const EAR = new Path2D('M-14 10C-13-6-4-24 9-35Q14-37 15-30C18-16 17-2 13 14Z')
const EAR_INSIDE = new Path2D('M-6 6C-5-6 1-18 9-27C12-15 12-4 9 10Z')
/** The dark stripes of the fur: along the back, down the side and around the thigh. */
const STRIPES = new Path2D(
  'M-44-62Q20-82 88-54M-34-62Q-42-44-34-24M-14-67Q-22-46-12-22M6-70Q0-48 10-28M26-71Q22-54 30-40M46-69Q46-58 54-50M66-64Q72-56 84-50M58-34Q76-44 94-30M56-20Q76-30 100-16',
)
/** The crown, the two stripes above the eyes, and the ones on the cheeks. */
const FACE_STRIPES = new Path2D('M-11-27Q-13-19-10-12M11-27Q13-19 10-12M-4-27L-3-17M4-27L3-17M-33-2Q-27-3-23 0M33-2Q27-3 23 0M-32 9Q-25 6-18 9M32 9Q25 6 18 9')

function hairs(count: number, seed: number, x: number, y: number, w: number, h: number): Hair[] {
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: count }, () => [x + random() * w, y + random() * h, 5 + random() * 8, 0.5 + random() * 0.9])
}

const BODY_HAIRS = [hairs(150, 11, -70, -74, 180, 74), hairs(150, 29, -70, -74, 180, 74)]
const HEAD_HAIRS = [hairs(50, 43, -34, -28, 68, 42), hairs(50, 61, -34, -28, 68, 42)]

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value))
/** Goes from 0 to 1 at the start, and back to 0 at the end. */
const during = (now: number, start: number, end: number, fade: number) => smooth((now - start) / fade) * smooth((end - now) / fade)

function oval(g: Pen, x: number, y: number, a: number, b: number, fill: string | CanvasGradient, turn = 0) {
  g.fillStyle = fill
  g.beginPath()
  g.ellipse(x, y, a, b, turn, 0, 7)
  g.fill()
}

function stroke(g: Pen, path: string | Path2D, color: string, thick: number) {
  g.strokeStyle = color
  g.lineWidth = thick
  g.stroke(typeof path === 'string' ? new Path2D(path) : path)
}

function shade(g: Pen, y0: number, y1: number, ...colors: string[]) {
  const gradient = g.createLinearGradient(0, y0, 0, y1)
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color))
  return gradient
}

/** Fur that lies from the head to the tail on the body, and away from the nose on the head. */
function comb(g: Pen, all: Hair[], color: string, head: boolean) {
  g.beginPath()
  for (const [x, y, long, turn] of all) {
    const angle = head ? Math.atan2(y - 14, x) + (turn - 0.95) * 0.5 : turn
    const size = head ? long * 0.6 : long
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size)
  }
  g.strokeStyle = color
  g.lineWidth = 1.1
  g.stroke()
}

/** What the cat does at a moment. All numbers go from 0 to 1, but look goes from -1 to 1. */
function poseAt(t: number, alert: number) {
  const now = t % ROUND
  // It sleeps, wakes up, yawns, looks around, washes its paw, looks around again and gets sleepy
  const up = during(now, 20, 54, 2.5)
  const yawn = during(now, 22.6, 26, 0.8) * (1 - alert)
  const wash = during(now, 33, 39.5, 0.9) * (1 - alert)
  const sleepy = during(now, 47, 60, 3)
  const blink = 1 - during(t % 4.3, 4, 4.3, 0.14)
  const slowBlink = 1 - during(now, 29.5, 31.5, 0.7)
  const own = smooth((now - 20.5) / 1.5) * smooth((53.5 - now) / 2) * (1 - 0.55 * sleepy) * slowBlink
  return {
    up: Math.max(up * (1 - 0.35 * sleepy), alert),
    eyes: Math.max(own * (1 - yawn) * (1 - 0.75 * wash), alert) * blink,
    look: Math.sin(t * 0.55) * Math.cos(t * 0.23) * up * (1 - wash) * (1 - alert * 0.6),
    yawn,
    wash,
  }
}

export function createCat() {
  /** How much it is woken up by the game, from 0 to 1. It follows slowly, so that the cat never jumps. */
  let alert = 0
  let before = 0

  function paintTail(g: Pen, t: number, drop: number) {
    const slow = Math.sin(t * 0.8) + 0.5 * Math.sin(t * 2.1)
    const wag = slow * (1 - alert) + 2.2 * Math.sin(t * 8) * alert
    const tail = new Path2D()
    tail.moveTo(88, -13)
    tail.bezierCurveTo(122, -20, 126, drop * 0.2, 119 + wag * 2, drop * 0.55)
    tail.quadraticCurveTo(114 + wag * 4, drop * 0.85, 124 + wag * 7, drop)
    stroke(g, tail, LINE, 20)
    stroke(g, tail, BROWN, 16)
    // Dark rings
    g.lineCap = 'butt'
    g.setLineDash([7, 11])
    stroke(g, tail, DARK, 16)
    g.setLineDash([])
    g.lineCap = 'round'
    oval(g, 124 + wag * 7, drop, 8, 9, DARK)
  }

  function paintBody(g: Pen, t: number) {
    g.save()
    g.scale(1, 1 + 0.022 * Math.sin(t * 1.6))
    g.fillStyle = shade(g, -74, 0, '#5f4026', BROWN, '#a97b4e', '#76502e')
    g.fill(BODY)
    g.save()
    g.clip(BODY)
    oval(g, 18, -8, 46, 13, '#b56c3466')
    comb(g, BODY_HAIRS[0], '#dcb88c70', false)
    stroke(g, STRIPES, '#38210fd0', 6)
    comb(g, BODY_HAIRS[1], '#38210f70', false)
    g.restore()
    // The thigh in front of the body
    stroke(g, 'M48-6C40-34 62-50 84-42', '#38210f99', 3)
    g.restore()
    oval(g, 62, -6, 24, 7, LIGHT)
    for (const x of [44, 51]) stroke(g, `M${x}-9V-2`, DARK, 1.8)
  }

  /** A front leg that lies on the floor, with bars around it. */
  function paintPaw(g: Pen, x: number) {
    oval(g, x + 7, -8, 23, 9, BROWN)
    for (const a of [4, 12, 20]) stroke(g, `M${x + a}-16Q${x + a - 4}-9 ${x + a}-2`, '#38210fd0', 3.4)
    oval(g, x - 8, -7, 13, 7.5, LIGHT)
    for (const a of [-14, -8]) stroke(g, `M${x + a}-8V-2`, DARK, 1.8)
  }

  function paintEye(g: Pen, x: number, open: number, look: number) {
    const side = Math.sign(x)
    g.save()
    g.translate(x, -3)
    g.rotate(side * -0.12)
    // The light fur around the eye, and the dark line from its corner to the nose
    oval(g, 0, 1, 13, 11, '#d6ad7cb0')
    stroke(g, `M${-side * 8} 4Q${-side * 9} 9 ${-side * 7} 12`, LINE, 2.4)
    if (open < 0.12) stroke(g, 'M-9-1Q0 7 9-1', LINE, 3.2)
    else {
      const high = 9 * open
      oval(g, 0, 0, 10.8, high + 2, LINE)
      const iris = g.createRadialGradient(0, 2, 1, 0, 0, 10)
      iris.addColorStop(0, '#d8f27a')
      iris.addColorStop(0.6, '#9ad63c')
      iris.addColorStop(1, '#5c9a24')
      oval(g, 0, 0, 9, high, iris)
      g.save()
      g.beginPath()
      g.ellipse(0, 0, 9, high, 0, 0, 7)
      g.clip()
      oval(g, look * 3, 0, 2.3 + alert * 2.6, 7.5, '#0c0805')
      oval(g, look * 3 - 2.8, -3.4, 2, 2, '#ffffff')
      g.restore()
    }
    g.restore()
  }

  function paintHead(g: Pen, t: number, { up, eyes, look, yawn, wash }: ReturnType<typeof poseAt>) {
    const breath = Math.sin(t * 1.6 - 0.4)
    const lick = Math.sin(t * 7) * wash
    g.save()
    g.translate(-72 + look * 4 + 4 * wash, -33 - 17 * up - breath * (1 - up) + 9 * wash + lick * 2.5 - 3 * yawn)
    g.rotate(-0.1 * (1 - up) + look * 0.06 + 0.16 * wash - 0.12 * yawn)
    // The ears turn to the sides when it yawns, and sometimes one of them moves in its sleep
    const twitch = during(t % 7.3, 6.7, 7.3, 0.12) * Math.sin(t * 40) * 0.16
    for (const side of [-1, 1]) {
      g.save()
      g.translate(side * 21 + look * 2, -20)
      g.scale(side * 0.95, 0.86)
      g.rotate(0.12 + 0.3 * yawn - 0.1 * alert + (side > 0 ? twitch : 0))
      g.fillStyle = '#664529'
      g.fill(EAR)
      stroke(g, EAR, '#38210fb0', 1.6)
      g.fillStyle = '#c98a70'
      g.fill(EAR_INSIDE)
      stroke(g, 'M-3 8Q0-4 6-12M2 9Q4 0 9-6', '#e8cfae', 1.8)
      g.restore()
    }
    g.fillStyle = shade(g, -28, 32, '#4f341d', '#86592f', '#a87a4a', '#b58c60')
    g.fill(HEAD)
    g.save()
    g.clip(HEAD)
    comb(g, HEAD_HAIRS[0], '#e0b07a99', true)
    oval(g, look * 2, -29, 22, 10, '#38210fc0')
    comb(g, HEAD_HAIRS[1], '#38210f99', true)
    g.translate(look * 3, 0)
    stroke(g, FACE_STRIPES, DARK, 3.6)
    g.restore()

    g.translate(look * 5, 0)
    for (const x of [-15, 15]) paintEye(g, x, eyes, look)
    // The ginger bridge of the nose, and the white mouth and chin
    g.fillStyle = shade(g, -8, 14, '#94602f', GINGER)
    g.fill(new Path2D('M-4-8Q0-10 4-8L8 12Q0 15-8 12Z'))
    if (yawn > 0.05) {
      oval(g, 0, 24 + 5 * yawn, 11, 5 + 9 * yawn, WHITE)
      oval(g, 0, 22 + 5 * yawn, 8.5, 1 + 10 * yawn, '#5a1a1c')
      oval(g, 0, 25 + 9 * yawn, 5.5, 5 * yawn, '#f08a8c')
      if (yawn > 0.5) for (const a of [-5.5, 5.5]) stroke(g, `M${a} 20V${20 + 5 * yawn}`, '#ffffff', 2)
    } else oval(g, 0, 26, 10, 6, WHITE)
    oval(g, -8, 19, 11, 7.5, WHITE)
    oval(g, 8, 19, 11, 7.5, WHITE)
    if (yawn <= 0.05) stroke(g, 'M0 16V21Q-3 25-9 23M0 21Q3 25 9 23', '#5a3626', 1.8)
    g.fillStyle = LINE
    g.fill(new Path2D('M-7 10Q0 7 7 10Q5 17 0 18Q-5 17-7 10Z'))
    g.fillStyle = '#c4604a'
    g.fill(new Path2D('M-5 10.5Q0 9 5 10.5Q3 15 0 16Q-3 15-5 10.5Z'))
    if (wash > 0.5) oval(g, 3, 27 + lick * 3, 4.5, 6, '#f08a8c')
    for (const side of [-1, 1]) for (const [a, b] of [[-3, 6], [1, 15], [5, 25]]) {
      stroke(g, `M${side * 13} ${18 + a * 0.6}Q${side * 34} ${13 + a} ${side * 54} ${10 + b}`, '#fffaf0c8', 1.3)
    }
    g.restore()
  }

  /** The paw that it washes, from the floor up to its mouth. */
  function paintWashing(g: Pen, t: number, wash: number) {
    if (wash < 0.02) return
    const x = -66 + 2 * Math.sin(t * 7) * wash
    const y = -8 - 17 * wash
    stroke(g, `M-34-14Q-44-4 ${x + 4} ${y + 2}`, LINE, 19)
    stroke(g, `M-34-14Q-44-4 ${x + 4} ${y + 2}`, BROWN, 16)
    stroke(g, `M-46-15Q-44-8-48 1M-55-19Q-53-11-57-4`, DARK, 3.4)
    oval(g, x, y, 10, 10, LIGHT)
    for (const a of [-3.5, 3]) stroke(g, `M${x + a} ${y - 8}V${y - 3}`, DARK, 1.8)
  }

  function paintDreams(g: Pen, t: number, power: number) {
    if (power < 0.02) return
    for (const delay of [0, 0.5]) {
      const way = (t * 0.22 + delay) % 1
      const size = 8 + way * 9
      g.globalAlpha = Math.sin(way * Math.PI) * power
      stroke(g, `M${-112 - way * 24} ${-54 - way * 34}h${size}l${-size} ${size}h${size}`, '#d8e8ff', 3)
    }
    g.globalAlpha = 1
  }

  /**
   * Paints the cat around the current origin. The game wakes it up with awake, and drop is how far
   * down its tail hangs. When t stands still, the cat does too.
   */
  function paint(g: Pen, t: number, awake: boolean, drop: number) {
    const passed = clamp(t - before)
    before = t
    alert = passed ? alert + (Number(awake) - alert) * (1 - Math.exp(-passed * 9)) : Number(awake)
    const pose = poseAt(t, alert)
    g.save()
    g.lineCap = 'round'
    g.lineJoin = 'round'
    paintTail(g, t, drop)
    oval(g, 16, 0, 98, 5, '#0006')
    paintBody(g, t)
    // The neck and the light chest, which are seen when the head is up
    g.fillStyle = shade(g, -60, 0, '#6e4a2a', BROWN, LIGHT)
    g.fill(new Path2D(`M-96 0C-104-20-100 ${-26 - 14 * pose.up}-88 ${-34 - 16 * pose.up}L-46-58C-30-40-32-14-38 0Z`))
    for (const y of [-14, -24]) stroke(g, `M-94 ${y}Q-72 ${y + 11}-46 ${y - 2}`, '#38210f90', 3)
    paintPaw(g, -86)
    if (pose.wash < 0.02) paintPaw(g, -52)
    paintHead(g, t, pose)
    paintWashing(g, t, pose.wash)
    paintDreams(g, t, 1 - smooth(pose.up * 3))
    g.restore()
  }

  return { paint }
}
