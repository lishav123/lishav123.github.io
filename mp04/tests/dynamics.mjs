import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'three')
      return { url: new URL('../vendor/three.module.min.js', import.meta.url).href, shortCircuit: true }
    return next(specifier, context)
  },
})
const { createDriver } = await import('../src/sim.js')
const { bumps, roadBy } = await import('../src/roads.js')
const driver = () => createDriver({ tone() {}, say() {} })
const go = new Set(['KeyW']),
  brake = new Set(['Space']),
  coast = new Set()
function run(p, keys, time, rate = 120) {
  for (let i = 0; i < time * rate; i++) p.update(1 / rate, keys)
}
function stop(weather, hz) {
  const p = driver()
  p.weather = weather
  p.speed = 12
  run(p, brake, 4, hz)
  assert.equal(p.speed, 0)
  assert.ok(Math.abs(p.motion.pitch.x) < 0.002)
  return 22 - p.z
}
const dry = stop(0, 120),
  wet = stop(2, 120)
console.log('Braking distances from 43.2 km/h', { dry, wet })
assert.ok(wet > dry * 1.45)
assert.ok(Math.abs(stop(0, 60) - dry) < 0.09)
assert.ok(Math.abs(stop(2, 60) - wet) < 0.09)
const solo = driver(),
  shared = driver()
shared.destination = shared.goal
run(solo, go, 2.8)
run(shared, go, 2.8)
assert.ok(solo.speed > shared.speed)
assert.ok(shared.motion.lift.x < solo.motion.lift.x)
assert.ok(solo.motion.gear >= 2)
assert.ok(solo.motion.spin < 0)
const left = driver(),
  right = driver()
left.x = right.x = -2
left.speed = right.speed = 5
run(left, new Set(['KeyA']), 0.45)
run(right, new Set(['KeyD']), 0.45)
assert.ok(left.motion.roll.x < 0 && right.motion.roll.x > 0)
assert.ok(left.x < right.x)
const bump = bumps[0],
  q = bump.road.at(bump.s - 2.5),
  test = driver()
Object.assign(test, { x: q.x, z: q.z, yaw: q.yaw, speed: 5 })
let front = -1,
  rear = -1,
  peak = 0
for (let i = 0; i < 150; i++) {
  run(test, coast, 1 / 120)
  if (test.motion.travel[2] > 0.015 && front < 0) front = i
  if (test.motion.travel[0] > 0.015 && rear < 0) rear = i
  peak = Math.max(peak, test.motion.lift.x)
}
assert.ok(front > 0 && front < rear)
assert.ok(peak > 0.018)
console.log('Bump front and rear contacts in seconds', front / 120, rear / 120, 'peak lift in m', peak)
const hill = roadBy('PA').at(42)
function onSlope(yaw) {
  const p = driver()
  Object.assign(p, { x: hill.x, z: hill.z, yaw, speed: 6 })
  run(p, coast, 0.4)
  return p.speed
}
assert.ok(onSlope(hill.yaw) > onSlope(hill.yaw + Math.PI))
console.log('Load, gear, steering, suspension and hill tests passed.')
const traffic = driver()
traffic.parked.push({ x: traffic.x, z: 15, sn: 0, cs: 1, radius: 0.86, half: 1.06 })
traffic.speed = 9
run(traffic, coast, 0.7)
assert.ok(traffic.z > 18 && traffic.speed < 0 && traffic.condition < 99)
const strike = traffic.z
run(traffic, new Set(['KeyS']), 0.9)
assert.ok(traffic.z > strike + 1)
console.log('Parked vehicle impact and reversing clear passed.')

const { walk } = await import('../src/walk.js')
const { dist } = await import('../src/roads.js')
function walker(s, off, sign) {
  return { p: roadBy('AB').at(s, off), off, normalOff: off, sign, phase: 0, pace: 0, scale: 1 }
}
for (const wet of [false, true]) {
  const a = walker(68, -7.042, 1),
    b = walker(79.5, -7.24, -1)
  a.neighbours = [b]
  b.neighbours = [a]
  let closest = Infinity
  for (let i = 0; i < 60 * 7; i++) {
    walk(a, 1 / 60, wet)
    walk(b, 1 / 60, wet)
    closest = Math.min(closest, dist(a.p, b.p))
  }
  assert.ok(a.p.s > b.p.s && closest > 0.8)
  console.log(wet ? 'Monsoon' : 'Dry', 'pedestrian passing clearance in m', closest)
}
