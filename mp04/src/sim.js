import {
  clamp,
  lerp,
  dist,
  nearest,
  route,
  elevation,
  bumps,
  islands,
  stops,
  services,
} from './roads.js'
export const weatherNames = ['Clear', 'Hazy', 'Monsoon', 'Overcast']
export const modeNames = ['Shift mode', 'Free roam']
export function period(t) {
  if (t < 300 || t >= 1320) return 'Late Night'
  if (t < 405) return 'Dawn'
  if (t < 690) return 'Morning Rush'
  if (t < 990) return 'Afternoon Heat'
  if (t < 1110) return 'Golden Hour'
  return 'Evening Bazaar'
}
const pad = (n) => String(n).padStart(2, '0')
export function readTime(t) {
  const h = Math.floor(t / 60),
    m = Math.floor(t % 60)
  return { full: pad(h) + ':' + pad(m), short: (h % 12 || 12) + ':' + pad(m) + (h >= 12 ? ' PM' : ' AM') }
}
export const fee = (d) => 25 + Math.round(d / 5)
export const speedText = (p) => Math.round(Math.abs(p.speed) * 3.6)
export function createDriver(sound) {
  let save = {}
  try {
    save = JSON.parse(localStorage.getItem('mp04-life')) || {}
  } catch {}
  const state = {
    cash: 250,
    rating: 4.8,
    rides: 0,
    day: 1,
    clock: 1045,
    fuel: 93,
    condition: 100,
    rep: {},
    ...save,
    x: -4.01,
    z: 22,
    y: 0,
    yaw: 0,
    speed: 0,
    steer: 0,
    signal: 0,
    brake: false,
    throttle: false,
    bounce: 0,
    mode: 0,
    weather: 0,
    autoWeather: true,
    cam: 0,
    started: false,
    menu: '',
    tm: 0,
    origin: null,
    destination: null,
    goal: null,
    fare: 0,
    nav: null,
    custom: null,
    near: null,
    notice: '',
    noticeEnd: 0,
    hit,
    notify,
    update,
    interact,
    changeWeather,
    reset,
    switchMode,
    saveLife,
    waypoint,
  }
  const p = state
  let bumpTime = -2,
    impactTime = -2,
    weatherAt = 153,
    lastSave = 0,
    voiceAt = 0,
    goalAt = -1
  locate()
  function saveLife() {
    const { cash, rating, rides, day, clock, fuel, condition, rep } = p
    try {
      localStorage.setItem(
        'mp04-life',
        JSON.stringify({ cash, rating, rides, day, clock, fuel, condition, rep }),
      )
    } catch {}
  }
  function notify(message, voice, duration = 3.4) {
    p.notice = message
    p.noticeEnd = p.tm + duration
    if (voice) sound.say(voice)
  }
  function hit(text, amount) {
    if (p.tm - impactTime < 1.26) return
    p.condition = Math.max(0, p.condition - amount)
    if (p.destination) p.rating = Math.max(1, p.rating - 0.06)
    p.speed *= -0.21
    p.bounce = 0.082
    impactTime = p.tm
    sound.tone(101, 0.36, 0.31, 'triangle', 0, 31)
    notify(text, 'भाई, ज़रा आराम से!')
  }
  function changeWeather(k) {
    p.weather = k
    p.autoWeather = false
    weatherAt = p.tm + 158
    if (k === 2) notify('Wet roads • Allow more braking distance', 'बारिश है भैया, धीरे चलिए।')
    else notify(weatherNames[k] + ' skies')
  }
  function switchMode() {
    p.mode = 1 - p.mode
    p.origin = p.destination = p.custom = null
    p.fare = 0
    locate()
    notify(p.mode ? 'Free roam • Explore Bhopal' : 'Shift started • Look for a waving rider')
  }
  function reset() {
    const { road, s, yaw } = nearest(p.x, p.z)
    const direction = Math.cos(p.yaw - yaw) < 0 ? -1 : 1
    const a = road.at(clamp(s, 9, road.length - 9), -direction * road.w * 0.27)
    p.x = a.x
    p.z = a.z
    p.y = a.y
    p.yaw = a.yaw + (direction < 0 ? Math.PI : 0)
    p.speed = 0
    p.steer = 0
    locate()
    notify('Back on the road')
  }
  function waypoint(s) {
    if (p.destination) return
    p.custom = p.custom === s ? null : s
    locate()
    notify(p.custom ? 'Route set • ' + p.custom.name : 'Waypoint cleared')
  }
  function locate() {
    const r = nearest(p.x, p.z)
    p.road = r.road
    const closest = (list) => list.reduce((a, b) => (!a || dist(p, b) < dist(p, a) ? b : a), null)
    const service = closest(services)
    const hail = closest(stops.filter((s) => !(s.cooldown > p.tm)))
    const needs = p.fuel < 16 || p.condition < 20
    p.goal = p.destination || p.custom || (needs ? service : p.mode ? null : hail)
    p.near = null
    if (p.destination && dist(p, p.destination) < 7.15) p.near = p.destination
    else if (dist(p, service) < 5.84) p.near = service
    else if (!p.destination && !p.mode && hail && dist(p, hail) < 6.21) p.near = hail
    p.nav = p.goal ? route(r, p.goal) : null
    p.distance = p.goal ? Math.round(Math.max(dist(p, p.goal), p.nav.length)) : 0
  }
  function interact() {
    locate()
    const n = p.near
    if (!n) {
      notify(p.goal ? 'Move closer to ' + p.goal.name : 'Choose a destination on the map')
      return
    }
    if (speedText(p) > 6) {
      notify('Brake to a stop before pulling over')
      return
    }
    p.speed = 0
    if (n.kind === 'service') {
      const need = Math.ceil((100 - p.fuel) * 0.86 + (100 - p.condition) * 1.21),
        pay = Math.min(need, p.cash)
      if (!need) {
        notify('Tank full • Auto in top condition')
        return
      }
      const ratio = pay / need
      p.fuel = clamp(Math.max(p.fuel + (100 - p.fuel) * ratio, 18), 0, 100)
      p.condition = clamp(Math.max(p.condition + (100 - p.condition) * ratio, 28), 0, 100)
      p.cash -= pay
      if (p.custom === n) p.custom = null
      notify((ratio < 1 ? 'Partial service' : 'Full tank & repairs') + '  •  ₹' + pay, 'हो गया भैया।')
      sound.tone(337, 0.13, 0.41)
    } else if (p.destination) {
      const bonus = p.condition > 85 && p.rating >= 4.5 ? 10 : 0
      p.cash += p.fare + bonus
      p.rides++
      p.rating = clamp(p.rating + 0.045, 1, 5)
      p.rep[n.road.area] = (p.rep[n.road.area] || 0) + 1
      n.cooldown = p.tm + 57
      p.origin.cooldown = p.tm + 51
      notify(
        'Fare +₹' + p.fare + (bonus ? '  •  Tip +₹' + bonus : '') + '  •  ' + n.road.area + ' +1',
        'बहुत शुक्रिया भैया, फिर मिलेंगे!',
        5,
      )
      sound.tone(856, 0.14, 0.46)
      sound.tone(1302, 0.11, 0.41, 'sine', 0.106)
      p.destination = p.origin = null
      p.fare = 0
    } else {
      p.origin = n
      p.custom = null
      const i = stops.indexOf(n),
        k = p.rides === 0 ? 1 : 3 + ((i * 7 + p.rides * 3) % 9)
      p.destination = stops[(i + k) % stops.length]
      p.fare = fee(route(n, p.destination).length)
      notify('“Bhaiya, ' + p.destination.name + ' chaloge?”', 'भैया, चलोगे? मीटर से चलना।')
      sound.tone(604, 0.12, 0.28)
    }
    saveLife()
    locate()
  }
  function update(dt, keys) {
    p.tm += dt
    if (p.started) {
      p.clock += dt * 0.91
      if (p.clock >= 1440) {
        p.clock -= 1440
        p.day++
      }
      if (p.autoWeather && p.tm > weatherAt) {
        const next = [3, 0, 1, 2][p.weather]
        changeWeather(next)
        p.autoWeather = true
      }
      if (p.tm - lastSave > 8) {
        saveLife()
        lastSave = p.tm
      }
    }
    const go = keys.has('KeyW'),
      back = keys.has('KeyS'),
      wet = p.weather === 2,
      space = keys.has('Space')
    const turn = Number(keys.has('KeyA')) - Number(keys.has('KeyD'))
    p.brake = space || (back && p.speed > 0) || (go && p.speed < 0)
    p.throttle = go || back
    const grip = wet ? 0.69 : 1,
      max = p.fuel <= 0 || p.condition <= 0 ? 2.4 : 11 + p.condition * 0.083
    const accel = p.brake
      ? (space ? 15.55 : 10.54) * grip
      : go
        ? 5.49
        : back
          ? 3.82
          : 1.47 + Math.abs(p.speed) * 0.043
    const oldSpeed = p.speed
    if (p.brake || (!go && !back)) p.speed -= Math.sign(p.speed) * Math.min(Math.abs(p.speed), dt * accel)
    else p.speed = clamp(p.speed + (go ? 1 : -1) * dt * accel, -Math.min(max, 6), max)
    if (space && Math.abs(oldSpeed) > 9 && p.tm - voiceAt > 1.2) {
      sound.tone(1600, 0.057, 0.36, 'sawtooth', 0, 370)
      voiceAt = p.tm
    }
    p.steer = lerp(p.steer, turn, clamp(dt * grip * 7.75))
    p.signal = keys.has('KeyQ') ? -1 : keys.has('KeyR') ? 1 : -turn
    p.yaw +=
      p.steer *
      clamp(Math.abs(p.speed) / 3.33) *
      Math.sign(p.speed) *
      dt *
      (1.74 - 0.041 * Math.abs(p.speed)) *
      grip
    if (p.speed) {
      const travel = p.speed * dt,
        nx = p.x - Math.sin(p.yaw) * travel,
        nz = p.z - Math.cos(p.yaw) * travel
      const r = nearest(nx, nz)
      if (r.d > r.road.w / 2 - 0.328 || islands.some((a) => dist({ x: nx, z: nz }, a) < 2.686)) {
        if (Math.abs(p.speed) > 4.6) hit('Curb strike • Auto damaged', 3)
        else p.speed = 0
        if (r.d > r.road.w / 2 - 0.328) {
          const inv = (r.road.w / 2 - 0.348) / r.d
          p.x = r.x + (nx - r.x) * inv
          p.z = r.z + (nz - r.z) * inv
        }
      } else {
        p.x = nx
        p.z = nz
      }
      p.y = elevation(p.x, p.z)
      p.fuel = Math.max(0, p.fuel - Math.abs(travel) * 0.027)
      p.condition = Math.max(0, p.condition - Math.abs(travel) * 0.0019)
      for (const b of bumps)
        if (r.road === b.road && Math.abs(r.s - b.s) < 0.534 && p.tm - bumpTime > 1.3) {
          bumpTime = p.tm
          p.bounce = 0.042 + Math.abs(p.speed) * 0.006
          sound.tone(124, 0.194, 0.22, 'triangle', 0, 39)
          if (Math.abs(p.speed) > 9) {
            p.condition = Math.max(0, p.condition - 2)
            notify('Slow down for speed breakers')
          }
        }
    }
    p.bounce *= Math.exp(-dt * 8)
    if (p.tm > goalAt) {
      locate()
      goalAt = p.tm + 0.125
      if (p.mode && p.custom && dist(p, p.custom) < 5 && p.custom.kind !== 'service') {
        notify('Reached ' + p.custom.name)
        p.custom = null
      }
    }
  }
  return p
}
