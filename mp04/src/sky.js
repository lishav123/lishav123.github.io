import { surfaces } from './materials.js'
import * as T from 'three'
import { group, box, bake, bright, canvas } from './art.js'
import { clamp, lerp, random, TAU, pick } from './roads.js'
const vertex = `
 varying vec3 world;
 void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  world=wp.xyz;
  gl_Position=projectionMatrix*viewMatrix*wp;
 }`
const common = `
 varying vec3 world;
 uniform vec3 sun,zenith,horizon,lightCol;
 uniform float day,time,cloud,golden;
 uniform sampler2D noiseMap,shoreMap;
 uniform float mist;
 vec4 coast(vec3 ray,vec3 origin){
   float b=dot(origin.xz,ray.xz);
   float a=max(.00001,dot(ray.xz,ray.xz));
   float t=(-b+sqrt(max(0.,b*b-a*(dot(origin.xz,origin.xz)-40000.))))/a;
   vec3 pt=origin+ray*t;
   float h=(pt.y+1.2)/41.;
   if(h>1.||pt.x>-7.||t<=0.)return vec4(0.);
   float x=atan(pt.z,-pt.x)*1.43+.46;
   vec4 c=texture2D(shoreMap,vec2(x,clamp(h,0.005,.995)));
   vec3 warm=mix(vec3(1.),vec3(1.35,.86,.62),golden);
   vec3 town=c.rgb*warm*(.082+.94*day);
   town+=pow(c.r,6.)*vec3(1.,.58,.2)*(1.-day);
   float haze=clamp(.16+mist*.95+t*.0006,.16,.98);
   return vec4(mix(town,horizon,haze),c.a);
 }
 float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
 float fbm(vec2 p){
  float v=0.;float f=.54;
  for(int i=0;i<5;i++){v+=noise(p)*f;p=mat2(1.62,1.17,-1.17,1.62)*p+13.;f*=.5;}
  return v;
 }
 vec3 sky(vec3 d){
  float h=max(0.,d.y);
  vec3 col=mix(horizon,zenith,1.-exp(-h*3.85));
  float a=max(dot(d,sun),0.);
  float moon=max(dot(d,-sun),0.);
  col+=lightCol*(pow(a,8.)*.46+pow(a,96.)*.65+pow(a,700.)*1.7);
  col+=vec3(.42,.55,.8)*pow(moon,160.)*.32*(1.-cloud*.8);
  return col;
 }`
const frag =
  common +
  `
 void main(){
  vec3 d=normalize(world-cameraPosition);
  vec3 col=sky(d);
  float disc=length(d-sun);
  float moon=length(d+sun);
  col+=vec3(6.,4.3,2.4)*(1.-smoothstep(.025,.027,disc))*(1.-cloud);
  col+=vec3(1.1,1.25,1.35)*(1.-smoothstep(.019,.021,moon))*(1.-cloud);
  if(d.y>0.){
   vec2 p=d.xz/(d.y+.045)*2.2+vec2(time*.009,0.);
   float f=fbm(p*vec2(.74,1.25));
   float vapor=smoothstep(.495-cloud*.19,.675-cloud*.19,f)*smoothstep(.006,.16,d.y);
   vec3 base=mix(zenith,horizon,.59);
   vec3 edge=mix(vec3(1.2,1.18,1.1),vec3(1.6,.73,.34),golden)*day+vec3(.02,.03,.055);
   col=mix(col,mix(edge,base,clamp((f-.48)*3.+cloud*.62,0.,1.)),vapor*.89);
   vec2 s=d.xz/(.05+d.y)*480.;
   float star=noise(floor(s)+.5);
   col+=step(.995,star)*(1.-day)*(1.-cloud)*smoothstep(.12,.45,d.y)*max(0.,1.-length(fract(s)-.5)*3.);
  }
  if(d.y<.35 && cameraPosition.x<45. && abs(cameraPosition.z)<190.){
   vec4 bank=coast(d,cameraPosition);
   col=mix(col,bank.rgb,bank.a);
  }
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
const waterFrag =
  common +
  `
 void main(){
  vec3 v=normalize(world-cameraPosition);
  vec2 p=world.xz*vec2(.68,3.2);
  float w=noise(p+time*.53)+.5*noise(p*2.1-vec2(0.,time*.8))+.35*noise(p*4.+time);
  vec3 refl=normalize(vec3(v.x+(w-.89)*.18,-v.y+(w-.88)*.31,v.z));
  vec3 col=sky(refl);
  vec4 bank=coast(refl,world);
  col=mix(col,bank.rgb,bank.a*.84);
  col=mix(col,vec3(.025,.145,.175)*(.12+.88*day),clamp(.35-v.y*1.4+(w-.87)*.58,.12,.9));
  float s=max(0.,dot(refl,sun));
  col+=lightCol*(pow(s,1150.)*4.2+pow(s,220.)*.63);
  col+=vec3(.6,.75,1.)*pow(max(0.,dot(refl,-sun)),550.)*.9;
  col=mix(col,horizon,smoothstep(45.,330.,distance(world,cameraPosition))*.68);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
export function daylight(t) {
  return clamp((Math.sin(TAU * (t / 1440 - 0.25)) + 0.12) * 3.3)
}
export function createSky(scene, camera, renderer, low) {
  const noise = canvas(256, 256, (c, w, h) => {
    const a = c.createImageData(w, h)
    for (let i = 0; i < a.data.length; i += 4) a.data.set([random() * 255, 0, 0, 255], i)
    c.putImageData(a, 0, 0)
  })
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.colorSpace = T.NoColorSpace
  surfaces.shore.wrapS = T.MirroredRepeatWrapping
  surfaces.shore.needsUpdate = true
  const u = {}
  for (const [k, v] of Object.entries({
    sun: new T.Vector3(),
    day: 1,
    time: 0,
    zenith: new T.Color(),
    horizon: new T.Color(),
    lightCol: new T.Color(),
    golden: 1,
    cloud: 0,
    noiseMap: noise,
    shoreMap: surfaces.shore,
    mist: 0,
  }))
    u[k] = { value: v }
  const dome = new T.Mesh(
    new T.SphereGeometry(660, 32, 16),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: vertex,
      fragmentShader: frag,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  dome.renderOrder = -10
  scene.add(dome)
  const water = new T.Mesh(
    new T.PlaneGeometry(610, 1060),
    new T.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: waterFrag }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.set(-315.6, -0.59, 0)
  scene.add(water)
  const hemi = new T.HemisphereLight(0xffeedf, 0x94859c, 1.85),
    key = new T.DirectionalLight(0xffdfa5, 3)
  scene.add(hemi, key, key.target, dome)
  key.castShadow = true
  Object.assign(key.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 165 })
  key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048)
  key.shadow.bias = -0.00028
  key.shadow.normalBias = 0.023
  scene.fog = new T.FogExp2(0xffdfbb, 0.006)
  const hills = group(scene)
  for (let layer = 0; layer < 3; layer++) {
    const radius = 315 + layer * 63
    const positions = [],
      indices = []
    for (let i = 0; i <= 220; i++) {
      let a = (TAU * i) / 220,
        r = radius + Math.sin(a * 6) * 22
      let H =
        14 + layer * 10 + Math.sin(a * 8 + layer * 3) * 6 + Math.cos(a * 21 - layer * 5) * 4 + random() * 5
      for (let bottom of [0, 1]) positions.push(104 + r * Math.cos(a), bottom ? -16 : H, r * Math.sin(a))
      let j = 2 * i
      if (i) indices.push(j - 2, j - 1, j, j, j - 1, j + 1)
    }
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setIndex(indices)
    // Leave the lake-facing sector open for the distant shore in the sky shader.
    const culled = indices.filter((_, j) => positions[3 * indices[Math.floor(j / 3) * 3]] > -6)
    g.setIndex(culled)
    const ridge = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        side: T.DoubleSide,
        color: [0x76667a, 0x9c8292, 0xc59999][layer],
        fog: false,
      }),
    )
    hills.add(ridge)
  }
  const skyline = group(scene)
  for (let i = 0; i < 470; i++) {
    let a = random() * TAU,
      r = 220 + random() * 75,
      x = 127 + Math.cos(a) * r,
      z = Math.sin(a) * r
    if (x > -15 && x < 335 && z > -242 && z < 262) continue
    if (x < 0) continue
    if (x < -60 && x > -185 && z < -60 && z > -166) z = -170 - Math.abs(z % 52)
    const h = 4 + random() ** 2 * 16
    box(
      skyline,
      x,
      h / 2 - 2,
      z,
      5 + random() * 10,
      h + 1,
      8,
      pick([0xe9c698, 0x9c8590, 0xe6bfad, 0xc3b5ac, 0x9e8c82]),
    )
    box(skyline, x, h - 1, z, 4, 2, 3, 0xb29995)
    if (z < -80 && x < 0)
      for (let f = 1; f < h - 2; f += 3) box(skyline, x, f, z + 4.03, 4.85, 1, 0.14, 0x534547)
  }
  bake(skyline)
  const birds = []
  for (let i = 0; i < 22; i++) {
    const p = group(scene)
    for (const side of [-1, 1]) {
      const wing = group(p)
      box(wing, 0.34 * side, 0, 0, 0.73, 0.052, 0.15, 0x332735, bright)
      box(wing, 0.77 * side, -0.08, 0, 0.36, 0.04, 0.09, 0x332735, bright).rotation.z = -side * 0.43
      bake(wing)
    }
    birds.push(p)
  }
  const drops = new Float32Array(1500 * 6)
  for (let i = 0; i < drops.length; i += 6) {
    drops[i] = random() * 32 - 16
    drops[i + 1] = random() * 19
    drops[i + 2] = random() * 32 - 16
  }
  const rg = new T.BufferGeometry()
  rg.setAttribute('position', new T.BufferAttribute(drops, 3))
  const rain = new T.LineSegments(
    rg,
    new T.LineBasicMaterial({ color: 0xd8ebff, transparent: true, opacity: 0.46, depthWrite: false }),
  )
  rain.frustumCulled = false
  scene.add(rain)
  let cloud = 0,
    mist = 0
  return function update(t, weather, dt, tm, player) {
    const ang = (t / 1440 - 0.25) * TAU,
      s = Math.sin(ang),
      day = daylight(t),
      golden = clamp(1.45 - Math.abs(s) * 3)
    const dir = u.sun.value.set(Math.cos(ang) * 0.37, s, -0.929 * Math.abs(Math.cos(ang))).normalize()
    cloud = lerp(cloud, [0, 0.35, 0.94, 0.78][weather], clamp(dt * 1.7))
    mist = lerp(mist, [0, 1, 0.48, 0.14][weather], clamp(dt * 1.8))
    u.day.value = day
    u.golden.value = golden
    u.time.value = tm
    u.cloud.value = cloud
    u.mist.value = mist
    const color = (n, d, e, o) =>
      new T.Color(n).lerp(new T.Color(d).lerp(new T.Color(e), golden).lerp(new T.Color(o), cloud), day)
    const zen = u.zenith.value.copy(color(0x08102b, 0x2287cd, 0x5279a5, 0x687e98))
    const horizon = u.horizon.value.copy(color(0x403854, 0xf2f4f6, 0xffba78, 0xc8d2d5))
    u.lightCol.value
      .copy(new T.Color(0xfff6de).lerp(new T.Color(0xffae56), golden))
      .multiplyScalar((1 - cloud) ** 2)
    scene.fog.color.copy(horizon)
    scene.fog.density = 0.00455 + mist * 0.0205 + (1 - day) * 0.002
    dome.position.copy(camera.position)
    hemi.color.copy(color(0xa5c2ff, 0xfffbff, 0xffecdd, 0xdfe8f7))
    hemi.groundColor.copy(color(0x635282, 0x998881, 0xab8485, 0x88838f))
    hemi.intensity = 0.57 + day * (1.12 + 0.38 * cloud)
    key.color.copy(color(0x729bff, 0xfff6df, 0xffbc73, 0xe0efff))
    key.intensity = (0.75 + day * 3.34) * (1 - 0.92 * cloud)
    key.target.position.set(Math.round(player.x), player.y, Math.round(player.z))
    key.position.copy(key.target.position).addScaledVector(dir, s < 0 ? -78 : 78)
    key.position.y = Math.max(key.position.y, player.y + 12)
    hills.children.forEach((m, i) =>
      m.material.color
        .copy(horizon)
        .lerp(zen, 0.36 - i * 0.12)
        .multiplyScalar(0.52 + 0.15 * i + mist * 0.4),
    )
    birds.forEach((p, i) => {
      p.visible = day > 0.25 && weather !== 2
      const phase = i * 3.6 + tm * 0.021
      p.position.set(
        -22 + Math.sin(phase) * 23 + (tm % 120) * 0.15,
        10 + (i % 5) * 2 + Math.sin(phase * 3),
        -66 + Math.cos(phase) * 18,
      )
      p.rotation.y = -phase
      p.children[0].rotation.z = -0.22 + Math.sin(tm * 5 + i) * 0.45
      p.children[1].rotation.z = -p.children[0].rotation.z
    })
    rain.visible = weather === 2
    if (rain.visible) {
      rain.position.set(camera.position.x, player.y, camera.position.z)
      for (let i = 0; i < drops.length; i += 6) {
        drops[i + 1] -= dt * 21
        if (drops[i + 1] < 0) drops[i + 1] += 19
        drops[i + 3] = drops[i] + 0.065
        drops[i + 4] = drops[i + 1] + 0.52
        drops[i + 5] = drops[i + 2]
      }
      rg.attributes.position.needsUpdate = true
    }
    return { day, golden }
  }
}
