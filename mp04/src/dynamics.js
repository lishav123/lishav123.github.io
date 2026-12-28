import { bumps, islands, nearest, elevation, clamp, dist, lerp } from './roads.js'

// SI units. The front wheel is 1.97 m ahead of the rear axle centre.
const wheelbase = 1.97,
  tyreRadius = 0.271,
  gravity = 9.81
const wheelPoints = [
  [-0.621, 0.773],
  [0.621, 0.773],
  [0, -1.196],
]
const follow = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-dt * rate))
const approach = (v, t, step) => v + clamp(t - v, -step, step)
const spring = () => ({ x: 0, v: 0 })
function settle(axis, target, hz, damping, dt) {
  const omega = 2 * Math.PI * hz
  axis.v += (omega * omega * (target - axis.x) - 2 * damping * omega * axis.v) * dt
  axis.x += axis.v * dt
  return axis.x
}
export function dynamics() {
  return {
    yawRate: 0,
    slip: 0,
    spin: 0,
    gear: 1,
    shift: 0,
    rpm: 1050,
    skid: 0,
    bar: 0,
    pitch: spring(),
    roll: spring(),
    lift: spring(),
    travel: [0, 0, 0],
    speedChange: 0,
    lastShock: -5,
  }
}
export function wheelHeight(x, z) {
  let ride = 0
  for (const b of bumps) {
    const dx = x - b.x,
      dz = z - b.z
    if (Math.abs(dx) + Math.abs(dz) > 13) continue
    const length = Math.abs(dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw))
    const width = Math.abs(dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw))
    if (length < 0.57 && width < b.road.w * 0.5) ride = Math.max(ride, 0.107 * Math.cos(length * 2.756) ** 2)
  }
  return ride
}
function suspension(p, dt, acc) {
  const b = p.motion,
    sn = Math.sin(p.yaw),
    cs = Math.cos(p.yaw)
  const speed = Math.abs(p.speed)
  for (let i = 0; i < 3; i++) {
    const [x, z] = wheelPoints[i]
    b.travel[i] = wheelHeight(p.x + cs * x + sn * z, p.z + cs * z - sn * x)
  }
  const [left, right, front] = b.travel,
    rear = (left + right) * 0.5
  b.speedChange = follow(b.speedChange, clamp(acc, -10, 6), 21, dt)
  const load = p.destination ? 1 : 0
  const roughness = (p.road.w < 8 ? 0.006 : 0.0022) * Math.min(speed / 7, 1)
  const chatter = roughness * (Math.sin(b.spin * 2.41) + 0.48 * Math.cos(b.spin * 4.43))
  settle(b.lift, 0.59 * rear + 0.41 * front + chatter + p.bounce - 0.018 * load, 2.36 - load * 0.27, 0.41, dt)
  settle(b.pitch, (front - rear) / wheelbase + b.speedChange * 0.0068, 2.09, 0.53, dt)
  settle(
    b.roll,
    (right - left) / 1.242 - clamp(b.yawRate * p.speed, -8, 8) * 0.0117 - load * 0.008,
    1.88,
    0.49,
    dt,
  )
  if (front > 0.022 && speed > 1 && p.tm - b.lastShock > 1.35) {
    b.lastShock = p.tm
    p.shock?.(speed)
  }
  p.bounce *= Math.exp(-dt * 10)
}
// Slide along a kerb on glancing contact. A head-on impact removes the
// normal component and gives a small rebound, leaving steering available.
function constrain(p, x, z) {
  const b = p.motion,
    r = nearest(x, z),
    bound = r.road.w * 0.5 - 0.735
  let nx = 0,
    nz = 0,
    depth = 0,
    parked = false
  if (r.d > bound) {
    nx = (r.x - x) / r.d
    nz = (r.z - z) / r.d
    depth = r.d - bound
  }
  for (const island of islands) {
    const d = dist(island, { x, z })
    if (d < 2.85 && d > 0) {
      nx = (x - island.x) / d
      nz = (z - island.z) / d
      depth = 2.85 - d
    }
  }
  // Represent a parked vehicle as a capsule along its centre line. Test
  // the nose, cabin, and engine bay separately so a kerbside scrape slides.
  for (const car of p.parked) {
    if (Math.abs(x - car.x) > 4 || Math.abs(z - car.z) > 4) continue
    for (const offset of [-0.725, 0, 0.675]) {
      const ax = x + offset * Math.sin(p.yaw) - car.x,
        az = z + offset * Math.cos(p.yaw) - car.z
      const t = clamp(ax * car.sn + az * car.cs, -car.half, car.half)
      const dx = ax - t * car.sn,
        dz = az - t * car.cs,
        d = Math.hypot(dx, dz)
      const overlap = car.radius + 0.716 - d
      if (overlap <= depth || d < 0.00001) continue
      nx = dx / d
      nz = dz / d
      depth = overlap
      parked = true
    }
  }
  if (depth > 0) {
    x += nx * (depth + 0.005)
    z += nz * (depth + 0.005)
    const approachAngle = -nx * Math.sin(p.yaw) - nz * Math.cos(p.yaw)
    const closing = -approachAngle * p.speed
    if (closing > 3.1) {
      p.hit(
        parked ? 'Parked vehicle • Auto damaged' : 'Curb strike • Auto damaged',
        Math.min(9, Math.ceil(closing * 0.74)),
      )
      b.roll.v += nx * 0.6
      b.pitch.v -= 0.29
    } else if (closing > 0) {
      p.speed *= Math.max(0, 1 - approachAngle ** 2)
      if (Math.abs(approachAngle) > 0.83) p.speed = 0
    }
    b.slip *= 0.3
  }
  p.x = x
  p.z = z
  p.y = elevation(x, z)
}
export function advance(p, dt, keys) {
  if (dt <= 0) return
  const b = p.motion,
    go = keys.has('KeyW'),
    rev = keys.has('KeyS'),
    hard = keys.has('Space')
  const wet = p.weather === 2,
    grip = wet ? 0.645 : 1
  const before = p.speed,
    speed = Math.abs(before),
    turn = Number(keys.has('KeyA')) - Number(keys.has('KeyD'))
  const mass = 433 + (p.destination ? 76 : 0)
  const sn = Math.sin(p.yaw),
    cs = Math.cos(p.yaw)
  const grade = (elevation(p.x - sn, p.z - cs) - elevation(p.x + sn, p.z + cs)) * 0.5
  p.brake = hard || (go && before < 0) || (rev && before > 0)
  p.throttle = (go || rev) && !p.brake
  p.signal = keys.has('KeyQ') ? -1 : keys.has('KeyR') ? 1 : -turn
  const prevGear = b.gear
  if (speed > [0, 4.9, 8.6, 13.2, Infinity][b.gear]) b.gear++
  if (speed < [0, 0, 3.6, 6.9, 11.4][b.gear]) b.gear--
  if (b.gear !== prevGear) b.shift = 0.108
  b.shift = Math.max(0, b.shift - dt)
  const driveRatio = [0, 1, 0.86, 0.708, 0.53][b.gear]
  const rpm = speed * [0, 828, 488, 330, 244][b.gear]
  b.rpm = follow(b.rpm, Math.max(p.throttle ? 1710 : 1020, rpm) + Number(p.throttle) * 168, 11, dt)
  const top = p.fuel <= 0 || p.condition <= 0 ? 2.4 : 13 + p.condition * 0.061
  const drag = 0.4 + speed * 0.015 + speed * speed * 0.00364 + (wet ? 0.095 : 0)
  let drive = 0
  if (p.throttle) {
    const engine = (go ? 1710 : -1110) * driveRatio * (b.shift > 0 ? 0.37 : 1)
    drive = engine / mass
  }
  const brake = (hard ? 8.64 : 6.56) * grip * (433 / mass) ** 0.35
  if (p.brake) p.speed = approach(before, 0, Math.max(1.8, brake + gravity * grade * Math.sign(before)) * dt)
  else if (p.throttle || speed > 0.02) {
    const rolling = gravity * grade
    p.speed = approach(before + (drive - rolling) * dt, 0, (drag + (p.throttle ? 0 : 0.45)) * dt)
    if (!p.throttle && before * p.speed < 0) p.speed = 0
    p.speed = clamp(p.speed, -Math.min(top, 5.3), top)
  } else p.speed = 0
  const acc = (p.speed - before) / dt
  // Steer at a finite rate. The friction ellipse leaves less cornering force
  // under heavy braking. At walking speed steering follows the fork directly.
  p.steer = follow(p.steer, turn, turn ? 7.8 : 11.2, dt)
  b.bar = p.steer * (0.611 / (1 + 0.021 * speed * speed))
  const requested = (p.speed * Math.tan(b.bar)) / wheelbase
  const lateralLimit = 7.71 * grip * Math.sqrt(1 - clamp(Math.abs(acc) / (10.75 * grip), 0, 0.935) ** 2)
  const maxYaw = lateralLimit / Math.max(speed, 0.55)
  const rate = clamp(requested, -maxYaw, maxYaw)
  b.yawRate = follow(b.yawRate, rate, (wet ? 7.7 : 12.5) + 9 / (speed + 1), dt)
  b.skid = clamp((Math.abs(requested) * speed - lateralLimit) * 0.24 + (hard ? speed * 0.046 : 0))
  const drift = (requested - rate) * speed * 0.033
  b.slip = follow(b.slip, clamp(drift, -0.17, 0.17), wet ? 4.3 : 8.3, dt)
  if (speed < 0.06) b.yawRate = b.slip = 0
  p.yaw += b.yawRate * dt
  const distance = p.speed * dt
  if (Math.abs(distance) > 0) {
    const direction = p.yaw - b.slip
    const pivot = 0.773 * b.yawRate * dt
    constrain(
      p,
      p.x - Math.sin(direction) * distance - cs * pivot,
      p.z - Math.cos(direction) * distance + sn * pivot,
    )
    b.spin -= distance / tyreRadius
    p.fuel = Math.max(
      0,
      p.fuel -
        Math.abs(distance) * (0.017 + (p.throttle ? 0.009 : 0) + Math.max(0, grade) * 0.11) * (mass / 433),
    )
    p.condition = Math.max(0, p.condition - Math.abs(distance) * (0.0017 + b.skid * 0.006))
  }
  suspension(p, dt, acc)
}
