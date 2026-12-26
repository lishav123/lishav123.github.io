const root = document.documentElement;
const theme = document.querySelector('.theme');
function syncTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  theme.setAttribute('aria-label', 'Switch to ' + next + ' mode');
}
theme.hidden = false;
theme.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.theme = next; } catch {}
  syncTheme();
});
syncTheme();

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.hidden = false;
function toggleNav(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => toggleNav(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});
document.querySelector('.year').textContent = new Date().getFullYear();

const filters = document.querySelector('.filters');
if (filters) {
  const rows = document.querySelectorAll('[data-category]');
  const choices = filters.querySelectorAll('button');
  const search = filters.querySelector('.search');
  const empty = document.querySelector('#empty');
  const url = new URL(location.href);
  let category = url.searchParams.get('category');
  if (!Array.from(choices).some(button => button.dataset.filter === category)) category = 'all';
  search.value = url.searchParams.get('q') || '';

  function refresh(save = true) {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    rows.forEach(row => {
      const match = category === 'all' || row.dataset.category === category;
      row.hidden = !match || !row.textContent.toLowerCase().includes(query);
      if (!row.hidden) count++;
    });
    choices.forEach(choice => choice.setAttribute('aria-pressed', choice.dataset.filter === category));
    filters.querySelector('[role=status]').textContent = count === 1 ? '1 project' : count + ' projects';
    empty.hidden = count !== 0;
    if (save) {
      url.hash = '';
      if (category === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', category);
      if (query) url.searchParams.set('q', search.value);
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
  }
  filters.hidden = false;
  choices.forEach(choice => choice.addEventListener('click', () => {
    category = choice.dataset.filter;
    refresh();
  }));
  search.addEventListener('input', () => refresh());
  empty.querySelector('button').addEventListener('click', () => {
    category = 'all';
    search.value = '';
    refresh();
    search.focus();
  });
  refresh(false);
}

// Keep native selection, drag controls and touch interactions intact.
const effects = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
const halo = document.createElement('div');
halo.className = 'halo';
halo.hidden = true;
document.body.append(halo);
function clearEffects() {
  halo.hidden = true;
  document.querySelector('.tilted')?.classList.remove('tilted');
}
effects.addEventListener('change', clearEffects);
document.documentElement.addEventListener('pointerleave', clearEffects);
window.addEventListener('blur', clearEffects);
document.addEventListener('pointermove', event => {
  if (!effects.matches || event.pointerType !== 'mouse') return;
  const target = event.target;
  const card = target.closest('.project-link, .rows article');
  const old = document.querySelector('.tilted');
  if (old && old !== card) old.classList.remove('tilted');
  if (card) {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--rx', (0.5 - (event.clientY - rect.top) / rect.height) * 9 + 'deg');
    card.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - 0.5) * 12 + 'deg');
    card.classList.add('tilted');
  }
  halo.hidden = !!target.closest('input, .stage, a, button');
  halo.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
}, { passive: true });
