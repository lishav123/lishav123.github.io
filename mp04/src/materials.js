import * as T from 'three'
import { canvas, texture } from './art.js'

// Keep the five source atlases local. Separate samplers allow the road to repeat
// without repeating the stitching at the edge of the canopy.
export const surfaces = {}
export async function prepareMaterials() {
  const loader = new T.TextureLoader()
  const [materials, cloth, portraits, market, shore] = await Promise.all(
    ['materials', 'cloth', 'portraits', 'market', 'shore'].map(async (name) => {
      const t = await loader.loadAsync(new URL('../assets/textures/' + name + '.webp', import.meta.url).href)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      return t
    }),
  )
  function quadrant(n, margin = 3) {
    const img = materials.image
    const w = img.width * 0.5,
      h = img.height * 0.5
    const t = canvas(640, 640, (c, size) =>
      c.drawImage(
        img,
        (n % 2) * w + margin,
        Math.floor(n / 2) * h + margin,
        w - 2 * margin,
        h - 2 * margin,
        0,
        0,
        size,
        size,
      ),
    )
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping
    return t
  }
  const yellow = quadrant(0),
    green = quadrant(1),
    asphalt = quadrant(2, 7),
    stucco = quadrant(3)
  asphalt.anisotropy = 8
  const env = canvas(1024, 512, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h)
    for (const [p, color] of [
      [0, '#649ed1'],
      [0.26, '#adccde'],
      [0.468, '#fff5d6'],
      [0.53, '#fdcd83'],
      [0.54, '#604637'],
      [0.62, '#383839'],
      [1, '#211a1b'],
    ])
      sky.addColorStop(p, color)
    c.fillStyle = sky
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 4; j++) c.drawImage(shore.image, 256 * j, 194, 256, 77)
    for (let x of [29, 422, 549, 861]) {
      c.fillStyle = '#fff9df'
      c.fillRect(x, 167, 5, 73)
    }
  })
  env.mapping = T.EquirectangularReflectionMapping
  const enamel = (map, shininess, specular, reflectivity) => {
    const m = new T.MeshPhongMaterial({
      map,
      vertexColors: true,
      shininess,
      specular,
      envMap: env,
      reflectivity,
      combine: T.MixOperation,
    })
    return m
  }
  const bumpMap = (map) => {
    const t = map.clone()
    t.colorSpace = T.NoColorSpace
    t.needsUpdate = true
    return t
  }
  const vinyl = enamel(yellow, 17, 0x241807, 0.034)
  vinyl.bumpMap = bumpMap(yellow)
  vinyl.bumpScale = 0.004
  const body = enamel(green, 64, 0x74716b, 0.133)
  body.bumpMap = bumpMap(green)
  body.bumpScale = 0.00065
  const glass = enamel(null, 94, 0xc7cbcc, 0.37)
  glass.transparent = true
  glass.opacity = 0.52
  glass.depthWrite = false
  glass.side = T.DoubleSide
  const chrome = enamel(null, 90, 0xffffff, 0.83)
  const mirror = enamel(null, 85, 0xeeeeee, 0.92)
  const plaster = texture(stucco)
  plaster.color.setRGB(0.893, 1.332, 1.83)
  const clothMat = texture(cloth)
  const face = texture(portraits)
  const shops = texture(market, { emissiveMap: market, emissive: 0x181818 })
  Object.assign(surfaces, {
    chrome,
    glass,
    mirror,
    carWindow: enamel(null, 69, 0x90969d, 0.19),
    vinyl,
    body,
    plaster,
    cloth: clothMat,
    face,
    shops,
    shore,
    asphalt,
    bump: bumpMap(asphalt),
    env,
  })
}
export function updateMaterials(day, wet) {
  const { body, vinyl, glass, chrome, mirror, shops } = surfaces
  const env = 0.25 + 0.75 * day
  body.reflectivity = env * (wet ? 0.225 : 0.115)
  vinyl.reflectivity = env * (wet ? 0.159 : 0.036)
  chrome.reflectivity = 0.41 + 0.45 * day
  mirror.reflectivity = 0.25 + 0.69 * day
  surfaces.carWindow.reflectivity = 0.24 * env
  glass.reflectivity = env * (wet ? 0.34 : 0.143)
  shops.emissive.setScalar(0.105 + (1 - day) * 0.74)
}
