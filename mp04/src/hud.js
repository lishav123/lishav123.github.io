import * as T from 'three'
import {
  roads,
  stops,
  services,
  allStops,
  TAU,
  dist,
  lake,
  hill,
  old,
  market,
  office,
  arera,
} from './roads.js'
import { period, readTime, speedText, modeNames } from './sim.js'
import { weatherNames } from './sim.js'
const paths = {
  sun: '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3M18 18l2.1 2.1M4 20l2.2-2.2M18 6l2.2-2.2"/>',
  moon: '<path d="M19.9 15.1A9 9 0 018.9 4a9 9 0 1011 11.1Z"/>',
  fog: '<path d="M3 13h18M5 17h14M3 21h18M5 9a4 4 0 014-4 5 5 0 019 3"/>',
  rain: '<path d="M6 15a4.5 4.5 0 010-9 6 6 0 0111.5 1 4 4 0 010 8M9 14l-2 6m7-6-2 6m6-2-1 3"/>',
  cloud: '<path d="M7 19a5 5 0 010-10 6.5 6.5 0 0112 1 4.5 4.5 0 010 9Z"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6"/>',
  pause: '<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
  star: '<path fill="currentColor" d="M12 2l3 6 7 1-5 5 1.3 7L12 18l-6.3 3 1.3-7-5-5 7-1Z"/>',
  wallet: '<path d="M4 7l12-4 2 4M3 9a2 2 0 012-2h15v13H5a2 2 0 01-2-2ZM21 12h-5v4h5z"/>',
  pin: '<path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  person:
    '<circle cx="9.5" cy="5" r="2.8" fill="currentColor" stroke="none"/><path d="M5 15v-4q0-2 3-2h6l4-6M8 11v10m4-10v10" stroke-width="2.5"/>',
  arrow: '<path d="M6 9l6 6 6-6"/>',
  up: '<path d="M12 21V3M4 11l8-8 8 8"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  fuel: '<path d="M3 21h11M5 21V4h8v17m-8-10h8m1 2h2a1 1 0 011 1v3a2 2 0 004 0V8l-4-4m2 2v3h2"/>',
  wrench:
    '<path fill="currentColor" stroke-width="1" d="M21 8a6.5 6.5 0 01-8.8 6.1L5.4 21a2.3 2.3 0 01-3.1-3.3l6.8-6.9a6.5 6.5 0 018-8.5l-4.4 4.5.5 3.3 3.1.3 4.4-4.3Z"/>',
  map: '<path d="M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15"/>',
  camera: '<path d="M2 8h5l2-3h6l2 3h5v12H2Z"/><circle cx="12" cy="13.5" r="4"/>',
  horn: '<path d="M3 10h6l8-5v14l-8-5H3ZM20 9q3 3 0 6"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M16 8l-2 6-6 2 2-6Z"/>',
  flag: '<path d="M5 22V3m0 1c6-5 8 4 15-1v11c-8 4-9-4-15 0"/>',
}
const icon = (n) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  paths[n] +
  '</svg>'
const el = (id) => document.getElementById(id)
const set = (id, t) => {
  if (el(id).textContent !== String(t)) el(id).textContent = t
}
const html = (id, t) => {
  const a = el(id)
  if (a._value !== t) {
    a.innerHTML = t
    a._value = t
  }
}
const btn = (act, inner, label, cls = '') =>
  '<button class="' +
  cls +
  '" data-act="' +
  act +
  '" title="' +
  label +
  '" aria-label="' +
  label +
  '">' +
  inner +
  '</button>'
const key = (code, label) => '<button data-key="' + code + '">' + label + '</button>'
const gold = '#ffc637',
  aqua = '#5fe8bd'
function drawMap(c, p, large = false) {
  const ctx = c.getContext('2d'),
    w = c.width,
    h = c.height
  const scale = large ? Math.min(w / 466, h / 540) : 1.61
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.translate(w / 2, h / 2 + (large ? 0 : 25))
  if (!large) ctx.rotate(p.yaw)
  ctx.scale(scale, scale)
  ctx.translate(large ? -135 : -p.x, large ? -12 : -p.z)
  ctx.fillStyle = '#215975'
  ctx.fillRect(-1000, -1000, 2000, 2000)
  ctx.fillStyle = '#254044'
  ctx.beginPath()
  ctx.moveTo(-11, 550)
  ctx.lineTo(-11, -74)
  ctx.lineTo(-6, -98)
  ctx.lineTo(-118, -146)
  ctx.lineTo(-224, -219)
  ctx.lineTo(-310, -550)
  ctx.lineTo(680, -550)
  ctx.lineTo(680, 550)
  ctx.fill()
  ctx.fillStyle = '#305746'
  ctx.beginPath()
  ctx.ellipse(51, 175, 84, 112, -0.65, 0, TAU)
  ctx.fill()
  ctx.fillStyle = '#1b3036'
  for (let x = 13; x < 395; x += 18)
    for (let z = -260; z < 273; z += 21) {
      if (x < 86 && z > 112) continue
      ctx.fillRect(x, z, 15, 18)
    }
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  function path(points, color, width) {
    ctx.beginPath()
    for (const v of points) ctx.lineTo(v.x, v.z)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  for (let k = 0; k < 2; k++)
    for (let r of roads) path(r.path, k ? '#9eada7' : '#11272f', r.w * (k ? 0.67 : 0.94))
  if (p.nav) path(p.nav.points, gold, large ? 3.45 : 4.1)
  function point(q, r, fill) {
    ctx.beginPath()
    ctx.arc(q.x, q.z, r, 0, TAU)
    ctx.fillStyle = fill
    ctx.fill()
  }
  const dot = (q, col, r) => {
    point(q, r + 1.55, '#132328')
    point(q, r, col)
  }
  for (let s of services) {
    dot(s, aqua, large ? 5.3 : 6.7)
    ctx.fillStyle = '#091e26'
    ctx.fillRect(s.x - 2.46, s.z - 0.81, 4.92, 1.62)
    ctx.fillRect(s.x - 0.81, s.z - 2.46, 1.62, 4.92)
  }
  for (let s of stops) if (!(s.cooldown > p.tm) && (large || !p.mode)) dot(s, '#f9f6de', large ? 3.5 : 4.3)
  if (p.goal) {
    dot(p.goal, gold, large ? 6 : 7.5)
    point(p.goal, 2.1, '#212733')
  }
  if (large) {
    for (const [x, z, label] of [
      [-45, 7, 'BHOJTAL'],
      [147, -116, 'CHOWK BAZAAR'],
      [148, 73, 'NEW MARKET'],
      [263, -24, 'MP NAGAR'],
      [62, 166, 'SHYAMLA HILLS'],
      [253, 182, 'ARERA'],
      [29, -26, 'VIP ROAD'],
    ]) {
      ctx.font = '700 13px Cond'
      ctx.fillStyle = '#f0f0dc'
      ctx.textAlign = 'center'
      ctx.lineWidth = 3.5
      ctx.strokeStyle = '#10252b'
      ctx.strokeText(label, x, z)
      ctx.fillText(label, x, z)
    }
  }
  ctx.translate(p.x, p.z)
  ctx.rotate(-p.yaw)
  if (!large) ctx.scale(1.48, 1.48)
  ctx.lineWidth = 1.88
  ctx.strokeStyle = '#10232a'
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(0, -10)
  ctx.lineTo(-7, 8)
  ctx.lineTo(0, 5)
  ctx.lineTo(7, 8)
  ctx.closePath()
  ctx.stroke()
  ctx.fill()
  ctx.restore()
  if (!large) {
    ctx.fillStyle = '#fff'
    ctx.font = '700 28px Barlow'
    ctx.textAlign = 'center'
    ctx.fillText('N', w / 2 + Math.sin(p.yaw) * (w / 2 - 29), h / 2 - Math.cos(p.yaw) * (h / 2 - 29) + 8)
  }
}
function meter() {
  const c = el('dial').getContext('2d')
  c.scale(2, 2)
  c.translate(106, 106)
  function arc(from, to, r, width, color) {
    c.lineWidth = width
    c.strokeStyle = color
    c.beginPath()
    c.arc(0, 0, r, Math.PI * from, Math.PI * to)
    c.stroke()
  }
  arc(0.772, 2.228, 96, 3, '#ffffff55')
  arc(0.772, 2.228, 87, 6, '#ffffff39')
  for (let i = 0; i <= 40; i++) {
    const t = 0.78 + (1.44 * i) / 40
    arc(t, t + (i % 5 ? 0.003 : 0.009), i % 5 ? 76 : 74, i % 5 ? 5 : 10, i > 33 ? gold : '#fff')
  }
}
function gauge(speed) {
  const c = el('dial').getContext('2d')
  c.resetTransform()
  c.clearRect(0, 0, 424, 424)
  meter()
  c.lineWidth = 6
  c.strokeStyle = gold
  c.beginPath()
  c.arc(0, 0, 87, Math.PI * 0.772, Math.PI * (0.792 + (1.436 * speed) / 80))
  c.stroke()
}
export function createHud(p, sound, actions, keys) {
  const dash = el('hud')
  dash.innerHTML = `
 <div class="shade"></div>
 <div class="brand"><strong>MP<span>04</span></strong><small>BHOPAL AUTO WALA</small></div>
 <button id="watch" data-act="weather" aria-label="Time and weather" class="glass">
 <div id="weatherIcon"></div><div class="watchface"><b id="clock"></b><span id="time12"></span><small id="period"></small></div>
 <div class="watchright"><b id="day"></b><small id="weather"></small></div></button>
 <div class="bank">
 <div class="balance glass">${icon('wallet')}<b id="cash"></b><i></i>${icon('star')}<b id="rating"></b></div>
 ${btn('sound', '<span id="soundIcon"></span>', 'Toggle sound', 'tool glass sound')}${btn('pause', icon('pause'), 'Pause and settings (Esc)', 'tool glass')}
 </div>
 <button id="task" class="glass" data-act="mode" title="Switch game mode"><div id="taskicon"></div><div><small id="mode"></small><b id="objective"></b><span id="job"></span></div></button>
 <button id="pin" data-act="interact"><div id="pinicon"></div><b id="distance"></b></button>
 <button id="mini" data-act="map" title="City map (M)"><div class="maprim"><canvas id="map" width="340" height="340"></canvas></div><div class="area">${icon('pin')}<b id="area"></b></div></button>
 <div id="speedo"><canvas id="dial" width="424" height="424"></canvas><b id="speed">0</b><small>KM/H</small><div id="gear">N</div>
 <div class="stat fuel">${icon('fuel')}<i><u id="fuel"></u></i><b id="fuelText"></b></div>
 <div class="stat health">${icon('wrench')}<i><u id="health"></u></i><b id="healthText"></b></div></div>
 <div id="controls">
 ${key('KeyW', '<kbd>WASD</kbd>Drive')}${key('Space', '<kbd>Space</kbd>Brake')}${key('KeyH', '<kbd>H</kbd>Horn')}
 ${btn('camera', '<kbd>C</kbd>Camera', 'Change camera')}${btn('map', '<kbd>M</kbd>Map', 'City map')}
 </div>
 <div id="touch"><div class="turns">${key('KeyA', icon('left'))}${key('KeyD', icon('right'))}</div>
 <div class="tools">${key('KeyH', icon('horn'))}${btn('camera', icon('camera'), 'Change camera')}</div>
 <div class="pedals">${key('KeyS', 'REV')}${key('Space', 'BRAKE')}${key('KeyW', icon('up'))}</div></div>
 <button id="prompt" data-act="interact"></button><div id="toast" role="status"></div>
 <div id="modal" hidden></div>`
  const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0
  dash.classList.toggle('touch', touch)
  const showSettings = () => `
 <h3>Time of day</h3><div class="choices time">${['Dawn', 'Morning', 'Noon', 'Sunset', 'Night'].map((v, i) => btn('time' + i, v, v)).join('')}</div>
 <h3>Weather</h3><div class="choices">${['sun', 'fog', 'rain', 'cloud'].map((v, i) => btn('sky' + i, icon(v) + weatherNames[i], weatherNames[i], p.weather === i ? 'active' : '')).join('')}</div>
 <div class="choices settings">${btn('cycle', 'Automatic weather <b>' + (p.autoWeather ? 'On' : 'Off') + '</b>', 'Cycle weather')}
 ${btn('sound', 'Audio <b>' + (sound.muted ? 'Off' : 'On') + '</b>', 'Toggle audio')}
 ${btn('voice', 'Voices <b>' + (sound.voices ? 'On' : 'Off') + '</b>', 'Voice feedback')}
 ${btn('ambience', 'Ambience <b>' + (sound.ambient ? 'On' : 'Off') + '</b>', 'Street sounds')}</div>`
  function open(name) {
    p.menu = name
    keys.clear()
    sound.pause(!!name)
    const m = el('modal')
    m.hidden = !name
    if (!name) {
      m.innerHTML = ''
      return
    }
    const isMap = name === 'map',
      title = {
        pause: 'Paused',
        map: 'Bhopal',
        mode: 'Driving mode',
        weather: 'Time & weather',
        help: 'How to play',
      }[name]
    let contents = ''
    if (isMap) {
      contents = `<canvas id="citymap" width="932" height="1080"></canvas>
   <div class="legend"><span>●  Passenger</span><span>✚  Service</span><span>●  Route</span></div>
   <p>${p.destination ? 'Drop off at ' + p.destination.name + ' • ₹' + p.fare : 'Tap a stop to set or clear a waypoint.'}</p>`
    } else if (name === 'mode') {
      contents = `<p>${p.destination ? 'Changing modes will end the current fare.' : 'Choose how you want to drive.'}</p>
    <div class="modepick">${btn('shift', icon('person') + '<b>Shift mode</b><small>Pick up riders, earn rupees and build your reputation.</small>', 'Shift mode', p.mode ? '' : 'active')}
    ${btn('roam', icon('compass') + '<b>Free roam</b><small>Explore the city or choose a stop on the map.</small>', 'Free roam', p.mode ? 'active' : '')}</div>`
    } else if (name === 'help') {
      contents = `<p>Follow the gold route to a waving rider. Stop by the curb within 6 m and press E or tap the pickup prompt. Follow the fare flag and stop again to collect your payment.</p>
   <div class="helpgrid">${[
     ['W / S', 'Accelerate / reverse'],
     ['A / D', 'Steer or use arrow keys'],
     ['Space', 'Brake'],
     ['E / F', 'Pick up, drop off or service'],
     ['H', 'Horn'],
     ['Q / R', 'Left / right indicator'],
     ['C', 'Cycle through three views'],
     ['Drag', 'Look around the auto'],
     ['Wheel', 'Zoom the chase camera'],
     ['M', 'Map and waypoints'],
     ['Esc', 'Pause or resume'],
   ]
     .map(([k, v]) => '<kbd>' + k + '</kbd><span>' + v + '</span>')
     .join('')}</div>
   <p>Slow down for bumps and rain. Visit green crosses for CNG and repairs. Your earnings and reputation save in this browser.</p>`
    } else if (name === 'weather') contents = showSettings()
    else
      contents = `<div class="summary">Day ${p.day} &nbsp; · &nbsp; ${p.rides} fares &nbsp; · &nbsp; ₹${p.cash} &nbsp; · &nbsp; ★ ${p.rating.toFixed(1)}</div>
    <div class="choices">${btn('mode', icon('person') + modeNames[p.mode], 'Change mode')}${btn('map', icon('map') + 'City map', 'Map')}${btn('help', 'Controls', 'Controls and help')}${btn('reset', 'Reset auto', 'Return to road')}</div>
    ${showSettings()}<h3>Neighborhood reputation</h3><div class="rep">${[lake, old, market, hill, arera, office].map((a) => '<span>' + a + ' <b>+' + (p.rep[a] || 0) + '</b></span>').join('')}</div>`
    m.innerHTML =
      '<section class="' +
      name +
      '"><header><h2>' +
      title +
      '</h2>' +
      btn('resume', icon('close'), 'Resume') +
      '</header>' +
      contents +
      btn('resume', 'Resume drive', 'Resume drive', 'primary') +
      '</section>'
    if (isMap) {
      const big = el('citymap')
      drawMap(big, p, true)
      big.onclick = (e) => {
        if (p.destination) return
        const b = big.getBoundingClientRect()
        const q = {
          x: ((e.clientX - b.left) / b.width) * 466 - 98,
          z: ((e.clientY - b.top) / b.height) * 540 - 258,
        }
        const s = allStops.find((a) => dist(a, q) < 13)
        if (s) {
          p.waypoint(s)
          open('')
        }
      }
    }
  }
  function action(a) {
    if (a === 'resume') open('')
    else if (['pause', 'map', 'weather', 'help', 'mode'].includes(a)) open(p.menu === a ? '' : a)
    else if (a === 'camera') actions.camera()
    else if (a === 'interact') p.interact()
    else if (a === 'reset') {
      p.reset()
      open('')
    } else if (a === 'roam' || a === 'shift') {
      if (p.mode !== Number(a === 'roam')) p.switchMode()
      open('')
    } else {
      if (a === 'sound') sound.mute()
      if (a === 'voice') sound.voice()
      if (a === 'ambience') sound.ambience()
      if (a === 'cycle') p.autoWeather = !p.autoWeather
      if (a.startsWith('sky')) p.changeWeather(Number(a.at(-1)))
      if (a.startsWith('time')) p.clock = [365, 510, 735, 1045, 1275][a.at(-1)]
      if (p.menu) open(p.menu)
    }
    update()
  }
  dash.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act
    if (a) action(a)
    if (e.target === el('modal')) open('')
  })
  dash.querySelectorAll('[data-key]').forEach((b) => {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId)
      keys.add(b.dataset.key)
      if (b.dataset.key === 'KeyH') sound.horn()
    }
    b.onlostpointercapture = () => keys.delete(b.dataset.key)
  })
  let prev = -1,
    mapAt = -1
  function update(camera) {
    const t = readTime(p.clock),
      isService = p.goal?.kind === 'service'
    set('clock', t.full)
    set('time12', t.short)
    set('period', period(p.clock))
    set('day', 'Day ' + p.day)
    set('weather', weatherNames[p.weather])
    html(
      'weatherIcon',
      icon([p.clock > 1120 || p.clock < 345 ? 'moon' : 'sun', 'fog', 'rain', 'cloud'][p.weather]),
    )
    set('cash', '₹' + p.cash.toLocaleString('en-IN'))
    set('rating', p.rating.toFixed(1))
    set('area', p.road.area)
    const sp = speedText(p)
    if (sp !== prev) {
      set('speed', sp)
      gauge(sp)
      prev = sp
    }
    set('gear', !sp ? 'N' : p.speed < 0 ? 'R' : 'D' + p.motion.gear)
    for (const [id, n] of [
      ['fuel', p.fuel],
      ['health', p.condition],
    ]) {
      el(id).style.width = n + '%'
      set(id + 'Text', Math.ceil(n) + '%')
      el(id).classList.toggle('low', n < 20)
    }
    html('soundIcon', icon(sound.muted ? 'mute' : 'sound'))
    html('taskicon', icon(isService ? 'fuel' : p.destination ? 'flag' : p.mode ? 'compass' : 'person'))
    html('mode', modeNames[p.mode] + icon('arrow'))
    set(
      'objective',
      p.destination || p.custom
        ? p.goal.name
        : isService
          ? 'Find a service stop'
          : p.mode
            ? 'Explore Bhopal'
            : 'Find a passenger',
    )
    if (p.nav && (p.destination || p.custom)) {
      const next = p.nav.points.find((q) => dist(p, q) > 15) || p.goal
      const direction = Math.atan2(p.x - next.x, p.z - next.z) - p.yaw
      const diff = Math.atan2(Math.sin(direction), Math.cos(direction))
      const turn =
        Math.abs(diff) > 2.4 ? 'U-turn' : Math.abs(diff) > 0.59 ? (diff > 0 ? 'Left' : 'Right') : 'Straight'
      const text = p.distance < 8 ? 'Pull over' : turn + ' · ' + p.distance + ' m'
      set('job', (p.destination ? '₹' + p.fare + ' · ' : '') + text)
    }
    el('job').hidden = !p.destination && !p.custom
    const pin = el('pin')
    if (camera) {
      pin.hidden = true
      if (p.goal && p.distance < 120 && !p.near) {
        const q = p.goal,
          v = new T.Vector3(q.x, q.y + 2.39 + 0.087 * Math.sin(p.tm * 2.4), q.z).project(camera)
        if (v.z < 1 && v.z > 0 && Math.abs(v.x) < 0.938 && Math.abs(v.y) < 0.72) {
          pin.hidden = false
          pin.style.left = (v.x + 1) * 50 + '%'
          pin.style.top = (1 - v.y) * 50 + '%'
          html('pinicon', icon(isService ? 'fuel' : p.destination || p.mode ? 'flag' : 'person'))
          set('distance', p.distance + ' m')
        }
      }
    }
    const n = p.near
    el('prompt').hidden = !n
    if (n) {
      const msg =
        n.kind === 'service'
          ? 'Refuel & repair · ₹' + Math.ceil((100 - p.fuel) * 0.86 + (100 - p.condition) * 1.21)
          : p.destination
            ? 'Drop off · ₹' + p.fare
            : 'Pick up passenger'
      html('prompt', sp > 6 ? 'Slow down to stop' : (touch ? '' : '<kbd>E</kbd>') + msg)
    }
    el('toast').hidden = p.tm > p.noticeEnd || !p.notice
    set('toast', p.notice)
    if (p.tm >= mapAt || p.menu) {
      drawMap(el('map'), p)
      mapAt = p.tm + 0.073
    }
  }
  return { update, open, action }
}
