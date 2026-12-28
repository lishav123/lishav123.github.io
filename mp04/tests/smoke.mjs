import { registerHooks } from 'node:module'
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'three')
      return { url: new URL('../vendor/three.module.min.js', import.meta.url).href, shortCircuit: true }
    return next(specifier, context)
  },
})
const { createDriver } = await import('../src/sim.js')
const { stops, services, route, roads } = await import('../src/roads.js')
import assert from 'node:assert/strict'
const p = createDriver({ tone() {}, say() {} })
function hold(key, duration) {
  const keys = new Set([key])
  for (let i = 0; i < duration * 60; i++) p.update(1 / 60, keys)
}
function position(s) {
  const q = s.road.at(s.s, Math.sign(s.off) * (s.road.w / 2 - 1.4))
  p.x = q.x
  p.z = q.z
  p.speed = 0
  hold('', 0.2)
}
p.started = true
console.log('start', p.goal.name, p.distance)
hold('KeyW', 4.23)
hold('Space', 1.9)
console.log('stop', p.z, p.speed, p.near?.name)
assert.equal(p.near, stops[0])
p.interact()
assert.equal(p.destination, stops[1])
console.log('fare', p.destination.name, p.distance, p.fare)
position(p.destination)
p.interact()
assert.equal(p.rides, 1)
assert.ok(p.cash > 250)
hold('KeyW', 1)
hold('KeyA', 0.5)
assert.ok(p.yaw !== 0)
p.fuel = 20
p.condition = 10
position(services[1])
p.interact()
assert.equal(p.fuel, 100)
assert.equal(p.condition, 100)
p.switchMode()
position(stops[2])
assert.equal(p.goal, null)
p.waypoint(stops[4])
assert.ok(p.nav.length > 1)
p.clock = 1439
p.weather = 2
hold('KeyW', 2)
assert.equal(p.day, 2)
for (const a of [...stops, ...services])
  for (const b of [...stops, ...services]) {
    const r = route(a, b)
    assert.ok(isFinite(r.length))
    assert.ok(a === b || r.length > 1)
  }
console.log('pass', roads.length, 'roads', stops.length, 'passengers', services.length, 'CNG')
for (const road of roads) {
  for (const dir of [-1, 1]) {
    const q = road.at(road.length / 2, 0)
    Object.assign(p, { x: q.x, z: q.z, yaw: q.yaw + (dir < 0 ? Math.PI : 0), speed: 9 })
    p.reset()
    assert.equal(p.road, road)
    assert.equal(p.speed, 0)
    assert.ok(Number.isFinite(p.y) && Math.abs(Math.cos(p.yaw - q.yaw) - dir) < 0.01)
  }
}
console.log('pass', roads.length * 2, 'road resets')
