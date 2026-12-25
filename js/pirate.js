// Korsan: oyuncuya giden yol haritasını (game.flow) izler, çukura düşer, sıkışır, çıkar ya da gömülür.
// Ispanak kapıp bir süre taşır; çukura düşünce üstüne bırakır.

import { Actor } from './actor.js';
import { PIRATE, ROWS, COLS, T } from './config.js';
import { standsAt, isSolid, neighbors } from './movegraph.js';

const nb = [];

export class Pirate extends Actor {
  constructor(c, r, variant) {
    super(c, r);
    this.variant = variant;
    this.home = [c, r];
    this.state = 'spawn';  // spawn | normal | trapped | dead
    this.t = 0.5;
    this.carry = null;     // { it, t }
    this.justOut = false;
    this.wait = 0;
  }

  get alive() { return this.state !== 'dead'; }
  get harmful() { return this.state === 'normal'; }

  speed(kind, g) {
    const m = g.spec.speedMul * (g.mods.slow || 1);
    if (kind === 'fall') return PIRATE.fall;
    if (kind === 'out') return PIRATE.climbOut * m;
    if (kind === 'climb') return PIRATE.climb * m;
    if (kind === 'rope') return PIRATE.rope * m;
    return PIRATE.run * m;
  }

  update(dt, g) {
    const w = g.world;
    if (this.carry) this.carry.t -= dt;
    switch (this.state) {
      case 'dead':
        this.t -= dt;
        if (this.t <= 0) g.respawnPirate(this);
        return;
      case 'spawn':
        this.t -= dt;
        if (this.t <= 0) this.state = 'normal';
        return;
      case 'trapped':
        this.t -= dt;
        this.anim += dt * 2.5;
        if (this.t <= 0) {
          const c = this.c, r = this.r;
          if (!w.solid(c, r - 1) && !g.reserved(c, r - 1, this)) { this.state = 'normal'; this.start(c, r - 1, 'out'); this.justOut = true; }
          else this.t = 0.25;
        }
        return;
      default: break;
    }
    if (this.wait > 0) this.wait -= dt;
    let time = dt;
    for (let guard = 0; guard < 4 && time > 0; guard++) {
      if (!this.moving) { this.decide(g); if (!this.moving) break; }
      const left = this.advance(time, this.speed(this.kind, g));
      if (left < 0) break;
      this.arrived(g);
      if (this.state !== 'normal') return;
      time = left;
    }
  }

  arrived(g) {
    const w = g.world, c = this.c, r = this.r;
    if (w.openHole(c, r) && w.raw(c, r) === T.BRICK) {
      this.state = 'trapped'; this.t = PIRATE.trapTime; this.kind = null;
      if (this.carry && r > 0 && w.raw(c, r - 1) === T.EMPTY && !w.itemAt(c, r - 1) && !w.solid(c, r - 1)) {
        w.placeItem(this.carry.it, c, r - 1); this.carry = null; w.carried = w._carried - 1;
      }
      g.onTrap(this);
      return;
    }
    const it = w.itemAt(c, r);
    if (it && !it.gold && !this.carry && g.rand() < 0.55) {
      w.takeItem(c, r);
      this.carry = { it, t: PIRATE.carry[0] + g.rand() * (PIRATE.carry[1] - PIRATE.carry[0]) };
      w.carried = w._carried + 1;
    } else if (this.carry && this.carry.t <= 0 && w.canDrop(c, r) && !g.playerNear(c, r, 2)) {
      w.placeItem(this.carry.it, c, r); this.carry = null; w.carried = w._carried - 1;
    }
  }

  decide(g) {
    const w = g.world, c = this.c, r = this.r;
    const supported = standsAt(w, c, r) || g.pirateFloor(c, r + 1, this);
    if (this.justOut) {
      this.justOut = false;
      const pref = g.player.x > c ? 1 : -1;
      for (const d of [pref, -pref]) {
        const nc = c + d;
        if (!isSolid(w, nc, r) && !g.reserved(nc, r, this) && !w.openHole(nc, r)) { this.start(nc, r, w.tile(nc, r) === T.ROPE ? 'rope' : 'run'); return; }
      }
    }
    if (!supported) { if (!g.reserved(c, r + 1, this)) this.start(c, r + 1, 'fall'); return; }
    if (this.wait > 0) return;
    const opts = neighbors(w, c, r, nb).filter(([x, y]) => !g.reserved(x, y, this) && !g.pirateFloor(x, y, this));
    if (!opts.length) { this.wait = 0.2; return; }
    const D = g.flow, here = D[r * COLS + c];
    let pick = null;
    if (g.rand() < g.spec.wander) pick = opts[Math.floor(g.rand() * opts.length)];
    else {
      let best = Infinity;
      const px = g.player.x;
      for (const o of opts) {
        let d = D[o[1] * COLS + o[0]];
        if (o[1] === r) d -= Math.sign(px - c) === Math.sign(o[0] - c) ? 0.01 : 0; // eşitlikte oyuncuya doğru
        if (d < best) { best = d; pick = o; }
      }
      if (!isFinite(best) || (isFinite(here) && best >= here)) {
        // yol yok ya da daha yakına gidemiyor: oyuncunun sütununa doğru yatay dene
        const dir = Math.sign(px - c) || (g.rand() < 0.5 ? 1 : -1);
        const h = opts.find((o) => o[1] === r && o[0] === c + dir);
        if (h && !isFinite(here)) pick = h;
        else if (isFinite(here) && best >= here) { this.wait = 0.15; return; }
        else pick = h || opts[Math.floor(g.rand() * opts.length)];
      }
    }
    const [nc, nr] = pick;
    let kind = 'run';
    if (nr !== r) kind = w.tile(c, r) === T.LADDER || w.tile(nc, nr) === T.LADDER ? 'climb' : 'fall';
    else if (w.tile(nc, nr) === T.ROPE) kind = 'rope';
    this.start(nc, nr, kind);
  }

  kill(g) {
    if (this.carry) { g.world.carried = g.world._carried - 1; g.world.returnItem(this.carry.it, this.c, Math.max(0, this.r - 1)); this.carry = null; }
    this.state = 'dead'; this.t = PIRATE.respawnDelay; this.tc = null; this.tr = null; this.kind = null;
  }
}

/** Yeniden doğma yeri: en üst sıralarda oyuncudan uzak boş bir kare */
export function spawnCell(g) {
  const w = g.world, cands = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < COLS; c++) {
      if (w.solid(c, r) || w.raw(c, r) !== T.EMPTY || g.reserved(c, r, null)) continue;
      const far = Math.abs(c - g.player.x) + Math.abs(r - g.player.y);
      if (far >= 5) cands.push([c, r]);
    }
    if (cands.length) break;
  }
  if (!cands.length) return null;
  return cands[Math.floor(g.rand() * cands.length)];
}

export { ROWS };
