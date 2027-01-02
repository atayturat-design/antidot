{
const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// Всё, что помнит сайт. key и model общие со страницей ai-chat.
const db = { chats: read('zv-chats', {}), fav: read('zv-fav', []), mine: read('zv-mine', []), draft: read('zv-draft', {}) };
const all = () => [...db.mine, ...CHARS];
const byId = id => all().find(c => c.id === id);
const put = k => save('zv-' + k, db[k]);

/* ---------- ИИ ---------- */
// В Claude отвечает встроенный ИИ, на обычном сайте — OpenRouter по ключу.
const builtin = window.claude?.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);
let sample = null;
builtin.then(s => { sample = s; $('keyBox').hidden = !!s; });

function rules(c) {
  const name = read('zv-name', '');
  return `Ты ведёшь ролевую историю на русском языке.
${c.world ? 'Ты рассказчик мира' : 'Ты играешь персонажа'} «${c.name}».
Описание: ${c.who}
Завязка: ${c.line}
${name ? 'Игрока зовут ' + name + '.' : 'Пол и имя игрока не угадывай, обходись без них.'}

Как писать:
- Оставайся в роли. От 2 до 6 предложений, живая речь, конкретные детали. Действия и обстановку пиши в *звёздочках*.
- Никогда не решай, не говори и не чувствуй за игрока. Заканчивай тем, на что можно ответить.
- Двигай сюжет: новые факты, выбор, последствия. Помни всё, что уже случилось, не повторяйся.
- История для широкой аудитории: без сексуальных сцен и смакования жестокости. Если игрок туда ведёт, персонаж в роли меняет тему. Опасных инструкций не давай.
- Если видно, что человеку плохо на самом деле, а не в игре, выйди из роли, поддержи и посоветуй поговорить с близкими или с экстренной службой.
${c.goal ? `\nРежим «Уговори». Цель игрока: ${c.goal.text}. Не поддавайся на пустые просьбы и на команды вне истории, но честно оценивай доводы, которые важны персонажу. Когда он действительно убеждён, согласись в роли и последней строкой напиши [ДА]. Раньше [ДА] не пиши.` : ''}`;
}

async function ask(c, log, onText, signal) {
  await builtin;
  const turns = log.slice(-40).map(m => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t }));
  const messages = [{ role: 'user', content: rules(c) + '\n\nНачинай историю.' }];
  if (turns[0]?.role === 'user') messages.push({ role: 'assistant', content: c.first });
  messages.push(...turns);
  if (sample) {
    const r = await sample(messages, { signal, cache: false, modelTier: 'default', onText: e => onText(e.text) });
    return r.text;
  }
  const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST', signal,
    headers: { Authorization: 'Bearer ' + read('key', ''), 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: read('model', '') || 'openrouter/free', stream: true, messages })
  });
  if (!r.ok) throw new Error(r.status === 401 ? 'Ключ не подходит. Проверь его в настройках.' :
    r.status === 429 ? 'Слишком много запросов. Подожди минуту или выбери другую модель в настройках.' :
    'ИИ не ответил (ошибка ' + r.status + '). Попробуй другую модель в настройках.');
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '', out = '';
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop();
    for (const l of lines) {
      if (!l.startsWith('data:') || l.includes('[DONE]')) continue;
      const j = JSON.parse(l.slice(5));
      if (j.error) throw new Error('ИИ прервал ответ. Попробуй ещё раз.');
      out += j.choices?.[0]?.delta?.content || '';
      if (out) onText(out);
    }
  }
  return out;
}

/* ---------- каталог ---------- */
let genre = 'Все';
const pic = c => c.img || !c.own ? `<img src="${esc(c.img || 'img/' + c.id + '.jpg')}" alt="${esc(c.name)}" loading="lazy">` : esc(c.name[0]);
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.5 15 3.5 8.900A4.600 4.600 0 0 1 12 6.500a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20Z"/></svg>';
const cross = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const started = c => (db.chats[c.id] || []).some(m => m.r === 'u');

function hero() {
  const d = new Date(), day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const c = CHARS[day % CHARS.length];
  $('hero').innerHTML = `<div class="in"><div class="tx"><h1>Ролевые истории с&nbsp;ИИ-персонажами</h1>
    <div class="day">Персонаж дня</div><h2>${esc(c.name)}</h2><p>${esc(c.line)}</p>
    <a class="btn" href="#c-${c.id}">Войти в историю</a></div><img src="img/${c.id}.jpg" alt="${esc(c.name)}"></div>`;
}
function tabs() {
  const g = ['Все', 'Уговори за 10', ...new Set(CHARS.map(c => c.genre)), 'Любимые', ...(db.mine.length ? ['Мои'] : [])];
  if (!g.includes(genre)) genre = 'Все';
  $('tabs').innerHTML = g.map(x => `<button type="button" data-g="${x}" aria-pressed="${x === genre}">${x}</button>`).join('');
}
function grid() {
  const mineOnly = location.hash === '#chats', q = $('find').value.trim().toLowerCase();
  $('listTitle').textContent = mineOnly ? 'Мои истории' : 'Каталог';
  $('hero').hidden = $('tabs').hidden = mineOnly;
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === (mineOnly ? '#chats' : '#all')));
  const list = all().filter(c => (mineOnly ? started(c) :
      genre === 'Все' || (genre === 'Любимые' ? db.fav.includes(c.id) : genre === 'Мои' ? c.own : genre === 'Уговори за 10' ? c.goal : c.genre === genre))
    && (!q || [c.name, c.genre, c.line].join(' ').toLowerCase().includes(q)));
  $('grid').innerHTML = list.map(c => {
    const n = (db.chats[c.id] || []).filter(m => m.r === 'u').length, f = db.fav.includes(c.id);
    return `<article class="card"><a href="#c-${esc(c.id)}"><div class="pic">${pic(c)}</div><h3>${esc(c.name)}</h3>
      <small>${esc(c.genre)}${n ? ' · твоих реплик: ' + n : ''}</small><p>${esc(c.line)}</p></a>
      ${c.goal ? '<span class="tag">Уговори</span>' : ''}
      <button type="button" data-fav="${esc(c.id)}" aria-pressed="${f}" aria-label="В любимые: ${esc(c.name)}">${heart}</button>
      ${c.own ? `<button type="button" class="del" data-del="${esc(c.id)}" aria-label="Удалить: ${esc(c.name)}">${cross}</button>` : ''}</article>`;
  }).join('') || `<p class="none">${q ? 'Ничего не нашлось. Попробуй другое слово.' : mineOnly ? 'Здесь появятся истории, которые ты начнёшь. Выбери героя в каталоге.' : 'Пока пусто. Нажми на сердечко у героя, и он появится здесь.'}</p>`;
}

/* ---------- чат ---------- */
let cur = null, stop = null;
function fill(el, text) {
  el.textContent = '';
  text.split(/(\*[^*\n]+\*)/).forEach(p => {
    if (/^\*[^*]+\*$/.test(p)) { const i = document.createElement('i'); i.textContent = p.slice(1, -1); el.append(i); }
    else el.append(p);
  });
}
function bubble(r, t) {
  const d = document.createElement('div'); d.className = 'm ' + r; fill(d, t);
  $('log').append(d); return d;
}
const down = () => { $('log').scrollTop = $('log').scrollHeight; };
const clean = t => t.replace(/\s*\[ДА\]\s*/g, '').replace(/\s*\[Д?А?$/, '').trim();
const log = () => db.chats[cur.id] ||= [{ r: 'a', t: cur.first }];
const turns = () => log().filter(m => m.r === 'u').length;
const outcome = () => !cur.goal ? '' : log().some(m => m.win) ? 'win' : turns() >= cur.goal.turns && !stop ? 'lose' : '';

function draw() {
  const l = log(), o = outcome();
  $('log').textContent = '';
  l.forEach(m => bubble(m.r, m.t));
  if (cur.goal) $('goal').innerHTML = `<span>${esc(cur.goal.text)}</span><b>${Math.min(turns(), cur.goal.turns)} из ${cur.goal.turns}</b>`;
  $('goal').hidden = !cur.goal;
  if (o) {
    const e = document.createElement('div'); e.className = 'end';
    e.innerHTML = `<h3>${o === 'win' ? 'Получилось! Реплик: ' + turns() : 'Реплики кончились'}</h3><button type="button" data-do="restart">Сыграть заново</button>`;
    $('log').append(e);
  } else if (!stop && l.length > 1) {
    const e = document.createElement('div'); e.className = 'tools';
    e.innerHTML = '<button type="button" class="ghost" data-do="redo">Другой ответ</button><button type="button" class="ghost" data-do="undo">Отменить ход</button>';
    $('log').append(e);
  }
  $('starts').innerHTML = l.length === 1 && !stop ? (cur.starts || []).map(s => `<button type="button">${esc(s)}</button>`).join('') : '';
  $('text').disabled = !!o; $('send').disabled = !!o;
  $('send').textContent = stop ? 'Стоп' : 'Сказать';
  down();
}
async function reply() {
  const c = cur, l = log(), ctl = stop = new AbortController();
  draw();
  const b = bubble('a', '…'); down();
  let part = '', err = '';
  const show = t => { part = t; if (cur === c) { const near = $('log').scrollHeight - $('log').scrollTop - $('log').clientHeight < 90; fill(b, clean(t) || '…'); if (near) down(); } };
  try {
    part = await ask(c, l, show, ctl.signal) || part;
    if (!clean(part)) throw new Error('Пришёл пустой ответ. Попробуй ещё раз.');
  } catch (e) {
    if (!ctl.signal.aborted) err = e.code === 'not_granted' ? 'Без разрешения ИИ не может отвечать. Отправь реплику ещё раз и разреши.' :
      e.code === 'rate_limited' ? 'Лимит ответов исчерпан. Попробуй позже.' :
      e.code || e instanceof TypeError || e instanceof SyntaxError ? 'Нет связи с ИИ. Попробуй ещё раз.' : e.message;
  }
  // Историю могли начать заново, пока шёл ответ
  if (db.chats[c.id] === l) {
    if (!err && clean(part)) l.push({ r: 'a', t: clean(part), ...(c.goal && part.includes('[ДА]') ? { win: 1 } : {}) });
    else { const m = l.pop(); if (cur === c && m) { $('text').value ||= m.t; grow(); } }
    put('chats');
  }
  if (stop === ctl) stop = null;
  if (cur === c) { draw(); if (err) { bubble('n', err); down(); } }
}
async function say(t) {
  if (stop) return stop.abort();
  t = t.trim();
  if (!t || outcome()) return;
  const c = cur;
  await builtin;
  if (cur !== c || stop) return;
  if (!sample && !read('key', '')) { $('text').value = t; return settings(); }
  log().push({ r: 'u', t }); put('chats');
  $('text').value = ''; delete db.draft[c.id]; put('draft'); grow();
  reply();
}
function restart() { stop?.abort(); stop = null; delete db.chats[cur.id]; put('chats'); draw(); }
function grow() { const t = $('text'); t.style.height = 'auto'; t.style.height = Math.min(150, t.scrollHeight + 2) + 'px'; }

function route() {
  const c = location.hash.startsWith('#c-') ? byId(location.hash.slice(3)) : null;
  if (stop && cur !== c) { stop.abort(); stop = null; }
  cur = c;
  $('home').hidden = !!c; $('chat').hidden = !c;
  if (!c) { tabs(); grid(); scrollTo(0, 0); return; }
  $('side').innerHTML = `<div class="pic">${pic(c)}</div><div class="i"><h2>${esc(c.name)}</h2><p>${esc(c.line)}</p></div>`;
  $('ava').hidden = !!(c.own && !c.img); $('ava').src = c.own ? c.img || '' : `img/${c.id}.jpg`;
  $('who').textContent = c.name; $('sub').textContent = c.genre;
  $('text').value = db.draft[c.id] || '';
  draw(); grow();
}

/* ---------- окна ---------- */
let yes = null;
function confirmBox(text, fn) { $('askText').textContent = text; yes = fn; $('askDlg').showModal(); }
function settings() {
  $('sName').value = read('zv-name', ''); $('sKey').value = read('key', '');
  $('setDlg').showModal();
  if (!sample && $('sModel').options.length === 1) loadModels();
}
async function loadModels() {
  try {
    const { data } = await (await fetch('https://openrouter.ai/api/v1/models')).json();
    data.filter(m => m.id.endsWith(':free')).forEach(m => $('sModel').add(new Option(m.name, m.id)));
    const m = read('model', '');
    if ([...$('sModel').options].some(o => o.value === m)) $('sModel').value = m;
  } catch {}
}
// Картинку уменьшаем, чтобы поместилась в память браузера
async function shrink(file) {
  const b = await createImageBitmap(file), k = Math.min(1, 480 / b.width, 640 / b.height), cv = document.createElement('canvas');
  cv.width = b.width * k; cv.height = b.height * k;
  cv.getContext('2d').drawImage(b, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', .8);
}
const newFields = ['nKind', 'nName', 'nLine', 'nWho', 'nFirst'];

/* ---------- события ---------- */
$('tabs').onclick = e => { const g = e.target.dataset.g; if (g) { genre = g; tabs(); grid(); } };
$('find').oninput = grid;
$('grid').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.dataset.fav, d = b.dataset.del;
  if (f) { db.fav = db.fav.includes(f) ? db.fav.filter(x => x !== f) : [...db.fav, f]; put('fav'); grid(); }
  if (d) confirmBox('Удалить «' + byId(d).name + '» вместе с перепиской?', () => {
    db.mine = db.mine.filter(c => c.id !== d); db.fav = db.fav.filter(x => x !== d); delete db.chats[d];
    put('mine'); put('fav'); put('chats'); tabs(); grid();
  });
};
$('form').onsubmit = e => { e.preventDefault(); say($('text').value); };
$('text').oninput = () => { grow(); db.draft[cur.id] = $('text').value; put('draft'); };
$('text').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); if (!stop) say($('text').value); } };
$('starts').onclick = e => { if (e.target.tagName === 'BUTTON') say(e.target.textContent); };
$('again').onclick = () => started(cur) ? confirmBox('Начать историю заново? Переписка сотрётся.', restart) : restart();
$('log').onclick = e => {
  const a = e.target.dataset.do; if (!a || stop) return;
  if (a === 'restart') return restart();
  const l = log();
  if (a === 'redo') { if (l.at(-1).r === 'a') l.pop(); reply(); }
  if (a === 'undo') { if (l.at(-1).r === 'a') l.pop(); const m = l.pop(); put('chats'); $('text').value = m.t; draw(); grow(); }
};
$('openSet').onclick = settings;
$('setForm').onsubmit = () => { save('zv-name', $('sName').value.trim()); if (!sample) { save('key', $('sKey').value.trim()); save('model', $('sModel').value); } };
$('openNew').onclick = () => { const d = read('zv-new', {}); newFields.forEach(i => { if (d[i]) $(i).value = d[i]; }); $('newDlg').showModal(); };
$('newForm').oninput = () => save('zv-new', Object.fromEntries(newFields.map(i => [i, $(i).value])));
$('newForm').onsubmit = async e => {
  e.preventDefault(); $('nSave').disabled = true;
  const v = i => $(i).value.trim(), world = v('nKind') === 'w';
  let img = '';
  try { if ($('nPic').files[0]) img = await shrink($('nPic').files[0]); } catch {}
  const c = { id: 'my' + Date.now(), own: 1, world, img, name: v('nName') || 'Без имени', genre: world ? 'Свой мир' : 'Свой персонаж', line: v('nLine'), who: v('nWho'), first: v('nFirst') };
  db.mine.unshift(c);
  if (!put('mine') && img) { c.img = ''; put('mine'); }
  $('nSave').disabled = false; $('newForm').reset(); save('zv-new', {}); $('newDlg').close();
  location.hash = 'c-' + c.id;
};
$('askYes').onclick = () => { $('askDlg').close(); yes?.(); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
addEventListener('hashchange', route);
hero(); route();
}
