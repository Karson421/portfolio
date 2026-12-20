import { bindGallery } from './viewer.js?v=2';

const $ = (selector) => document.querySelector(selector);
{
  // Mirror the homepage Motion toggle: stored choice wins, otherwise mouse devices animate.
  let saved = null;
  try {
    saved = localStorage.getItem('prism-motion');
  } catch {}
  const still =
    saved === 'off' ||
    (saved !== 'on' && !matchMedia('(pointer:fine)').matches) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) document.body.classList.add('still');
}

const project = $('.opening .project');
const shots = [...project.querySelectorAll('.shot')];
const buttons = [...project.querySelectorAll('.choices button')];
const preferred = { arcana: 2, pinkbook: 1 }[project.id] || 0;
const url = new URL(location.href);
const screen = url.searchParams.get('screen');
const initial = /^\d+$/.test(screen) && Number(screen) < shots.length ? Number(screen) : preferred;

function showShot(index) {
  shots.forEach((shot, i) => { shot.hidden = i !== index; });
  $('.showcase .caption').textContent = shots[index].dataset.caption;
}
showShot(initial);
// The first visible screenshot is the likely LCP image; let the hidden ones stay lazy.
{
  const hero = shots[initial].querySelector('img');
  hero.loading = 'eager';
  hero.fetchPriority = 'high';
}
buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === initial)));
bindGallery({
  name: $('h1').textContent.trim(),
  surface: $('.screen'),
  activeLink: () => $('.shot:not([hidden])'),
  enlarge: $('#enlarge'),
  items: shots.map((shot, i) => ({
    title: buttons[i].textContent.trim(),
    src: shot.href,
    alt: shot.querySelector('img').alt,
  })),
  buttons,
  initial,
  render(index) {
    showShot(index);
    const current = new URL(location.href);
    current.searchParams.set('screen', index);
    // A fast sequence of swipes can reach WebKit’s history write limit.
    try {
      history.replaceState(history.state, '', current);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
    }
  },
});
$('.strip').classList.add('ready');

const nodes = document.querySelectorAll('[data-node]');
const explanations = document.querySelectorAll('.explain p');
nodes.forEach((button, index) => {
  button.onclick = () => {
    nodes.forEach((el, i) => el.setAttribute('aria-pressed', String(index === i)));
    explanations.forEach((text, i) => { text.hidden = index !== i; });
  };
});

const recording = $('.walk details');
const video = recording.querySelector('video');
const chapters = [...recording.querySelectorAll('[data-time]')];
function revealWalkthrough() {
  if (location.hash === '#walkthrough') recording.open = true;
}
revealWalkthrough();
window.addEventListener('hashchange', revealWalkthrough);
$('a[href="#walkthrough"]').onclick = () => { recording.open = true; };
recording.ontoggle = () => {
  if (!recording.open) video.pause();
};
for (const button of chapters) {
  button.addEventListener('click', () => {
    video.currentTime = Number(button.dataset.time);
    video.play().catch(() => {
      if (recording.open) video.focus();
    });
  });
}
video.addEventListener('timeupdate', () => {
  const current = chapters.filter(button => Number(button.dataset.time) <= video.currentTime).pop();
  for (const button of chapters) {
    if (button === current) button.setAttribute('aria-current', 'time');
    else button.removeAttribute('aria-current');
  }
});
