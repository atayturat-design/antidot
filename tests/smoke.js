// Автотест «не сломалась ли игра». Запуск из корня проекта: node tests/smoke.js
// Нужны Node и Playwright с Chromium.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(ROOT, rel === '/' ? 'index.html' : rel);
  if (!file.startsWith(ROOT + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(data);
  });
});

// Всё, что подключает index.html, должно быть в списке sw.js, иначе без интернета игра не запустится.
function offlineList() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const list = JSON.parse(sw.match(/F=(\[.*?\]);/s)[1]);
  const used = [...html.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)].map(m => m[1]);
  const missing = used.filter(f => !list.includes(f));
  const gone = list.filter(f => f !== './' && !fs.existsSync(path.join(ROOT, f)));
  if (missing.length) throw new Error('нет в sw.js: ' + missing.join(', '));
  if (gone.length) throw new Error('в sw.js есть, а файла нет: ' + gone.join(', '));
}

const mode = p => p.evaluate(() => S.mode);
const click = (p, sel) => p.evaluate(s => document.querySelector(s).click(), sel);
// Игра идёт: прошло sec секунд игрового времени.
async function run(p, sec) {
  const t = await p.evaluate(() => S.t);
  await p.waitForFunction(v => S.t > v, t + sec, { timeout: 90000 });
}
// Пролистывает заставки и диалоги, пока не начнётся сама игра.
async function toPlay(p) {
  for (let i = 0; i < 300; i++) {
    const m = await mode(p);
    if (m === 'play') return;
    await p.evaluate(() => {
      const seen = e => e && !e.hidden && e.getClientRects().length;
      const b = document.querySelector('#choice:not([hidden]) button, #pick:not([hidden]) #cards > *');
      if (seen(b)) b.click();
      else if (S.mode === 'cine') document.querySelector('#skip').click();
    });
    await p.waitForTimeout(200);
  }
  throw new Error('игра не началась, режим: ' + await mode(p));
}
async function fight(p) {
  await p.evaluate(() => { S.inv = 1e9; input.fire = true; input.y = 1; });
  await run(p, 1.5);
  await p.evaluate(() => { input.fire = false; input.y = 0; });
}
async function toMenu(p) {
  await click(p, '#pause');
  await click(p, '#tomenu');
  await p.waitForFunction(() => S.mode === 'menu', null, { timeout: 30000 });
}

const scenarios = {
  async 'история: открытый мир, выход в меню и повторный запуск'(p) {
    await click(p, '#play'); await toPlay(p); await fight(p);
    for (let i = 0; i < 2; i++) {
      await toMenu(p); await click(p, '#cont'); await toPlay(p);
      if (!await p.evaluate(() => S.open)) throw new Error('открытый мир не запустился, заход ' + (i + 1));
      await fight(p);
    }
  },
  async 'этажи всех высоток'(p) {
    // Город с высотками открывается кнопкой «Продолжить» после начала истории.
    await click(p, '#play'); await toPlay(p); await toMenu(p); await click(p, '#cont'); await toPlay(p);
    if (!await p.evaluate(() => S.open)) throw new Error('открытый мир не запустился');
    const n = await p.evaluate(() => OWTOWER.list.length);
    if (!n) throw new Error('в городе нет высоток');
    for (let i = 0; i < n; i++) for (let lvl = 0; lvl <= 5; lvl++) {
      await p.evaluate(([i, lvl]) => { const t = OWTOWER.list[i]; S.inv = 1e9; t.hy = lvl * OWTOWER.FH; pos.set(t.x, t.hy, t.z); }, [i, lvl]);
      await run(p, .1);
      const got = await p.evaluate(i => OWTOWER.list[i].lvl, i);
      if (got !== lvl) throw new Error(`высотка ${i}: ждали этаж ${lvl}, герой на ${got}`);
    }
  },
  async 'ночные загадки, физика мелочей и новые добивания'(p) {
    await click(p, '#play'); await toPlay(p); await toMenu(p); await click(p, '#cont'); await toPlay(p);
    await p.evaluate(() => { S.inv = 1e9; }); await run(p, .5);
    // мяч отлетает от пинка
    const from = await p.evaluate(() => { const it = PHYS.items.find(i => i.on && i.k.id === 'ball'); window.__it = it; it.p.set(pos.x + .5, .2, pos.z); PHYS.kick(pos.x, 0, pos.z, 4, 0, .36, 1.5); return it.p.x; });
    await run(p, .8);
    if (await p.evaluate(x => Math.abs(__it.p.x - x) < .3 && __it.on, from)) throw new Error('мяч не покатился');
    // загадки решаются: ящики на плитах, радио, сейф
    await p.evaluate(() => { const s = MYST.state(); s.got.crates = true; MYST.plates.forEach((q, i) => MYST.place(MYST.crates[i], q.x, q.z)); });
    await run(p, 1.2);
    if (!await p.evaluate(() => MYST.state().done.crates)) throw new Error('плиты не сработали');
    await p.evaluate(() => { MYST.radio(); const r = document.querySelector('#mbox input'); r.value = Math.round(MYST.state().freq * 10); r.oninput(); });
    await p.waitForFunction(() => MYST.state().tuned && S.mode === 'play', null, { timeout: 30000 });
    await p.evaluate(() => { MYST.safe(); const b = document.querySelectorAll('#mbox .m-code button'); MYST.state().code.forEach((v, i) => { for (let k = 0; k < v; k++) b[i].click(); }); document.querySelector('#mbox button.go').click(); });
    if (!await p.evaluate(() => MYST.state().done.safe && S.mode === 'play')) throw new Error('сейф не открылся');
    // каждое из новых добиваний проходит до конца
    const n = await p.evaluate(() => { window.__all = FIN.KINDS.slice(); return __all.length; });
    for (let i = n - 3; i < n; i++) {
      await p.evaluate(i => { for (const e of [...foes]) scene.remove(e.m.g); foes.length = 0; FIN.KINDS.length = 0; FIN.KINDS.push(__all[i], __all[i]); S.w = 'knife'; FIN.start(spawn('zombie', [pos.x, pos.z - 1.4]), { melee: 1 }); }, i);
      await p.waitForFunction(() => !S.fin, null, { timeout: 90000 });
    }
    await toMenu(p); await click(p, '#cont'); await toPlay(p); await run(p, .5);
    if (!await p.evaluate(() => MYST.state().done.safe && MYST.boards.safe)) throw new Error('после выхода в меню загадки потерялись');
  },
  async 'по главам'(p) {
    await click(p, '#list');
    await p.evaluate(() => [...document.querySelectorAll('#chl button')].find(b => b.textContent === 'Начать по главам сначала').click());
    await toPlay(p); await fight(p); await toMenu(p);
  },
  async 'выживание'(p) { await click(p, '#m-surv'); await toPlay(p); await fight(p); await toMenu(p); },
  async 'арена боссов'(p) {
    await click(p, '#m-arena');
    await p.evaluate(() => { if (S.mode === 'menu') [...document.querySelectorAll('button')].filter(b => b.getClientRects().length && !b.closest('#menu'))[0]?.click(); });
    await toPlay(p); await fight(p);
  },
  async 'магазин и рекорды'(p) {
    await click(p, '#m-shop');
    if (await mode(p) !== 'shop') throw new Error('магазин не открылся');
    await click(p, '#shopx');
    await click(p, '#m-rec');
    if (await mode(p) !== 'records') throw new Error('рекорды не открылись');
    await click(p, '#recx');
    if (await mode(p) !== 'menu') throw new Error('не вернулись в меню');
  },
};

(async () => {
  let failed = 0;
  const report = (name, errs) => {
    if (errs.length) failed++;
    console.log((errs.length ? '✗ ' : '✓ ') + name);
    for (const e of [...new Set(errs)].slice(0, 5)) console.log('    ' + e.split('\n').slice(0, 4).join('\n    '));
  };
  try { offlineList(); report('список файлов для работы без интернета', []); }
  catch (e) { report('список файлов для работы без интернета', [e.message]); }

  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const only = process.argv[2];
  for (const [name, scenario] of Object.entries(scenarios)) {
    if (only && !name.includes(only)) continue;
    const ctx = await browser.newContext({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.stack || e.message));
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    p.on('response', r => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
    try {
      await p.goto(url);
      await p.waitForFunction(() => !document.querySelector('#play').disabled, null, { timeout: 90000 });
      await scenario(p);
    } catch (e) { errs.push(e.message); }
    report(name, errs);
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(failed ? `\nНе прошло: ${failed}` : '\nВсё прошло');
  process.exit(failed ? 1 : 0);
})();
