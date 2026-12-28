import * as T from 'three'
import { group, box, ball, cyl, rod, bake, shadow, solid, shiny, dark, bright } from './art.js'
import {
  pick,
  random,
  dist,
  TAU,
  clamp,
  lerp,
  roads,
  roadBy,
  turn,
  stops,
  services,
  old,
  hill,
  office,
  islands,
} from './roads.js'
import { makeAuto, makeBike, makeCar } from './vehicles.js'
function person(kind, index) {
  const root = group(),
    body = group(root),
    lady = index % 3 === 0,
    bag = kind === 'student' || kind === 'office'
  const skin = pick([0x9b5332, 0xc28258, 0x995934, 0xa96237, 0x703f2d])
  const color =
    kind === 'student'
      ? 0xe3eff3
      : kind === 'office'
        ? 0xc8d9eb
        : pick([0x0a8d90, 0xf09021, 0xc63832, 0x377aba, 0xfce9cb, 0x602a73, 0xeb4b72])
  const pants = kind === 'student' ? 0x243961 : pick([0x2d2824, 0x283452, 0x5d4339])
  const hair = 0x221818
  shadow(body, 0, 0, 1.03, 0.891, 0.033)
  cyl(body, 0, 1.116, 0, 0.182, 0.535, color, solid, 8, 1.18).scale.z = 0.135
  cyl(body, 0, 1.436, 0, 0.073, 0.19, skin)
  ball(body, 0, 1.577, 0, 0.136, 0.178, 0.14, skin)
  ball(body, 0, 1.669, -0.012, 0.148, 0.119, 0.148, hair)
  ball(body, 0, 1.635, 0.13, 0.031, 0.046, 0.032, skin)
  for (let s of [-1, 1]) {
    ball(body, s * 0.049, 1.605, 0.126, 0.013, 0.01, 0.009, dark)
    ball(body, s * 0.131, 1.569, 0, 0.021, 0.039, 0.022, skin)
  }
  if (lady) {
    ball(body, 0, 1.551, -0.117, 0.108, 0.117, 0.113, hair)
    cyl(body, 0, 0.733, 0, 0.243, 0.559, color, solid, 9, 0.723)
    rod(body, [-0.175, 1.372, 0.118], [0.165, 0.906, 0.146], 0.071, 0xffb929)
  } else if (kind === 'vendor') {
    box(body, 0, 0.963, 0.143, 0.316, 0.523, 0.04, 0xe8d3ac)
    cyl(body, 0, 1.761, 0, 0.165, 0.085, 0xe8decd)
  } else if (bag) {
    box(body, 0, 1.134, -0.158, 0.348, 0.456, 0.217, pants)
    for (let s of [-1, 1]) box(body, s * 0.136, 1.224, 0, 0.043, 0.344, 0.32, pants)
  }
  bake(body)
  const arms = [],
    legs = []
  for (let s of [-1, 1]) {
    const leg = group(root, s * 0.096, 0.887, 0)
    cyl(leg, 0, -0.386, 0, 0.078, 0.8, pants, solid, 7, 1.1)
    box(leg, 0, -0.811, 0.044, 0.159, 0.124, 0.271, 0x252124)
    legs.push(bake(leg))
    const arm = group(root, s * 0.211, 1.326, 0)
    cyl(arm, 0, -0.135, 0, 0.071, 0.271, color, solid, 7, 1.15)
    rod(arm, [0, -0.239, 0], [0, -0.532, 0.059], 0.054, skin)
    ball(arm, 0, -0.555, 0.061, 0.055, 0.087, 0.063, skin)
    arms.push(bake(arm))
  }
  return { root, arms, legs, body }
}
export function population(scene, world) {
  const npcs = []
  let templates = {}
  function human(p, kind) {
    const id = kind + ':' + (npcs.length % 6)
    if (!templates[id]) templates[id] = person(kind, npcs.length)
    const root = templates[id].root.clone()
    root.scale.setScalar(0.91 + random() * 0.15)
    scene.add(root)
    const [body, l1, a1, l2, a2] = root.children
    npcs.push({
      p,
      kind,
      root,
      body,
      legs: [l1, l2],
      arms: [a1, a2],
      phase: random() * TAU,
      sign: random() > 0.5 ? -1 : 1,
      off: p.off,
      normalOff: p.off,
      start: p.s,
    })
  }
  stops.forEach((p) => human(p, 'hail'))
  for (const a of world.actors) human(a, 'vendor')
  for (const r of roads) {
    const count = r.id === 'AB' ? 19 : r.area === old ? 10 : r.area === hill ? 3 : 6
    for (let i = 0; i < count; i++) {
      const side = random() < 0.5 ? 1 : -1
      const a = r.at(10 + random() * (r.length - 20), side * (r.w / 2 + 0.79 + random() * 1.58))
      if (stops.some((s) => dist(a, s) < 3)) continue
      human(a, pick(['walker', 'student', 'office', 'walker']))
    }
  }
  const fleet = [],
    models = [
      makeAuto(),
      makeBike(0xeb3c27),
      makeCar(0xeee9d6),
      makeBike(0x415182),
      makeCar(0xd44d28),
      makeBike(0x161923),
      makeAuto(),
      makeCar(0x20617f),
    ]
  function spawn(r, s, sign, type, lane = 0.528) {
    const root = models[type].clone()
    scene.add(root)
    fleet.push({
      road: r,
      s,
      sign,
      root,
      type,
      lane,
      speed: 0,
      max: 4 + random() * 3.1,
      off: 0,
      p: null,
      bike: [1, 3, 5].includes(type),
    })
  }
  const ab = roadBy('AB')
  spawn(ab, 103, 1, 0, 0.32)
  spawn(ab, 96, -1, 1, 0.317)
  spawn(ab, 115, -1, 2, 0.679)
  spawn(ab, 136, -1, 6)
  spawn(ab, 22, 1, 4)
  spawn(ab, 118, 1, 3, 0.689)
  for (const r of roads.slice(1)) {
    for (let i = 0; i < (r.area === office ? 4 : r.w > 9 ? 2 : 1); i++)
      spawn(r, (0.185 + 0.223 * i) * r.length, i % 2 ? 1 : -1, Math.floor(random() * models.length))
  }
  const parked = [
    ['AB', 81, 1, 5],
    ['AB', 84, 1, 3],
    ['AB', 108, 1, 6],
    ['AB', 129, -1, 1],
    ['AB', 56, 1, 7],
    ['AB', 138, 1, 4],
  ]
  for (const r of roads.slice(1)) if (r.w >= 8) parked.push([r.id, r.length * 0.67, 1, pick([1, 3, 5, 6])])
  for (const [id, s, side, type] of parked) {
    const r = roadBy(id),
      a = r.at(s, side * (r.w / 2 - 0.668)),
      root = models[type].clone()
    root.position.set(a.x, a.y + 0.069, a.z)
    root.rotation.y = a.yaw + Math.PI + (type === 6 ? 0 : 0.265)
    scene.add(root)
  }
  let wait = 0
  return function move(dt, tm, player, wet) {
    for (const n of npcs) {
      const { root, kind, arms, legs } = n
      let p = n.p,
        walker = kind !== 'hail' && kind !== 'vendor'
      if (walker) {
        const r = p.road
        const s = p.s + dt * (wet ? 1.94 : 0.85) * n.sign
        if (s > r.length - 9 || s < 9) n.sign *= -1
        n.off = lerp(n.off, wet ? Math.sign(p.off) * (r.w / 2 + 2.83) : n.normalOff, clamp(dt * 2))
        p = n.p = r.at(clamp(s, 9, r.length - 9), n.off)
      }
      root.visible =
        dist(p, player) < 77 &&
        !(
          kind === 'hail' &&
          (player.mode || p === player.origin || p === player.destination || p.cooldown > tm)
        )
      if (!root.visible) continue
      let facing = p.yaw + (walker ? (n.sign === 1 ? Math.PI : 0) : ((p.off > 0 ? -1 : 1) * Math.PI) / 2)
      if (kind === 'hail' && dist(p, player) < 33) facing = Math.atan2(player.x - p.x, player.z - p.z)
      const step = walker ? Math.sin(tm * (wet ? 10 : 5.2) + n.phase) * 0.461 : 0
      root.position.set(p.x, p.y + 0.165 + Math.abs(step) * 0.087, p.z)
      root.rotation.y = facing
      legs[0].rotation.x = step
      legs[1].rotation.x = -step
      arms[0].rotation.x = -step - 0.12
      arms[1].rotation.x = step - 0.12
      arms[0].rotation.z = -0.134
      arms[1].rotation.z = 0.121
      if (kind === 'hail') arms[1].rotation.z = 2.624 + Math.sin(tm * 5 + n.phase) * 0.375
      if (kind === 'vendor') arms[0].rotation.x = -0.85 + Math.sin(tm * 2.2 + n.phase) * 0.402
    }
    wait = Math.max(0, wait - dt)
    for (const car of fleet) {
      const { root, road: r, sign } = car
      let speed = car.max * (wet ? 0.71 : 1) * (r.area === old ? 0.65 : r.area === office ? 1.28 : 1)
      const offset = -sign * r.w * car.lane * 0.5
      if (car.p) {
        const p = car.p,
          d = dist(player, p)
        if (d < 10) {
          const dx = player.x - p.x,
            dz = player.z - p.z,
            forward = sign * (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz)
          const side = Math.cos(p.yaw) * dx - Math.sin(p.yaw) * dz
          if (forward > 0 && Math.abs(side) < 1.94) speed *= clamp((forward - 3.9) / 4)
          const projected = player.speed * sign * Math.cos(player.yaw - p.yaw)
          const closing = projected - car.speed
          const overlap = Math.abs(side) < (car.bike ? 1.01 : 1.48)
          if (overlap && forward < 0 && forward > -3.46 && projected > 0 && closing > 0 && closing < 5.5) {
            player.speed = Math.min(player.speed, car.speed)
          }
          if (
            overlap &&
            forward > -2.42 &&
            forward < 1.82 &&
            wait === 0 &&
            Math.abs(player.speed) > 2.3 &&
            Math.abs(closing) > 5.5
          ) {
            player.hit('Traffic! • ज़रा आराम से', 4)
            wait = 1.85
          }
        }
        for (const other of fleet) {
          if (other === car || other.road !== r || other.sign !== sign) continue
          const gap = (other.s - car.s) * sign
          if (gap > 0 && gap < 8) speed *= clamp((gap - 4.34) / 3.14)
        }
      }
      car.speed = lerp(car.speed, speed, clamp(dt * 3))
      car.s += dt * sign * car.speed
      if (car.s > r.length || car.s < 0) {
        const next = turn(r, sign)
        car.road = next.road
        car.sign = next.sign
        car.s = next.sign === 1 ? 0 : car.road.length
        if (sign !== next.sign && car.p) car.p.yaw += Math.PI
      }
      const target = car.road.at(car.s, offset)
      const a = { ...target }
      if (car.p && dt > 0) {
        const smooth = clamp(dt * 11)
        a.x = lerp(car.p.x, target.x, smooth)
        a.z = lerp(car.p.z, target.z, smooth)
        const diff = target.yaw - car.p.yaw
        a.yaw = car.p.yaw + Math.atan2(Math.sin(diff), Math.cos(diff)) * smooth
      }
      car.p = a
      root.visible = dist(a, player) < 113
      if (!root.visible) continue
      const yaw = a.yaw + (car.sign === 1 ? 0 : Math.PI)
      const sub = car.road.at(car.s + 0.86, offset)
      root.position.set(a.x, a.y + 0.032, a.z)
      root.rotation.order = 'YXZ'
      root.rotation.y = yaw
      root.rotation.x = Math.atan((sub.y - a.y) / 0.86) * car.sign
      if (car.bike) root.rotation.z = 0.055 * Math.sin(tm * 2.01 + car.s * 0.135)
    }
  }
}
