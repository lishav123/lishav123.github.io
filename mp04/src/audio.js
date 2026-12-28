import { clamp, lerp } from './roads.js'
// Continuous engine harmonics and a filtered exhaust pulse train follow crank speed.
export function audioSystem() {
  let ctx,
    master,
    motor,
    engine,
    rain,
    wind,
    road,
    street,
    muted = false,
    voices = true,
    ambient = true,
    paused = false,
    nextHorn = 0,
    nextTick = 0,
    nextBell = 0
  const volume = (node, v, t = 0.07) => node.gain.setTargetAtTime(v, ctx.currentTime, t)
  function gain(out, v = 0) {
    const g = ctx.createGain()
    g.gain.value = v
    g.connect(out)
    return g
  }
  function osc(type, hz, out) {
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.value = hz
    o.connect(out)
    o.start()
    return o
  }
  function filter(type, f, q, out) {
    const b = ctx.createBiquadFilter()
    b.type = type
    b.frequency.value = f
    b.Q.value = q
    b.connect(out)
    return b
  }
  function noise(buf, f, type) {
    const g = gain(master),
      source = ctx.createBufferSource()
    source.buffer = buf
    source.loop = true
    source.connect(filter(type, f, 0.71, g))
    source.start()
    return g
  }
  function start() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume()
      return
    }
    if (!window.AudioContext && !window.webkitAudioContext) return
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    const limiter = ctx.createDynamicsCompressor()
    limiter.connect(ctx.destination)
    master = gain(limiter, muted ? 0 : 0.67)
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
      data = buf.getChannelData(0)
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
    motor = gain(master)
    const intake = filter('lowpass', 330, 0.8, motor)
    engine = [
      osc('sawtooth', 26, gain(intake, 0.62)),
      osc('triangle', 52, gain(intake, 0.43)),
      osc('square', 13, gain(intake, 0.18)),
    ]
    const mod = gain(motor.gain, 0.024)
    engine.push(osc('sine', 13, mod))
    rain = noise(buf, 4500, 'lowpass')
    wind = noise(buf, 327, 'lowpass')
    road = noise(buf, 953, 'bandpass')
    street = gain(master)
    fetch(new URL('../assets/lake.mp3', import.meta.url))
      .then((r) => r.arrayBuffer())
      .then((v) => ctx.decodeAudioData(v))
      .then((b) => {
        const src = ctx.createBufferSource()
        src.buffer = b
        src.loop = true
        src.connect(street)
        src.start()
      })
      .catch(() => {})
  }
  function tone(f, v, d, type = 'sine', delay = 0, end = f) {
    if (!ctx || muted) return
    const t = ctx.currentTime + delay,
      g = gain(master),
      o = ctx.createOscillator()
    o.type = type
    o.frequency.value = f
    o.frequency.exponentialRampToValueAtTime(end, t + d)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(v, t + 0.009)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(g)
    o.start(t)
    o.stop(t + d + 0.04)
    o.onended = () => {
      o.disconnect()
      g.disconnect()
    }
  }
  function horn() {
    if (!ctx || ctx.currentTime < nextHorn) return
    nextHorn = ctx.currentTime + 0.36
    for (let d of [0, 0.154])
      for (const f of [428, 528]) tone(f, 0.095, d ? 0.423 : 0.204, 'sawtooth', d, f * 0.96)
  }
  function say(line) {
    if (muted || !voices || !ctx) return
    const fallback = () => {
      tone(554, 0.12, 0.212)
      tone(732, 0.083, 0.219, 'sine', 0.11)
    }
    const synth = window.speechSynthesis
    if (!synth || !window.SpeechSynthesisUtterance) {
      fallback()
      return
    }
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('hi'))
    if (!voice) {
      fallback()
      return
    }
    const cue = new SpeechSynthesisUtterance(line)
    cue.lang = 'hi-IN'
    cue.voice = voice
    cue.volume = 0.91
    cue.rate = 1.03
    cue.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') fallback()
    }
    synth.cancel()
    synth.speak(cue)
  }
  function update(p, tm) {
    if (!ctx) return
    const vel = Math.abs(p.speed),
      wet = p.weather === 2
    const rpm = 13 + vel * 3.8 - Math.floor(vel / 5) * 10 + (p.throttle ? 4 : 0) + Math.sin(tm * 9) * 0.63
    engine.forEach((o, i) => o.frequency.setTargetAtTime(rpm * [2, 4, 1, 1][i], ctx.currentTime, 0.075))
    volume(motor, 0.108 + 0.066 * (p.throttle ? 1 : 0) + vel * 0.003)
    volume(wind, 0.0037 * vel + (p.weather === 3 ? 0.157 : 0.021))
    volume(road, vel * 0.0054 + (p.brake && vel > 5 ? 0.172 : 0))
    volume(street, ambient ? (p.road.area === 'Chowk Bazaar' ? 0.94 : 0.67) : 0)
    volume(rain, wet ? 0.207 : 0)
    if (p.signal && tm > nextTick) {
      tone(1317, 0.052, 0.041, 'square', 0, 521)
      nextTick = tm + 0.52
    }
    if (ambient && p.clock >= 1080 && p.clock < 1250 && tm > nextBell) {
      for (const f of [526, 1054, 1558, 2124]) tone(f, 0.018, 3.4)
      nextBell = tm + 18
    }
    if (wet && Math.sin(tm * 4.5) > 0.94) tone(287, 0.013, 0.108, 'sine', 0, 133)
  }
  const sync = () => {
    if (ctx) volume(master, muted || paused ? 0 : 0.67)
    if (muted || paused || !voices) window.speechSynthesis?.cancel()
  }
  return {
    start,
    horn,
    say,
    update,
    tone,
    get muted() {
      return muted
    },
    get voices() {
      return voices
    },
    get ambient() {
      return ambient
    },
    mute() {
      muted = !muted
      sync()
    },
    voice() {
      voices = !voices
      sync()
    },
    ambience() {
      ambient = !ambient
    },
    pause(b) {
      paused = b
      sync()
    },
  }
}
