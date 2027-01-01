// Построение кроссворда уровня. Уровень с одним номером всегда получается одинаковым.
'use strict';
const COMMON = COMMON_STR.split(' ');
const RARE = RARE_STR.split(' ');
const BASES = BASES_STR.split(' ');
const DICT = new Set(COMMON.concat(RARE));

const Gen = (() => {
  const AB = 'абвгдежзийклмнопрстуфхцчшщъыьэюя';
  const mask = w => { let m = 0; for (const c of w) m |= 1 << AB.indexOf(c); return m; };
  const MASKS = COMMON.map(mask);

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fits(word, letters) {
    const have = {};
    for (const c of letters) have[c] = (have[c] || 0) + 1;
    for (const c of word) { if (!have[c]) return false; have[c]--; }
    return true;
  }

  function subwords(base, all) {
    const bm = mask(all), out = [];
    for (let i = 0; i < COMMON.length; i++) {
      const w = COMMON[i];
      if (w !== base && w.length >= 3 && w.length <= all.length && !(MASKS[i] & ~bm) && fits(w, all))
        out.push({ w, rank: i });
    }
    return out;
  }

  const MAXW = 11, MAXH = 12;

  // Можно ли поставить слово; возвращает число пересечений или -1
  function check(cells, box, word, x, y, dir) {
    const dx = dir ? 0 : 1, dy = dir ? 1 : 0, n = word.length;
    const x2 = x + dx * (n - 1), y2 = y + dy * (n - 1);
    if (Math.max(box.x2, x2) - Math.min(box.x1, x) + 1 > MAXW) return -1;
    if (Math.max(box.y2, y2) - Math.min(box.y1, y) + 1 > MAXH) return -1;
    if (cells.has((x - dx) + ',' + (y - dy)) || cells.has((x2 + dx) + ',' + (y2 + dy))) return -1;
    let cross = 0;
    for (let i = 0; i < n; i++) {
      const cx = x + dx * i, cy = y + dy * i, c = cells.get(cx + ',' + cy);
      if (c) {
        if (c.ch !== word[i] || c.dirs[dir]) return -1;
        cross++;
      } else if (cells.has((cx + dy) + ',' + (cy + dx)) || cells.has((cx - dy) + ',' + (cy - dx))) return -1;
    }
    return cross;
  }

  function put(cells, box, word, x, y, dir) {
    for (let i = 0; i < word.length; i++) {
      const cx = x + (dir ? 0 : i), cy = y + (dir ? i : 0), k = cx + ',' + cy;
      let c = cells.get(k);
      if (!c) { c = { ch: word[i], x: cx, y: cy, dirs: [false, false] }; cells.set(k, c); }
      c.dirs[dir] = true;
      box.x1 = Math.min(box.x1, cx); box.x2 = Math.max(box.x2, cx);
      box.y1 = Math.min(box.y1, cy); box.y2 = Math.max(box.y2, cy);
    }
  }

  function attempt(base, order, target, rand) {
    const cells = new Map(), box = { x1: 0, x2: 0, y1: 0, y2: 0 }, placed = [];
    let crossings = 0, short = 0;
    put(cells, box, base, 0, 0, 0);
    placed.push({ w: base, x: 0, y: 0, dir: 0 });
    for (let pass = 0; pass < 2 && placed.length < target; pass++) {
      for (const w of order) {
        if (placed.length >= target) break;
        if (placed.some(p => p.w === w) || (w.length === 3 && short >= 3)) continue;
        let best = null;
        for (const c of cells.values()) {
          for (let dir = 0; dir < 2; dir++) {
            if (c.dirs[dir]) continue;
            for (let i = 0; i < w.length; i++) {
              if (w[i] !== c.ch) continue;
              const x = c.x - (dir ? 0 : i), y = c.y - (dir ? i : 0);
              const cross = check(cells, box, w, x, y, dir);
              if (cross < 0) continue;
              const bw = Math.max(box.x2, x + (dir ? 0 : w.length - 1)) - Math.min(box.x1, x) + 1;
              const bh = Math.max(box.y2, y + (dir ? w.length - 1 : 0)) - Math.min(box.y1, y) + 1;
              const score = cross * 40 - bw * bh * 0.5 - Math.max(0, bw - bh) * 2 + rand() * 6;
              if (!best || score > best.score) best = { x, y, dir, cross, score };
            }
          }
        }
        if (best) {
          put(cells, box, w, best.x, best.y, best.dir);
          placed.push({ w, x: best.x, y: best.y, dir: best.dir });
          crossings += best.cross;
          if (w.length === 3) short++;
        }
      }
    }
    return { cells, box, placed, crossings };
  }

  function build(entry, seed) {
    const rand = rng(seed);
    const [base, extra = ''] = entry.split('+');
    const all = base + extra;
    const subs = subwords(base, all);
    const target = all.length === 6 ? 8 : all.length === 7 ? 10 : 11;
    let best = null;
    for (let t = 0; t < 8; t++) {
      // длинные слова — вперёд, чтобы было интересно
      const order = subs
        .map(s => ({ w: s.w, k: Math.min(s.w.length, 6) * 1.1 + Math.min(s.rank / 6000, 0.8) + rand() * 4 }))
        .sort((a, b) => b.k - a.k)
        .map(s => s.w);
      const r = attempt(base, order, target, rand);
      const q = r.placed.length * 100 + r.crossings * 5 - (r.box.x2 - r.box.x1) - (r.box.y2 - r.box.y1);
      if (!best || q > best.q) { best = r; best.q = q; }
    }
    const { box } = best;
    const words = best.placed.map(p => ({ w: p.w, x: p.x - box.x1, y: p.y - box.y1, dir: p.dir }));
    const letters = [...all];
    do {
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
    } while (letters.join('') === all);
    return { base, letters, words, w: box.x2 - box.x1 + 1, h: box.y2 - box.y1 + 1 };
  }

  function level(n) { return build(BASES[n - 1], n * 7919 + 13); }

  // Загадка дня: одна на всех в одну дату
  function daily(dayNumber) {
    const i = 10 * (1 + (dayNumber * 37) % 500) - 1; // только 8-буквенные «боссы»
    return build(BASES[i], dayNumber * 104729 + 5);
  }

  return { level, daily, fits, rng };
})();

if (typeof module !== 'undefined') module.exports = { Gen, COMMON, DICT, BASES };
