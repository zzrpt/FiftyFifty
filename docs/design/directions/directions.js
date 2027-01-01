// Mockup only. One shared script drives all three looks, so they can be compared moment by moment.
const THEMES = [
  ['halves', 'A. Two Halves', 'Each player is half of one creature. It watches, sweats, hides its eyes when you lock, and pushes the border when you score.'],
  ['poster', 'B. Fight Night', 'A title-fight poster that moves. Ink, halftone, slanted cuts and verdicts that slam down like stamps.'],
  ['toy', 'C. Toy Box', 'A plastic tabletop game. Dome buttons, lamps that go out as time runs, and a marble for every point.'],
];
const QUESTION = 'Which planet is closest to the Sun?';
const ANSWERS = { p1: ['Mars', 'Earth', 'Mercury', 'Venus'], p2: ['Venus', 'Mars', 'Earth', 'Mercury'] };
const BEAT = 800;
const TIME = 5000;

const face = `<svg viewBox="-78 0 156 78" aria-hidden="true"><path class="body" d="M-78 0A78 78 0 0 0 78 0Z"/>
  <g class="eyes"><circle class="eye" cx="-24" cy="26" r="14"/><circle class="eye" cx="24" cy="26" r="14"/>
  <circle class="pupil" cx="-24" cy="26" r="7"/><circle class="pupil" cx="24" cy="26" r="7"/></g>
  <path class="mouth" d="M-11 52Q0 60 11 52"/><circle class="hand hand-l" cx="-66" cy="54" r="15"/><circle class="hand hand-r" cx="66" cy="54" r="15"/></svg>`;
const MOUTHS = { calm: 'M-11 52Q0 60 11 52', tense: 'M-9 56Q0 50 9 56', happy: 'M-17 49Q0 72 17 49', oh: 'M-5 55Q0 61 5 55' };

const half = (p, n) => `<section class="half ${p}" aria-label="Player ${n}"><div class="field"></div><div class="hero">${face}</div>
  <div class="rack"></div><div class="screen"></div><div class="score">${n === 1 ? 4 : 5}</div><div class="secs layer" data-on="question">5</div>
  <p class="name layer" data-on="vs">Player ${n}</p><p class="count layer" data-on="count"></p>
  <p class="q layer" data-on="question">${QUESTION}</p>
  <div class="answers layer" data-on="question">${ANSWERS[p].map((a) => `<button class="a">${a}</button>`).join('')}</div>
  <p class="lock layer"><span>Locked in</span></p>
  <div class="verdict layer" data-on="result">${n === 1
    ? '<b>Yes!</b><div class="plus"><i>Correct</i><i>Fast</i><i>First</i></div>'
    : '<b>Not quite</b><small>It was Mercury</small>'}</div>
  <div class="final layer" data-on="win">${n === 1 ? '<b>You win!</b><small>14 to 11</small>' : '<b>So close!</b><small>Rematch?</small>'}</div></section>`;

const bits = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2;
  const reach = 150 + ((i * 53) % 110);
  const colour = ['#ff6a2b', '#fffaf0', '#4a22d4', '#1fa7a0', '#ffd34d'][i % 5];
  return [`--x:${Math.cos(angle) * reach}px;--y:${Math.sin(angle) * reach}px;--r:${i * 97}deg;--d:${(i % 6) * 110}ms;background:${colour}`];
});

document.querySelector('main').innerHTML = THEMES.map(([id, title, pitch]) => `<article><h2>${title}</h2><p>${pitch}</p>
  <div class="phone" data-theme="${id}">${half('p2', 2)}${half('p1', 1)}
  <div class="center"><svg class="ring layer" data-on="question" viewBox="-95 -95 190 190"><path pathLength="100" d="M-88 0A88 88 0 0 1 88 0"/><path pathLength="100" d="M88 0A88 88 0 0 1 -88 0"/></svg>
  <div class="fuse layer" data-on="question"><b></b></div><div class="versus layer" data-on="vs">VS</div>
  <div class="lamps">${'<i></i>'.repeat(10)}</div></div>
  <div class="bits layer" data-on="win">${bits.map((style) => `<i style="${style}"></i>`).join('')}</div></div></article>`).join('');

const phones = [...document.querySelectorAll('.phone')];
const each = (selector, run) => phones.forEach((phone) => phone.querySelectorAll(selector).forEach((element) => run(element, phone)));
let timers = [];
let auto = true;
const later = (run, ms) => timers.push(setTimeout(run, ms));

const mouth = (phone, p, name) => phone.querySelector(`.${p} .mouth`).setAttribute('d', MOUTHS[name]);
const rack = (phone, p, count, fresh = 0) => {
  phone.querySelector(`.${p} .rack`).innerHTML = Array.from({ length: count }, (_, i) => `<i class="${i >= count - fresh ? 'new' : ''}"></i>`).join('');
};
const lamps = (lit) => each('.lamps i', (lamp, phone) => {
  const i = [...lamp.parentNode.children].indexOf(lamp);
  // From both ends towards the middle, so neither player's side goes first.
  lamp.classList.toggle('lit', Math.min(i, 9 - i) >= 5 - lit);
});

function enter(scene) {
  timers.forEach(clearTimeout);
  timers = [];
  each('.half', (element) => element.classList.remove('locked'));
  each('.lock', (element) => element.classList.remove('on'));
  each('.secs', (element) => element.classList.remove('urgent'));
  each('.screen', (element) => element.classList.toggle('tall', scene !== 'question'));
  phones.forEach((phone) => {
    delete phone.dataset.beat;
    phone.dataset.scene = '';
    phone.querySelectorAll('.layer').forEach((layer) => layer.classList.remove('on'));
    void phone.offsetWidth; // restarts the animations
    phone.dataset.scene = scene;
    phone.querySelectorAll(`[data-on="${scene}"]`).forEach((layer) => layer.classList.add('on'));
    const won = scene === 'result' || scene === 'win';
    phone.querySelector('.p1 .score').textContent = scene === 'win' ? 14 : won ? 7 : 4;
    phone.querySelector('.p2 .score').textContent = scene === 'win' ? 11 : 5;
    rack(phone, 'p1', won ? 7 : 4, scene === 'result' ? 3 : 0);
    rack(phone, 'p2', 5);
    mouth(phone, 'p1', won ? 'happy' : 'calm');
    mouth(phone, 'p2', won ? 'oh' : 'calm');
  });
  lamps(scene === 'question' ? 5 : 0);
  document.querySelectorAll('[data-go]').forEach((button) => button.setAttribute('aria-pressed', String(!auto && button.dataset.go === scene)));
  document.querySelector('[data-play]').setAttribute('aria-pressed', String(auto));
  ({ vs: versus, count: countdown, question, result: () => next('win', 3600), win: () => next('vs', 4200) })[scene]();
}
const next = (scene, ms) => { if (auto) later(() => enter(scene), ms); };
const versus = () => next('count', 2600);

function countdown() {
  for (const n of [3, 2, 1]) {
    later(() => {
      each('.count', (element) => { element.innerHTML = `<span>${n}</span>`; });
      phones.forEach((phone) => { phone.dataset.beat = n; });
      lamps(6 - n);
    }, (3 - n) * BEAT);
  }
  if (auto) next('question', 3 * BEAT);
  else later(() => enter('count'), 3 * BEAT + 500);
}

function question() {
  phones.forEach((phone) => phone.style.setProperty('--time', `${TIME}ms`));
  for (let s = 5; s >= 0; s -= 1) {
    later(() => {
      each('.secs', (element) => {
        element.textContent = s;
        element.classList.toggle('urgent', s <= 3);
      });
      lamps(s);
      if (s === 3) phones.forEach((phone) => ['p1', 'p2'].forEach((p) => mouth(phone, p, 'tense')));
    }, TIME - s * 1000);
  }
  if (auto) {
    later(() => phones.forEach((phone) => lock(phone, 'p2')), 2600);
    later(() => phones.forEach((phone) => lock(phone, 'p1')), 3900);
    next('result', 4700);
  } else later(() => enter('question'), TIME + 900);
}

function lock(phone, p) {
  const player = phone.querySelector(`.${p}`);
  player.classList.add('locked');
  player.querySelector('.lock').classList.add('on');
}

document.addEventListener('click', (event) => {
  const { target } = event;
  if (target.matches('[data-play]')) { auto = true; enter('vs'); }
  if (target.matches('[data-go]')) { auto = false; enter(target.dataset.go); }
  const player = target.matches('.a') && target.closest('.half');
  if (player && !player.classList.contains('locked')) {
    lock(player.closest('.phone'), player.classList.contains('p1') ? 'p1' : 'p2');
    if (!auto) {
      timers.forEach(clearTimeout);
      timers = [];
      later(() => enter('result'), 1300);
    }
  }
});

enter('vs');
