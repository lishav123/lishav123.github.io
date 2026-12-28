import { clamp, lerp } from './roads.js'

// Neighbours keep a fixed road and pavement side. Only the longitudinal
// distance and lateral offset change, even around bends.
export function walk(n, dt, wet) {
  const r = n.p.road,
    side = Math.sign(n.normalOff),
    edge = r.w / 2
  const promenade = r.id === 'AB' && side < 0
  let speed = (wet ? 1.89 : 1.15) + 0.18 * Math.sin(n.phase)
  let pass = 0,
    avoid = 0,
    nearest = 4
  for (const other of n.neighbours) {
    const gap = (other.p.s - n.p.s) * n.sign
    if (gap < -1.2 || gap > 4.7) continue
    if (other.kind === 'hail' || other.kind === 'vendor') {
      if (Math.abs(gap) < nearest) {
        avoid = Math.abs(other.off) - edge < 1.6 ? 1 : -1
        nearest = Math.abs(gap)
      }
    } else if (other.sign !== n.sign) {
      pass = Math.max(pass, clamp((4.7 - gap) / 2.2))
    } else if (gap > 0 && Math.abs(n.off - other.off) < 0.78) {
      speed *= clamp((gap - 0.73) / 0.58)
    }
  }
  const lane = promenade ? (n.sign === 1 ? 0.91 : 1.91) : n.sign * side === 1 ? 2.18 : 1.06
  const shelter = promenade ? lane : lane > 1.6 ? 2.904 : 1.913
  let offset = wet ? shelter : lerp(Math.abs(n.normalOff) - edge, lane, pass)
  if (avoid)
    offset = lerp(offset, avoid > 0 ? (promenade ? 1.94 : 2.69) : 0.91, clamp((3.1 - nearest) / 1.98))
  const s = n.p.s + dt * speed * n.sign
  n.pace += (dt * speed * (wet ? 4.47 : 5.08)) / n.scale
  if (s > r.length - 9 || s < 9) n.sign *= -1
  n.off = lerp(n.off, side * (edge + offset), 1 - Math.exp(-dt * 3.5))
  n.p = r.at(clamp(s, 9, r.length - 9), n.off)
}
