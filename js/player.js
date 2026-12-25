// Popeye: girdiye göre hareket, kazma (yumrukla çapraz alttaki tuğlayı kırar), düşme.

import { Actor } from './actor.js';
import { PLAYER, ROWS, T } from './config.js';
import { standsAt, isSolid } from './movegraph.js';

const OPP = [2, 3, 0, 1];

export class Player extends Actor {
  constructor(c, r) {
    super(c, r);
    this.state = 'play';   // play | dig | dead | win
    this.digT = 0;
    this.digDir = 1;
    this.queued = 0;       // kazma tuşu kısa süre bekletilir (hareket bitince kazar)
    this.queueT = 0;
    this.t = 0;            // ölüm / zafer canlandırması
  }

  speed(kind, mods) {
    const m = 1 + (mods.speed || 0);
    if (kind === 'fall') return PLAYER.fall;
    if (kind === 'climb') return PLAYER.climb * m;
    if (kind === 'rope') return PLAYER.rope * m;
    return PLAYER.run * m;
  }

  update(dt, g) {
    this.t += dt;
    if (this.state === 'dead' || this.state === 'win') return;
    const input = g.input;
    if (input.digPressed) { this.queued = input.digPressed; this.queueT = 0.3; }
    if (this.queueT > 0) this.queueT -= dt; else this.queued = 0;
    if (this.digT > 0) {
      this.digT -= dt;
      if (this.digT > 0) return;
      this.state = 'play';
    }
    let time = dt;
    for (let guard = 0; guard < 4 && time > 0; guard++) {
      if (!this.moving) {
        this.decide(g);
        if (!this.moving || this.state !== 'play') break;
      } else {
        const d = input.dir;
        if (d >= 0 && d === OPP[this.moveDir]) this.reverse();
      }
      const left = this.advance(time, this.speed(this.kind, g.mods));
      if (left < 0) break;
      g.playerArrived(this);
      if (this.state !== 'play') return;
      time = left;
    }
  }

  decide(g) {
    const w = g.world, c = this.c, r = this.r;
    const supported = standsAt(w, c, r) || g.pirateFloor(c, r + 1, null);
    if (!supported) { this.start(c, r + 1, 'fall'); return; }
    if (this.queued && this.tryDig(g, this.queued)) return;
    const d = g.input.dir;
    const here = w.tile(c, r);
    if (d === 1 || d === 3) {
      const nc = c + (d === 1 ? 1 : -1);
      this.facing = d === 1 ? 1 : -1;
      if (!isSolid(w, nc, r)) this.start(nc, r, w.tile(nc, r) === T.ROPE ? 'rope' : 'run');
    } else if (d === 0) {
      if (here === T.LADDER && r > 0 && !isSolid(w, c, r - 1)) this.start(c, r - 1, 'climb');
    } else if (d === 2) {
      if (r < ROWS - 1 && !isSolid(w, c, r + 1) && !g.pirateFloor(c, r + 1, null)) {
        if (w.tile(c, r + 1) === T.LADDER || here === T.LADDER) this.start(c, r + 1, 'climb');
        else if (here === T.ROPE) this.start(c, r + 1, 'fall');
      }
    }
  }

  tryDig(g, d) {
    const w = g.world, tc = this.c + d, tr = this.r + 1;
    this.facing = d;
    if (tr >= ROWS || !w.canDig(tc, tr)) return false;
    if (g.pirateAt(tc, this.r) || g.pirateAt(tc, tr)) return false;
    w.dig(tc, tr);
    this.queued = 0; this.queueT = 0;
    this.digT = PLAYER.digTime; this.digDir = d; this.state = 'dig';
    g.onDig(tc, tr);
    return true;
  }

  die() { this.state = 'dead'; this.t = 0; this.tc = null; this.tr = null; }
  win() { this.state = 'win'; this.t = 0; }
}
