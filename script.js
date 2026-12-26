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
  function filterBy(category) {
    let count = 0;
    rows.forEach(row => {
      row.hidden = category !== 'all' && row.dataset.category !== category;
      if (!row.hidden) count++;
    });
    choices.forEach(choice => choice.setAttribute('aria-pressed', choice.dataset.filter === category));
    filters.querySelector('[role=status]').textContent = count + ' projects';
  }
  filters.hidden = false;
  choices.forEach(choice => choice.addEventListener('click', () => {
    filterBy(choice.dataset.filter);
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  }));
  filterBy('all');
}
