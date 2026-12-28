import * as T from 'three'
import {
  group,
  box,
  cyl,
  ball,
  panel,
  rod,
  canvas,
  bake,
  texture,
  unlit,
  solid,
  shiny,
  bright,
  shadow,
  glowMat,
  white,
  dark,
  mesh,
} from './art.js'
import { TAU, random, pick } from './roads.js'
const rubber = 0x171519,
  chrome = 0xc7c9bd,
  glass = 0x233841,
  paint = 0x00864e,
  yellow = 0xffb514
function decal(w, h, draw, luminous = false) {
  const t = canvas(w, h, (c, w, h) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    draw(c, w, h)
  })
  return (luminous ? unlit : texture)(t, { transparent: true, depthWrite: false })
}
function wheel(o, x, y, z, r, width, rich) {
  const pivot = group(o, x, y, z)
  cyl(pivot, 0, 0, 0, r, width, rubber, solid, rich ? 28 : 10).rotation.z = Math.PI / 2
  cyl(pivot, 0, 0, 0, r * 0.65, width + 0.012, 0x696561, shiny, 14).rotation.z = Math.PI / 2
  cyl(pivot, 0, 0, 0, r * 0.39, width + 0.02, dark, shiny).rotation.z = Math.PI / 2
  if (rich) {
    for (const s of [-1, 1]) {
      const ring = new T.TorusGeometry(r * 0.83, r * 0.165, 8, 32)
      mesh(pivot, ring, width * 0.32 * s, 0, 0, 0x201e20).rotation.y = Math.PI / 2
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6
        ball(
          pivot,
          s * (width * 0.5 + 0.014),
          r * 0.47 * Math.sin(a),
          r * 0.47 * Math.cos(a),
          0.014,
          0.018,
          0.018,
          chrome,
          shiny,
        )
      }
    }
  }
}
function bodyShell(o, levels, color) {
  const pos = [],
    uv = [],
    idx = [],
    n = 32
  levels.forEach(([y, w, d, z], k) => {
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n
      const pow = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.36)
      pos.push(pow(Math.sin(a)) * w, y, z + pow(Math.cos(a)) * d)
      uv.push(i / n, k / levels.length)
      let b = k * n + i,
        c = k * n + ((i + 1) % n)
      if (k) idx.push(b - n, c - n, b, b, c - n, c)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  mesh(o, g, 0, 0, 0, color, shiny)
}
export function makeAuto(hero = false) {
  const root = group(),
    o = group(root),
    green = hero ? paint : pick([0x067344, 0x03633b, 0x252631])
  shadow(o, 0, 0.01, 3.3, 4.9, 0.054)
  shadow(o, 0, 0.84, 2.8, 2.97, 0.062)
  if (hero) {
    shadow(o, 0, 0.7, 2.39, 2.4, 0.074)
    for (const s of [-1, 1]) shadow(o, s * 0.619, 0.953, 0.64, 1.11, 0.08)
  }
  box(o, 0, 0.318, 0.04, 1.32, 0.18, 2.32, dark, solid, hero ? 0.08 : 0)
  box(o, 0, 0.6, 0.72, 1.47, 0.69, 1.12, green, shiny, hero ? 0.1 : 0)
  box(o, 0, 0.975, 0.77, 1.49, 0.125, 1.06, green, shiny, hero ? 0.055 : 0)
  box(o, 0, 0.64, -0.93, 1.33, 0.8, 0.55, green, shiny, hero ? 0.18 : 0)
  box(o, 0, 0.85, -1.13, 1.29, 0.34, 0.31, yellow, shiny, hero ? 0.11 : 0)
  box(o, 0, 1.337, -1.0, 1.245, 0.67, 0.048, glass, shiny).rotation.x = 0.22
  box(o, 0, 0.56, -0.14, 0.87, 0.26, 0.58, 0x362e29, solid, hero ? 0.04 : 0)
  box(o, 0, 0.81, -0.02, 0.82, 0.46, 0.12, 0x372e25, solid, hero ? 0.05 : 0)
  box(o, 0, 0.636, 0.587, 1.27, 0.19, 0.6, 0x512c23)
  box(o, 0, 0.87, 0.972, 1.34, 0.47, 0.2, 0x382a25)
  const roofColor = hero ? 0xffbd05 : 0xf4ae20
  if (hero) {
    bodyShell(
      o,
      [
        [1.004, 0.75, 0.294, 1.023],
        [1.14, 0.758, 0.287, 1.036],
        [1.54, 0.737, 0.274, 1.031],
        [1.74, 0.712, 0.249, 1.014],
        [1.835, 0.647, 0.229, 0.965],
      ],
      roofColor,
    )
    bodyShell(
      o,
      [
        [1.662, 0.739, 1.138, 0.119],
        [1.712, 0.762, 1.152, 0.118],
        [1.803, 0.729, 1.117, 0.121],
        [1.872, 0.62, 1.058, 0.117],
        [1.902, 0.499, 0.92, 0.119],
        [1.923, 0.25, 0.57, 0.139],
        [1.926, 0, 0, 0.12],
      ],
      roofColor,
    )
    // Stitched edging and the recessed rear glass
    for (const [w, h, z, y, c] of [
      [1.018, 0.456, 1.291, 1.406, 0xbf7416],
      [0.987, 0.437, 1.301, 1.406, 0x282421],
      [0.908, 0.369, 1.312, 1.408, 0x080e13],
    ]) {
      box(o, 0, y, z, w, h, 0.055, c, solid, 0.026)
    }
    panel(
      o,
      0,
      1.408,
      1.342,
      0.887,
      0.35,
      decal(512, 208, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#15202b')
        g.addColorStop(0.62, '#736757')
        g.addColorStop(1, '#231f24')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#231c18'
        c.beginPath()
        c.arc(257, 103, 49, 0, TAU)
        c.fill()
        c.fillStyle = '#27272b'
        c.beginPath()
        c.ellipse(256, 211, 114, 74, 0, 0, TAU)
        c.fill()
        c.fillStyle = '#f1d5b528'
        for (let i of [0, 82, 341]) {
          c.beginPath()
          c.moveTo(i, 0)
          c.lineTo(i + 42, 0)
          c.lineTo(i + 158, h)
          c.lineTo(i + 111, h)
          c.fill()
        }
        for (let y = 18; y < h; y += 26) {
          c.fillStyle = '#080e1a66'
          c.fillRect(0, y, w, 2)
        }
      }),
    )
    for (const s of [-1, 1]) {
      rod(o, [s * 0.63, 1.035, 1.29], [s * 0.596, 1.68, 1.242], 0.012, 0xc47c0a)
      rod(o, [s * 0.728, 1.14, 0.773], [s * 0.695, 1.72, 0.752], 0.024, 0x653a11)
      rod(o, [s * 0.73, 1.69, -0.983], [s * 0.733, 1.69, 1.109], 0.022, 0x312721)
      rod(o, [s * 0.734, 1.65, -0.951], [s * 0.747, 1.65, 1.061], 0.012, chrome)
      rod(o, [s * 0.668, 0.83, -0.968], [s * 1.14, 1.301, -0.923], 0.022, 0x24222a)
      box(o, s * 1.14, 1.33, -0.92, 0.183, 0.23, 0.085, rubber, shiny, 0.042)
      box(o, s * 1.14, 1.33, -0.88, 0.15, 0.199, 0.014, 0xabb9bf, shiny, 0.007)
      box(o, s * 0.749, 0.58, 0.708, 0.019, 0.061, 1.002, yellow, shiny)
      box(o, s * 0.637, 0.235, 1.113, 0.203, 0.366, 0.036, 0x211e21, solid, 0.018)
      box(o, s * 0.645, 0.134, 1.139, 0.156, 0.028, 0.014, 0xa89e8c)
      box(o, s * 0.727, 0.362, 0.77, 0.081, 0.204, 0.69, 0x191f21, solid, 0.04)
    }
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.095
      ball(o, a, 1.065, 1.331 - 0.08 * a * a, 0.012, 0.012, 0.01, 0x966119)
    }
    box(o, 0, 1.013, 1.29, 1.46, 0.052, 0.112, 0x191d1c, solid, 0.022)
    box(o, 0, 0.963, 1.297, 1.423, 0.023, 0.05, chrome, shiny, 0.011)
    box(o, 0, 0.698, 1.286, 1.018, 0.421, 0.062, 0x00623f, shiny, 0.031)
    box(o, 0, 0.692, 1.301, 0.971, 0.373, 0.045, 0x068854, shiny, 0.022)
    panel(
      o,
      0,
      0.751,
      1.328,
      0.955,
      0.265,
      decal(768, 196, (c, w, h) => {
        c.fillStyle = '#fff5cf'
        c.shadowColor = '#073f28'
        c.shadowBlur = 2
        c.shadowOffsetY = 6
        c.font = '700 145px Hindi'
        c.fillText('भोपाल', 384, 123)
        for (let s of [1, -1]) {
          c.save()
          c.translate(384, 90)
          c.scale(s, 1)
          for (let i = 0; i < 3; i++) {
            c.fillStyle = ['#ffce37', '#fff8c2', '#ffb132'][i]
            c.beginPath()
            c.moveTo(207, 4 + i * 21)
            c.lineTo(357 - i * 30, -32 + i * 30)
            c.lineTo(335 - i * 30, -9 + i * 30)
            c.lineTo(207, 13 + i * 21)
            c.fill()
          }
          c.restore()
        }
      }),
    )
    for (let s of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        box(o, s * 0.381, 0.572 - j * 0.043, 1.323, 0.169, 0.019, 0.025, 0x112927, solid, 0.008)
      box(o, s * 0.605, 0.695, 1.267, 0.186, 0.391, 0.098, 0x171b1b, solid, 0.041)
      box(o, s * 0.605, 0.788, 1.314, 0.139, 0.111, 0.031, 0xff8610, shiny, 0.014)
      box(o, s * 0.605, 0.586, 1.317, 0.131, 0.057, 0.018, 0xffe6bc, shiny, 0.008)
      box(o, s * 0.605, 0.681, 1.309, 0.144, 0.119, 0.021, 0xde170c, bright, 0.009)
      box(o, s * 0.605, 0.492, 1.29, 0.128, 0.028, 0.023, 0xfabb27, bright)
      for (let j = 0; j < 4; j++) box(o, s * 0.605, 0.644 + j * 0.024, 1.322, 0.128, 0.006, 0.006, 0x9e180b)
    }
    box(o, 0, 0.492, 1.33, 0.465, 0.165, 0.04, 0x231f15, solid, 0.016)
    panel(
      o,
      0,
      0.492,
      1.352,
      0.437,
      0.144,
      decal(512, 168, (c, w, h) => {
        c.fillStyle = '#ffbc17'
        c.fillRect(0, 0, w, h)
        c.strokeStyle = '#2d2116'
        c.lineWidth = 6
        c.strokeRect(8, 8, w - 16, h - 16)
        c.fillStyle = '#161412'
        c.font = '800 99px Cond'
        c.fillText('MP04 RA 2407', 256, 80, 465)
      }),
    )
    box(o, 0, 0.338, 1.295, 1.502, 0.127, 0.19, 0x14171b, solid, 0.062)
    box(o, 0, 0.338, 1.381, 1.337, 0.035, 0.028, 0xa09d92, shiny, 0.014)
    for (const s of [1, -1]) {
      box(o, 0.49 * s, 0.318, 1.381, 0.146, 0.07, 0.018, 0xd12510, bright)
      box(o, 0.31 * s, 0.301, 1.394, 0.084, 0.164, 0.048, dark, solid, 0.021)
    }
    rod(o, [-0.727, 0.289, 1.308], [0.727, 0.289, 1.308], 0.034, chrome, shiny, 14)
  } else {
    box(o, 0, 1.379, 1.099, 1.456, 0.691, 0.391, roofColor)
    box(o, 0, 1.405, 1.302, 0.85, 0.344, 0.03, glass, shiny)
    box(o, 0, 1.72, 0.102, 1.53, 0.178, 2.354, roofColor)
    box(o, 0, 1.842, 0.131, 1.32, 0.097, 2.15, roofColor)
    box(o, 0, 0.559, 1.298, 0.433, 0.162, 0.045, yellow)
    for (let s of [-1, 1]) box(o, 0.599 * s, 0.722, 1.278, 0.122, 0.286, 0.064, 0xe44519, bright)
  }
  for (const s of [-1, 1]) {
    rod(o, [s * 0.654, 0.84, -1.092], [s * 0.678, 1.695, -0.92], 0.038, dark)
    rod(o, [s * 0.718, 0.396, 0.193], [s * 0.722, 1.717, 0.193], 0.027, chrome, shiny)
    rod(o, [s * 0.718, 0.584, 0.19], [s * 0.71, 0.584, -0.729], 0.022, chrome, shiny)
    box(o, s * 0.71, 0.295, -0.179, 0.151, 0.061, 0.908, 0x332d28)
    wheel(o, s * 0.617, 0.275, 0.77, 0.275, 0.179, hero)
    cyl(o, s * 0.48, 0.798, -1.29, 0.119, 0.065, chrome, shiny, 12).rotation.x = Math.PI / 2
    cyl(o, s * 0.48, 0.798, -1.333, 0.092, 0.026, 0xffefae, bright, 12).rotation.x = Math.PI / 2
  }
  wheel(o, 0, 0.277, -1.205, 0.277, 0.159, hero)
  box(o, 0, 0.567, -1.273, 0.271, 0.12, 0.512, green, shiny, hero ? 0.06 : 0)
  ball(o, 0, 0.982, -0.347, 0.257, 0.32, 0.217, 0xa27b55)
  ball(o, 0, 1.35, -0.36, 0.127, 0.158, 0.143, 0x713915)
  ball(o, 0, 1.44, -0.35, 0.136, 0.095, 0.137, 0x1a141a)
  bake(o)
  if (hero) {
    const lights = []
    for (let s of [-1, 1]) {
      const brake = group(root, s * 0.605, 0.68, 1.34)
      box(brake, 0, 0, 0, 0.138, 0.119, 0.01, 0xff5a3a, bright)
      panel(brake, 0, 0, 0.02, 0.84, 0.78, glowMat, 0xff3711)
      const turn = group(root, s * 0.605, 0.79, 1.35)
      panel(turn, 0, 0, 0.02, 0.79, 0.74, glowMat, 0xff9f00)
      bake(brake)
      bake(turn)
      lights.push({ brake, turn, s })
    }
    const passenger = group(root)
    for (const s of [-1, 1]) {
      ball(passenger, 0.284 * s, 1.036, 0.58, 0.217, 0.336, 0.187, s < 0 ? 0xe34d23 : 0x3291aa)
      ball(passenger, 0.284 * s, 1.391, 0.58, 0.137, 0.162, 0.129, 0x663725)
      ball(passenger, 0.284 * s, 1.476, 0.586, 0.143, 0.121, 0.14, 0x231719)
    }
    bake(passenger)
    root.userData = { lights, passenger }
  }
  return root
}
export function makeCar(color) {
  const o = group()
  shadow(o, 0, 0, 3.25, 5.7)
  box(o, 0, 0.53, 0, 1.79, 0.642, 3.858, color, shiny, 0.135)
  box(o, 0, 1.026, 0.154, 1.62, 0.715, 2.425, glass, shiny, 0.22)
  box(o, 0, 1.397, 0.179, 1.57, 0.097, 2.204, color, shiny, 0.048)
  for (let s of [-1, 1]) {
    for (let z of [-1.19, 1.19]) wheel(o, s * 0.812, 0.317, z, 0.317, 0.198, false)
    for (let z of [-0.88, 0.13, 1.163]) box(o, s * 0.794, 1.093, z, 0.08, 0.562, 0.1, color)
    box(o, s * 0.934, 0.959, -0.67, 0.189, 0.131, 0.119, color)
    box(o, s * 0.62, 0.623, -1.928, 0.428, 0.146, 0.046, 0xfff5d0, bright)
    box(o, s * 0.678, 0.664, 1.93, 0.356, 0.165, 0.039, 0xea3217, bright)
  }
  box(o, 0, 0.539, -1.935, 0.785, 0.294, 0.054, 0x161b20)
  for (let i = -1; i < 2; i += 2) box(o, 0, 0.443, 1.96 * i, 0.459, 0.128, 0.038, 0xffdc8a)
  return bake(o)
}
export function makeBike(color) {
  const o = group()
  shadow(o, 0, 0, 1.33, 2.54)
  for (let z of [-0.604, 0.604]) wheel(o, 0, 0.29, z, 0.29, 0.125, false)
  box(o, 0, 0.515, 0.166, 0.431, 0.391, 1.124, color)
  box(o, 0, 0.711, 0.137, 0.409, 0.127, 1.01, dark)
  box(o, 0, 0.612, -0.589, 0.307, 0.584, 0.254, color)
  box(o, 0, 0.906, -0.574, 0.641, 0.102, 0.141, dark)
  box(o, 0, 0.897, -0.666, 0.232, 0.155, 0.089, 0xffedbb, bright)
  box(o, 0, 0.709, 0.736, 0.188, 0.114, 0.073, 0xe82e21, bright)
  ball(o, 0, 1.029, 0, 0.242, 0.389, 0.172, pick([0xbfa986, 0xa94c25, 0x277d9a]))
  ball(o, 0, 1.441, -0.07, 0.179, 0.187, 0.185, 0x212028, shiny)
  for (const s of [-1, 1]) {
    rod(o, [s * 0.173, 1.214, 0], [s * 0.28, 0.946, -0.547], 0.068, 0x935033)
    rod(o, [s * 0.19, 0.785, 0.128], [s * 0.226, 0.341, -0.214], 0.092, 0x1f2538)
  }
  return bake(o)
}
