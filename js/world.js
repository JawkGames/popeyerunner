// Bölüm durumu: karolar, kazılmış çukurlar, ıspanaklar, kaçış merdiveni.
// Çukur evreleri: dig (tuğla hâlâ dolu, kırılıyor) -> open (boş) -> fill (boş, doluyor) -> kapanır (içindeki ölür).

import { COLS, ROWS, T, HOLE } from './config.js';
import { parseLevel } from './levels.js';

export class World {
  constructor(rows) {
    const L = parseLevel(rows);
    this.tiles = L.tiles;
    this.exitOpen = false;
    this.holes = new Map();      // anahtar -> { c, r, phase, t }
    this.items = new Map();      // anahtar -> { c, r, gold, home:[c,r] }
    this.pirateStarts = L.pirates;
    this.playerStart = L.player;
    for (const [c, r] of L.spinach) this.items.set(r * COLS + c, { c, r, gold: false, home: [c, r] });
    for (const [c, r] of L.supers) this.items.set(r * COLS + c, { c, r, gold: true, home: [c, r] });
    this._carried = 0;           // korsanların taşıdığı ıspanak sayısı
    this.dirty = true;           // karo katmanı yeniden çizilmeli
    this.holdMul = 1;            // çukurların açık kalma çarpanı (güç)
  }

  get spinachLeft() { let n = 0; for (const it of this.items.values()) if (!it.gold) n++; return n + this._carried; }
  set carried(n) { this._carried = n; }

  raw(c, r) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return T.STEEL;
    return this.tiles[r * COLS + c];
  }

  /** Hareket kurallarının gördüğü karo (kaçış merdiveni açılınca merdiven) */
  tile(c, r) {
    const t = this.raw(c, r);
    if (t === T.EXIT) return this.exitOpen ? T.LADDER : T.EMPTY;
    if (t === T.TRAP) return T.EMPTY;
    return t;
  }

  hole(c, r) { return this.holes.get(r * COLS + c); }

  solid(c, r) {
    const t = this.raw(c, r);
    if (t === T.STEEL) return true;
    if (t !== T.BRICK) return false;
    const h = this.holes.get(r * COLS + c);
    return !h || h.phase === 'dig';
  }

  /** Açık (içine düşülebilen) çukur mu */
  openHole(c, r) { const h = this.hole(c, r); return Boolean(h && h.phase !== 'dig'); }

  canDig(c, r) {
    if (this.raw(c, r) !== T.BRICK || this.holes.has(r * COLS + c)) return false;
    const above = this.raw(c, r - 1);
    return above === T.EMPTY && !this.solid(c, r - 1);
  }

  dig(c, r) {
    this.holes.set(r * COLS + c, { c, r, phase: 'dig', t: 0 });
    this.dirty = true;
  }

  /** Çukurları ilerletir; kapanan çukurları döndürür */
  update(dt) {
    const closed = [];
    for (const [k, h] of this.holes) {
      h.t += dt;
      if (h.phase === 'dig' && h.t >= HOLE.dig) { h.phase = 'open'; h.t = 0; }
      else if (h.phase === 'open' && h.t >= HOLE.open * this.holdMul) { h.phase = 'fill'; h.t = 0; }
      else if (h.phase === 'fill' && h.t >= HOLE.fill) { this.holes.delete(k); closed.push(h); this.dirty = true; }
    }
    return closed;
  }

  itemAt(c, r) { return this.items.get(r * COLS + c); }
  takeItem(c, r) { const k = r * COLS + c, it = this.items.get(k); if (it) this.items.delete(k); return it; }

  /** Ispanak bırakılabilir boş kare mi (havada, merdivende, çukurda değil) */
  canDrop(c, r) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
    if (this.raw(c, r) !== T.EMPTY || this.items.has(r * COLS + c)) return false;
    if (this.solid(c, r)) return false;
    if (r === ROWS - 1) return true;
    const b = this.raw(c, r + 1);
    return (b === T.BRICK && this.solid(c, r + 1)) || b === T.STEEL || b === T.LADDER;
  }

  placeItem(it, c, r) { it.c = c; it.r = r; this.items.set(r * COLS + c, it); }

  /** Eşyayı bırakır; olmazsa ilk yerine koyar */
  returnItem(it, c, r) {
    if (this.canDrop(c, r)) this.placeItem(it, c, r);
    else {
      const [hc, hr] = it.home;
      if (!this.items.has(hr * COLS + hc)) this.placeItem(it, hc, hr);
      else { // ev doluysa yakındaki boş bir kareye
        for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) if (this.canDrop(cc, rr)) { this.placeItem(it, cc, rr); return; }
      }
    }
  }

  openExit() { this.exitOpen = true; this.dirty = true; }
}
