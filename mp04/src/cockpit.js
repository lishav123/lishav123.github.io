import * as T from 'three'
import { group, box, cyl, rod, ball, panel, canvas, bake, unlit, bright, solid, dark, shiny } from './art.js'
import { surfaces as m } from './materials.js'
import { TAU } from './roads.js'
function instrument() {
  return unlit(
    canvas(384, 384, (c) => {
      c.translate(192, 192)
      c.fillStyle = '#1c2524'
      c.beginPath()
      c.arc(0, 0, 191, 0, TAU)
      c.fill()
      c.strokeStyle = '#7d8c89'
      c.lineWidth = 4
      c.stroke()
      c.font = 'bold 24px Dash'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      for (let i = 0; i <= 40; i++) {
        const angle = (0.76 + i * 0.037) * Math.PI
        c.save()
        c.rotate(angle)
        c.fillStyle = i > 32 ? '#ef6229' : '#eee7cd'
        c.fillRect(165, -2, i % 5 ? -12 : -26, 5)
        c.restore()
        if (i % 5 === 0) {
          c.fillStyle = '#eceac4'
          c.fillText(i * 2, 119 * Math.cos(angle), 119 * Math.sin(angle))
        }
      }
      c.fillStyle = '#bdc3af'
      c.fillText('km/h', 0, -66)
      c.fillStyle = '#090e11'
      c.fillRect(-61, 44, 122, 28)
      c.fillStyle = '#fff2c6'
      c.fillText('0 2 3 1 7 4', 0, 60)
    }),
    { alphaTest: 0.44 },
  )
}
export function cabin(camera, renderer, scene, low) {
  const root = group(camera),
    o = group(root),
    handle = group(root, 0, -0.19, -0.48),
    grips = group(handle, 0, 0.19, 0.48)
  const rear = new T.PerspectiveCamera(49, 1.69, 0.15, 800)
  const target = new T.WebGLRenderTarget(low ? 192 : 372, low ? 114 : 220)
  const mirror = unlit(target.texture)
  let nextView = 0
  for (const s of [-1, 1]) {
    rod(o, [s * 0.61, -0.39, -0.665], [s * 0.527, 0.395, -0.646], 0.034, dark)
    rod(o, [s * 0.546, -0.131, -0.623], [s * 0.479, 0.26, -0.63], 0.009, 0xcdad72, m.chrome)
    box(o, s * 0.482, 0.008, -0.682, 0.104, 0.134, 0.029, dark, solid, 0.013)
    rod(o, [s * 0.482, 0.008, -0.682], [s * 0.574, 0.002, -0.666], 0.011, 0x9f9c96, m.chrome)
    const pane = panel(o, s * 0.482, 0.008, -0.66, 0.092, 0.121, mirror, 0xe7f3fd)
    pane.userData.region = [s === 1 ? 0.562 : 0.914, 0.018, -0.476, 0.964]
    rod(grips, [s * 0.058, -0.206, -0.476], [s * 0.23, -0.19, -0.48], 0.009, 0x9f9c96, m.chrome)
    rod(grips, [s * 0.161, -0.199, -0.48], [s * 0.25, -0.19, -0.481], 0.021, dark)
    box(grips, s * 0.154, -0.19, -0.479, 0.042, 0.032, 0.053, 0x171819, solid, 0.009)
    box(grips, s * 0.15, -0.171, -0.479, 0.012, 0.006, 0.017, 0xc13f23, shiny)
    ball(grips, s * 0.21, -0.185, -0.47, 0.051, 0.032, 0.05, 0x985636, solid, 16)
    ball(grips, s * 0.18, -0.193, -0.46, 0.024, 0.021, 0.04, 0x9e5735, solid, 14)
    ball(grips, s * 0.163, -0.194, -0.471, 0.018, 0.016, 0.019, 0xb36848, solid, 12)
    ball(grips, s * 0.164, -0.18, -0.473, 0.009, 0.002, 0.011, 0xc7866b, solid, 10)
    rod(grips, [s * 0.237, -0.219, -0.436], [s * 0.244, -0.229, -0.429], 0.044, 0x392322, solid, 24)
    rod(grips, [s * 0.243, -0.226, -0.431], [s * 0.245, -0.229, -0.427], 0.045, 0xb83716, solid, 24)
    for (let i = 0; i < 4; i++) {
      const x = s * (0.178 + i * 0.019)
      ball(grips, x, -0.172 + 0.002 * i, -0.497, 0.011, 0.022 - 0.001 * i, 0.03, 0xa65c3c, solid, 14)
      ball(grips, x, -0.173 + 0.002 * i, -0.482, 0.012, 0.015, 0.022, 0x9b5737, solid, 12)
    }
    rod(grips, [s * 0.217, -0.202, -0.452], [s * 0.272, -0.29, -0.382], 0.042, 0x955233, solid, 14, 1.36)
  }
  box(o, 0, 0.407, -0.623, 1.57, 0.226, 0.219, 0x261f18)
  box(o, 0, 0.294, -0.554, 1.37, 0.029, 0.119, 0xffe383, m.vinyl)
  box(o, 0, -0.313, -0.63, 1.385, 0.226, 0.244, 0x2d2824, shiny, 0.048)
  box(o, 0, -0.222, -0.583, 1.29, 0.036, 0.111, 0x006b37, shiny, 0.016)
  box(o, 0, -0.175, -0.502, 0.254, 0.17, 0.078, 0x1b2022, solid, 0.035)
  for (const [r, z, c, mat] of [
    [0.076, -0.467, 0x2c251d, solid],
    [0.069, -0.456, 0x9c9584, m.chrome],
    [0.061, -0.448, 0x171719, solid],
  ]) {
    cyl(o, 0, -0.145, z, r, 0.019, c, mat, 44).rotation.x = Math.PI / 2
  }
  panel(o, 0, -0.145, -0.436, 0.118, 0.118, instrument())
  const needle = group(root, 0, -0.145, -0.433)
  box(needle, 0.019, 0, 0, 0.051, 0.0021, 0.0022, 0xff4c1f, bright)
  ball(needle, 0, 0, 0.002, 0.004, 0.004, 0.004, 0xb0ac94, m.chrome)
  bake(needle)
  // A separate fare meter sits on the passenger side.
  box(o, -0.209, -0.104, -0.589, 0.159, 0.105, 0.091, 0x252524, solid, 0.012)
  box(o, -0.209, -0.099, -0.542, 0.147, 0.074, 0.006, 0x070d0e)
  box(o, -0.209, -0.188, -0.59, 0.037, 0.11, 0.04, dark)
  const readout = canvas(384, 146, () => {})
  panel(o, -0.209, -0.099, -0.538, 0.139, 0.064, unlit(readout))
  for (let i = 0; i <= 33; i++) {
    const t = i / 33
    ball(
      o,
      t - 0.5,
      0.276 - 0.033 * Math.sin(t * Math.PI * 3),
      -0.64,
      0.017,
      0.017,
      0.016,
      i % 3 ? 0xff9211 : 0xef5423,
    )
  }
  const charm = group(root, 0.247, 0.281, -0.615)
  cyl(charm, 0, -0.06, 0, 0.0018, 0.12, 0x7f5220)
  for (let i = 0; i < 4; i++)
    ball(charm, 0, -0.073 - i * 0.013, 0, 0.008, 0.008, 0.008, i % 2 ? 0xfa7213 : 0xeba326)
  cyl(charm, 0, -0.145, 0, 0.011, 0.057, 0xcc3614, solid, 12, 0.39)
  bake(charm)
  bake(o)
  bake(handle)
  const wiper = group(root, 0.117, -0.233, -0.621)
  box(wiper, 0, 0.206, 0, 0.007, 0.422, 0.01, dark)
  box(wiper, 0, 0.311, 0.009, 0.011, 0.319, 0.012, dark)
  bake(wiper)
  root.traverse((obj) => {
    obj.castShadow = false
    obj.receiveShadow = false
  })
  let last
  return (p, visible) => {
    handle.rotation.y = p.motion.bar * 0.77
    handle.rotation.z = -p.steer * 0.039
    handle.position.y = -0.19 - 0.004 * p.motion.speedChange
    // One rear-facing view supplies two horizontally reversed, overlapping
    // crops. The mirrors refresh independently of the main camera.
    if (visible && p.tm >= nextView && camera.aspect > 1.28) {
      nextView = p.tm + (low ? 0.19 : 0.076)
      rear.position.set(p.x, p.y + 1.42, p.z)
      rear.rotation.set(-0.106, p.yaw + Math.PI, 0, 'YXZ')
      const auto = renderer.shadowMap.autoUpdate,
        dirty = renderer.shadowMap.needsUpdate
      const oldTarget = renderer.getRenderTarget()
      root.visible = false
      renderer.shadowMap.autoUpdate = false
      renderer.shadowMap.needsUpdate = false
      renderer.setRenderTarget(target)
      renderer.render(scene, rear)
      renderer.setRenderTarget(oldTarget)
      renderer.shadowMap.autoUpdate = auto
      renderer.shadowMap.needsUpdate = dirty
    }
    root.visible = visible
    if (!visible) return
    needle.rotation.z = Math.PI * (1.24 - 0.0185 * Math.abs(p.speed) * 3.6)
    wiper.rotation.z = p.weather === 2 ? Math.sin(p.tm * 4.5) * 1.02 + 0.177 : 1.49
    charm.rotation.z = -p.motion.yawRate * p.speed * 0.049 + 0.012 * Math.sin(p.tm * 5.4)
    charm.rotation.x = -p.motion.speedChange * 0.047
    if (last !== p.fare) {
      last = p.fare
      const c = readout.image.getContext('2d')
      c.fillStyle = '#0d110d'
      c.fillRect(0, 0, 384, 146)
      c.textAlign = 'center'
      c.fillStyle = '#f8884a'
      c.font = '700 43px Cond'
      c.fillText(last ? 'FARE  •  INR' : 'AUTO  •  MP04', 192, 44)
      c.fillStyle = '#dfef97'
      c.font = '700 93px Dash'
      c.fillText(last ? last + '.00' : 'VACANT', 192, 127)
      readout.needsUpdate = true
    }
  }
}
