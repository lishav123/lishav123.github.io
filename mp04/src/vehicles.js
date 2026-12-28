import { loft } from './shape.js'
import { surfaces } from './materials.js'
import { occupant } from './characters.js'
export { makeAuto } from './auto.js'
import { group, box, cyl, ball, rod, bake, solid, shiny, bright, shadow, dark } from './art.js'
const rubber = 0x171519,
  glass = 0x233841
function wheel(o, x, y, z, r, width) {
  const pivot = group(o, x, y, z)
  cyl(pivot, 0, 0, 0, r, width, rubber, solid, 16).rotation.z = Math.PI / 2
  cyl(pivot, 0, 0, 0, r * 0.65, width + 0.012, 0x696561, shiny, 14).rotation.z = Math.PI / 2
  cyl(pivot, 0, 0, 0, r * 0.39, width + 0.02, dark, shiny).rotation.z = Math.PI / 2
}
export function makeCar(color) {
  const o = group()
  shadow(o, 0, 0, 3.25, 5.7)
  loft(
    o,
    [
      [0.178, 0.798, 1.764],
      [0.283, 0.87, 1.945],
      [0.58, 0.899, 1.967],
      [0.765, 0.883, 1.902],
      [0.887, 0.84, 1.731, 0.12],
      [0.893, 0.001, 0.001],
    ],
    color,
    shiny,
    32,
    0.345,
  )
  loft(
    o,
    [
      [0.837, 0.851, 1.443, 0.24],
      [1.341, 0.72, 0.938, 0.325],
      [1.408, 0.661, 0.872, 0.334],
    ],
    glass,
    surfaces.carWindow,
    24,
    0.412,
  )
  loft(
    o,
    [
      [1.335, 0.728, 0.962, 0.329],
      [1.422, 0.692, 0.907, 0.342],
      [1.461, 0.513, 0.63, 0.293],
      [1.471, 0.001, 0.001, 0.24],
    ],
    color,
    shiny,
    24,
    0.446,
  )
  for (const s of [-1, 1]) {
    for (let z of [-1.227, 1.227]) wheel(o, s * 0.821, 0.317, z, 0.317, 0.198)
    for (const [base, roof] of [
      [-0.913, -0.409],
      [0.279, 0.301],
      [1.43, 1.08],
    ])
      rod(o, [s * 0.833, 0.837, base], [s * 0.708, 1.358, roof], 0.047, color, shiny)
    for (const z of [0.138, 1.021]) box(o, s * 0.883, 0.748, z, 0.038, 0.042, 0.215, 0xb9baba, shiny)
    ball(o, s * 0.945, 0.924, -0.727, 0.135, 0.071, 0.098, color, shiny)
    box(o, s * 0.62, 0.623, -1.886, 0.428, 0.146, 0.136, 0xfff5d0, bright)
    box(o, s * 0.678, 0.664, 1.883, 0.356, 0.165, 0.119, 0xea3217, bright)
  }
  box(o, 0, 0.539, -1.935, 0.785, 0.294, 0.054, 0x161b20)
  for (let i = -1; i < 2; i += 2) box(o, 0, 0.443, 1.96 * i, 0.459, 0.128, 0.038, 0xffdc8a)
  return bake(o)
}
export function makeBike(color, parked = false) {
  const o = group()
  shadow(o, 0, 0, 1.33, 2.54)
  for (let z of [-0.604, 0.604]) wheel(o, 0, 0.29, z, 0.29, 0.125)
  loft(
    o,
    [
      [0.319, 0.144, 0.286, 0.372],
      [0.496, 0.23, 0.452, 0.328],
      [0.636, 0.242, 0.452, 0.35],
      [0.749, 0.211, 0.397, 0.35],
      [0.754, 0.001, 0.001, 0.35],
    ],
    color,
    shiny,
    16,
    0.613,
  )
  loft(
    o,
    [
      [0.713, 0.221, 0.423, 0.291],
      [0.781, 0.219, 0.427, 0.286],
      [0.818, 0.155, 0.354, 0.303],
      [0.825, 0.001, 0.001, 0.303],
    ],
    dark,
    solid,
    16,
    0.586,
  )
  box(o, 0, 0.341, -0.261, 0.404, 0.091, 0.64, dark, solid, 0.042)
  loft(
    o,
    [
      [0.312, 0.164, 0.104, -0.48],
      [0.564, 0.216, 0.144, -0.592],
      [0.748, 0.212, 0.137, -0.542],
      [0.874, 0.122, 0.102, -0.468],
      [1.002, 0.086, 0.078, -0.441],
    ],
    color,
    shiny,
    14,
    0.726,
  )
  ball(o, 0, 0.546, -0.663, 0.103, 0.086, 0.224, color, shiny, 12)
  rod(o, [-0.351, 0.999, -0.345], [0.351, 0.999, -0.345], 0.026, dark)
  ball(o, 0, 1, -0.431, 0.224, 0.103, 0.139, color, shiny, 12)
  ball(o, 0, 1, -0.517, 0.157, 0.082, 0.061, 0xffedc2, bright, 12)
  for (const side of [-1, 1]) {
    rod(o, [0.182 * side, 1, -0.436], [0.334 * side, 1.219, -0.496], 0.008, 0xaaaaaa, shiny)
    ball(o, 0.334 * side, 1.219, -0.496, 0.067, 0.049, 0.027, dark)
    rod(o, [side * 0.083, 0.29, -0.604], [side * 0.083, 0.632, -0.525], 0.024, 0xbebcba, shiny)
    ball(o, 0.197 * side, 0.667, 0.684, 0.039, 0.045, 0.064, 0xff7012, bright)
    if (parked) rod(o, [side * 0.12, 0.339, 0.12], [side * 0.211, 0.013, 0.274], 0.017, dark)
  }
  rod(o, [0.164, 0.267, 0.321], [0.165, 0.326, 0.811], 0.057, 0x676767, shiny)
  box(o, 0, 0.489, 0.769, 0.211, 0.089, 0.026, 0xffe7af)
  ball(o, 0, 0.661, 0.78, 0.133, 0.068, 0.041, 0xe82e21, bright, 10)
  if (!parked) occupant(o, 0, 0.815, 0.094, 0, 'rider')
  return bake(o)
}
