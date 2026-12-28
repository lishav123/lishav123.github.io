import * as T from 'three'
export const clamp = (a, b = 0, c = 1) => Math.max(b, Math.min(a, c))
export const lerp = (a, b, t) => a + (b - a) * t
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const elevation = (x, z) =>
  13 * Math.exp(-((x - 42) ** 2 + (z - 178) ** 2) / 5350) +
  3.4 * Math.exp(-((x - 220) ** 2 + (z + 189) ** 2) / 4000)
export const TAU = Math.PI * 2
let seed = 1407
export function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export const pick = (a) => a[Math.floor(random() * a.length)]
export const lake = 'VIP Road',
  hill = 'Shyamla Hills',
  old = 'Chowk Bazaar',
  market = 'New Market',
  office = 'MP Nagar',
  arera = 'Arera Colony'
export const nodes = {
  A: [0, 86],
  B: [0, -64],
  C: [64, -145],
  D: [132, -145],
  E: [203, -145],
  F: [307, -145],
  G: [132, -64],
  H: [203, -64],
  I: [307, -64],
  J: [132, 36],
  K: [203, 36],
  L: [307, 36],
  M: [99, 137],
  N: [203, 137],
  O: [307, 137],
  P: [42, 212],
  Q: [203, 236],
  R: [307, 236],
  S: [132, -215],
  T: [203, -215],
  U: [307, -215],
  V: [64, -64],
  W: [64, 36],
  X: [64, -215],
}
export const roads = []
const links = {}
for (const k in nodes) links[k] = []
function link(id, area, w, ...via) {
  const [a, b] = id
  const curve = new T.CatmullRomCurve3([nodes[a], ...via, nodes[b]].map(([x, z]) => new T.Vector3(x, 0, z)))
  const path = curve.getSpacedPoints(Math.ceil(curve.getLength() / 2))
  const length = curve.getLength(),
    ds = length / (path.length - 1)
  const road = {
    id,
    a,
    b,
    area,
    w,
    length,
    path,
    ds,
    at(s, off = 0) {
      const v = clamp(s / ds, 0, path.length - 1.000001),
        i = Math.floor(v),
        u = path[i],
        q = path[i + 1],
        f = v - i
      const yaw = Math.atan2(u.x - q.x, u.z - q.z)
      const x = lerp(u.x, q.x, f) + Math.cos(yaw) * off,
        z = lerp(u.z, q.z, f) - Math.sin(yaw) * off
      return { x, z, y: elevation(x, z), yaw, road, s, off }
    },
  }
  roads.push(road)
  links[a].push({ to: b, road, sign: 1 })
  links[b].push({ to: a, road, sign: -1 })
  return road
}
link('AB', lake, 12, [0, 25], [0, -23])
link('BC', lake, 11, [3, -89], [24, -124])
link('CD', old, 8, [96, -139])
link('DE', old, 6, [158, -149], [177, -141])
link('EF', old, 9, [248, -153])
link('CX', old, 6, [68, -177])
link('XS', old, 7, [101, -211])
link('ST', old, 5, [172, -223])
link('TU', old, 7, [255, -208])
link('DS', old, 5, [128, -174], [138, -197])
link('ET', old, 6, [198, -179])
link('FU', old, 8)
link('BV', lake, 10)
link('VG', old, 8, [99, -69])
link('GH', old, 7, [159, -58])
link('HI', office, 13)
link('VC', old, 6, [59, -98])
link('GD', old, 5, [139, -105])
link('HE', old, 7, [195, -101])
link('IF', office, 12)
link('WV', market, 9, [72, -7])
link('JG', market, 12)
link('KH', office, 13)
link('LI', office, 15)
link('WJ', market, 11)
link('JK', market, 12)
link('KL', office, 15)
link('AW', hill, 10, [39, 72])
link('MW', hill, 10, [83, 96])
link('MJ', market, 9, [127, 92])
link('NK', arera, 13)
link('OL', office, 15)
link('PA', hill, 10, [10, 174], [-1, 120])
link('PM', hill, 9, [82, 177])
link('MN', market, 11)
link('NO', arera, 13)
link('PQ', hill, 11, [112, 245])
link('QN', arera, 12)
link('RO', arera, 12)
link('QR', arera, 12)
export const roadBy = (id) => roads.find((r) => r.id === id)
export function nearest(x, z) {
  let best = Infinity,
    r,
    s,
    ox,
    oz
  for (const e of roads) {
    const p = e.path
    for (let j = 1; j < p.length; j++) {
      const a = p[j - 1],
        b = p[j],
        u = b.x - a.x,
        v = b.z - a.z
      const t = clamp(((x - a.x) * u + (z - a.z) * v) / (u * u + v * v))
      const dx = x - a.x - t * u,
        dz = z - a.z - t * v,
        d = dx * dx + dz * dz
      if (d < best) {
        best = d
        r = e
        s = (j - 1 + t) * e.ds
        ox = dx
        oz = dz
      }
    }
  }
  const q = r.at(s)
  return { ...q, d: Math.sqrt(best), side: Math.sign(ox * Math.cos(q.yaw) - oz * Math.sin(q.yaw)) || 1 }
}
export function route(start, end) {
  const cost = {},
    trail = {},
    open = new Set(Object.keys(nodes))
  const r = start.road,
    d = end.road
  for (const n of open) cost[n] = Infinity
  cost[r.a] = start.s
  cost[r.b] = r.length - start.s
  trail[r.a] = [[r, start.s, 0]]
  trail[r.b] = [[r, start.s, r.length]]
  while (open.size) {
    let best
    for (const n of open) if (!best || cost[n] < cost[best]) best = n
    open.delete(best)
    for (const { to, road, sign } of links[best]) {
      const next = cost[best] + road.length
      if (next < cost[to]) {
        cost[to] = next
        trail[to] = trail[best].concat([[road, sign === 1 ? 0 : road.length, sign === 1 ? road.length : 0]])
      }
    }
  }
  const a = cost[d.a] + end.s,
    b = cost[d.b] + d.length - end.s
  let sections = a < b ? trail[d.a].concat([[d, 0, end.s]]) : trail[d.b].concat([[d, d.length, end.s]])
  if (r === d) sections = [[r, start.s, end.s]]
  const length = sections.reduce((v, [, a, b]) => v + Math.abs(a - b), 0)
  const points = []
  for (const [road, from, to] of sections) {
    const count = Math.max(1, Math.ceil(Math.abs(from - to) / 4))
    for (let i = 0; i < count; i++) points.push(road.at(lerp(from, to, i / count)))
  }
  points.push(end)
  return { length, points, sections }
}
export function turn(road, sign) {
  const options = links[sign === 1 ? road.b : road.a].filter((o) => o.road !== road)
  return pick(options)
}
function stop(id, s, side, name, kind = 'hail') {
  const road = roadBy(id)
  return { ...road.at(s, side * (road.w / 2 + 0.68)), name, kind }
}
export const stops = [
  stop('AB', 98, -1, 'Boat Club'),
  stop('BC', 66, -1, 'Taj-ul-Masajid'),
  stop('CD', 48, 1, 'Chowk Bazaar'),
  stop('DE', 36, -1, 'Sarafa Gali'),
  stop('TU', 39, 1, 'Itwara Market'),
  stop('GD', 36, 1, 'Jama Masjid Road'),
  stop('JG', 40, -1, 'New Market'),
  stop('AW', 41, 1, 'Kamla Park'),
  stop('PA', 65, 1, 'Shyamla Hills'),
  stop('PQ', 87, -1, 'Smart Road'),
  stop('QN', 66, 1, 'Arera Colony'),
  stop('OL', 41, -1, 'Board Office'),
  stop('LI', 55, 1, 'MP Nagar'),
  stop('KH', 45, 1, 'Jyoti Square'),
  stop('MN', 45, -1, 'TT Nagar'),
  stop('AB', 28, 1, 'Upper Lake View'),
  stop('FU', 22, -1, 'Bus Stand'),
  stop('VG', 29, 1, 'Peer Gate'),
]
export const services = [
  stop('AB', 40, -1, 'VIP Road CNG', 'service'),
  stop('HI', 50, 1, 'MP Nagar CNG', 'service'),
  stop('PM', 40, -1, 'Hilltop CNG', 'service'),
  stop('DS', 36, 1, 'Chowk CNG', 'service'),
  stop('NO', 62, -1, 'Arera CNG', 'service'),
]
export const bumps = ['DE', 'GD', 'CX', 'PA', 'NK', 'KL', 'MJ', 'VG', 'HE', 'RO', 'WV', 'BC'].map((id) => {
  const r = roadBy(id)
  return r.at(r.length * 0.55)
})
export const allStops = stops.concat(services)
export const junctions = Object.entries(nodes).map(([id, [x, z]]) => ({
  x,
  z,
  id,
  w: Math.max(...links[id].map((l) => l.road.w)),
}))
export const islands = junctions.filter((j) => ['K', 'N', 'I'].includes(j.id))
