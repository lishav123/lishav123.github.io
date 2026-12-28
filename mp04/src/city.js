import * as T from 'three'
import {
  group,
  box,
  ball,
  rod,
  cyl,
  mesh,
  bake,
  bright,
  solid,
  shiny,
  texture,
  unlit,
  canvas,
  dark,
  panel,
  white,
  glowMat,
  shadow,
  noiseTexture,
} from './art.js'
import {
  roads,
  clamp,
  dist,
  TAU,
  pick,
  random,
  lake,
  hill,
  old,
  office,
  market,
  arera,
  allStops,
  services,
  stops,
  bumps,
  elevation,
  nearest,
  junctions,
  islands,
  roadBy,
} from './roads.js'
const signs = [
  ['शर्मा चाय', 'SHARMA CHAI', '#a12012', '#fff2bb'],
  ['NEW  INDIA  BAKERY', 'बेकरी   •   केक   •   बिस्किट', '#164d4b', '#f7d390'],
  ['भोपाल  मेडिकल', 'BHOPAL  MEDICAL   +', '#047759', '#ffffff'],
  ['ROYAL  MOBILE', 'मोबाइल रिपेयर  •  ACCESSORIES', '#18477a', '#fff'],
  ['गुप्ता किराना', 'GUPTA  GENERAL  STORE', '#da8a1d', '#41232a'],
  ['न्यू  मार्केट', 'HANDLOOM  •  SAREES', '#902042', '#fff3c5'],
  ['SAGAR  COMPUTERS', 'SALES    •    SERVICE', '#124d96', '#ffffee'],
  ['नमकीन भण्डार', 'BHOPALI  SWEETS  &  SNACKS', '#c93b14', '#ffec85'],
  ['CENTRAL  COACHING', 'JEE   •   NEET   •   MPPSC', '#f5d55a', '#222943'],
  ['LAKE VIEW CAFÉ', 'COFFEE    •    CHAI    •    POHA', '#14433f', '#fff1cf'],
  ['अपना  ढाबा', 'APNA  DHABA   •   PURE VEG', '#e95325', '#fff3cb'],
  ['CITY  OPTICALS', 'VISION CENTRE  •  SINCE 1985', '#282b36', '#ffffff'],
  ['मालवा  वस्त्रालय', 'MALWA FASHIONS', '#953544', '#ffdd93'],
  ['BANK  OF  BHOPAL', 'ATM     |     MP  NAGAR', '#2f5897', '#fff'],
  ['AUTO  CARE', 'CNG   •   REPAIRS', '#037050', '#fffcef'],
  ['भोपाल  सिटी  बस', 'BCLL   •   BUS STOP', '#266399', '#fff'],
  ['↑   चौक बाज़ार', 'CHOWK  BAZAAR    ↑', '#126140', '#fff'],
  ['न्यू मार्केट    →', 'NEW  MARKET     →', '#106140', '#fff'],
  ['वीआईपी रोड', 'VIP  ROAD', '#175385', '#fff'],
  ['↑   श्यामला हिल्स', 'SHYAMLA HILLS   ↑', '#106140', '#fff'],
  ['↑   एम पी नगर', 'MP NAGAR    ↑', '#106140', '#fff'],
  ['बड़ा तालाब', 'UPPER  LAKE', '#125988', '#fff'],
  ['भोपाल  में  आपका  स्वागत  है', 'WELCOME  TO  BHOPAL', '#15716d', '#ffebb4'],
  ['ARERA  COLONY', 'अरेरा कॉलोनी    →', '#106140', '#fff'],
]
const street = 0x414346
function atlas() {
  return texture(
    canvas(2048, 1024, (c) => {
      signs.forEach(([a, b, bg, fg], i) => {
        c.save()
        c.translate((i % 4) * 512, Math.floor(i / 4) * 160)
        c.fillStyle = bg
        c.fillRect(0, 0, 512, 160)
        c.strokeStyle = fg
        c.lineWidth = 3
        c.strokeRect(7, 7, 498, 146)
        c.fillStyle = fg
        c.textAlign = 'center'
        c.font = '800 69px Cond, Hindi'
        c.fillText(a, 256, 83, 466)
        c.font = '700 ' + (i >= 16 ? '46' : '32') + 'px Barlow, Hindi'
        c.fillText(b, 256, 136, 465)
        c.restore()
      })
    }),
  )
}
let boardMat, facadeMat
function sign(o, i, x, y, z, w, h, r = 0) {
  const a = panel(o, x, y, z, w, h, boardMat, white, r)
  a.userData.region = [
    ((i % 4) * 512 + 2) / 2048,
    1 - (Math.floor(i / 4) * 160 + 158) / 1024,
    508 / 2048,
    156 / 1024,
  ]
}
function facade() {
  return texture(
    canvas(2048, 1024, (c) => {
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate((i % 4) * 512, Math.floor(i / 4) * 512)
        const shut = i === 2 || i === 6
        c.fillStyle = shut ? '#767973' : '#261e1c'
        c.fillRect(0, 0, 512, 512)
        if (shut) {
          for (let y = 0; y < 512; y += 11) {
            c.fillStyle = '#1c202585'
            c.fillRect(0, y, 512, 4)
            c.fillStyle = '#ead4bc76'
            c.fillRect(0, y + 5, 512, 2)
          }
        } else {
          for (let x of [12, 326]) {
            c.fillStyle = '#423128'
            c.fillRect(x, 5, 174, 490)
            for (let y = 36; y < 476; y += 75) {
              for (let j = 0; j < 9; j++) {
                c.fillStyle = pick([
                  '#b94123',
                  '#fbb845',
                  '#8a2319',
                  '#e8b67c',
                  '#057882',
                  '#f1eee4',
                  '#89a45a',
                ])
                c.fillRect(x + j * 18, y + random() * 23, 15, 54)
                c.fillStyle = '#fdf3e693'
                c.fillRect(x + j * 18, y + 21, 15, 12)
              }
              c.fillStyle = '#211919'
              c.fillRect(x, y + 57, 174, 14)
            }
          }
          c.fillStyle = '#ac8752'
          c.fillRect(240, 42, 9, 430)
          c.fillStyle = '#fff4c1'
          c.fillRect(80, 24, 351, 8)
          if (i % 2) {
            c.fillStyle = '#327d895c'
            c.fillRect(0, 0, 512, 512)
          }
        }
        const g = c.createLinearGradient(0, 0, 0, 512)
        g.addColorStop(0, '#140e17c4')
        g.addColorStop(0.45, '#160c1c33')
        g.addColorStop(1, '#120d13d9')
        c.fillStyle = g
        c.fillRect(0, 0, 512, 512)
        c.restore()
      }
    }),
  )
}
function shop(o, w, area, idx, far = false) {
  const high = area === office,
    classic = area === old
  const floors = high
    ? 3 + Math.floor(random() * 4)
    : classic
      ? 1 + Math.floor(random() * 3)
      : Math.floor(random() * 3) + 1
  const h = 3.9 + floors * 2.92
  const wall = pick([0xf9dbac, 0xf7bd87, 0xe4c18e, 0xf1dfc5, 0xdb956f, 0x8fbcba, 0xd49481, 0xd4c9aa])
  const trim = pick([0xffecd0, 0xbda070, 0xc09e8d, 0xead7c9])
  const color = pick([0x175e66, 0xa3271b, 0xd95d18, 0xc38f17, 0x1a436d, 0x88202f])
  box(o, 0, h / 2 - 0.7, -4.65, w - 0.12, h + 1.4, 9.3, wall)
  box(o, 0, h, -4.69, w + 0.21, 0.26, 9.84, trim)
  box(o, 0.7, h + 0.2, -3.1, w * 0.49, 0.55, 4, wall)
  if (random() < 0.45) cyl(o, -1, h + 1, -3, 0.81, 1.6, dark)
  for (let f = 0; f < floors; f++) {
    const y = 5.33 + f * 2.92
    if (high) {
      box(o, 0, y, 0.06, w - 0.5, 1.89, 0.2, 0x284051, shiny)
      for (let x = -w * 0.41; x < w * 0.48; x += 1.68) box(o, x, y, 0.18, 0.081, 1.91, 0.04, trim)
    } else {
      for (let x of [-w * 0.29, 0, w * 0.29]) {
        box(o, x, y, 0.055, 1.48, 1.9, 0.126, trim)
        box(o, x, y, 0.14, 1.232, 1.66, 0.076, pick([0x34434a, 0x422f2a, 0x20343a, 0x6b6255]))
        box(o, x, y, 0.199, 0.071, 1.73, 0.068, trim)
        box(o, x, y + 0.92, 0.19, 1.679, 0.13, 0.69, trim)
        if (classic) ball(o, x, y + 0.75, 0.109, 0.604, 0.422, 0.08, 0x412c28)
      }
      if (random() < 0.6) {
        box(o, 0, y - 1.07, 0.43, w, 0.24, 1.2, trim)
        for (let j of [0, 0.62]) box(o, 0, y - 0.81 + j, 1.01, w, 0.078, 0.068, dark)
        for (let j = -w / 2; j < w / 2; j += 0.52) box(o, j, y - 0.56, 1.01, 0.045, 0.915, 0.052, dark)
      }
    }
  }
  box(o, 0, 1.32, 0.046, w - 0.57, 2.62, 0.23, 0x493930)
  const n = Math.floor(random() * 8)
  const p = panel(o, 0, 1.32, 0.17, w - 0.73, 2.6, facadeMat)
  p.userData.region = [(n % 4) / 4 + 0.001, 1 - (1 + Math.floor(n / 4)) * 0.5 + 0.001, 0.248, 0.498]
  box(o, 0, 3.318, 0.204, w - 0.21, 1.255, 0.335, dark)
  sign(o, idx, 0, 3.318, 0.379, w - 0.338, 1.175)
  if (!high || random() < 0.4) {
    const a = group(o, 0, 2.702, 0.178)
    a.rotation.x = 0.259
    for (let j = 0; j < 14; j++) {
      const x = ((j - 6.5) * (w - 0.44)) / 14,
        c = j % 2 ? color : 0xffe7bd
      box(a, x, 0, 0.692, (w - 0.44) / 14 + 0.005, 0.064, 1.434, c)
      box(a, x, -0.106, 1.4, (w - 0.44) / 14 + 0.006, 0.202, 0.04, c)
    }
  }
  box(o, 0, 0.105, 0.62, w, 0.226, 1.36, 0xb7a69b)
}
function cart(o, index) {
  const color = [0xe34722, 0x0d8d91, 0xe5920a, 0x287339][index % 4]
  for (let x of [-0.64, 0.64]) {
    for (let z of [-0.317, 0.317]) {
      cyl(o, x, 0.309, z, 0.3, 0.078, 0x302527, solid, 12).rotation.x = Math.PI / 2
      cyl(o, x, 0.309, z, 0.23, 0.088, 0xab9982, solid, 12).rotation.x = Math.PI / 2
    }
  }
  box(o, 0, 0.746, 0, 1.95, 0.406, 0.86, color)
  box(o, 0, 0.95, 0, 2.1, 0.071, 1.051, 0xf9c783)
  cyl(o, 0, 1.741, -0.24, 0.036, 2.4, 0x4d3525)
  const colors = [color, 0xffd75a, 0xfdf0c1]
  for (let j = 0; j < 10; j++) {
    const g = new T.CylinderGeometry(0.101, 1.42, 0.59, 1, 1, true, (j * TAU) / 10, TAU / 10)
    mesh(o, g, 0, 2.571, 0, colors[j % 2], solid)
  }
  for (let k = -1; k < 2; k++) {
    box(o, k * 0.616, 1.038, 0, 0.586, 0.16, 0.74, 0x8d5525)
    for (let j = 0; j < 14; j++)
      ball(
        o,
        k * 0.614 + random() * 0.436 - 0.218,
        1.14 + random() * 0.117,
        random() * 0.53 - 0.265,
        0.092,
        0.092,
        0.092,
        [0xed3a12, 0xffad06, 0x91b61c][k + 1],
        solid,
        5,
      )
  }
  panel(o, 0, 1.892, 0.1, 2.3, 2.3, glowMat, 0xffb031)
  ball(o, 0, 2.12, 0, 0.093, 0.106, 0.086, 0xffd472, bright)
  shadow(o, 0, 0, 3, 2)
}
function mosque(root, x, z, scale) {
  const o = group(root, x, 0, z)
  o.scale.setScalar(scale)
  const pink = 0xdb795f,
    sand = 0xfce5bf,
    stone = 0x9e473e,
    marble = 0xfff4d9
  function crown(x, y, r, z) {
    cyl(o, x, y, z, r * 0.88, 1.5 * r, sand, solid, 20)
    ball(o, x, y + r * 0.84, z, r, 1.1 * r, r, marble, solid, 28)
    cyl(o, x, y + r * 1.77, z, r * 0.569, r * 0.79, marble, solid, 20, 0.023)
    cyl(o, x, y + r * 2.213, z, r * 0.053, r * 0.786, 0x9a6417, solid, 10, 0.22)
    ball(o, x, y + r * 2.204, z, r * 0.102, r * 0.105, r * 0.102, 0xd7992b)
  }
  box(o, 0, 6, 0, 49, 12, 18, pink)
  for (let i = -5; i <= 5; i++) {
    const x = i * 4.3
    box(o, x, 5, 9.1, 3.46, 8.3, 0.5, stone)
    ball(o, x, 9.15, 9.1, 1.71, 1.84, 0.26, stone)
    box(o, x, 4.5, 9.4, 2.71, 7.75, 0.25, 0x502f32)
    ball(o, x, 8.4, 9.4, 1.35, 1.95, 0.2, 0x502f32)
    cyl(o, x, 12.74, 9, 0.305, 1.85, sand, solid, 8, 0.17)
  }
  box(o, 0, 12, 0, 49.9, 0.486, 18.9, sand)
  for (const y of [1, 1.52, 11.19, 11.76]) box(o, 0, y, 9.32, 49, 0.228, 0.689, sand)
  for (let j of [-1, 0, 1]) {
    const x = j * 13
    for (let i = -5; i <= 5; i++) cyl(o, x + i * 0.883, 13.28, 5, 0.268, 3, stone, solid, 6)
    box(o, x, 13.63, 5, 10, 0.537, 0.88, sand)
  }
  for (let j of [-1, 0, 1]) crown(13 * j, j ? 12.1 : 13.1, j ? 4.46 : 6, 0)
  for (let x of [-25, 25]) {
    for (let j = 0; j <= 3; j++) {
      const r = 2.248 - j * 0.267,
        y = j * 8.24
      cyl(o, x, y + 4.15, 7, r, 8.33, pink, solid, 12, 0.923)
      for (const dy of [0, 6.81, 7.422, 7.89])
        cyl(o, x, y + dy, 7, r + (dy > 7 ? 0.5 : 0.107), 0.304, sand, solid, 12)
      for (let a = 0; a < TAU; a += TAU / 8)
        cyl(o, x + Math.sin(a) * r * 0.965, y + 3.44, 7 + Math.cos(a) * r * 0.965, 0.149, 6.45, stone)
    }
    crown(x, 33.3, 1.92, 7)
  }
}
function treeTexture() {
  return texture(
    canvas(512, 512, (c) => {
      function branch(x, y, a, l, r) {
        const x2 = x + Math.sin(a) * l,
          y2 = y - Math.cos(a) * l
        c.strokeStyle = '#4e3c22'
        c.lineWidth = r
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x2, y2)
        c.stroke()
        if (r > 1.6)
          for (let j of [-1, 0, 1])
            branch(x2, y2, a + j * (0.49 + random() * 0.54), l * (0.54 + random() * 0.235), r * 0.582)
        else
          for (let j = 0; j < 90; j++) {
            const dx = random() * 62 - 31,
              dy = random() * 51 - 26
            if (
              dx * dx + dy * dy > 815 ||
              (x2 + dx - 256) ** 2 / 249 ** 2 + (y2 + dy - 239) ** 2 / 237 ** 2 > 1
            )
              continue
            c.fillStyle = pick(
              dy > 0 ? ['#354e26', '#586728', '#6a7924'] : ['#8f9b32', '#5c812d', '#a5ac47', '#789033'],
            )
            c.beginPath()
            c.ellipse(x2 + dx, y2 + dy, 3 + random() * 5, 2 + random() * 3, random() * 3, 0, TAU)
            c.fill()
          }
      }
      for (let i = -1; i <= 1; i++) branch(256, 489, i * 0.503, 102, 16)
    }),
    { transparent: false, alphaTest: 0.49, side: T.DoubleSide },
  )
}
function palmTexture() {
  return texture(
    canvas(512, 192, (c) => {
      c.strokeStyle = '#80783c'
      c.lineWidth = 4
      c.beginPath()
      c.moveTo(0, 158)
      c.quadraticCurveTo(236, -98, 512, 159)
      c.stroke()
      for (let i = 0; i < 230; i++) {
        let t = i / 230,
          x = t * 512,
          y = 158 - 514 * t * (1 - t),
          l = Math.sin(t * Math.PI) * (0.55 + random() * 0.475)
        c.strokeStyle = pick(['#506528', '#7a852b', '#909432', '#445e24', '#293f27'])
        c.lineWidth = 1 + random() * 4
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 54 * l, y + 23 * l, x + 80 * l, y + 114 * l)
        c.stroke()
      }
    }),
    { side: T.DoubleSide, alphaTest: 0.42 },
  )
}
let leaves, frond
function tree(o, palm = false, scale = 1) {
  o.scale.setScalar(scale)
  if (palm) {
    for (let j = 0; j < 21; j++)
      cyl(
        o,
        j * j * 0.001,
        0.405 * j + 0.21,
        0,
        0.212 - j * 0.003,
        0.42,
        j % 2 ? 0x775138 : 0x886143,
        solid,
        7,
        0.859,
      )
    for (let j = 0; j < 16; j++) {
      const a = group(o, 0.449, 8.51, 0, (TAU * j) / 16)
      a.rotation.z = random() * 0.92 - 0.44
      const p = panel(a, 2, 0.491, 0, 4.1, 2.29, frond)
      p.rotation.x = random() - 0.53
      p.castShadow = true
    }
  } else {
    cyl(o, 0, 1.963, 0, 0.237, 3.92, 0x583e2e, solid, 7, 0.66)
    for (let j = 0; j < 3; j++) {
      const p = panel(o, 0, 6.32, 0, 9.87, 9.14, leaves, white, (j * Math.PI) / 3)
      p.castShadow = true
    }
  }
  shadow(o, 0, 0, 2.9, 2)
}
function lamp(o) {
  const c = 0x27323a
  cyl(o, 0, 3.415, 0, 0.092, 6.83, c, solid, 8, 0.67)
  cyl(o, 0, 0.511, 0, 0.176, 1.022, c)
  rod(o, [0, 5.92, 0], [0, 6.817, 1.153], 0.041, c)
  rod(o, [0, 6.79, 0], [0, 6.971, 1.384], 0.068, c)
  ball(o, 0, 6.927, 1.423, 0.28, 0.122, 0.506, c)
  ball(o, 0, 6.855, 1.423, 0.263, 0.107, 0.455, 0xfff3cd, bright)
  panel(o, 0, 6.71, 1.431, 3.8, 3.8, glowMat, 0xffbf5b)
}
function roadBoard(o, index) {
  for (const s of [-1, 1]) cyl(o, s * 1.941, 2.308, 0, 0.069, 4.614, 0x7f847f)
  box(o, 0, 4.856, 0, 4.365, 2.585, 0.133, 0x60696d)
  sign(o, index, 0, 5.47, 0.076, 4.284, 1.256)
  sign(o, index === 16 ? 17 : 18, 0, 4.202, 0.076, 4.284, 1.245)
}

function buildStreets(scene) {
  const tex = noiseTexture(190, 82)
  tex.anisotropy = 8
  const mat = new T.MeshPhongMaterial({ map: tex, color: 0x7e7a7c, shininess: 8, specular: 0x121016 })
  const pos = [],
    idx = [],
    uv = []
  const alt = texture(noiseTexture(186, 31, 128))
  function ribbon(r, w, dy, target) {
    const path = r.path
    for (let i = 0; i < path.length; i++) {
      const a = r.at(i * r.ds)
      for (let sign of [-1, 1]) {
        let x = a.x + sign * w * Math.cos(a.yaw),
          z = a.z - sign * w * Math.sin(a.yaw)
        target.pos.push(x, elevation(x, z) + dy, z)
        target.uv.push(x * 0.213, z * 0.213)
      }
      let j = target.pos.length / 3 - 2
      if (i) target.idx.push(j - 2, j - 1, j, j, j - 1, j + 1)
    }
  }
  const pavement = { pos: [], idx: [], uv: [] }
  for (const r of roads) {
    ribbon(r, r.w / 2, 0.008, { pos, idx, uv })
    ribbon(r, r.w / 2 + 3.54, -0.046, pavement)
  }
  for (const j of junctions) {
    // Give the sweeps a continuous asphalt apron, including the outer corners.
    const first = pos.length / 3
    function vertex(x, z) {
      pos.push(x, elevation(x, z) + 0.024, z)
      uv.push(x * 0.213, z * 0.213)
    }
    vertex(j.x, j.z)
    for (let i = 0; i <= 20; i++) {
      const angle = (TAU * i) / 20
      vertex(j.x + Math.sin(angle) * j.w * 0.51, j.z + Math.cos(angle) * j.w * 0.51)
      if (i) idx.push(first, first + i, first + i + 1)
    }
  }
  function ground({ pos, idx, uv }, m) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    const o = new T.Mesh(g, m)
    scene.add(o)
    o.receiveShadow = true
    o.castShadow = false
  }
  ground({ pos, idx, uv }, mat)
  alt.vertexColors = false
  alt.color.set(0xe5c8ac)
  ground(pavement, alt)
  const land = new T.PlaneGeometry(540, 750, 170, 235)
  land.rotateX(-Math.PI / 2)
  land.translate(259, 0, 0)
  const a = land.attributes.position
  for (let i = 0; i < a.count; i++) a.setY(i, elevation(a.getX(i), a.getZ(i)) - 0.116)
  land.computeVertexNormals()
  const dirt = new T.Mesh(land, new T.MeshLambertMaterial({ color: 0xa6996a }))
  scene.add(dirt)
  dirt.receiveShadow = true
  return mat
}
function sloped(parent, r, s, off = 0, angle = 0) {
  const p = r.at(s, off),
    o = group(parent, p.x, p.y, p.z, p.yaw)
  const a = 0.16,
    tilt = (dx, dz) =>
      (elevation(p.x + dx * a, p.z + dz * a) - elevation(p.x - dx * a, p.z - dz * a)) / (2 * a)
  const c = Math.cos(p.yaw),
    v = Math.sin(p.yaw)
  o.rotation.order = 'YXZ'
  o.rotation.x = -Math.atan(tilt(v, c))
  o.rotation.z = Math.atan(tilt(c, -v))
  return angle ? group(o, 0, 0, 0, angle) : o
}
export function city(scene) {
  const roadMat = buildStreets(scene)
  const poolMat = unlit(
    canvas(64, 192, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#ffb33a00')
      grad.addColorStop(0.45, '#ffd484ad')
      grad.addColorStop(1, '#d7a15600')
      c.fillStyle = grad
      for (let i = 0; i < 192; i++) {
        const size = 14 + Math.sin(21.1 * i) * 8 + Math.cos(5.7 * i) * 8
        c.fillRect(32 - size, i, 2 * size, 1)
      }
    }),
    { blending: T.AdditiveBlending, transparent: true, depthWrite: false },
  )
  const reflections = group(scene)
  boardMat = atlas()
  facadeMat = facade()
  leaves = treeTexture()
  frond = palmTexture()
  const actors = [],
    crates = [],
    buildings = [],
    lamps = [],
    trees = []
  let batch = group(scene),
    count = 0
  const clear = (p, rad) => allStops.every((q) => dist(q, p) > rad)
  for (const r of roads) {
    const half = r.w / 2,
      isLake = r.id === 'AB',
      wide = r.w > 11
    const edge = r.area === old ? 5.2 : 8.4
    for (let s = edge; s < r.length - edge; s += 1.497) {
      const o = sloped(batch, r, s)
      const mark = 0xf2e4bb
      if (Math.round((s - edge) / 1.497) % 4 < 2) box(o, 0, 0.038, 0, 0.139, 0.014, 1.51, mark)
      for (let side of [-1, 1]) {
        box(o, side * (half - 0.37), 0.039, 0, 0.107, 0.012, 1.53, mark)
        if (wide && Math.round((s - edge) / 1.497) % 5 < 2)
          box(o, side * half * 0.48, 0.037, 0, 0.093, 0.015, 1.51, 0xe1d6be)
        const curbColor = Math.round((s - edge) / 1.497) % 2 === 0 ? 0x252526 : 0xedaa23
        box(o, side * (half + 0.107), 0.057, 0, 0.277, 0.281, 1.518, curbColor)
        box(o, side * (half + 1.865), 0.036, 0, 3.25, 0.25, 1.526, 0xc6ac99)
        if (isLake) {
          for (let k = 1; k < 4; k++)
            box(o, side * (half + 0.173 + k * 0.83), 0.165, 0, 0.015, 0.008, 1.486, 0x89766e)
          box(o, side * (half + 1.848), 0.165, 0.731, 3.236, 0.008, 0.019, 0x89766e)
        }
      }
    }
    for (let j of [edge + 2, r.length - edge - 2]) {
      if (r.w < 8 || (isLake && j < 50)) continue
      const o = sloped(batch, r, j)
      for (let x = -half + 0.78; x < half - 0.41; x += 0.871)
        box(o, x, 0.055, 0, 0.443, 0.013, 2.161, 0xe6dfd4)
    }
    for (const side of [-1, 1]) {
      const face = (-side * Math.PI) / 2
      for (let s = 13; s < r.length - 8; s += isLake ? 28 : 38) {
        if (isLake && side < 0 && s > 64 && s < 82) continue
        const p = r.at(s, side * (half + 0.53))
        if (!clear(p, 2.5)) continue
        lamp(group(batch, p.x, p.y, p.z, p.yaw + face))
        lamps.push(p)
        const q = sloped(reflections, r, s, side * (half - 1.68))
        panel(q, 0, 0.079, 0, 3, 10, poolMat).rotation.x = -Math.PI / 2
      }
      if (isLake && side < 0) continue
      const wild = r.area === hill || (r.id === 'BC' && side < 0)
      for (let s = isLake ? 9 : 15; s < r.length - 11; s += wild ? 7 : 17 + random() * 12) {
        const p = r.at(s, side * (half + (wild ? 4.68 : 1.48)))
        if (
          (!isLake || s < 41 || s > 108) &&
          clear(p, 3.8) &&
          (wild || (r.area !== old && random() > 0.15))
        ) {
          tree(group(batch, p.x, p.y, p.z), false, wild ? 1.3 : 0.84 + random() * 0.46)
          trees.push(p)
        }
      }
      if (wild) continue
      for (let s = 14; s < r.length - 10; s += 8.52) {
        const p = r.at(s, side * (half + 3.539)),
          center = r.at(s, side * (half + 8.054))
        if (buildings.some((q) => dist(q, center) < 7.91) || nearest(center.x, center.z).d < 8) continue
        const o = group(batch, p.x, p.y - 0.09, p.z, p.yaw + face)
        shop(
          o,
          8.513,
          r.area,
          isLake && s > 60
            ? ([4, 2, 10, 0, 9, 1, 5, 7][Math.floor((s - 60) / 8.52)] ?? 0)
            : r.area === office
              ? pick([6, 8, 11, 13])
              : Math.floor(random() * 13),
        )
        buildings.push(center)
        if (random() < 0.17) actors.push({ ...r.at(s, side * (half + 2.29)), type: 'vendor' })
        count++
      }
      for (let s = 16 + random() * 9; s < r.length - 13; s += r.area === old ? 21 : 43) {
        const p = r.at(s, side * (half + 1.621))
        if (!clear(p, 4) || trees.some((q) => dist(q, p) < 2.6)) continue
        cart(group(batch, p.x, p.y + 0.164, p.z, p.yaw + face), Math.floor(random() * 5))
        crates.push(p)
        actors.push({ ...r.at(s + 1.23, side * (half + 1.804)), type: 'vendor' })
      }
    }
    if (count > 36) {
      bake(batch, 48)
      batch = group(scene)
      count = 0
    }
  }
  for (const bump of bumps) {
    const r = bump.road,
      o = sloped(batch, r, bump.s)
    for (let x = -r.w / 2 + 0.39; x < r.w / 2 - 0.22; x += 0.51) {
      const k = box(o, x, 0.062, 0, 0.506, 0.119, 0.629, Math.round(x / 0.51) % 2 ? 0xe6b743 : 0x302927)
    }
  }
  for (const j of islands) {
    const o = group(batch, j.x, elevation(j.x, j.z), j.z)
    cyl(o, 0, 0.158, 0, 2.04, 0.435, 0xf0be4f, solid, 24)
    cyl(o, 0, 0.391, 0, 1.83, 0.215, 0x38542a, solid, 24)
    tree(group(o), true, 0.758)
  }
  for (const p of services) {
    const o = group(batch, p.x, p.y + 0.16, p.z, p.yaw - ((p.off / Math.abs(p.off)) * Math.PI) / 2)
    box(o, 0, 1, 0, 0.93, 2, 0.71, 0x148458)
    box(o, 0, 1.52, 0.345, 0.908, 0.714, 0.061, white)
    sign(o, 14, 0, 1.55, 0.39, 0.865, 0.581)
    box(o, 0, 2.274, 0, 2.39, 0.25, 1.38, 0x26ac65)
    for (let j of [-1, 1]) cyl(o, j * 0.715, 1.101, 0, 0.052, 2.211, dark)
  }
  // Promenade copings, stone piers, handrails and lamps
  for (let i = -104; i < 120; i += 2.5) {
    let o = group(batch, -9.67, elevation(-9.67, i), i)
    box(o, 0, -0.25, 0, 0.478, 1.25, 2.519, 0xc38460)
    box(o, 0, 0.731, 1.24, 0.37, 1.068, 0.37, 0xe0b78f)
    box(o, 0, 1.274, 1.24, 0.479, 0.095, 0.463, 0xb5613b)
    for (let y of [0.535, 0.926, 1.12]) box(o, 0, y, 0, 0.066, 0.072, 2.516, 0x21323b)
    for (let z = -1; z < 1.2; z += 0.317) box(o, 0, 0.804, z, 0.032, 0.639, 0.022, 0x273a41)
  }
  for (let z of [-70, -54, 20, 47, 73]) {
    tree(group(batch, -8.651, elevation(-8.65, z), z), true, 1.04 + random() * 0.33)
  }
  for (let z of [-51, -23, 6, 33, 62]) {
    const o = group(batch, -8.66, 0.16 + elevation(-8.66, z), z)
    for (let j = 0; j < 4; j++) {
      box(o, j * 0.123, 0.503, 0, 0.102, 0.079, 2.234, 0x974319)
      box(o, -0.065, 0.618 + j * 0.121, 0, 0.077, 0.082, 2.234, 0xa4491d)
    }
    for (let s of [-1, 1]) box(o, 0.135, 0.237, s * 0.815, 0.47, 0.501, 0.093, dark)
  }
  for (let i = 0; i < 15; i++) {
    const o = group(batch, -16 - random() * 59, -0.47, 55 - random() * 152, random() * TAU)
    const color = pick([0xf4a535, 0x4f919c, 0xd5401b, 0xffdfac])
    ball(o, 0, 0.026, 0, 0.906, 0.394, 2.45, color)
    box(o, 0, 0.336, 0, 1.374, 0.067, 3.01, 0xfcdfb0)
    for (let s of [-1, 1]) for (let j of [-1, 1]) cyl(o, s * 0.668, 0.886, j * 0.963, 0.033, 1.08, dark)
    box(o, 0, 1.43, 0, 1.576, 0.113, 2.49, color)
  }
  const landmarks = group(scene)
  mosque(landmarks, -29, -136, 1.055)
  mosque(landmarks, 102, -182, 0.721)
  bake(landmarks, 80)
  landmarks.children.forEach((o) => (o.userData.landmark = true))
  for (let i = 0; i < 67; i++) {
    const x = -9 - random() * 120,
      z = -162 - random() * 62
    const H = 4 + random() * 8
    box(batch, x, H / 2, z, 9, H, 8, pick([0xdfbb93, 0xdb9881, 0xce988e, 0xd6bfae]))
    box(batch, x, H, z, 9.31, 0.4, 8.2, 0x8e6558)
    for (let m = -1; m < 2; m++)
      for (let j = 2; j < H; j += 3) box(batch, x + m * 2.44, j, z + 4.04, 1.37, 1.5, 0.19, 0x46353a)
    if (i % 2) tree(group(batch, x, 0, z + 6), false, 1.04)
  }
  box(batch, -79, -1.31, -204, 224, 2.8, 136, 0x66513d)
  for (let i = 0; i < 14; i++) {
    const p = roadBy('BC').at(18 + i * 6.32, -10.78),
      o = group(batch, p.x, p.y, p.z, p.yaw)
    box(o, 0, 0.58, 0, 0.62, 1.23, 6.61, 0xc47452)
    box(o, 0, 1.235, 0, 0.789, 0.15, 6.63, 0xebcca8)
    box(o, 0, 1.211, 3.1, 0.978, 2.44, 1.07, 0xcc8b61)
    ball(o, 0, 2.41, 3.1, 0.66, 0.615, 0.66, 0xf6d9b8)
    for (let z of [-2, -0.5, 1]) ball(o, -0.12, 1.3, z, 1.06, 0.845, 1.03, 0x547233)
  }
  for (let z of [-1, 35]) {
    const o = group(batch, 7.75, 0.16, z, -Math.PI / 2)
    cart(o, 0)
    actors.push({ ...roadBy('AB').at(86 - z - 1.27, 7.96), type: 'vendor' })
  }
  for (let [id, s, side, idx] of [
    ['AB', 103, 1, 16],
    ['AB', 17, -1, 19],
    ['BV', 40, 1, 16],
    ['LI', 49, -1, 20],
    ['NK', 58, -1, 23],
    ['PA', 99, 1, 19],
    ['JG', 69, 1, 20],
    ['GH', 40, -1, 16],
  ]) {
    const r = roadBy(id),
      p = r.at(s, side * (r.w * 0.5 + 1.239))
    roadBoard(group(batch, p.x, p.y, p.z, p.yaw + (idx === 19 ? Math.PI : 0)), idx)
  }
  for (let [id, s, index, side] of [
    ['AB', 141, 21, -1],
    ['AB', 71, 18, 1],
    ['JK', 21, 15, -1],
    ['LI', 84, 15, 1],
    ['IF', 71, 22, 1],
    ['EF', 33, 15, 1],
    ['PM', 62, 19, 1],
  ]) {
    const r = roadBy(id),
      p = r.at(s, side * (r.w / 2 + 0.722)),
      o = group(batch, p.x, p.y, p.z, p.yaw)
    cyl(o, 0, 1.681, 0, 0.043, 3.357, dark)
    box(o, 0, 3.23, 0, 2.32, 1.08, 0.071, dark)
    sign(o, index, 0, 3.23, 0.047, 2.288, 1.044)
  }
  // Overhead services and saffron festival bunting
  for (const r of roads.filter((r) => r.area === old || r.id === 'AB' || r.id === 'JG')) {
    let last
    for (let s = 9; s < r.length - 4; s += 21) {
      const p = r.at(s, r.w / 2 + 2.68),
        o = group(batch, p.x, p.y, p.z, p.yaw)
      cyl(o, 0, 4.416, 0, 0.098, 8.877, 0x58493f)
      box(o, 0, 8.248, 0, 1.476, 0.09, 0.153, street)
      if (last)
        for (let k = -1; k <= 1; k++) {
          const point = (t) => [
            last.x + (p.x - last.x) * t + k * 0.6,
            p.y + 8.287 - (1 + k * 0.12) * Math.sin(t * Math.PI),
            last.z + (p.z - last.z) * t,
          ]
          for (let j = 0; j < 5; j++) rod(batch, point(j / 5), point((j + 1) / 5), 0.016, 0x292434, solid, 3)
        }
      last = p
      if (r.area === old && random() > 0.49) {
        for (let k = -r.w / 2 - 1; k < r.w / 2 + 1; k += 0.476) {
          const a = group(o, k - r.w / 2 - 2.68, 4.766 + 0.056 * k * k, 0)
          cyl(a, 0, 0, 0, 0.206, 0.527, pick([0xed5425, 0xffd24a, 0x178a74]), solid, 3, 0.074).rotation.z =
            Math.PI
          box(a, 0, 0.25, 0, 0.49, 0.019, 0.02, dark)
        }
      }
    }
  }
  bake(batch, 55)
  bake(reflections, 70)
  return {
    actors,
    lamps,
    update(day, wet) {
      reflections.visible = wet
      poolMat.opacity = 0.68 - 0.49 * day
      glowMat.opacity = 0.07 + 0.91 * (1 - day)
      boardMat.emissive.setScalar((1 - day) * 0.081)
      facadeMat.emissiveMap = facadeMat.map
      facadeMat.emissive.setScalar((1 - day) * 0.612)
      roadMat.specular.set(wet ? 0x9eacc7 : 0x131012)
      roadMat.shininess = wet ? 32 : 8
      roadMat.color.set(wet ? 0x555a68 : 0x7e7a7c)
    },
  }
}
