import { pedestrian, animateHuman } from './characters.js'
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
  old,
  hill,
  office,
} from './roads.js'
import { makeAuto, makeBike, makeCar } from './vehicles.js'
export function population(scene, world, obstacles) {
  const npcs = []
  function human(p, kind, style = npcs.length) {
    npcs.push({
      p,
      kind,
      style,
      rig: null,
      rich: false,
      scale: (style % 2 ? 0.936 : 0.984) + random() * 0.047,
      phase: random() * TAU,
      pace: random() * TAU,
      sign: random() > 0.5 ? -1 : 1,
      off: p.off,
      normalOff: p.off,
    })
  }
  stops.forEach((p) => human(p, 'hail'))
  for (const a of world.actors) human(a, 'vendor')
  for (const r of roads) {
    if (r.id === 'AB') {
      for (const [s, off, kind, style, dir] of [
        [65.2, -7.917, 'walker', 3, -1],
        [68, -7.042, 'office', 0, 1],
        [79.5, -7.24, 'walker', 2, -1],
        [88, -7.15, 'walker', 5, 1],
        [92, -8, 'student', 4, -1],
        [80.1, 7.4, 'walker', 1, -1],
        [76, 8.18, 'office', 6, -1],
      ]) {
        human(r.at(s, off), kind, style)
        npcs.at(-1).sign = dir
      }
    }
    const count = r.id === 'AB' ? 13 : r.area === old ? 10 : r.area === hill ? 3 : 6
    for (let i = 0; i < count; i++) {
      const side = random() < 0.5 ? 1 : -1
      const a = r.at(10 + random() * (r.length - 20), side * (r.w / 2 + 0.79 + random() * 1.58))
      if (stops.some((s) => dist(a, s) < 3) || (r.id === 'AB' && a.s > 54 && a.s < 96)) continue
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
  const empty = {
    1: makeBike(0xeb3c27, true),
    3: makeBike(0x415182, true),
    5: makeBike(0x161923, true),
    6: makeAuto(false, true),
  }
  for (const [id, s, side, type] of parked) {
    const r = roadBy(id),
      a = r.at(s, side * (r.w / 2 - 0.668)),
      root = (empty[type] ?? models[type]).clone()
    root.position.set(a.x, a.y + 0.021, a.z)
    root.rotation.y = a.yaw + Math.PI + (type === 6 ? 0 : 0.265)
    const bike = type % 2 === 1 && type !== 7
    const radius = bike ? 0.288 : type === 6 ? 0.735 : 0.874
    const half = bike ? 0.584 : type === 6 ? 0.658 : 1.064
    const sn = Math.sin(root.rotation.y),
      cs = Math.cos(root.rotation.y)
    obstacles.push({ x: a.x, z: a.z, sn, cs, radius, half })
    root.rotation.order = 'YXZ'
    root.rotation.x = Math.atan((r.at(s - 0.67, a.off).y - a.y) / 0.67)
    scene.add(root)
  }
  let wait = 0
  return function move(dt, tm, player, wet) {
    for (const n of npcs) {
      const { kind } = n
      let p = n.p,
        walker = kind !== 'hail' && kind !== 'vendor'
      if (walker) {
        const r = p.road
        const speed = (wet ? 1.89 : 1.15) + 0.18 * Math.sin(n.phase)
        const s = p.s + dt * speed * n.sign
        n.pace += (dt * speed * (wet ? 4.47 : 5.08)) / n.scale
        if (s > r.length - 9 || s < 9) n.sign *= -1
        n.off = lerp(n.off, wet ? Math.sign(p.off) * (r.w / 2 + 2.83) : n.normalOff, clamp(dt * 2))
        p = n.p = r.at(clamp(s, 9, r.length - 9), n.off)
      }
      const distance = dist(p, player)
      const visible =
        distance < 55 &&
        !(
          kind === 'hail' &&
          (player.mode || p === player.origin || p === player.destination || p.cooldown > tm)
        )
      if (!visible) {
        if (n.rig) {
          scene.remove(n.rig.root)
          n.rig = null
        }
        continue
      }
      const rich = distance < (n.rich ? 22 : 18)
      if (!n.rig || rich !== n.rich) {
        if (n.rig) scene.remove(n.rig.root)
        n.rig = pedestrian(kind, n.style, rich)
        n.rich = rich
        n.rig.root.scale.setScalar(n.scale)
        scene.add(n.rig.root)
      }
      const { root } = n.rig
      let facing = p.yaw + (walker ? (n.sign === 1 ? Math.PI : 0) : ((p.off > 0 ? -1 : 1) * Math.PI) / 2)
      if (kind === 'hail' && dist(p, player) < 33) facing = Math.atan2(player.x - p.x, player.z - p.z)
      root.position.set(p.x, p.y + 0.165, p.z)
      root.rotation.y = facing
      animateHuman(n.rig, kind, n.phase, walker, n.pace, tm, wet)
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
      const target = car.road.at(car.s, -car.sign * car.road.w * car.lane * 0.5)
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
