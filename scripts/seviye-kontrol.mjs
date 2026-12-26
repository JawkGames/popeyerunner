// Bölüm denetleyicisi: her bölümün ölçülerini ve çözülebilirliğini kontrol eder.
//   node scripts/seviye-kontrol.mjs        -> hepsi
//   node scripts/seviye-kontrol.mjs 7      -> yalnız 7. bölüm (haritayı da basar)
// Çözülebilirlik (düşmansız): başlangıçtan tüm ıspanaklar bir sırayla toplanır, sonra kaçış merdiveniyle en üst sıraya çıkılır.
// Kazma: oyuncu durduğu yerden çapraz alttaki tuğlayı (üstü boşsa) kazıp içine düşebilir.

import { LEVELS, parseLevel } from '../js/levels.js';
import { COLS, ROWS, T } from '../js/config.js';
import { levelRows,verifyGeneratedRows } from '../js/endless.js';
import { neighbors, standsAt, isSolid } from '../js/movegraph.js';

function gridOf(L, exitOpen) {
  return {
    tile: (c, r) => { const t = L.tiles[r * COLS + c]; return t === T.EXIT ? (exitOpen ? T.LADDER : T.EMPTY) : t; },
    solid: (c, r) => { const t = L.tiles[r * COLS + c]; return t === T.BRICK || t === T.STEEL; },
  };
}

function reachFrom(L, start, exitOpen) {
  const g = gridOf(L, exitOpen);
  const seen = new Uint8Array(COLS * ROWS);
  const q = [start];
  seen[start[1] * COLS + start[0]] = 1;
  const nb = [];
  while (q.length) {
    const [c, r] = q.pop();
    const add = (x, y) => { const k = y * COLS + x; if (!seen[k]) { seen[k] = 1; q.push([x, y]); } };
    for (const [x, y] of neighbors(g, c, r, nb)) add(x, y);
    // kaz ve düş
    if (standsAt(g, c, r) && r < ROWS - 1) {
      for (const d of [-1, 1]) {
        const x = c + d;
        if (x < 0 || x >= COLS) continue;
        if (L.tiles[(r + 1) * COLS + x] === T.BRICK && g.tile(x, r) === T.EMPTY && !isSolid(g, x, r)) add(x, r + 1);
      }
    }
  }
  return seen;
}

function check(n, verbose) {
  const errs = [];
  let L;
  if(n>LEVELS.length){const rows=levelRows(n);if(verbose)console.log(rows.join("\n"));return verifyGeneratedRows(rows)?[]:["sonsuz bölüm hareket grafiği geçersiz"];}
  try { L = parseLevel(LEVELS[n - 1]); } catch (e) { return [`ayrıştırma: ${e.message}`]; }
  if (!L.player) errs.push('oyuncu (P) yok');
  if (!L.pirates.length) errs.push('korsan (0) yok');
  if (!L.spinach.length) errs.push('ıspanak ($) yok');
  if (!L.tiles.some((t, i) => t === T.EXIT && Math.floor(i / COLS) === 0) && !L.tiles.some((t, i) => t === T.LADDER && Math.floor(i / COLS) === 0)) errs.push('en üst sıraya çıkan merdiven / kaçış yok');
  for (const p of L.pirates) if (L.tiles[p[1] * COLS + p[0]] === T.BRICK || L.tiles[p[1] * COLS + p[0]] === T.STEEL) errs.push(`korsan duvarda ${p}`);
  if (errs.length) return errs;

  const pts = [L.player, ...L.spinach];
  const reach = pts.map((p) => reachFrom(L, p, false));
  const exitReach = L.spinach.map((s) => { const R = reachFrom(L, s, true); for (let c = 0; c < COLS; c++) if (R[c]) return true; return false; });
  const k = L.spinach.length;
  const key = (p) => p[1] * COLS + p[0];
  const dp = new Map();
  const stack = [];
  for (let i = 0; i < k; i++) if (reach[0][key(L.spinach[i])]) stack.push([1 << i, i]);
  let ok = false;
  while (stack.length && !ok) {
    const [mask, last] = stack.pop();
    const id = mask * 32 + last;
    if (dp.has(id)) continue;
    dp.set(id, 1);
    if (mask === (1 << k) - 1) { if (exitReach[last]) ok = true; continue; }
    for (let j = 0; j < k; j++) if (!(mask & (1 << j)) && reach[last + 1][key(L.spinach[j])]) stack.push([mask | (1 << j), j]);
  }
  if (!ok) {
    const miss = L.spinach.filter((s) => !reach[0][key(s)]);
    errs.push(miss.length ? `ulaşılamayan ıspanak: ${miss.map((s) => `(${s})`).join(' ')}` : 'toplama sırası / çıkış bulunamadı');
    const noExit = L.spinach.filter((s, i) => !exitReach[i]);
    if (noExit.length) errs.push(`çıkışa gidilemeyen ıspanak: ${noExit.map((s) => `(${s})`).join(' ')}`);
  }
  if (verbose) {
    const R = reach[0];
    for (let r = 0; r < ROWS; r++) {
      let s = '';
      for (let c = 0; c < COLS; c++) s += R[r * COLS + c] ? '·' : ' ';
      console.log(LEVELS[n - 1][r].padEnd(COLS, '.') + '   ' + s);
    }
  }
  return errs;
}

const one = Number(process.argv[2]);
let bad = 0;
for (let n = one || 1; n <= (one || LEVELS.length); n++) {
  if (one && n !== one) continue;
  const e = check(n, Boolean(one));
  if (e.length) { bad++; console.log(`Bölüm ${n}: ${e.join(' · ')}`); }
}
console.log(bad ? `\n${bad} bölümde sorun var.` : `Tüm ${one ? 1 : LEVELS.length} bölüm geçerli.`);
process.exit(bad ? 1 : 0);
