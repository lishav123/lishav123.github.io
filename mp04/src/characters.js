import { group, box, ball, cyl, rod, bake, shadow, solid, shiny, white, dark } from './art.js'
import { loft, surface, patch, pipe } from './shape.js'
import { surfaces as m } from './materials.js'

const hair = 0x231b19,
  skin = [0xb47651, 0xbc805c, 0x99603f, 0xad714f]
const shirt = [0xdedddb, 0x55a3bf, 0xf1ac56, 0xeb7046, 0x739379, 0x85badd, 0xd26762, 0x9e81ae]
const gold = 0xffc467
// Faces use a shaped frontal UV patch. Vertex offsets form the cheeks, brow,
// eye sockets, nose and chin independently of the head's hair and ear meshes.
export function head(o, id, rich = true, helmet = false) {
  const female = id % 2 === 1,
    c = skin[id],
    black = id === 2 ? 0x39312f : hair
  const skull = [
    [0, 0.025, 0.035, 0.057],
    [0.014, 0.048, 0.055, 0.038],
    [0.049, 0.068, 0.079, 0.015],
    [0.089, 0.078, 0.094, 0.001],
    [0.116, 0.081, 0.09, -0.003],
    [0.134, 0.081, 0.095, -0.004],
    [0.157, 0.08, 0.099, -0.006],
    [0.19, 0.072, 0.087, -0.01],
    [0.216, 0.051, 0.068, -0.015],
    [0.235, 0.008, 0.009, -0.015],
  ]
  loft(o, skull, c, solid, rich ? 20 : 8)
  if (rich) {
    const portrait = surface(
      o,
      18,
      18,
      (u, v) => {
        const h = 0.001 + 0.205 * v
        const j = skull.findIndex((row) => row[0] >= h)
        const mix = (k) =>
          skull[j - 1][k] +
          ((skull[j][k] - skull[j - 1][k]) * (h - skull[j - 1][0])) / (skull[j][0] - skull[j - 1][0])
        const a = (u - 0.5) * Math.PI,
          x = Math.sin(a) * mix(1)
        const nose = 0.031 * Math.exp(-((h - 0.082) ** 2) / 0.00056 - (x * x) / 0.000146)
        const bridge = 0.011 * Math.exp(-((h - 0.109) ** 2) / 0.001 - (x * x) / 0.000119)
        const cheek = 0.0045 * Math.exp(-((Math.abs(x) - 0.043) ** 2) / 0.00047 - (h - 0.088) ** 2 / 0.00036)
        const z = mix(3) + mix(2) * Math.cos(a) + 0.0024 + nose + bridge + cheek
        return [x, h, z, 0.5 + x * 5.02, 0.012 + v * 0.974]
      },
      0xf7e7dd,
      m.face,
    )
    patch(portrait, id)
  }
  for (const s of [-1, 1]) {
    ball(o, s * 0.079, 0.095, -0.004, 0.014, 0.027, 0.018, c)
    if (female && rich) ball(o, s * 0.084, 0.07, 0.004, 0.007, 0.01, 0.006, gold, shiny)
  }
  loft(
    o,
    [
      [0.051, 0.044, 0.035, -0.067],
      [0.085, 0.078, 0.049, -0.06],
      [0.144, 0.086, 0.076, -0.04],
      [0.178, 0.084, 0.097, -0.017],
      [0.202, 0.076, 0.092, -0.011],
      [0.228, 0.06, 0.069, -0.01],
      [0.242, 0.029, 0.041, -0.012],
      [0.245, 0.005, 0.007, -0.012],
    ],
    black,
    solid,
    rich ? 18 : 9,
    1,
    0.024,
  )
  if (female) {
    ball(o, 0, 0.118, -0.112, 0.066, 0.064, 0.07, black, solid, rich ? 14 : 8)
    if (id === 1) ball(o, 0, 0.068, -0.127, 0.034, 0.088, 0.035, black)
    if (rich)
      for (const s of [-1, 1])
        pipe(
          o,
          [
            [0, 0.201, 0.079],
            [0.065 * s, 0.178, 0.053],
            [0.077 * s, 0.143, 0.011],
            [0.072 * s, 0.115, -0.046],
            [0.027 * s, 0.132, -0.116],
          ],
          0.009,
          black,
        )
  } else if (rich) {
    for (let j = 0; j < 6; j++)
      ball(o, (j - 2.5) * 0.018, 0.213 + 0.006 * Math.sin(j), 0.048, 0.027, 0.021, 0.04, black)
  }
  if (helmet) {
    ball(o, 0, 0.156, -0.012, 0.119, 0.133, 0.143, 0x20262d, shiny, 16)
    ball(o, 0, 0.125, 0.071, 0.121, 0.067, 0.084, 0x34485a, m.mirror, 14)
    cyl(o, 0, 0.076, -0.006, 0.116, 0.011, 0xffbb20, shiny, 20)
  }
}
function top(o, id, index, kind, rich) {
  const female = id % 2 === 1,
    c = skin[id],
    coat = kind === 'student' ? 0xedf4fd : kind === 'office' ? 0xb6c9db : shirt[index % shirt.length]
  const n = rich ? 18 : 9,
    cloth = female ? id : 0
  function dress(p, col = white, k = cloth) {
    return patch(loft(o, p, col, m.cloth, n, 0.9, female ? 0.023 : 0.009), k)
  }
  // The origin of the torso is the centre of the pelvis.
  dress(
    [
      [-0.075, 0.143, 0.104],
      [-0.008, 0.166, 0.112, -0.013],
      [0.059, 0.151, 0.107, -0.008],
      [0.1, 0.158, 0.111],
      [0.155, female ? 0.131 : 0.151, 0.099],
      [0.214, 0.157, 0.112],
      [0.29, 0.174, 0.122, 0.007],
      [0.356, 0.186, 0.115, 0.004],
      [0.416, 0.207, 0.092],
      [0.458, 0.189, 0.077, -0.006],
      [0.49, 0.122, 0.072],
      [0.51, 0.065, 0.06],
      [0.511, 0.01, 0.014],
    ],
    female ? white : coat,
  )
  loft(
    o,
    [
      [0.411, 0.082, 0.068],
      [0.479, 0.061, 0.061],
      [0.55, 0.051, 0.051, 0.009],
      [0.62, 0.06, 0.058, 0.018],
    ],
    c,
  )
  if (female) {
    dress(
      [
        [-0.472, 0.247, 0.244, 0.012],
        [-0.425, 0.234, 0.224, 0.01],
        [-0.259, 0.204, 0.173, 0.009],
        [-0.1, 0.178, 0.12],
        [0.025, 0.165, 0.119],
        [0.076, 0.145, 0.11],
      ],
      white,
    )
    const wrap = surface(
      o,
      6,
      9,
      (u, v) => {
        const x = -0.139 + 0.275 * v + (u - 0.5) * 0.127
        const y = 0.04 + 0.426 * v - (u - 0.5) * 0.083
        return [
          x,
          y,
          0.139 - 0.039 * Math.abs(2 * v - 1) + 0.009 * Math.sin(15 * u) - 0.017 * Math.abs(x) * 6,
          u,
          v,
        ]
      },
      0xffcf79,
      m.cloth,
    )
    patch(wrap, 0)
    if (rich) {
      pipe(
        o,
        [
          [-0.167, 0.039, 0.05],
          [-0.089, 0.069, 0.119],
          [0.044, 0.283, 0.148],
          [0.141, 0.41, 0.092],
          [0.128, 0.46, -0.072],
          [0.141, 0.184, -0.142],
        ],
        0.023,
        0xffb645,
      )
      for (let s of [-1, 1])
        pipe(
          o,
          [
            [s * 0.061, 0.49, 0.047],
            [s * 0.038, 0.404, 0.123],
            [0, 0.382, 0.134],
          ],
          0.0036,
          gold,
          shiny,
        )
    }
  } else if (rich) {
    for (const s of [-1, 1]) {
      const collar = box(o, s * 0.052, 0.435, 0.093, 0.058, 0.107, 0.025, coat, solid, 0.009)
      collar.rotation.z = s * 0.45
      collar.rotation.x = -0.388
    }
    for (let i = 1; i < 6; i++) ball(o, 0, 0.059 + 0.061 * i, 0.126, 0.006, 0.006, 0.005, 0xf4e5cb)
    box(o, -0.096, 0.286, 0.113, 0.078, 0.075, 0.014, coat)
    box(o, -0.096, 0.328, 0.114, 0.081, 0.008, 0.017, 0xd6d6cd)
  }
  if (kind === 'vendor') {
    box(o, 0, 0.121, 0.127, 0.285, 0.441, 0.034, 0xe3cfa5, solid, 0.014)
    for (let s of [-1, 1]) rod(o, [s * 0.071, 0.315, 0.128], [s * 0.077, 0.484, 0], 0.013, 0xc8ac89)
  } else if (kind === 'student' || kind === 'office') {
    const pack = kind === 'student' ? 0x283e58 : 0x592f20
    box(o, 0, 0.223, -0.176, 0.298, 0.393, 0.191, pack, solid, rich ? 0.074 : 0)
    if (rich) {
      box(o, 0, 0.157, -0.273, 0.239, 0.185, 0.075, 0x302b29, solid, 0.032)
      box(o, 0, 0.21, -0.312, 0.213, 0.01, 0.005, 0x988e7f)
      for (let s of [-1, 1])
        pipe(
          o,
          [
            [s * 0.109, 0.361, -0.2],
            [s * 0.132, 0.479, 0.006],
            [s * 0.124, 0.354, 0.111],
            [s * 0.14, 0.183, 0.087],
            [s * 0.15, 0.062, -0.135],
          ],
          0.021,
          pack,
        )
    }
  }
  return coat
}
export function occupant(parent, x, y, z, id, kind) {
  const torso = group(parent, x, y, z, Math.PI)
  top(torso, id, kind === 'driver' ? 2 : id + 2, kind, true)
  head(group(torso, 0, 0.558, 0.033), id, true, kind === 'rider')
  for (const s of [-1, 1]) {
    rod(
      torso,
      [s * 0.193, 0.402, 0],
      [s * 0.231, 0.183, 0.139],
      0.057,
      kind === 'driver' ? 0xbc9562 : skin[id],
      solid,
      10,
      0.78,
    )
    rod(torso, [s * 0.231, 0.183, 0.139], [s * 0.252, 0.246, 0.401], 0.041, skin[id], solid, 10, 0.74)
    ball(torso, s * 0.252, 0.251, 0.406, 0.041, 0.04, 0.058, skin[id])
    for (let k = 0; k < 4; k++)
      ball(torso, s * (0.224 + 0.016 * k), 0.247, 0.443, 0.011, 0.026, 0.016, skin[id])
    ball(torso, s * 0.218, 0.273, 0.411, 0.019, 0.018, 0.036, skin[id])
    rod(torso, [s * 0.091, 0.032, 0.016], [s * 0.141, 0.016, 0.392], 0.082, 0x2a3541, solid, 10, 0.87)
    rod(torso, [s * 0.141, 0.016, 0.391], [s * 0.141, -0.317, 0.356], 0.072, 0x2a3541, solid, 10, 0.69)
  }
}
function arm(torso, s, id, color, rich) {
  const upper = group(torso, s * 0.193, 0.407, 0)
  const female = id % 2 === 1,
    n = rich ? 12 : 7
  const sleeve = loft(
    upper,
    [
      [-0.23, 0.051, 0.053],
      [-0.218, 0.057, 0.056],
      [-0.19, 0.052, 0.055],
      [-0.131, 0.059, 0.06],
      [-0.03, 0.059, 0.067],
      [0.018, 0.051, 0.058],
      [0.042, 0.023, 0.034],
      [0.048, 0.005, 0.006],
    ],
    female ? white : color,
    m.cloth,
    n,
  )
  patch(sleeve, female ? id : 0)
  cyl(upper, 0, -0.258, 0, 0.039, 0.105, skin[id], solid, n, 1.17)
  ball(upper, 0, -0.292, 0, 0.039, 0.042, 0.04, skin[id])
  bake(upper)
  const elbow = group(upper, 0, -0.294, 0)
  loft(
    elbow,
    [
      [-0.28, 0.024, 0.024],
      [-0.218, 0.026, 0.03],
      [-0.091, 0.038, 0.041],
      [-0.057, 0.041, 0.044],
      [0, 0.035, 0.038],
    ],
    skin[id],
    solid,
    n,
  )
  ball(elbow, 0, -0.311, 0.003, 0.031, 0.066, 0.036, skin[id])
  if (rich) {
    ball(elbow, -s * 0.016, -0.303, 0.028, 0.014, 0.038, 0.018, skin[id]).rotation.x = -0.26
    for (let j = 0; j < 4; j++)
      ball(elbow, 0, -0.363, 0.015 * j - 0.021, 0.013, 0.038 - 0.003 * j, 0.008, skin[id])
    cyl(elbow, 0, -0.245, 0, 0.03, 0.013, female ? gold : dark, shiny, 10)
  }
  bake(elbow)
  return [upper, elbow]
}
function leg(root, s, id, rich) {
  const hip = group(root, 0.089 * s, 0, 0),
    n = rich ? 12 : 7
  const trousers = id % 2 ? 0xfce2ba : 0xabb6c4,
    cloth = id % 2 ? 0 : 2
  if (!(id % 2))
    patch(
      loft(
        hip,
        [
          [-0.424, 0.062, 0.065],
          [-0.341, 0.067, 0.071],
          [-0.242, 0.073, 0.081],
          [-0.124, 0.083, 0.095],
          [0, 0.079, 0.103],
          [0.053, 0.05, 0.071],
        ],
        trousers,
        m.cloth,
        n,
        0.95,
      ),
      cloth,
    )
  if (!(id % 2)) ball(hip, 0, -0.413, 0, 0.063, 0.066, 0.064, id % 2 ? 0xeeddb9 : 0x34455a)
  bake(hip)
  const knee = group(hip, 0, -0.414, 0)
  patch(
    loft(
      knee,
      [
        [-0.414, 0.053, 0.059],
        [-0.397, 0.058, 0.067],
        [-0.381, 0.053, 0.056],
        [-0.35, 0.062, 0.071],
        [-0.279, 0.056, 0.06, -0.009],
        [-0.121, 0.067, 0.072, -0.016],
        [-0.064, 0.064, 0.067],
        [0, 0.06, 0.062],
      ],
      trousers,
      m.cloth,
      n,
    ),
    cloth,
  )
  bake(knee)
  const shoe = group(knee, 0, -0.407, 0)
  const boot = id % 2 ? 0x532f25 : 0x221f1f
  loft(
    shoe,
    [
      [-0.074, 0.056, 0.133, 0.062],
      [-0.05, 0.055, 0.129, 0.059],
      [-0.027, 0.054, 0.119, 0.054],
      [0.012, 0.044, 0.071, 0.006],
      [0.04, 0.038, 0.049],
    ],
    boot,
    solid,
    n,
    0.74,
  )
  loft(
    shoe,
    [
      [-0.087, 0.056, 0.134, 0.062],
      [-0.069, 0.058, 0.137, 0.062],
      [-0.064, 0.056, 0.134, 0.062],
    ],
    id === 0 ? 0xc1b9a5 : 0x100e0f,
    solid,
    n,
    0.76,
  )
  bake(shoe)
  return [hip, knee, shoe]
}
function template(kind, index, rich) {
  const root = group(),
    pelvis = group(root, 0, 0.909),
    torso = group(pelvis),
    id = index % 4
  const color = top(torso, id, index, kind, rich)
  bake(torso)
  const neck = group(torso, 0, 0.551, 0.02)
  head(neck, id, rich)
  if (kind === 'vendor') cyl(neck, 0, 0.223, -0.004, 0.101, 0.052, 0xf4e6c5, solid, 16, 0.87)
  bake(neck)
  for (const s of [-1, 1]) {
    arm(torso, s, id, color, rich)
    leg(pelvis, s, id, rich)
  }
  const contact = group(root)
  shadow(contact, 0, 0, 0.97, 0.76, 0.012)
  bake(contact)
  return root
}
// Allocate articulated rigs for visible people only. All copies of an outfit
// share their vertex buffers and textures.
const library = new Map()
export function pedestrian(kind, index, rich) {
  const key = kind + ':' + (index % 8) + ':' + rich
  if (!library.has(key)) library.set(key, template(kind, index % 8, rich))
  const root = library.get(key).clone()
  const pelvis = root.children[0],
    torso = pelvis.children[0],
    neck = torso.children.at(-3)
  const arms = torso.children.slice(-2),
    legs = pelvis.children.slice(-2)
  return { root, pelvis, torso, neck, arms, legs, kurta: index % 2 === 1 }
}
export function animateHuman(rig, kind, phase, walking, pace, tm, wet) {
  const { pelvis, torso, neck, legs, arms } = rig
  const breathe = Math.sin(tm * 1.85 + phase),
    step = walking ? Math.sin(pace) : 0
  pelvis.position.y = 0.908 + (walking ? 0.022 * Math.cos(2 * pace + Math.PI) : 0.003 * breathe)
  pelvis.rotation.y = step * 0.104
  torso.rotation.order = 'YXZ'
  torso.rotation.x = walking ? (wet ? 0.173 : 0.065) : 0.016 * breathe
  torso.rotation.y = walking ? -step * 0.221 : 0.075 * Math.sin(0.78 * tm + phase)
  torso.rotation.z = walking ? 0.027 * step : 0.029 * Math.sin(tm * 0.71 + phase)
  neck.rotation.y = (kind === 'hail' ? 0.056 : 0.2) * Math.sin(tm * 0.82 + phase) + step * 0.054
  neck.rotation.x = 0.049 + 0.052 * Math.cos(tm * 1.03 + phase)
  for (let i = 0; i < 2; i++) {
    const s = i === 0 ? -1 : 1
    const hip = legs[i],
      knee = hip.children.at(-1),
      shoe = knee.children.at(-1)
    const shoulder = arms[i],
      elbow = shoulder.children.at(-1)
    const swing = walking ? Math.max(0, s * Math.cos(pace)) : 0
    const bend = walking ? 0.136 + 0.83 * swing * swing : 0.07
    hip.rotation.x = rig.kurta
      ? -s * step * 0.248 - 0.18 * bend
      : -s * step * (wet ? 0.442 : 0.327) - 0.49 * bend
    knee.rotation.x = bend
    shoe.rotation.x = -0.6 * bend - 0.15 * s * step
    shoulder.rotation.x = 0.073 + s * step * (wet ? 0.49 : 0.298) + breathe * 0.024
    shoulder.rotation.z = s * (0.128 + 0.032 * breathe)
    elbow.rotation.x = -0.247 - 0.11 * s * step
    elbow.rotation.z = 0
    if (kind === 'hail' && s === 1) {
      shoulder.rotation.z = 1.787 + 0.195 * Math.sin(tm * 3.4 + phase)
      shoulder.rotation.x = -0.425
      elbow.rotation.z = 1.101 + 0.361 * Math.sin(tm * 5.7 + phase)
      elbow.rotation.x = -0.18
    } else if (kind === 'vendor') {
      shoulder.rotation.x = -0.31 + 0.126 * breathe
      elbow.rotation.x = -1.09 + 0.35 * Math.sin(tm * 2 + s * phase)
    }
  }
}
