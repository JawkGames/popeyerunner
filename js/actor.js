// Ortak hareket motoru (oyuncu + korsanlar): kareden kareye düz hareket, yön dönme, düşme.
// Karar yalnızca kare ortasındayken verilir; hareket sürerken ters yöne basılırsa geri döner.

import { T } from './config.js';

export class Actor {
  constructor(c, r) {
    this.c = c; this.r = r;          // bulunduğu (ya da çıktığı) kare
    this.x = c; this.y = r;          // çizim konumu (kare birimi)
    this.tc = null; this.tr = null;  // hedef kare (hareket yoksa null)
    this.p = 0;                      // hedefe ilerleme 0..1
    this.kind = null;                // run | climb | rope | fall | out
    this.facing = 1;
    this.anim = 0;                   // adım sayacı (kare seçimi için)
  }

  get moving() { return this.tc !== null; }

  /** Şu an en yakın olduğu kare */
  get cellC() { return this.moving && this.p >= 0.5 ? this.tc : this.c; }
  get cellR() { return this.moving && this.p >= 0.5 ? this.tr : this.r; }

  start(tc, tr, kind) {
    this.tc = tc; this.tr = tr; this.kind = kind; this.p = 0;
    if (tc !== this.c) this.facing = tc > this.c ? 1 : -1;
  }

  /** Ters yöne dönüş (düşerken olmaz) */
  reverse() {
    if (!this.moving || this.kind === 'fall') return false;
    const c = this.c, r = this.r;
    this.c = this.tc; this.r = this.tr; this.tc = c; this.tr = r;
    this.p = 1 - this.p;
    if (this.tc !== this.c) this.facing = this.tc > this.c ? 1 : -1;
    return true;
  }

  /** Hareket yönü: 0 yukarı, 1 sağ, 2 aşağı, 3 sol */
  get moveDir() {
    if (!this.moving) return -1;
    if (this.tc > this.c) return 1;
    if (this.tc < this.c) return 3;
    return this.tr < this.r ? 0 : 2;
  }

  /** speed kare/sn ile ilerler; hedefe varınca true ve artan süreyi döndürür */
  advance(dt, speed) {
    this.p += speed * dt;
    this.anim += speed * dt;
    let left = 0, arrived = false;
    if (this.p >= 1) {
      left = (this.p - 1) / speed;
      this.c = this.tc; this.r = this.tr; this.tc = null; this.tr = null; this.p = 0;
      arrived = true;
    }
    this.sync();
    return arrived ? left : -1;
  }

  sync() {
    if (this.moving) {
      this.x = this.c + (this.tc - this.c) * this.p;
      this.y = this.r + (this.tr - this.r) * this.p;
    } else { this.x = this.c; this.y = this.r; }
  }

  place(c, r) { this.c = c; this.r = r; this.tc = null; this.tr = null; this.p = 0; this.kind = null; this.sync(); }
}

/** Bulunduğu karoya göre çizim pozu */
export function poseFor(world, a) {
  if (a.kind === 'fall') return 'fall';
  if (a.kind === 'climb' || a.kind === 'out') return 'climb';
  if (a.kind === 'rope') return 'rope';
  if (!a.moving) {
    const t = world.tile(a.c, a.r);
    if (t === T.ROPE) return 'rope';
    if (t === T.LADDER) return 'climb';
    return 'stand';
  }
  return 'run';
}
