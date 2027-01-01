'use strict';
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const TOTAL = BASES.length;
const FREE_HINTS = 3;
const PRICE = { hint: 25, hammer: 50, bolt: 100, spin: 100 };

/* ---------- сохранение ---------- */
const KEY = 'slovocvet.v1';
const fresh = () => ({
  level: 1, max: 1, gems: 150, inv: { hint: 0, hammer: 1, bolt: 1 }, spins: 1,
  cur: null, day: null, stars: {}, theme: 0, themes: [0], sound: true, vibro: true,
  lastDay: 0, streak: 0, spinDay: 0, dailyDone: 0, ach: {},
  stat: { words: 0, bonus: 0, clean: 0, hints: 0, jackpot: 0, done: 0, best: 0 }
});
let S = fresh();
try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved) S = Object.assign(S, saved); } catch (e) { /* без сохранения тоже можно играть */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* память недоступна */ } };

const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };

/* ---------- значки ---------- */
const svg = p => `<svg class="i" viewBox="0 0 24 24">${p}</svg>`;
const ICON = {
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  hint: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.300 1 2.1h5c0-.8.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>'),
  hammer: svg('<path d="M14 4l6 6-3 3-6-6zM12.500 10.500L4 19l1.500 1.500L14 12"/>'),
  bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  wheel: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400"/>'),
  bonus: svg('<path d="M12 3l2.700 5.6 6.1.8-4.500 4.2 1.1 6-5.400-3-5.400 3 1.1-6L3.2 9.4l6.1-.8z"/>'),
  daily: svg('<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
  shuffle: svg('<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.500 4-3.200M13.500 10c1-1.600 2-3 3.500-3h3M17 4l3 3-3 3M17 14l3 3-3 3"/>')
};

/* ---------- фон и главы ---------- */
const THEMES = [
  { n: 'Горный закат', price: 0, sky: ['#241a52', '#7c3f8c', '#ff9d6b'], hills: ['#5a3a7e', '#3b2a66', '#231a4a'], a: '#ff9d4d', a2: '#ff5f8f', orb: '#ffe3a8' },
  { n: 'Иссык-Куль', price: 300, sky: ['#0b3558', '#1f7f9e', '#9fe3d6'], hills: ['#2c7391', '#17516f', '#0b3350'], a: '#1fc8a9', a2: '#2b82e0', orb: '#fff7d6' },
  { n: 'Джайлоо', price: 600, sky: ['#2467a8', '#6db6dd', '#e8f6c8'], hills: ['#6f9f7a', '#3f7d4c', '#1f5236'], a: '#f2a72e', a2: '#e8602c', orb: '#fffbe0' },
  { n: 'Звёздная ночь', price: 1000, sky: ['#05051a', '#14123d', '#3a2a6b'], hills: ['#262056', '#191540', '#0d0b28'], a: '#8f6bff', a2: '#e05bd0', orb: '#e8ecff' },
  { n: 'Самоцветная пещера', price: 2000, sky: ['#12002b', '#4b0d6b', '#b42a8e'], hills: ['#5d1478', '#3b0b57', '#1f0533'], a: '#2fd3e8', a2: '#7b5cff', orb: '#b9fff4' }
];
const PLACES = ['Ущелье', 'Перевал', 'Долина', 'Озеро', 'Вершина', 'Роща', 'Ледник', 'Родник', 'Утёс', 'Поляна'];
const OF = ['Рассвета', 'Эха', 'Туманов', 'Орлов', 'Барса', 'Тюльпанов', 'Самоцветов', 'Ветров', 'Мудрецов', 'Звёзд'];
const chapter = n => Math.floor((n - 1) / 50);
const chapterName = c => PLACES[c % 10] + ' ' + OF[(Math.floor(c / 10) + c) % 10];

function paintSky() {
  const t = THEMES[S.theme] || THEMES[0];
  const ch = chapter(S.level), r = Gen.rng(ch * 31 + 7);
  let h = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${t.sky.map((c, i) => `<stop offset="${i * 0.38}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="400" height="800" fill="url(#g)"/>`;
  for (let i = 0; i < 50; i++) h += `<circle cx="${r() * 400}" cy="${r() * 320}" r="${r() * 1.3 + 0.3}" fill="#fff" opacity="${r() * 0.7}"/>`;
  h += `<circle cx="${70 + r() * 260}" cy="${110 + r() * 90}" r="${26 + r() * 18}" fill="${t.orb}" opacity=".85"/>`;
  t.hills.forEach((c, i) => {
    const base = 470 + i * 90;
    let d = `M0 800L0 ${base}`;
    for (let x = 0; x < 400;) { const step = 40 + r() * 70; d += `L${x + step / 2} ${base - 50 - r() * (170 - i * 45)}L${x + step} ${base - r() * 30}`; x += step; }
    h += `<path d="${d}L480 800Z" fill="${c}"/>`;
  });
  $('#sky').innerHTML = h;
  document.documentElement.style.setProperty('--accent', t.a);
  document.documentElement.style.setProperty('--accent2', t.a2);
}

/* ---------- звук ---------- */
let actx;
function tone(freq, dur = 0.12, delay = 0, type = 'sine', vol = 0.12) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* звук не обязателен */ }
}
const chord = (notes, step = 0.07) => notes.forEach((f, i) => tone(f, 0.22, i * step, 'triangle'));
const buzz = ms => { if (S.vibro && navigator.vibrate) navigator.vibrate(ms); };

/* ---------- всплывающие сообщения и эффекты ---------- */
function toast(text) {
  const d = el('div', '', text); $('#toast').append(d); setTimeout(() => d.remove(), 2500);
}
function flyGems(from, n) {
  const a = from.getBoundingClientRect(), b = $('#gemBox').getBoundingClientRect();
  for (let i = 0; i < Math.min(n, 12); i++) {
    const g = el('i', 'gem');
    g.style.left = a.left + a.width / 2 - 8 + (Math.random() - 0.5) * 50 + 'px';
    g.style.top = a.top + a.height / 2 - 8 + (Math.random() - 0.5) * 50 + 'px';
    $('#fx').append(g);
    setTimeout(() => { g.style.transform = `translate(${b.left + 10 - parseFloat(g.style.left)}px,${b.top + 12 - parseFloat(g.style.top)}px)`; g.style.opacity = '0.2'; }, 30 + i * 45);
    setTimeout(() => g.remove(), 950 + i * 45);
  }
}
function addGems(n, from) {
  S.gems += n; save(); hud();
  if (from && n > 0) flyGems(from, Math.ceil(n / 5));
}

/* ---------- окна ---------- */
let locked = false; // окно без крестика
function modal(html, opts = {}) {
  locked = !!opts.locked;
  $('#mbody').innerHTML = html;
  $('#modal .x').hidden = locked;
  $('#modal').hidden = false;
  $('.card').scrollTop = 0;
  return $('#mbody');
}
const closeModal = () => { $('#modal').hidden = true; locked = false; };
$('#modal .x').onclick = closeModal;
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !locked) closeModal(); });

/* ---------- уровень ---------- */
let L = null, P = null, daily = false, cellEls = new Map(), picking = false, combo = 0;

const freshProgress = id => ({ id, found: [], open: [], bonus: [], free: FREE_HINTS, used: 0, gems: [], t: Date.now() });

function loadLevel() {
  picking = false; combo = 0;
  if (daily) {
    const d = today();
    L = Gen.daily(d);
    if (!S.day || S.day.id !== d) S.day = freshProgress(d);
    P = S.day;
  } else {
    // игру закрыли на окне победы — переходим к следующему уровню
    if (S.cur && S.cur.done && S.cur.id === S.level && S.level < TOTAL) { S.level++; S.cur = null; }
    L = Gen.level(S.level);
    if (!S.cur || S.cur.id !== S.level) S.cur = freshProgress(S.level);
    P = S.cur;
  }
  // клетки и два самоцвета на поле
  L.cells = new Map();
  L.words.forEach(w => {
    w.keys = [...w.w].map((ch, i) => {
      const x = w.x + (w.dir ? 0 : i), y = w.y + (w.dir ? i : 0), k = x + ',' + y;
      L.cells.set(k, { ch, x, y });
      return k;
    });
  });
  const r = Gen.rng(P.id * 331 + 1), keys = [...L.cells.keys()];
  L.gemCells = new Set();
  while (L.gemCells.size < 2) L.gemCells.add(keys[Math.floor(r() * keys.length)]);

  const boss = daily || S.level % 10 === 0;
  document.body.classList.toggle('boss', boss);
  $('#lvName').textContent = daily ? 'Загадка дня' : 'Уровень ' + S.level + (boss ? ' · Босс' : '');
  $('#chName').textContent = daily ? 'награда 100 самоцветов' : `Глава ${chapter(S.level) + 1}: ${chapterName(chapter(S.level))}`;
  paintSky(); buildBoard(); buildWheel(); hud(); save();
}

const isOpen = k => P.open.includes(k) || L.words.some(w => P.found.includes(w.w) && w.keys.includes(k));

function buildBoard() {
  const board = $('#board'), wrap = $('#boardWrap');
  board.innerHTML = ''; cellEls = new Map();
  const size = Math.max(16, Math.min(46, Math.floor(Math.min(wrap.clientWidth / L.w, wrap.clientHeight / L.h))));
  board.style.width = L.w * size + 'px';
  board.style.height = L.h * size + 'px';
  for (const [k, c] of L.cells) {
    const d = el('div', 'cell');
    d.style.cssText = `left:${c.x * size}px;top:${c.y * size}px;width:${size - 2}px;height:${size - 2}px;font-size:${size * 0.56}px`;
    d.onclick = () => { if (picking && !isOpen(k)) useHammer(k); };
    if (L.gemCells.has(k) && !P.gems.includes(k)) d.classList.add('gemmed');
    if (isOpen(k)) { d.textContent = c.ch; d.classList.add('on'); d.style.animation = 'none'; }
    board.append(d); cellEls.set(k, d);
  }
}

function showCell(k, delay = 0) {
  const d = cellEls.get(k);
  setTimeout(() => {
    d.textContent = L.cells.get(k).ch;
    d.style.animation = '';
    d.classList.add('on'); d.classList.remove('gemmed');
  }, delay);
  if (L.gemCells.has(k) && !P.gems.includes(k)) {
    P.gems.push(k);
    setTimeout(() => { addGems(5, d); toast('Самоцвет с поля: +5'); }, delay + 200);
  }
}

/* ---------- круг букв ---------- */
let letters = [], picked = [], dragging = false;
const wheel = $('#wheel'), trail = $('#trail polyline'), preview = $('#preview span');

function buildWheel() {
  wheel.querySelectorAll('.letter').forEach(e => e.remove());
  letters = L.letters.map(ch => {
    const e = el('div', 'letter', ch);
    wheel.append(e);
    return { ch, e };
  });
  placeLetters();
}
function placeLetters() {
  const n = letters.length, size = wheel.clientWidth;
  letters.forEach((l, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n;
    l.x = 50 + Math.cos(a) * 36.5; l.y = 50 + Math.sin(a) * 36.5;
    l.e.style.left = l.x + '%'; l.e.style.top = l.y + '%';
    l.e.style.fontSize = size * (n > 8 ? 0.11 : 0.125) + 'px';
  });
}
function letterAt(ev) {
  const r = wheel.getBoundingClientRect();
  const x = (ev.clientX - r.left) / r.width * 100, y = (ev.clientY - r.top) / r.height * 100;
  return { x, y, i: letters.findIndex(l => Math.hypot(l.x - x, l.y - y) < 11) };
}
function drawTrail(tail) {
  const pts = picked.map(i => letters[i].x + ',' + letters[i].y);
  if (tail && picked.length) pts.push(tail.x + ',' + tail.y);
  trail.setAttribute('points', pts.join(' '));
  letters.forEach((l, i) => l.e.classList.toggle('sel', picked.includes(i)));
}
const word = () => picked.map(i => letters[i].ch).join('');
function pick(i) {
  picked.push(i);
  preview.className = ''; preview.textContent = word();
  tone(330 * Math.pow(1.09, picked.length), 0.09); buzz(8);
}
wheel.addEventListener('pointerdown', ev => {
  const h = letterAt(ev);
  if (h.i < 0) return;
  ev.preventDefault();
  try { wheel.setPointerCapture(ev.pointerId); } catch (e) { /* не страшно */ }
  dragging = true; picked = [];
  pick(h.i); drawTrail(h);
});
wheel.addEventListener('pointermove', ev => {
  if (!dragging) return;
  const h = letterAt(ev);
  if (h.i >= 0) {
    if (!picked.includes(h.i)) pick(h.i);
    else if (picked.length > 1 && h.i === picked[picked.length - 2]) { picked.pop(); preview.textContent = word(); }
  }
  drawTrail(h);
});
function release(cancel) {
  if (!dragging) return;
  dragging = false;
  const w = word(); picked = []; drawTrail();
  if (cancel || w.length < 2) { preview.textContent = ''; return; }
  submit(w);
}
wheel.addEventListener('pointerup', () => release(false));
wheel.addEventListener('pointercancel', () => release(true));

let previewTimer;
function flash(cls, text) {
  preview.className = ''; void preview.offsetWidth;
  preview.className = cls; if (text) preview.textContent = text;
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => { if (!dragging) preview.textContent = ''; }, 800);
}

function submit(w) {
  const t = L.words.find(x => x.w === w);
  if (t && !P.found.includes(w)) {
    t.keys.forEach((k, i) => { if (!isOpen(k)) showCell(k, i * 60); });
    P.found.push(w); S.stat.words++; combo++;
    S.stat.best = Math.max(S.stat.best, w.length);
    flash('ok'); chord([523, 659, 784]); buzz(25);
    if (combo % 3 === 0) { addGems(combo, $('#preview')); toast(`Серия ${combo} подряд! +${combo}`); }
    save(); checkDone();
  } else if (P.found.includes(w) || P.bonus.includes(w)) {
    flash('old'); toast('Это слово уже есть'); tone(220, 0.15);
  } else if (w.length >= 3 && DICT.has(w)) {
    P.bonus.push(w); S.stat.bonus++;
    const prize = Math.max(2, w.length - 2);
    flash('bonus'); chord([880, 1175]); addGems(prize, $('#preview'));
    toast(`Бонусное слово! +${prize}`);
    hud(); checkAch(); save();
  } else {
    combo = 0; flash('bad'); tone(140, 0.22, 0, 'square', 0.06); buzz([30, 40, 30]);
  }
}

/* ---------- подсказки ---------- */
const closedCells = () => [...L.cells.keys()].filter(k => !isOpen(k));

// платим запасом, а если его нет — самоцветами
function pay(kind) {
  if (S.inv[kind] > 0) { S.inv[kind]--; return true; }
  if (S.gems >= PRICE[kind]) { S.gems -= PRICE[kind]; return true; }
  toast('Не хватает самоцветов — крутите колесо или ищите бонусные слова');
  return false;
}
function reveal(list) {
  list.forEach((k, i) => { P.open.push(k); showCell(k, i * 130); });
  P.used++; S.stat.hints++; combo = 0;
  // слова, открытые по буквам, тоже считаются найденными
  L.words.forEach(w => { if (!P.found.includes(w.w) && w.keys.every(k => isOpen(k))) P.found.push(w.w); });
  chord([660, 990]); save(); hud(); checkDone();
}
const randomClosed = n => {
  const c = closedCells(), out = [];
  while (c.length && out.length < n) out.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]);
  return out;
};
$('#bHint').onclick = () => {
  if (!closedCells().length) return;
  if (P.free > 0) P.free--;
  else if (!pay('hint')) return;
  reveal(randomClosed(1));
};
$('#bBolt').onclick = () => { if (closedCells().length && pay('bolt')) reveal(randomClosed(5)); };
$('#bHammer').onclick = () => {
  if (!picking && !S.inv.hammer && S.gems < PRICE.hammer) return void pay('hammer');
  picking = !picking; hud();
  if (picking) toast('Нажмите на клетку, которую открыть');
};
function useHammer(k) {
  picking = false;
  if (pay('hammer')) reveal([k]); else hud();
}

$('#bShuffle').onclick = () => {
  if (dragging) return;
  for (let i = letters.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [letters[i], letters[j]] = [letters[j], letters[i]]; }
  placeLetters(); tone(500, 0.1); tone(700, 0.1, 0.08);
};

/* ---------- верхняя панель и значки ---------- */
function badge(id, n, price) {
  $(id + ' em').innerHTML = n > 0 ? n : price ? `<i class="gem"></i>${price}` : '';
}
function hud() {
  $('#gems').textContent = S.gems;
  if (!P) return;
  badge('#bHint', P.free + S.inv.hint, PRICE.hint);
  badge('#bHammer', S.inv.hammer, PRICE.hammer);
  badge('#bBolt', S.inv.bolt, PRICE.bolt);
  badge('#bFortune', S.spins);
  badge('#bBonus', P.bonus.length);
  $('#bFortune').classList.toggle('ready', S.spins > 0);
  $('#bDaily').classList.toggle('ready', !daily && S.dailyDone !== today());
  $('#bHammer').classList.toggle('active', picking);
  document.body.classList.toggle('picking', picking);
}

/* ---------- конец уровня ---------- */
function checkDone() {
  hud();
  if (!L.words.every(w => P.found.includes(w.w))) return void checkAch();
  const done = P;
  if (done.done) return;
  done.done = true;
  const stars = done.used === 0 ? 3 : done.used <= FREE_HINTS ? 2 : 1;
  const secs = (Date.now() - done.t) / 1000;
  const boss = !daily && S.level % 10 === 0;
  const rows = [];
  if (daily) rows.push(['Загадка дня', 100]);
  else rows.push([boss ? 'Победа над боссом' : 'Уровень пройден', boss ? 40 : 15]);
  if (done.used === 0) { rows.push(['Без подсказок', 10]); S.stat.clean++; }
  if (secs < 180) rows.push(['Быстрее 3 минут', 10]);
  const total = rows.reduce((a, r) => a + r[1], 0);
  S.gems += total; S.stat.done++;
  let extraSpin = false;
  if (daily) S.dailyDone = today();
  else {
    const first = !S.stars[S.level];
    S.stars[S.level] = Math.max(S.stars[S.level] || 0, stars);
    if (first && (S.level % 5 === 0)) { S.spins++; extraSpin = true; }
    S.max = Math.max(S.max, Math.min(TOTAL, S.level + 1));
  }
  save(); hud();
  setTimeout(() => {
    chord([523, 659, 784, 1047], 0.12); buzz([40, 60, 80]);
    const last = !daily && S.level === TOTAL;
    const m = modal(`<h2>${['Неплохо!', 'Отлично!', 'Великолепно!'][stars - 1]}</h2>
      <div class="stars">${'★'.repeat(stars)}<s>${'★'.repeat(3 - stars)}</s></div>
      <div class="list">${rows.map(r => `<div class="row"><span>${r[0]}</span><i class="gem"></i><b>+${r[1]}</b></div>`).join('')}</div>
      <p>Самое длинное слово: <b>${L.base.toUpperCase()}</b></p>
      ${extraSpin ? '<p>Вы получили вращение колеса фортуны!</p>' : ''}
      ${last ? '<p>Все 5000 уровней пройдены. Вы мастер слова!</p>' : ''}
      <button class="btn" id="next">${daily ? 'Вернуться к уровням' : last ? 'К карте уровней' : 'Дальше'}</button>
      ${extraSpin ? '<button class="btn ghost" id="spinNow">Крутить колесо</button>' : ''}`, { locked: true });
    const go = () => {
      closeModal();
      if (daily) { daily = false; loadLevel(); }
      else if (last) { loadLevel(); showMap(); }
      else { S.level++; loadLevel(); }
    };
    m.querySelector('#next').onclick = go;
    const sp = m.querySelector('#spinNow');
    if (sp) sp.onclick = () => { go(); showFortune(); };
    flyGems(m.querySelector('#next'), 12);
    checkAch();
  }, 900);
}

/* ---------- колесо фортуны ---------- */
const PRIZES = [
  { t: '20', gems: 20, w: 22, c: '#7b5cff' },
  { t: 'Подсказка', inv: 'hint', n: 2, w: 15, c: '#ff5f8f' },
  { t: '40', gems: 40, w: 18, c: '#2b82e0' },
  { t: 'Молоток', inv: 'hammer', n: 1, w: 12, c: '#e8602c' },
  { t: '75', gems: 75, w: 13, c: '#1fa88f' },
  { t: 'Молния', inv: 'bolt', n: 1, w: 9, c: '#c43fae' },
  { t: '150', gems: 150, w: 8, c: '#d6911f' },
  { t: 'ДЖЕКПОТ', gems: 500, w: 3, c: '#c62f4a' }
];
let spinning = false, angle = 0;
function showFortune() {
  const pt = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 100 - r * Math.cos(deg * Math.PI / 180)].join(' ');
  const seg = PRIZES.map((p, i) => `<path d="M100 100L${pt(i * 45, 96)}A96 96 0 0 1 ${pt(i * 45 + 45, 96)}Z" fill="${p.c}" stroke="#fff" stroke-width="1.5"/>
    <g transform="rotate(${i * 45 + 22.5} 100 100)"><text x="100" y="28" text-anchor="middle">${p.gems ? p.t : ''}</text>
    ${p.gems ? '<path d="M95 34h10l4 5-9 11-9-11z" fill="#b9fff4"/>' : `<text transform="rotate(90 100 44)" x="100" y="48" text-anchor="middle">${p.t}${p.n > 1 ? ' ×' + p.n : ''}</text>`}</g>`).join('');
  const m = modal(`<h2>Колесо фортуны</h2>
    <div id="spinBox"><svg id="spin" viewBox="0 0 200 200" style="transition:none;transform:rotate(${angle}deg)">${seg}<circle cx="100" cy="100" r="14" fill="#ffd86b"/></svg></div>
    <p id="prize">Бесплатных вращений: ${S.spins}. Одно даётся каждый день и за каждые 5 уровней.</p>
    <button class="btn" id="go">${S.spins > 0 ? 'Крутить' : `Крутить за <i class="gem"></i>${PRICE.spin}`}</button>`);
  const btn = m.querySelector('#go');
  btn.disabled = spinning || (S.spins <= 0 && S.gems < PRICE.spin);
  btn.onclick = () => {
    if (spinning) return;
    if (S.spins > 0) S.spins--; else if (S.gems >= PRICE.spin) S.gems -= PRICE.spin; else return;
    let roll = Math.random() * PRIZES.reduce((a, p) => a + p.w, 0), i = 0;
    while ((roll -= PRIZES[i].w) > 0) i++;
    const p = PRIZES[i];
    // приз начисляется сразу, чтобы не пропал, если закрыть игру
    if (p.gems) S.gems += p.gems; else S.inv[p.inv] += p.n;
    if (p.t === 'ДЖЕКПОТ') S.stat.jackpot++;
    save();
    spinning = true; btn.disabled = true;
    const disc = m.querySelector('#spin');
    angle = Math.ceil(angle / 360) * 360 + 360 * 5 + (360 - (i * 45 + 22.5)) + (Math.random() - 0.5) * 30;
    disc.style.transition = ''; void disc.getBoundingClientRect();
    disc.style.transform = `rotate(${angle}deg)`;
    for (let k = 0; k < 28; k++) tone(600, 0.03, 3.6 * Math.pow(k / 28, 2), 'square', 0.04);
    setTimeout(() => {
      spinning = false; hud(); checkAch();
      const text = p.gems ? `Выигрыш: ${p.gems} самоцветов!` : `Выигрыш: ${p.t}${p.n > 1 ? ' ×' + p.n : ''}!`;
      chord([523, 784, 1047, 1319]); buzz(80);
      if (!btn.isConnected) { if ($('#spinBox') && !$('#modal').hidden) showFortune(); return void toast(text); }
      showFortune(); $('#prize').innerHTML = `<b>${text}</b> · вращений: ${S.spins}`;
    }, 4400);
  };
}

/* ---------- окна: бонусы, меню, карта, лавка, награды ---------- */
function showBonus() {
  modal(`<h2>Бонусные слова</h2><p>Слова из этих букв, которых нет в кроссворде. За каждое — самоцветы.</p>
    ${P.bonus.length ? `<div class="chips">${P.bonus.map(w => `<b>${w}</b>`).join('')}</div>` : '<p>Пока ничего не найдено.</p>'}`);
}

const ACH = [
  ['l10', 'Разминка', 'Пройти 10 уровней', s => s.stat.done, 10, 50],
  ['l100', 'Знаток', 'Пройти 100 уровней', s => s.stat.done, 100, 300],
  ['l500', 'Книжник', 'Пройти 500 уровней', s => s.stat.done, 500, 1000],
  ['l5000', 'Мастер слова', 'Пройти 5000 уровней', s => s.stat.done, 5000, 10000],
  ['w500', 'Словарный запас', 'Найти 500 слов', s => s.stat.words, 500, 300],
  ['b25', 'Искатель', '25 бонусных слов', s => s.stat.bonus, 25, 100],
  ['b300', 'Копатель кладов', '300 бонусных слов', s => s.stat.bonus, 300, 700],
  ['c20', 'Своим умом', '20 уровней без подсказок', s => s.stat.clean, 20, 250],
  ['len9', 'Девять букв', 'Найти слово из 9 букв', s => s.stat.best, 9, 100],
  ['s7', 'Неделя подряд', 'Заходить 7 дней подряд', s => s.streak, 7, 200],
  ['jp', 'Счастливчик', 'Выбить джекпот', s => s.stat.jackpot, 1, 100]
];
function checkAch() {
  for (const [id, name, , val, need, prize] of ACH) {
    if (!S.ach[id] && val(S) >= need) {
      S.ach[id] = true; S.gems += prize; save(); hud();
      toast(`Награда «${name}»: +${prize}`);
    }
  }
}
function showAch() {
  const s = S.stat;
  modal(`<h2>Награды</h2>
    <p>Уровней: ${s.done} · слов: ${s.words} · бонусных: ${s.bonus} · подсказок: ${s.hints}</p>
    <div class="list">${ACH.map(([id, n, d, val, need, prize]) => `<div class="row"><span>${S.ach[id] ? '★ ' : ''}${n}<small>${d} · ${Math.min(val(S), need)}/${need}</small></span><i class="gem"></i><b>${prize}</b></div>`).join('')}</div>`);
}

function showShop() {
  const items = [
    ['hint', 'Подсказки ×5', 'Открывают случайную букву', 5, 100],
    ['hammer', 'Молотки ×3', 'Открывают выбранную клетку', 3, 120],
    ['bolt', 'Молнии ×3', 'Открывают сразу 5 букв', 3, 250]
  ];
  const m = modal(`<h2>Лавка самоцветов</h2><p><i class="gem"></i> ${S.gems} — всё покупается только за игровые самоцветы.</p>
    <div class="list">${items.map((it, i) => `<div class="row"><span>${it[1]}<small>${it[2]} · есть: ${S.inv[it[0]]}</small></span><button data-item="${i}"><i class="gem"></i>${it[4]}</button></div>`).join('')}
    ${THEMES.map((t, i) => `<div class="row"><span>${t.n}<small>оформление</small></span><button data-theme="${i}">${S.theme === i ? 'Выбрано' : S.themes.includes(i) ? 'Выбрать' : `<i class="gem"></i>${t.price}`}</button></div>`).join('')}</div>`);
  m.querySelectorAll('[data-item]').forEach(b => b.onclick = () => {
    const [kind, , , n, price] = items[b.dataset.item];
    if (S.gems < price) return toast('Не хватает самоцветов');
    S.gems -= price; S.inv[kind] += n; save(); hud(); chord([523, 784]); showShop();
  });
  m.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => {
    const i = +b.dataset.theme;
    if (!S.themes.includes(i)) {
      if (S.gems < THEMES[i].price) return toast('Не хватает самоцветов');
      S.gems -= THEMES[i].price; S.themes.push(i);
    }
    S.theme = i; save(); hud(); paintSky(); showShop();
  });
}

function showMap(page) {
  const per = 25, pages = Math.ceil(TOTAL / per);
  page = Math.max(0, Math.min(pages - 1, page ?? Math.floor((S.level - 1) / per)));
  const from = page * per + 1;
  let cells = '';
  for (let n = from; n < from + per && n <= TOTAL; n++)
    cells += `<button data-n="${n}" class="${n === S.level ? 'cur' : ''}" ${n > S.max ? 'disabled' : ''}>${n}<small>${'★'.repeat(S.stars[n] || 0)}</small></button>`;
  const m = modal(`<h2>Карта: ${S.max} из ${TOTAL}</h2>
    <div class="pager"><button data-p="${page - 20}">«</button><button data-p="${page - 1}">‹</button><span>Глава ${chapter(from) + 1}: ${chapterName(chapter(from))}</span><button data-p="${page + 1}">›</button><button data-p="${page + 20}">»</button></div>
    <div class="grid">${cells}</div>`);
  m.querySelectorAll('[data-p]').forEach(b => b.onclick = () => showMap(+b.dataset.p));
  m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
    S.level = +b.dataset.n; S.cur = null; daily = false; closeModal(); loadLevel();
  });
}

function showMenu() {
  const m = modal(`<h2>Словоцвет</h2>
    <button class="btn" id="mMap">Карта уровней</button>
    <button class="btn ghost" id="mShop">Лавка и оформление</button>
    <button class="btn ghost" id="mAch">Награды и статистика</button>
    <button class="btn ghost" id="mHelp">Как играть</button>
    <button class="btn ghost" id="mSound">Звук: ${S.sound ? 'вкл' : 'выкл'}</button>
    <button class="btn ghost" id="mVibro">Вибрация: ${S.vibro ? 'вкл' : 'выкл'}</button>`);
  m.querySelector('#mMap').onclick = () => showMap();
  m.querySelector('#mShop').onclick = showShop;
  m.querySelector('#mAch').onclick = showAch;
  m.querySelector('#mHelp').onclick = showHelp;
  m.querySelector('#mSound').onclick = () => { S.sound = !S.sound; save(); showMenu(); };
  m.querySelector('#mVibro').onclick = () => { S.vibro = !S.vibro; save(); showMenu(); };
}

function showHelp() {
  modal(`<h2>Как играть</h2>
    <p>Проведите пальцем по буквам в круге, чтобы составить слово, и отпустите. Заполните весь кроссворд.</p>
    <p>Слова — существительные в начальной форме, «ё» пишется как «е».</p>
    <p><b>На каждом уровне 3 бесплатные подсказки.</b> Дальше — из запаса или за самоцветы.</p>
    <p>Лишние настоящие слова идут в бонус. Каждый 10-й уровень — босс с большой наградой. Каждые 5 уровней — вращение колеса фортуны.</p>
    <p>3 звезды — без подсказок.</p>`);
}

function startDaily() {
  if (daily) { daily = false; loadLevel(); return; }
  if (S.dailyDone === today()) return toast('Загадка дня уже разгадана — приходите завтра');
  daily = true; loadLevel();
  toast('Загадка дня. Чтобы вернуться, нажмите календарь ещё раз');
}

function dailyBonus() {
  const d = today();
  if (S.spinDay !== d) { S.spinDay = d; if (S.lastDay) S.spins++; }
  if (S.lastDay === d) return save();
  if (!$('#modal').hidden) return; // не перебиваем открытое окно
  S.streak = S.lastDay === d - 1 ? S.streak + 1 : 1;
  S.lastDay = d;
  const prize = 20 * Math.min(S.streak, 7);
  S.gems += prize; save(); hud();
  const m = modal(`<h2>Подарок за вход</h2><p>Дней подряд: <b>${S.streak}</b></p>
    <div class="list"><div class="row"><span>Сегодня</span><i class="gem"></i><b>+${prize}</b></div></div>
    <p>Заходите каждый день: подарок растёт до 140, и даётся вращение колеса.</p>
    <button class="btn" id="ok">Играть</button>`);
  m.querySelector('#ok').onclick = closeModal;
  checkAch();
}

/* ---------- запуск ---------- */
$('#bMenu').innerHTML = ICON.menu;
$('#bHint .ico').innerHTML = ICON.hint;
$('#bHammer .ico').innerHTML = ICON.hammer;
$('#bBolt .ico').innerHTML = ICON.bolt;
$('#bFortune .ico').innerHTML = ICON.wheel;
$('#bBonus .ico').innerHTML = ICON.bonus;
$('#bDaily .ico').innerHTML = ICON.daily;
$('#bShuffle').innerHTML = ICON.shuffle;
$('#bMenu').onclick = showMenu;
$('#gemBox').onclick = showShop;
$('#bFortune').onclick = showFortune;
$('#bBonus').onclick = showBonus;
$('#bDaily').onclick = startDaily;

let resizeTimer;
addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (!L) return; buildBoard(); placeLetters(); }, 150); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { dailyBonus(); hud(); } });

// офлайн-режим — только на обычном сайте
if ('serviceWorker' in navigator && (location.hostname.endsWith('github.io') || location.hostname === 'localhost'))
  navigator.serviceWorker.register('sw.js').catch(() => {});

function start() { loadLevel(); dailyBonus(); }
(document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
