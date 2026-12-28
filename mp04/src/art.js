import * as T from 'three'
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js'
import { TAU, random } from './roads.js'
export const white = 0xffffff
export const solid = new T.MeshLambertMaterial({ vertexColors: true })
export const shiny = new T.MeshPhongMaterial({ vertexColors: true, shininess: 36, specular: 0x434448 })
export const bright = new T.MeshBasicMaterial({ vertexColors: true })
export const dark = 0x172027
export function group(parent, x = 0, y = 0, z = 0, yaw = 0) {
  const o = new T.Group()
  o.position.set(x, y, z)
  o.rotation.y = yaw
  if (parent) parent.add(o)
  return o
}
export function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const geometries = new Map()
function cached(key, fn) {
  if (!geometries.has(key)) geometries.set(key, fn())
  return geometries.get(key)
}
const cube = new T.BoxGeometry(),
  rect = new T.PlaneGeometry()
export function mesh(o, g, x, y, z, col, mat = solid) {
  const m = new T.Mesh(g, mat)
  m.position.set(x, y, z)
  o.add(m)
  m.userData.color = col
  m.castShadow = m.receiveShadow = true
  return m
}
export function box(o, x, y, z, w, h, d, c, m, r = 0) {
  const a = mesh(
    o,
    r ? cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)) : cube,
    x,
    y,
    z,
    c,
    m,
  )
  if (!r) a.scale.set(w, h, d)
  return a
}
export function panel(o, x, y, z, w, h, m, c = white, ry = 0) {
  const a = mesh(o, rect, x, y, z, c, m)
  a.scale.set(w, h, 1)
  a.rotation.y = ry
  a.castShadow = false
  return a
}
export function cyl(o, x, y, z, r, h, c, m, n = 10, ratio = 1) {
  const g = cached('c' + n + '_' + ratio, () => new T.CylinderGeometry(ratio, 1, 1, n))
  const a = mesh(o, g, x, y, z, c, m)
  a.scale.set(r, h, r)
  return a
}
export function ball(o, x, y, z, w, h, d, c, m, n = 8) {
  const a = mesh(
    o,
    cached('s' + n, () => new T.SphereGeometry(1, n, Math.max(5, n / 2))),
    x,
    y,
    z,
    c,
    m,
  )
  a.scale.set(w, h, d)
  return a
}
const up = new T.Vector3(0, 1, 0)
export function rod(o, a, b, r, c, m, n = 6, ratio = 1) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b),
    dir = v.clone().sub(u)
  const q = cyl(o, (u.x + v.x) / 2, (u.y + v.y) / 2, (u.z + v.z) / 2, r, dir.length(), c, m, n, ratio)
  q.quaternion.setFromUnitVectors(up, dir.normalize())
  return q
}
export const texture = (map, options = {}) =>
  new T.MeshLambertMaterial({ map, vertexColors: true, ...options })
export const unlit = (map, options = {}) => new T.MeshBasicMaterial({ map, vertexColors: true, ...options })
const fade = canvas(128, 128, (c, w, h) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.5, '#ffffffa8')
  g.addColorStop(1, '#ffffff00')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
})
export const shadowMat = unlit(fade, { transparent: true, opacity: 0.74, depthWrite: false })
export const glowMat = unlit(fade, {
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
  side: T.DoubleSide,
})
export function shadow(o, x, z, w, d, y = 0.025) {
  const a = panel(o, x, y, z, w, d, shadowMat, 0x1e131a)
  a.rotation.x = -Math.PI / 2
  return a
}
// Bake small parts into spatial batches with per-vertex paint. Moving parts are baked separately.
export function bake(root, grid = 0) {
  root.updateWorldMatrix(true, true)
  const batches = new Map(),
    inv = root.matrixWorld.clone().invert(),
    matrix = new T.Matrix4(),
    normal = new T.Matrix3(),
    pt = new T.Vector3(),
    c = new T.Color()
  root.traverse((m) => {
    if (!m.isMesh) return
    matrix.multiplyMatrices(inv, m.matrixWorld)
    normal.getNormalMatrix(matrix)
    const key =
      m.material.id +
      '_' +
      (grid ? Math.floor(matrix.elements[12] / grid) + '_' + Math.floor(matrix.elements[14] / grid) : '')
    if (!batches.has(key))
      batches.set(key, { mat: m.material, pos: [], nor: [], uv: [], col: [], ind: [], cast: false })
    const b = batches.get(key),
      g = m.geometry,
      a = g.attributes,
      first = b.pos.length / 3
    b.cast ||= m.castShadow
    c.set(m.userData.color ?? white)
    const region = m.userData.region
    for (let i = 0; i < a.position.count; i++) {
      pt.fromBufferAttribute(a.position, i).applyMatrix4(matrix)
      b.pos.push(pt.x, pt.y, pt.z)
      pt.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal)
      b.nor.push(pt.x, pt.y, pt.z)
      let u = a.uv.getX(i),
        v = a.uv.getY(i)
      if (region) {
        u = region[0] + u * region[2]
        v = region[1] + v * region[3]
      }
      b.uv.push(u, v)
      b.col.push(c.r, c.g, c.b)
    }
    if (g.index) for (const j of g.index.array) b.ind.push(first + j)
    else for (let i = 0; i < a.position.count; i++) b.ind.push(first + i)
  })
  root.clear()
  for (const b of batches.values()) {
    const g = new T.BufferGeometry()
    for (const [key, data, size] of [
      ['position', b.pos, 3],
      ['normal', b.nor, 3],
      ['uv', b.uv, 2],
      ['color', b.col, 3],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, size))
    g.setIndex(b.ind)
    g.computeBoundingSphere()
    const m = new T.Mesh(g, b.mat)
    root.add(m)
    m.receiveShadow = true
    m.castShadow = b.cast
  }
  return root
}
export function noiseTexture(base, amount, size = 512) {
  const t = canvas(size, size, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const k = random(),
        b = base + amount * (k - 0.5) + (k < 0.04 ? -30 : k > 0.98 ? 32 : 0)
      pixels.data.set([b, b, b, 255], i)
    }
    ctx.putImageData(pixels, 0, 0)
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 2 ? '#30222610' : '#fff7e108'
      ctx.fillRect(random() * w, random() * h, random() * 7, random() * 1.6)
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
