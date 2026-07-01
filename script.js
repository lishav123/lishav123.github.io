const root = document.documentElement;
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);

const themeButtons = document.querySelectorAll('.theme-toggle');
const updateThemeIcons = () => {
  const isLight = root.getAttribute('data-theme') === 'light';
  document.querySelectorAll('.theme-icon').forEach(icon => {
    icon.textContent = isLight ? '☀' : '☾';
  });
};
updateThemeIcons();

themeButtons.forEach(button => {
  button.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcons();
  });
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('nav-locked', open);
  });
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      document.body.classList.remove('nav-locked');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const phrases = [
  'useful software.',
  'AI experiments.',
  'playable worlds.',
  'learning projects.',
  'creative systems.'
];
const typewriter = document.getElementById('typewriter');
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function typeLoop() {
  if (!typewriter) return;
  const phrase = phrases[phraseIndex];
  if (!deleting) {
    charIndex += 1;
    typewriter.textContent = phrase.slice(0, charIndex);
    if (charIndex === phrase.length) {
      deleting = true;
      setTimeout(typeLoop, 1200);
      return;
    }
  } else {
    charIndex -= 1;
    typewriter.textContent = phrase.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }
  }
  setTimeout(typeLoop, deleting ? 42 : 74);
}
typeLoop();

const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
revealItems.forEach(item => revealObserver.observe(item));

const glow = document.querySelector('.cursor-glow');
if (glow && matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  });
} else if (glow) {
  glow.style.display = 'none';
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
