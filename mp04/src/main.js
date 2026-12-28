import * as T from 'three'
import { monsoon } from './monsoon.js'
import { prepareMaterials, updateMaterials } from './materials.js'
import { createSky } from './sky.js'
import { city } from './city.js'
import { makeAuto } from './vehicles.js'
import { population } from './people.js'
import { createDriver } from './sim.js'
import { createHud } from './hud.js'
import { audioSystem } from './audio.js'
import { clamp, lerp, dist, elevation } from './roads.js'
import { cabin } from './cockpit.js'
const el = (id) => document.getElementById(id)
const canvas = el('game')
const probe = document.createElement('canvas').getContext('webgl2')
if (!probe) {
  el('loading').textContent = 'This game needs WebGL 2. Enable hardware acceleration or try another browser.'
  throw Error('WebGL 2 unavailable')
}
const gpu = probe.getExtension('WEBGL_debug_renderer_info')
const low =
  !!(gpu && /SwiftShader|llvmpipe|software/i.test(probe.getParameter(gpu.UNMASKED_RENDERER_WEBGL))) ||
  navigator.hardwareConcurrency <= 3
probe.getExtension('WEBGL_lose_context')?.loseContext()
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: !low,
  alpha: false,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = low ? T.BasicShadowMap : T.PCFShadowMap
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(56, 1, 0.055, 800)
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 1 ? 68 : 54
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, 1800 / innerWidth))
  renderer.setSize(innerWidth, innerHeight, false)
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
await Promise.all([
  prepareMaterials(),
  ...['700 32px Hindi', '800 32px Cond', '700 32px Barlow', '32px Racing'].map((f) => document.fonts.load(f)),
])
const sky = createSky(scene, camera, renderer, low),
  world = city(scene)
const reflections = monsoon(renderer, scene, camera, world.road, low)
const auto = makeAuto(true)
scene.add(auto)
const sound = audioSystem(),
  p = createDriver(sound),
  keys = new Set(),
  move = population(scene, world, p.parked)
const headlight = new T.SpotLight(0xffe4ad, 0, 40, 0.69, 0.59, 1.15)
headlight.castShadow = false
scene.add(headlight, headlight.target)
const fill = new T.DirectionalLight(0xfff0e7, 0.59)
fill.position.set(-4, 4, 6)
scene.add(fill)
const streetLights = Array.from({ length: 5 }, () => {
  const lamp = new T.PointLight(0xffb562, 0, 15, 1.34)
  scene.add(lamp)
  return lamp
})
const cockpit = cabin(camera, renderer, scene, low)
scene.add(camera)
const hud = createHud(
  p,
  sound,
  {
    camera() {
      p.cam = (p.cam + 1) % 3
      p.notify(['Chase view', 'Wide view', 'Driver view'][p.cam], null, 1.45)
    },
  },
  keys,
)
const aliases = { ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' }
function activate() {
  p.started = true
  sound.start()
}
window.addEventListener('pointerdown', activate, true)
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const k = aliases[e.code] || e.code
  if (
    [
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'Space',
      'KeyH',
      'KeyE',
      'KeyF',
      'KeyC',
      'KeyM',
      'Escape',
      'KeyQ',
      'KeyR',
      'KeyP',
    ].includes(k)
  )
    e.preventDefault()
  if (e.repeat) return
  activate()
  if (k === 'Escape' || k === 'KeyP') {
    hud.open(p.menu ? '' : 'pause')
    return
  }
  if (k === 'KeyM') {
    hud.action('map')
    return
  }
  if (p.menu) return
  keys.add(k)
  if (k === 'KeyH') sound.horn()
  if (k === 'KeyE' || k === 'KeyF') hud.action('interact')
  if (k === 'KeyC') hud.action('camera')
})
window.addEventListener('keyup', (e) => keys.delete(aliases[e.code] || e.code))
window.addEventListener('blur', () => {
  keys.clear()
  if (p.started && !p.menu) hud.open('pause')
})
window.addEventListener('pagehide', p.saveLife)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    p.saveLife()
    keys.clear()
    sound.pause(true)
  } else sound.pause(!!p.menu)
})
// Drag anywhere on the scene to inspect the auto. Driving eases the camera
// back behind the vehicle, while stationary views stay where the player left them.
const orbit = { yaw: innerWidth > innerHeight ? 0.239 : 0.066, lift: 0, zoom: 1, drag: null }
canvas.addEventListener('pointerdown', (e) => {
  if (p.menu || p.cam === 2 || orbit.drag) return
  canvas.setPointerCapture(e.pointerId)
  orbit.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
})
canvas.addEventListener('pointermove', (e) => {
  const d = orbit.drag
  if (!d || d.id !== e.pointerId) return
  orbit.yaw -= ((e.clientX - d.x) * 5) / innerWidth
  orbit.lift = clamp(orbit.lift + ((e.clientY - d.y) * 4) / innerHeight, -0.92, 2.8)
  d.x = e.clientX
  d.y = e.clientY
})
canvas.addEventListener('lostpointercapture', () => {
  orbit.drag = null
})
canvas.addEventListener(
  'wheel',
  (e) => {
    if (p.cam === 2 || p.menu) return
    orbit.zoom = clamp(orbit.zoom * Math.exp(e.deltaY * 0.001), 0.51, 1.62)
  },
  { passive: true },
)
let cameraYaw = 0,
  pitch = 0,
  roll = 0,
  lightCheck = -1
function position(dt, day) {
  const sn = Math.sin(p.yaw),
    cs = Math.cos(p.yaw),
    x = p.x,
    z = p.z,
    y = p.y
  const slope = (dx, dz) =>
    (elevation(x + dx * 0.8, z + dz * 0.8) - elevation(x - dx * 0.8, z - dz * 0.8)) / 1.6
  pitch = lerp(pitch, -Math.atan(slope(sn, cs)), clamp(dt * 13))
  roll = lerp(roll, Math.atan(slope(cs, -sn)), clamp(dt * 12))
  const b = p.motion,
    { body, wheels, charms } = auto.userData
  auto.position.set(x, y + 0.019, z)
  body.position.y = 0.065 + b.lift.x + 0.0016 * Math.sin(p.tm * 33)
  body.rotation.set(b.pitch.x, 0, b.roll.x)
  for (let i = 0; i < wheels.length; i++) {
    const { hub, o } = wheels[i]
    hub.position.y = 0.271 + b.travel[i]
    if (i === 2) hub.rotation.y = b.bar
    o.rotation.x = b.spin
  }
  for (const tassel of charms) {
    tassel.rotation.z = -b.yawRate * p.speed * 0.054 + 0.07 * Math.sin(p.tm * 4.2)
    tassel.rotation.x = -b.speedChange * 0.062 - 0.014 * Math.abs(p.speed) + 0.036 * Math.cos(p.tm * 3.3)
  }
  auto.rotation.set(pitch, p.yaw, roll, 'YXZ')
  for (let l of auto.userData.lights) {
    l.running.visible = day < 0.56 || p.weather === 2
    l.brake.visible = p.brake
    l.turn.visible = p.signal === l.s && Math.sin(p.tm * 12) > 0.03
  }
  auto.userData.passenger.visible = !!p.destination
  const driver = p.cam === 2,
    far = p.cam === 1
  auto.visible = !driver
  const zoom = clamp(1 / camera.aspect - 1, 0, 1)
  if (!orbit.drag && (Math.abs(p.speed) > 0.16 || p.throttle || driver || far)) {
    const fade = Math.exp(-dt * 3.24)
    orbit.yaw = Math.atan2(Math.sin(orbit.yaw), Math.cos(orbit.yaw)) * fade
    orbit.lift *= fade
    orbit.zoom = lerp(1, orbit.zoom, fade)
  }
  const movement = clamp(Math.abs(p.speed) * 0.18)
  const distance = driver ? -0.641 : ((far ? 8.68 : 5.549 + movement * 0.485) + zoom * 1.23) * orbit.zoom
  const height = driver ? 1.494 : (far ? 4.411 : 1.944 + 0.54 * movement) + orbit.lift
  const newYaw = p.yaw - cameraYaw
  cameraYaw += Math.atan2(Math.sin(newYaw), Math.cos(newYaw)) * (1 - Math.exp(-dt * (driver ? 25 : 8.9)))
  const angle = cameraYaw + (driver ? 0 : orbit.yaw)
  const dx = Math.sin(angle),
    dz = Math.cos(angle)
  const cx = x + dx * distance,
    cz = z + dz * distance
  const cy = Math.max(y + height, elevation(cx, cz) + height * 0.68) + b.lift.x * (driver ? 0.87 : 0.35)
  camera.position.set(cx, cy, cz)
  const tilt = driver
    ? -0.077 + b.pitch.x * 0.89
    : far
      ? -0.235
      : -Math.atan2(
          height - lerp(1.06, 1.515 + movement * 0.067, clamp((orbit.zoom - 0.53) / 0.47)),
          distance,
        )
  camera.rotation.set(
    tilt + pitch * 0.79 + b.pitch.x * 0.15,
    angle,
    roll * 0.16 + b.roll.x * (driver ? 0.63 : 0.113),
    'YXZ',
  )
  camera.updateMatrixWorld()
  headlight.position.set(x - sn * 1.577, y + 0.981, z - cs * 1.577)
  headlight.target.position.set(x - sn * 10, y + pitch * 10, z - cs * 10)
  headlight.intensity = 67 * (1 - day) + (p.weather === 2 ? 22 : 0)
  if (p.tm > lightCheck) {
    lightCheck = p.tm + 0.23
    const lamps = world.lamps.slice().sort((a, b) => dist(a, p) - dist(b, p))
    streetLights.forEach((lamp, i) => {
      const q = lamps[i]
      lamp.position.set(q.x, q.y + 5.81, q.z)
    })
  }
  streetLights.forEach((l) => {
    l.intensity = (1 - day) * 42
    l.visible = day < 0.99
  })
}
// Cull scenery in distant cells before submitting it to either the shadow or main pass.
const cells = []
for (const g of scene.children)
  if (g.isGroup && g.children.length && g.children.every((o) => o.isMesh)) {
    for (const m of g.children) {
      const b = m.geometry.boundingSphere
      if (!m.userData.landmark && b && b.radius > 11 && b.radius < 300) cells.push([m, b])
    }
  }
let last = performance.now(),
  lastMenu = '',
  frames = 0,
  slow = 0,
  quality = 1
function loop(now) {
  requestAnimationFrame(loop)
  const elapsed = (now - last) / 1000
  if (!p.started && elapsed > 0 && elapsed < 0.052) return
  last = now
  if (p.menu && p.menu === lastMenu) return
  lastMenu = p.menu
  let dt = p.menu ? 0 : Math.min(0.15, Math.max(0.0001, elapsed))
  const steps = Math.max(1, Math.ceil(dt / 0.016))
  for (let i = 0; i < steps; i++) p.update(dt / steps, keys)
  move(p.started ? dt : 0, p.tm, p, p.weather === 2)
  const { day } = sky(p.clock, p.weather, dt, p.tm, p)
  world.update(day, p.weather === 2)
  updateMaterials(day, p.weather === 2)
  position(dt, day)
  fill.intensity = 0.18 + day * 0.401
  for (const [m, b] of cells) m.visible = dist(b.center, p) - b.radius < (quality ? 158 : 104)
  sound.update(p, p.tm)
  hud.update(camera)
  if (!p.menu && frames++ > 1 && p.started) {
    slow = elapsed > 0.074 ? slow + 1 : Math.max(0, slow - 1)
    if (slow === 4 && quality) {
      quality = 0
      renderer.setPixelRatio(Math.min(devicePixelRatio, (low ? 860 : 1152) / innerWidth, 1))
      renderer.shadowMap.autoUpdate = false
    }
  }
  if (!quality) renderer.shadowMap.needsUpdate = frames % 6 === 0
  if (low) {
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate =
      frames === 1 || frames % 6 === 0 || p.menu !== '' || Math.abs(p.speed) > 1
  }
  cockpit(p, p.cam === 2)
  reflections(p, dt, quality)
  renderer.render(scene, camera)
}
loop(last)
el('loading').remove()
