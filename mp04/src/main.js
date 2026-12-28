import * as T from 'three'
import { createSky } from './sky.js'
import { city } from './city.js'
import { makeAuto } from './vehicles.js'
import { elevation } from './roads.js'
import { population } from './people.js'
import { createDriver } from './sim.js'
import { createHud } from './hud.js'
import { audioSystem } from './audio.js'
import { clamp, lerp, dist } from './roads.js'
import { group, box, rod, bake, dark, shiny, bright } from './art.js'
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
  camera.fov = camera.aspect < 1 ? 68 : 56
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, 1800 / innerWidth))
  renderer.setSize(innerWidth, innerHeight, false)
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
await Promise.all(
  ['700 32px Hindi', '800 32px Cond', '700 32px Barlow', '32px Racing'].map((f) => document.fonts.load(f)),
)
const sky = createSky(scene, camera, renderer, low),
  world = city(scene)
const auto = makeAuto(true)
scene.add(auto)
const sound = audioSystem(),
  p = createDriver(sound),
  keys = new Set(),
  move = population(scene, world)
const headlight = new T.SpotLight(0xffe4ad, 0, 40, 0.69, 0.59, 1.15)
headlight.castShadow = false
scene.add(headlight, headlight.target)
const fill = new T.DirectionalLight(0xfff0e7, 0.59)
fill.position.set(0, 3, 7)
scene.add(fill)
const streetLights = Array.from({ length: 5 }, () => {
  const lamp = new T.PointLight(0xffb562, 0, 15, 1.34)
  scene.add(lamp)
  return lamp
})
const cockpit = group(camera),
  interior = group(cockpit)
scene.add(camera)
for (let s of [-1, 1]) {
  rod(interior, [s * 0.621, -0.609, -0.628], [s * 0.543, 0.438, -0.665], 0.031, dark)
  box(interior, s * 0.607, 0.018, -0.664, 0.129, 0.169, 0.029, dark)
  box(interior, s * 0.607, 0.018, -0.647, 0.112, 0.15, 0.015, 0x90a3a8, shiny)
}
box(interior, 0, 0.425, -0.602, 1.57, 0.239, 0.222, 0x261f18)
box(interior, 0, 0.311, -0.47, 1.57, 0.031, 0.094, 0xeaa41a)
box(interior, 0, -0.425, -0.627, 1.413, 0.372, 0.317, dark, shiny)
box(interior, 0, -0.261, -0.499, 0.351, 0.131, 0.098, 0x12191d)
for (let i = -6; i <= 6; i++)
  box(interior, i * 0.018, -0.212, -0.445, 0.011, 0.013, 0.013, i > 3 ? 0xce471c : 0xffc237, bright)
bake(interior)
const wiper = group(cockpit, 0.11, -0.243, -0.624)
box(wiper, 0, 0.204, 0, 0.008, 0.413, 0.011, dark)
box(wiper, 0, 0.342, 0.009, 0.017, 0.342, 0.014, dark)
bake(wiper)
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
  roll = lerp(roll, Math.atan(slope(cs, -sn)) - p.steer * p.speed * 0.0051, clamp(dt * 12))
  auto.position.set(x, y + 0.041 + p.bounce + 0.003 * Math.sin(p.tm * 33), z)
  auto.rotation.set(pitch, p.yaw, roll, 'YXZ')
  for (let l of auto.userData.lights) {
    l.brake.visible = p.brake
    l.turn.visible = p.signal === l.s && Math.sin(p.tm * 12) > 0.03
  }
  auto.userData.passenger.visible = !!p.destination
  const driver = p.cam === 2,
    far = p.cam === 1
  auto.visible = !driver
  cockpit.visible = driver
  wiper.rotation.z = p.weather === 2 ? Math.sin(p.tm * 4.5) * 1.02 + 0.177 : 1.489
  const zoom = clamp(1 / camera.aspect - 1, 0, 1)
  const distance = driver ? -0.641 : (far ? 8.68 : 5.954) + zoom * 1.24,
    height = driver ? 1.46 : far ? 4.411 : 2.49
  const newYaw = p.yaw - cameraYaw
  cameraYaw += Math.atan2(Math.sin(newYaw), Math.cos(newYaw)) * clamp(dt * (driver ? 23 : 8.25))
  const dx = Math.sin(cameraYaw),
    dz = Math.cos(cameraYaw)
  let cx = x + dx * distance,
    cz = z + dz * distance
  const cy = Math.max(y + height, elevation(cx, cz) + height * 0.68) + p.bounce * 0.55
  camera.position.set(cx, cy, cz)
  camera.rotation.set((driver ? -0.077 : far ? -0.235 : -0.139) + pitch * 0.86, cameraYaw, roll * 0.16, 'YXZ')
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
  renderer.render(scene, camera)
}
loop(last)
el('loading').remove()
