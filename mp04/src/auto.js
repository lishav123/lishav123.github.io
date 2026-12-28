import * as T from 'three'
import {
  group,
  box,
  ball,
  cyl,
  rod,
  mesh,
  shadow,
  panel,
  bake,
  canvas,
  texture,
  solid,
  shiny,
  bright,
  glowMat,
  dark,
  white,
} from './art.js'
import { loft, pipe, surface } from './shape.js'
import { surfaces as m } from './materials.js'
import { occupant } from './characters.js'
import { TAU, pick, lerp } from './roads.js'

const rubber = 0x17191a,
  bronze = 0xe5ac57,
  steel = 0xb4ada1
const powder = 0xffb816,
  trim = 0x00482c
const sig = (x) => Math.sign(x) * Math.abs(x) ** 0.36
function decal(w, h, draw) {
  const t = canvas(w, h, (c, w, h) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    draw(c, w, h)
  })
  return texture(t, { transparent: true, depthWrite: false })
}
function tyre(parent, x, y, z, rich) {
  const hub = group(parent, x, y, z),
    o = group(hub)
  cyl(o, 0, 0, 0, 0.268, 0.143, rubber, solid, rich ? 36 : 12).rotation.z = Math.PI / 2
  cyl(o, 0, 0, 0, 0.175, 0.154, 0x434342, shiny, 20).rotation.z = Math.PI / 2
  cyl(o, 0, 0, 0, 0.132, 0.157, 0x202328, solid, 16).rotation.z = Math.PI / 2
  cyl(o, 0, 0, 0, 0.081, 0.191, steel, shiny, 16).rotation.z = Math.PI / 2
  if (rich) {
    for (const s of [-1, 1]) {
      for (const [r, t, w, c, mat] of [
        [0.217, 0.049, 0.044, 0x232428, solid],
        [0.158, 0.014, 0.083, steel, m.chrome],
        [0.121, 0.009, 0.086, 0x706961, shiny],
      ]) {
        mesh(o, new T.TorusGeometry(r, t, 9, 32), s * w, 0, 0, c, mat).rotation.y = Math.PI / 2
      }
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6
        cyl(
          o,
          0.095 * s,
          0.059 * Math.sin(a),
          0.059 * Math.cos(a),
          0.012,
          0.017,
          steel,
          m.chrome,
          6,
        ).rotation.z = Math.PI / 2
      }
      for (let j = 0; j < 38; j++) {
        const a = (j * TAU) / 38
        const strip = group(o, 0, 0.268 * Math.sin(a), 0.268 * Math.cos(a))
        strip.rotation.x = -a
        box(strip, s * 0.037, 0, 0, 0.077, 0.026, 0.009, 0x242424).rotation.z = s * 0.24
      }
    }
    bake(o)
  }
  return { hub, o }
}
function canopy(o, rich) {
  // The rear canvas is tensioned around an actual aperture.
  const back = (x, y) => 1.323 - 0.124 * Math.pow(x / 0.758, 8) - 0.067 * Math.pow((y - 1.2) / 0.616, 2)
  const outline = (u, gap) => {
    const a = u * TAU
    return [(0.439 + gap) * sig(Math.cos(a)), 1.398 + (0.18 + gap) * sig(Math.sin(a))]
  }
  surface(
    o,
    rich ? 80 : 32,
    rich ? 14 : 3,
    (u, v) => {
      const a = u * TAU,
        [ix, iy] = outline(u, 0.004),
        sn = sig(Math.sin(a))
      const y = lerp(iy, 1.412 + 0.409 * sn, v)
      const x = lerp(ix, (0.747 - 0.026 * sn) * sig(Math.cos(a)), v)
      const fold = 0.008 * Math.sin(28 * a + 2 * v) * Math.sin(v * Math.PI)
      return [x, y, back(x, y) + fold, 0.5 + x / 1.557, (y - 0.998) / 0.839]
    },
    white,
    m.vinyl,
    true,
  )
  for (const s of [-1, 1]) {
    surface(
      o,
      rich ? 14 : 5,
      8,
      (u, v) => {
        const y = 1.004 + 0.748 * v
        const w = 0.773 - 0.049 * v
        const x = w - 0.118 * u ** 5
        const z = lerp(0.648 + 0.136 * v, back(x, y) + 0.001, u)
        return [x * s, y, z, u, v]
      },
      white,
      m.vinyl,
      s === 1,
    )
  }
  loft(
    o,
    [
      [1.654, 0.75, 1.124, 0.116],
      [1.685, 0.77, 1.165, 0.107],
      [1.722, 0.773, 1.174, 0.101],
      [1.795, 0.741, 1.149, 0.099],
      [1.867, 0.659, 1.064, 0.11],
      [1.903, 0.581, 0.932, 0.111],
      [1.922, 0.454, 0.725, 0.104],
      [1.935, 0.003, 0.003, 0.104],
    ],
    white,
    m.vinyl,
    rich ? 64 : 24,
    0.335,
  )
  if (!rich) {
    box(o, 0, 1.4, 1.244, 0.886, 0.359, 0.039, 0x243032, shiny)
    return
  }
  for (const [gap, r, col, mat] of [
    [0.055, 0.004, 0x874d13, solid],
    [0.044, 0.004, 0xffdf6c, solid],
    [0.019, 0.024, 0x241d18, solid],
    [-0.004, 0.008, 0x4d4b43, shiny],
  ]) {
    const points = Array.from({ length: 32 }, (_, k) => {
      const [x, y] = outline(k / 32, gap)
      return [x, y, back(x, y) + 0.006]
    })
    pipe(o, points, r, col, mat, true, 8)
  }
  surface(
    o,
    18,
    9,
    (u, v) => {
      const x = 0.877 * (u - 0.5),
        y = 1.398 + 0.36 * (v - 0.5)
      return [x, y, back(x, y) - 0.008]
    },
    0x233337,
    m.glass,
  )
  for (const y of [1.704, 1.759]) {
    pipe(
      o,
      Array.from({ length: 48 }, (_, i) => {
        const a = (i * TAU) / 48
        return [0.769 * sig(Math.sin(a)), y, 0.105 + 1.199 * sig(Math.cos(a))]
      }),
      y < 1.72 ? 0.014 : 0.006,
      y < 1.72 ? rubber : 0xf4cb86,
      solid,
      true,
    )
  }
  for (const s of [-1, 1]) {
    pipe(
      o,
      [
        [0.668 * s, 1.028, 1.267],
        [0.661 * s, 1.309, 1.293],
        [0.645 * s, 1.559, 1.269],
        [0.598 * s, 1.747, 1.251],
      ],
      0.009,
      0x874c1c,
    )
    pipe(
      o,
      [
        [s * 0.767, 1.04, 0.652],
        [s * 0.749, 1.41, 0.722],
        [s * 0.729, 1.703, 0.77],
      ],
      0.024,
      rubber,
    )
    for (let i = 0; i < 9; i++) {
      const x = (0.043 + i * 0.078) * s
      ball(o, x, 1.057, back(x, 1.057) + 0.004, 0.011, 0.011, 0.006, steel, m.chrome)
    }
    for (let j = 0; j < 3; j++) {
      const y = 1.116 + 0.242 * j
      ball(o, s * (0.748 - 0.016 * j), y, 0.677 + 0.045 * j, 0.012, 0.014, 0.015, steel, m.chrome)
    }
  }
}
function decorate(o, rich) {
  const plaque = decal(640, 208, (c, w, h) => {
    c.fillStyle = '#ffbd25'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#1c1f1c'
    c.lineWidth = 6
    c.strokeRect(8, 8, w - 16, h - 16)
    c.fillStyle = '#17212a'
    c.font = '800 129px Cond'
    c.fillText('MP04 RA 2407', 343, 97, 547)
    c.fillStyle = '#214267'
    c.fillRect(18, 24, 42, 160)
    c.fillStyle = 'white'
    c.font = '700 18px Barlow'
    c.fillText('IND', 39, 126)
    c.beginPath()
    c.arc(39, 66, 10, 0, TAU)
    c.fill()
  })
  panel(o, 0, 0.492, 1.376, 0.47, 0.143, plaque)
  box(o, 0, 0.924, -1.345, 0.468, 0.118, 0.038, dark, solid, 0.014)
  panel(o, 0, 0.924, -1.368, 0.453, 0.103, plaque, white, Math.PI)
  if (!rich) return
  const lettering = decal(1024, 246, (c, w, h) => {
    c.fillStyle = '#fff1bd'
    c.shadowColor = '#122721'
    c.shadowOffsetY = 7
    c.shadowBlur = 4
    c.font = '700 192px Hindi'
    c.fillText('भोपाल', 512, 144)
    for (const s of [-1, 1]) {
      c.save()
      c.translate(512, 119)
      c.scale(s, 1)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = ['#ffc23b', '#ffffd9', '#ff8322'][j]
        c.beginPath()
        c.moveTo(264, 9 + j * 23)
        c.lineTo(462 - j * 32, -46 + j * 39)
        c.lineTo(432 - j * 32, -17 + j * 39)
        c.lineTo(262, 21 + j * 23)
        c.fill()
      }
      c.restore()
    }
  })
  panel(o, 0, 0.794, 1.363, 0.986, 0.237, lettering)
  const tag = decal(256, 256, (c, w, h) => {
    c.lineWidth = 12
    c.strokeStyle = '#1b2122'
    c.fillStyle = '#f9ebbd'
    c.beginPath()
    c.moveTo(128, 9)
    c.lineTo(248, 234)
    c.lineTo(8, 234)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = '#032e27'
    c.font = '800 67px Cond'
    c.fillText('CNG', 128, 169)
  })
  panel(o, -0.571, 1.194, 1.318, 0.158, 0.141, tag)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const y = 0.644 - j * 0.048
      box(o, s * 0.38, y, 1.359, 0.188, 0.033, 0.014, 0x071f1c, solid, 0.006)
      box(o, s * 0.38, y + 0.014, 1.365, 0.199, 0.012, 0.027, 0x126341, shiny, 0.006).rotation.x = -0.22
    }
    box(o, s * 0.524, 0.611, 1.324, 0.029, 0.129, 0.025, steel, m.chrome, 0.007)
    ball(o, s * 0.207, 0.548, 1.379, 0.009, 0.009, 0.006, steel, m.chrome)
  }
  box(o, 0, 0.613, 1.364, 0.174, 0.054, 0.045, rubber, solid, 0.017)
  box(o, 0, 0.623, 1.386, 0.127, 0.023, 0.013, steel, m.chrome, 0.005)
}
function lamp(o, s, rich) {
  const x = s * 0.632
  box(o, x, 0.683, 1.284, 0.181, 0.436, 0.087, rubber, solid, rich ? 0.041 : 0)
  for (const [y, h, c] of [
    [0.809, 0.118, 0xf16a0b],
    [0.678, 0.124, 0xc31b16],
    [0.568, 0.06, 0xf1e4be],
    [0.508, 0.034, 0xad180e],
  ]) {
    box(o, x, y, 1.327, 0.143, h, 0.043, c, shiny, rich ? 0.021 : 0)
    if (rich)
      for (let j = 0; j < 4; j++) box(o, x, y + (j - 1.5) * h * 0.17, 1.35, 0.113, 0.004, 0.004, c, bright)
  }
}
export function makeAuto(hero = false, parked = false) {
  const root = group(),
    body = group(root)
  // Keep body motion separate from the three tyre contact patches.
  const base = hero ? group(root) : body
  shadow(base, 0, 0, 3.24, 4.55, 0.042)
  shadow(base, 0, 0.64, 2.779, 3.122, 0.054)
  const paint = hero ? white : pick([0xe8ffe5, 0xe6ffde, 0x494047])
  const wheels = []
  for (const s of [-1, 1]) {
    shadow(base, s * 0.621, 0.846, 0.852, 1.446, 0.059)
    wheels.push(tyre(hero ? root : base, s * 0.621, 0.271, 0.773, hero))
  }
  wheels.push(tyre(hero ? root : base, 0, 0.271, -1.196, hero))
  if (hero) {
    shadow(base, 0, 1.176, 2.52, 1.84, 0.08)
    bake(base)
  }
  body.position.y = hero ? 0.065 : 0
  const o = group(body)
  box(o, 0, 0.301, -0.029, 1.361, 0.152, 2.322, dark, solid, hero ? 0.055 : 0)
  // Curved steel engine cowl, pressed seams and rubber bumper.
  loft(
    o,
    [
      [0.331, 0.613, 0.481, 0.711],
      [0.374, 0.695, 0.555, 0.711],
      [0.423, 0.744, 0.579, 0.724],
      [0.588, 0.751, 0.574, 0.731],
      [0.633, 0.748, 0.543, 0.746],
      [0.666, 0.742, 0.254, 1.021],
      [0.929, 0.731, 0.204, 1.078],
      [1.006, 0.717, 0.174, 1.106],
      [1.042, 0.686, 0.135, 1.124],
      [1.043, 0.01, 0.012, 1.124],
    ],
    paint,
    m.body,
    hero ? 56 : 20,
    0.348,
  )
  box(o, 0, 0.679, 1.302, 1.079, 0.532, 0.073, trim, shiny, hero ? 0.035 : 0)
  box(o, 0, 0.681, 1.322, 1.032, 0.497, 0.071, paint, m.body, hero ? 0.034 : 0)
  box(o, 0, 0.49, 1.354, 0.499, 0.174, 0.038, rubber, solid, hero ? 0.014 : 0)
  box(o, 0, 1.002, 1.28, 1.448, 0.052, 0.117, rubber, solid, hero ? 0.017 : 0)
  box(o, 0, 0.961, 1.291, 1.395, 0.019, 0.079, steel, m.chrome)
  box(o, 0, 0.353, 1.267, 1.52, 0.137, 0.219, rubber, solid, hero ? 0.049 : 0)
  box(o, 0, 0.353, 1.378, 1.414, 0.042, 0.029, steel, m.chrome, hero ? 0.013 : 0)
  box(o, 0, 0.939, 0.946, 1.309, 0.469, 0.165, 0x322822, solid, hero ? 0.062 : 0)
  box(o, 0, 1.68, 0.18, 1.353, 0.025, 1.899, 0x221d1c)
  for (const side of [-1, 1]) {
    box(o, side * 0.677, 1.359, 0.954, 0.026, 0.622, 0.378, 0x2c211b)
    box(o, side * 0.641, 1.335, 1.14, 0.032, 0.728, 0.025, rubber)
  }
  box(o, 0, 1.118, 1.208, 1.404, 0.173, 0.022, 0x2c211b)
  box(o, 0, 0.653, 0.601, 1.302, 0.153, 0.58, 0x472e23, solid, hero ? 0.056 : 0)
  box(o, 0, 0.582, -0.271, 0.812, 0.147, 0.51, 0x30251f, solid, hero ? 0.051 : 0)
  box(o, 0, 0.853, -0.015, 0.803, 0.397, 0.125, 0x28201e, solid, hero ? 0.049 : 0)
  // Wraparound nose with raked windscreen, headlight shells and mudguard.
  loft(
    o,
    [
      [0.347, 0.496, 0.234, -0.896],
      [0.49, 0.635, 0.214, -0.971],
      [0.77, 0.701, 0.212, -1.075],
      [0.93, 0.686, 0.211, -1.112],
      [1.027, 0.653, 0.219, -1.073],
      [1.029, 0.001, 0.001, -1.073],
    ],
    paint,
    m.body,
    hero ? 36 : 14,
    0.603,
  )
  loft(
    o,
    [
      [0.853, 0.701, 0.211, -1.124],
      [0.984, 0.695, 0.224, -1.115],
      [1.029, 0.667, 0.223, -1.072],
    ],
    white,
    m.vinyl,
    hero ? 34 : 12,
    0.566,
  )
  box(o, 0, 0.549, -1.253, 0.271, 0.122, 0.482, paint, m.body, hero ? 0.054 : 0)
  surface(
    o,
    22,
    5,
    (u, v) => {
      const x = (u - 0.5) * 1.34
      return [x * (1 - 0.037 * v), 1.002 + v * 0.7, -1.278 + 0.221 * v + 0.226 * (2 * u - 1) ** 2]
    },
    0x728988,
    m.glass,
    true,
  )
  for (const s of [-1, 1]) {
    lamp(o, s, hero)
    box(o, 0.534 * s, 0.311, 1.387, 0.16, 0.052, 0.013, 0xbe2112, bright)
    box(o, 0.326 * s, 0.322, 1.393, 0.079, 0.168, 0.061, rubber, solid, hero ? 0.021 : 0)
    box(o, s * 0.619, 0.284, 1.144, 0.209, 0.176, 0.043, 0x231d1e)
    box(o, s * 0.619, 0.209, 1.168, 0.171, 0.021, 0.017, steel, shiny)
    box(o, s * 0.728, 0.36, 0.76, 0.072, 0.157, 0.682, rubber, solid, hero ? 0.031 : 0)
    box(o, s * 0.746, 0.671, 0.709, 0.023, 0.061, 1.031, powder)
    rod(o, [s * 0.724, 0.776, 0.297], [s * 0.724, 0.776, 1.196], 0.021, steel, m.chrome)
    rod(o, [s * 0.724, 0.656, 0.297], [s * 0.724, 0.776, 0.297], 0.02, steel, m.chrome)
    box(o, s * 0.718, 0.31, -0.19, 0.148, 0.062, 0.904, 0x292827)
    rod(o, [s * 0.658, 1, -1.066], [s * 0.659, 1.709, -0.872], 0.042, dark)
    rod(o, [s * 0.707, 0.389, 0.161], [s * 0.713, 1.694, 0.161], 0.027, steel, m.chrome)
    rod(o, [s * 0.719, 0.557, 0.146], [s * 0.695, 0.557, -0.758], 0.022, steel, m.chrome)
    rod(o, [s * 0.73, 1.665, -0.931], [s * 0.736, 1.665, 1.03], 0.027, rubber)
    rod(o, [s * 0.659, 0.871, -0.972], [s * 1.04, 1.298, -0.875], 0.018, steel, m.chrome)
    box(o, s * 1.047, 1.331, -0.877, 0.186, 0.243, 0.082, rubber, shiny, hero ? 0.041 : 0)
    box(o, s * 1.046, 1.331, -0.831, 0.161, 0.212, 0.015, steel, m.mirror, hero ? 0.007 : 0)
    cyl(o, s * 0.463, 0.727, -1.237, 0.119, 0.107, steel, m.chrome, 16).rotation.x = Math.PI / 2
    cyl(o, s * 0.463, 0.727, -1.292, 0.097, 0.026, 0xffefbc, bright, 16).rotation.x = Math.PI / 2
    if (hero) {
      pipe(
        o,
        [
          [s * 0.661, 0.281, 1.093],
          [s * 0.718, 0.253, 1.361],
          [s * 0.58, 0.266, 1.405],
          [s * 0.001, 0.266, 1.405],
        ],
        0.025,
        steel,
        m.chrome,
      )
      pipe(
        o,
        [
          [s * 0.753, 0.351, 0.34],
          [s * 0.765, 0.548, 0.553],
          [s * 0.765, 0.622, 0.803],
          [s * 0.751, 0.55, 1.034],
          [s * 0.716, 0.331, 1.214],
        ],
        0.019,
        steel,
        m.chrome,
      )
      for (let j = 0; j < 6; j++) box(o, s * 0.753, 0.688 - j * 0.034, 0.422, 0.009, 0.014, 0.309, trim)
      for (let j = 0; j < 4; j++)
        box(o, s * 0.742, 0.348, -0.511 + j * 0.218, 0.088, 0.013, 0.034, steel, m.chrome)
      for (let i = 0; i < 16; i++)
        ball(o, s * 0.729, 1.638, -0.93 + i * 0.104, 0.029, 0.037, 0.029, i % 3 ? 0xf08100 : 0xe64a0c)
    }
  }
  canopy(o, hero)
  decorate(o, hero)
  if (hero) {
    occupant(o, 0, 0.661, -0.29, 2, 'driver')
    for (let j = 0; j < 10; j++)
      box(o, (j - 4.5) * 0.126, 0.941, 0.863, 0.117, 0.402, 0.044, 0x382f2a, solid, 0.021)
    for (let j = 0; j < 10; j++)
      box(o, (j - 4.5) * 0.125, 0.722, 0.584, 0.116, 0.032, 0.49, 0x513a2c, solid, 0.014)
    rod(o, [-0.337, 0.902, -0.707], [0.337, 0.902, -0.707], 0.025, 0x15181a)
    rod(o, [0, 0.431, -0.867], [0, 0.892, -0.723], 0.038, steel, m.chrome)
    box(o, 0, 0.953, -0.73, 0.227, 0.107, 0.131, 0x181611, solid, 0.041)
    box(o, 0, 1.538, -1.171, 0.214, 0.091, 0.041, rubber, solid, 0.019)
    rod(o, [0, 1.535, -1.146], [0, 1.675, -1.057], 0.014, dark)
    rod(o, [0.311, 1.028, -1.241], [-0.098, 1.396, -1.197], 0.012, dark)
    rod(o, [0.085, 1.282, -1.221], [-0.329, 1.513, -1.13], 0.018, dark)
    box(o, 0, 0.696, -1.295, 0.409, 0.172, 0.061, 0x1b2424, solid, 0.024)
    for (let j = -2; j <= 2; j++) box(o, 0, 0.696 + 0.031 * j, -1.33, 0.384, 0.009, 0.008, steel, m.chrome)
    for (const side of [-1, 1]) {
      box(o, 0.582 * side, 0.939, -1.169, 0.116, 0.087, 0.084, 0xff7e15, shiny, 0.035)
      box(o, 0.668 * side, 0.941, -1.064, 0.041, 0.094, 0.174, 0xff8f22, shiny, 0.02)
      pipe(
        o,
        [
          [side * 0.684, 0.568, -1.04],
          [side * 0.611, 0.521, -1.226],
          [side * 0.314, 0.511, -1.367],
          [0, 0.511, -1.384],
        ],
        0.023,
        steel,
        m.chrome,
      )
    }
    // Marigolds across the top of the windscreen
    for (let j = 0; j <= 26; j++) {
      const t = j / 26
      ball(
        o,
        (t - 0.5) * 1.23,
        1.649 - 0.069 * Math.sin(Math.PI * t),
        -0.933,
        0.027,
        0.03,
        0.029,
        j % 3 ? 0xff9911 : 0xec420d,
      )
    }
  } else if (!parked) occupant(o, 0, 0.661, -0.29, 2, 'driver')
  bake(o)
  if (!hero) return root
  const lights = [],
    charms = []
  for (const s of [-1, 1]) {
    const running = group(body, s * 0.632, 0.677, 1.357)
    box(running, 0, 0, 0.001, 0.118, 0.089, 0.007, 0xf32d0c, bright)
    panel(running, 0, 0, 0.004, 0.48, 0.45, glowMat, 0xde2811)
    const brake = group(body, s * 0.632, 0.676, 1.36),
      turn = group(body, s * 0.632, 0.805, 1.36)
    box(brake, 0, 0, 0, 0.129, 0.103, 0.007, 0xff5f45, bright)
    panel(brake, 0, 0, 0.014, 0.784, 0.711, glowMat, 0xff3111)
    box(turn, 0, 0, 0.004, 0.134, 0.1, 0.008, 0xffd228, bright)
    panel(turn, 0, 0, 0.018, 0.742, 0.689, glowMat, 0xffff2f)
    lights.push({ brake: bake(brake), turn: bake(turn), running: bake(running), s })
    const tassel = group(body, s * 0.704, 1.679, 1.318)
    cyl(tassel, 0, -0.104, 0, 0.004, 0.209, rubber)
    for (let i = 0; i < 4; i++)
      ball(tassel, 0, -0.096 - i * 0.029, 0, 0.018, 0.019, 0.018, i % 2 ? bronze : 0x9b1e19, shiny)
    cyl(tassel, 0, -0.248, 0, 0.034, 0.124, 0xab2213, solid, 10, 0.37)
    charms.push(bake(tassel))
  }
  const passenger = group(body)
  occupant(passenger, 0.191, 0.748, 0.533, 1, 'fare')
  bake(passenger)
  root.userData = { body, passenger, lights, wheels, charms }
  return root
}
