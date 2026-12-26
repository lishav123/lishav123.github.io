import { OrthographicCamera, Scene, WebGLRenderer } from 'three';
import { makeRobot } from './model.js';
import { blink, eyes, expression } from './studio.js';

const stage = document.querySelector('.stage');
const canvas = stage.querySelector('canvas');
const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
if (context) start();

function start() {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.15,3.15,3.15,-3.15,.1,40);
  camera.position.set(.26,.13,12);
  const { root, head, wave } = makeRobot(scene);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('.motion');
  const hint = document.querySelector('.hint');
  const restart = document.querySelector('.reset');
  let paused = reduced.matches;
  const home = -.36;
  let yaw = home, target = home, pitch = 0;
  let pointer = null, startX, startY, startAngle, startPitch, moved;
  let lookX = 0, lookY = 0, active = false, frame, previous = 0, time = 0;
  let greet = -10;
  let slowFrames = 0;

  function draw() {
    const t = paused ? 0 : time;
    const hi = paused ? 0 : Math.max(0, 1 - (time - greet) / 1.3);
    root.position.y = .063 * Math.sin(t * 1.84);
    root.rotation.set(.10 + pitch, yaw + .03 * Math.sin(t * 1.32), -.071, 'YXZ');
    head.rotation.set(-.07 + lookY*.11, .08 + lookX*.21, .185 + .03 * Math.sin(t * 1.48) - hi*.16);
    wave.rotation.z = 1.155 + .087 * Math.sin(t*2.85) + hi * .34 * Math.sin(t * 15);
    eyes.value.set(lookX*.103, -lookY*.085);
    blink.value = Math.min(1, Math.abs((t % 4.15) - 3.9) * 9);
    renderer.render(scene, camera);
  }

  function tick(ms) {
    // Limit the pixel budget on software renderers and slower phones.
    const elapsed = (ms-previous) / 1000;
    const delta = Math.min(.08, elapsed);
    if (elapsed > .08 && previous && ++slowFrames === 5) {
      renderer.setPixelRatio(.7);
    }
    if (delta >= .031 || pointer !== null) {
      previous = ms;
      time += delta;
      yaw += (target-yaw) * (1 - Math.exp(-delta*18));
      draw();
    }
    if (active && !paused) frame = requestAnimationFrame(tick);
  }
  function update() {
    if (paused && currentSize && !context.isContextLost()) {
      yaw = target;
      draw();
    }
  }
  function animate() {
    cancelAnimationFrame(frame);
    if (active && !paused) frame = requestAnimationFrame(tick);
    update();
  }
  let currentSize;
  function resize() {
    const size = Math.min(1200, Math.round(stage.clientWidth * Math.max(devicePixelRatio,1.35)));
    if (currentSize === size) return;
    currentSize = size;
    renderer.setSize(size,size,false);
    draw();
  }
  function sayHi() {
    expression.value = (expression.value + 1) % 3;
    greet = time;
    update();
  }
  function reset() {
    target = home + Math.round((yaw-home)/(2*Math.PI))*2*Math.PI;
    pitch = 0;
    hint.hidden = false;
    expression.value = 0;
    update();
  }

  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    stage.setPointerCapture(pointer);
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    startAngle = yaw;
    startPitch = pitch;
  });
  stage.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!moved && Math.hypot(dx,dy) < 5) return;
    moved = true;
    hint.hidden = true;
    target = startAngle + dx * 6 / stage.clientWidth;
    pitch = Math.max(-.45,Math.min(.53,startPitch + dy * .004));
    update();
  });
  stage.addEventListener('lostpointercapture', e => {
    if (e.pointerId === pointer) pointer = null;
  });
  stage.addEventListener('click', e => {
    if (!e.detail || !moved) sayHi();
  });
  stage.addEventListener('keydown', e => {
    if (e.key === 'Home' || e.key === 'Escape') reset();
    else if (e.key === 'ArrowLeft') target -= .45;
    else if (e.key === 'ArrowRight') target += .45;
    else return;
    if (e.key.startsWith('Arrow')) hint.hidden = true;
    e.preventDefault();
    update();
  });
  window.addEventListener('pointermove', e => {
    if (!active || paused || e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect();
    lookX = clamp((e.clientX-r.left)/r.width - .5);
    lookY = clamp((e.clientY-r.top)/r.height - .3);
  }, { passive: true });
  function clamp(n) { return Math.max(-1, Math.min(1,n)); }
  document.documentElement.addEventListener('pointerleave', () => { lookX = lookY = 0; });
  function setPaused(value) {
    paused = value;
    motion.classList.toggle('paused', paused);
    motion.title = paused ? 'Play animation' : 'Pause animation';
    motion.setAttribute('aria-label', motion.title);
    animate();
  }
  motion.addEventListener('click', () => setPaused(!paused));
  restart.addEventListener('click', reset);
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting && !context.isContextLost();
    animate();
  }).observe(stage);
  canvas.addEventListener('webglcontextlost', () => {
    stage.disabled = true;
    active = false;
    animate();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    draw();
    stage.disabled = false;
    const bounds = stage.getBoundingClientRect();
    active = bounds.bottom > 0 && bounds.top < innerHeight;
    animate();
  });
  setPaused(paused);
  resize();
  stage.disabled = false;
}
