// Hareket kuralları (tek merkez): bir karede durulabilir mi, hangi komşu karelere geçilir.
// Oyuncu, korsan yapay zekâsı ve bölüm denetleyicisi (scripts/seviye-kontrol.mjs) aynı kuralları kullanır.

import { COLS, ROWS, T } from './config.js';

/**
 * grid: { tile(c, r), solid(c, r) } — solid: geçilemeyen (tuğla, çelik; açılmış çukur geçilir)
 * Kare dışı: yanlar duvar, alt taban (durulur), üst geçilmez.
 */
export function isSolid(grid, c, r) {
  if (c < 0 || c >= COLS || r < 0) return true;
  if (r >= ROWS) return true;
  return grid.solid(c, r);
}

export const isHold = (t) => t === T.LADDER || t === T.ROPE;

/** Alttaki kare üstünde durulabilir mi (tuzak tuğla ve çukur taşımaz) */
export function floorAt(grid, c, r) {
  if (r >= ROWS) return true;
  if (c < 0 || c >= COLS) return true;
  const t = grid.tile(c, r);
  return t === T.LADDER || grid.solid(c, r);
}

/** Bu karede düşmeden durulur mu (merdiven / halat tutar ya da altı dolu) */
export function standsAt(grid, c, r) {
  if (r >= ROWS - 1) return true;
  return isHold(grid.tile(c, r)) || floorAt(grid, c, r + 1);
}

/**
 * Bir kareden gidilebilen komşular (yapay zekâ ve denetleyici için).
 * Dönüş: [c, r] listesi. Düşen kişi yalnızca aşağı gider.
 */
export function neighbors(grid, c, r, out = []) {
  out.length = 0;
  if (!standsAt(grid, c, r)) { out.push([c, r + 1]); return out; }
  const t = grid.tile(c, r);
  if (!isSolid(grid, c - 1, r)) out.push([c - 1, r]);
  if (!isSolid(grid, c + 1, r)) out.push([c + 1, r]);
  if (t === T.LADDER && r > 0 && !isSolid(grid, c, r - 1)) out.push([c, r - 1]);
  if (r < ROWS - 1 && !isSolid(grid, c, r + 1)) out.push([c, r + 1]);
  return out;
}
