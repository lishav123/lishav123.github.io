import * as T from 'three'
import { mesh, solid } from './art.js'
import { TAU } from './roads.js'

export function surface(root, nu, nv, fn, color, mat = solid, flip = false) {
  const pos = [],
    uv = [],
    idx = []
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu,
        v = j / nv
      const [x, y, z, tx = u, ty = v] = fn(u, v, i, j)
      pos.push(x, y, z)
      uv.push(tx, ty)
      if (i && j) {
        const a = (j - 1) * (nu + 1) + i - 1,
          b = a + 1,
          c = a + nu + 1,
          d = c + 1
        if (flip) idx.push(a, c, b, b, c, d)
        else idx.push(a, b, c, b, d, c)
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return mesh(root, g, 0, 0, 0, color, mat)
}
const signed = (a, k) => Math.sign(a) * Math.pow(Math.abs(a), k)
// Each section is [height, half width, half depth, fore/aft offset, lateral offset].
export function loft(root, profile, color, mat = solid, segments = 12, exponent = 1, flutes = 0) {
  const first = profile[0][0],
    last = profile.at(-1)[0]
  return surface(
    root,
    segments,
    profile.length - 1,
    (u, v, i, j) => {
      const [y, w, d, cz = 0, cx = 0] = profile[j]
      const a = (u - 0.5) * TAU,
        r = 1 + flutes * Math.sin(a * 7 + v)
      return [
        cx + w * signed(Math.sin(a), exponent) * r,
        y,
        cz + d * signed(Math.cos(a), exponent) * r,
        u,
        (y - first) / (last - first),
      ]
    },
    color,
    mat,
  )
}
export function pipe(root, points, radius, col, mat = solid, closed = false, sides = 7) {
  const path = new T.CatmullRomCurve3(
    points.map((v) => new T.Vector3(...v)),
    closed,
  )
  const g = new T.TubeGeometry(path, Math.max(points.length * 3, 10), radius, sides, closed)
  return mesh(root, g, 0, 0, 0, col, mat)
}
export function patch(m, id, margin = 0.006) {
  m.userData.region = [
    (id % 2) * 0.5 + margin,
    id < 2 ? 0.5 + margin : margin,
    0.5 - 2 * margin,
    0.5 - 2 * margin,
  ]
  return m
}
