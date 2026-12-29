// The way of drawing with characters comes from Guesscii, Hundredish, Heavyish and Farish.

/** The size of one character, in pixels of the page. The sharp screens of phones can show finer ones. */
export const cellNow = () => (innerWidth < 700 && devicePixelRatio >= 2 ? [1.5, 2] : [2, 3])
/** From the lightest to the densest character. */
const SHADES = [0, 0.35, 0.6, 0.85, 1]

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 result;
uniform sampler2D scene, glyphs;
uniform vec2 size, cell;
uniform float scale;

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / scale, all = size / scale;
  vec2 at = floor(p / cell), inside = fract(p / cell);
  // The mean of the whole character, so that thin things do not blink while they move
  vec3 color = vec3(0);
  for (int i = 0; i < 6; i++) color += texture(scene, (at + vec2(float(i & 1) + .5, float(i >> 1) + .5) / vec2(2, 3)) * cell / all).rgb;
  color /= 6.;
  vec3 soft = vec3(0);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.4, r = sqrt(float(i) + .5) * 5.5;
    soft += texture(scene, (p + vec2(cos(a), sin(a)) * r) / all).rgb;
  }
  soft /= 12.;
  float b = max(color.r, max(color.g, color.b));
  float pick = floor(clamp(pow(b, .7) * 1.12, 0., .999) * ${SHADES.length}.);
  float ink = texture(glyphs, vec2((pick + inside.x) / ${SHADES.length}., inside.y)).r;
  result = vec4(color * (.5 + .6 * ink) + soft * soft * .16, 1);
}`

function drawGlyphs(scale: number, cell: number[]): HTMLCanvasElement {
  const [width, height] = cell.map((side) => Math.round(side * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width * SHADES.length
  canvas.height = height
  const context = canvas.getContext('2d')!
  // The squares are painted by hand, because fonts blur characters this small
  SHADES.forEach((light, shade) => {
    context.fillStyle = `rgb(${light * 165} 0 0)`
    context.fillRect(shade * width, 0, width, height)
    context.fillStyle = `rgb(${light * 255} 0 0)`
    context.fillRect(shade * width, 0, width - 1, height - 1)
  })
  return canvas
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)!)
  gl.useProgram(program)
  return program
}

/** Shows a painting as characters. Gives back null when the browser cannot do it. */
export function createPrinter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false })
  if (!gl) return null
  const program = createProgram(gl)
  const at = (name: string) => gl.getUniformLocation(program, name)
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    const filter = unit ? gl.NEAREST : gl.LINEAR
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  gl.uniform1i(at('scene'), 0)
  gl.uniform1i(at('glyphs'), 1)
  return {
    resize(scale: number) {
      const cell = cellNow()
      gl.uniform2f(at('cell'), cell[0], cell[1])
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at('size'), canvas.width, canvas.height)
      gl.uniform1f(at('scale'), scale)
      gl.activeTexture(gl.TEXTURE1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawGlyphs(scale, cell))
    },
    print(painting: HTMLCanvasElement) {
      gl.activeTexture(gl.TEXTURE0)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, painting)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
