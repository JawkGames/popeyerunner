// Çizim: arka plan (bir kez), karo katmanı (değişince), çukur canlandırmaları, ıspanaklar, karakterler, efektler.
// Her karede yalnızca hazır tuvaller basılır; ağır çizim önbelleklerde (tiles.js, sprites.js).

import { COLS, ROWS, T, HOLE, PLAYER, MAX_TILE_PX } from './config.js';
import { tileImage, clearTileCache } from './art/tiles.js';
import { drawBackground, drawCover } from './art/scenes.js';
import { canvas, outlinedText } from './art/lib.js';
import { setSpriteSize, popeyeFrame, pirateFrame, canFrame, blit, FRAMES } from './sprites.js';
import { poseFor } from './actor.js';

const KIND_IMG = { [T.BRICK]: 'brick', [T.TRAP]: 'trap', [T.STEEL]: 'steel', [T.LADDER]: 'ladder', [T.ROPE]: 'rope' };

export class Render {
  constructor(cv) {
    this.cv = cv;
    this.ctx = cv.getContext('2d');
    this.bg = null; this.layer = null;
    this.game = null;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.W = Math.round(window.innerWidth * dpr);
    this.H = Math.round(window.innerHeight * dpr);
    this.cv.width = this.W; this.cv.height = this.H;
    const hud = Math.round(this.H * 0.1);
    const tile = Math.max(8, Math.floor(Math.min(this.W / COLS, (this.H - hud - this.H * 0.02) / ROWS, MAX_TILE_PX * dpr)));
    this.tile = tile;
    this.fw = tile * COLS; this.fh = tile * ROWS;
    this.ox = Math.round((this.W - this.fw) / 2);
    this.oy = Math.round(hud + (this.H - hud - this.fh) / 2);
    clearTileCache();
    setSpriteSize(tile);
    this.bg = null; this.layer = null; this.coverCv = null;
  }

  /** Bölüm değişti: tema arka planı ve karo katmanı yeniden */
  setLevel(game) { this.game = game; this.bg = null; this.layer = null; }

  buildBg(world) {
    this.bg = canvas(this.W, this.H);
    drawBackground(this.bg.getContext('2d'), this.W, this.H, world, { x: this.ox, y: this.oy, w: this.fw, h: this.fh, tile: this.tile });
  }

  buildLayer(world, W) {
    if (!this.layer) this.layer = canvas(this.fw, this.fh);
    const c = this.layer.getContext('2d'), s = this.tile;
    c.clearRect(0, 0, this.fw, this.fh);
    for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) {
      const t = world.raw(col, r);
      if (t === T.EMPTY) continue;
      if (t === T.BRICK && world.hole(col, r)) continue;
      let kind = KIND_IMG[t];
      if (t === T.EXIT) { if (!world.exitOpen) continue; kind = 'exit'; }
      c.drawImage(tileImage(W, kind, s), col * s, r * s);
    }
    world.dirty = false;
  }

  draw(g) {
    const ctx = this.ctx, w = g.world, s = this.tile, W = g.spec.world;
    if (!this.bg) this.buildBg(W);
    if (!this.layer || w.dirty) this.buildLayer(w, W);
    ctx.drawImage(this.bg, 0, 0);
    ctx.drawImage(this.layer, this.ox, this.oy);
    const X = (x) => this.ox + x * s, Y = (y) => this.oy + y * s;

    // kazılan / dolan tuğlalar
    const brick = tileImage(W, 'brick', s);
    for (const h of w.holes.values()) {
      const x = X(h.c), y = Y(h.r);
      if (h.phase === 'dig') {
        const k = Math.min(1, h.t / HOLE.dig);
        const keep = Math.max(0, 1 - k);
        if (keep > 0) ctx.drawImage(brick, 0, s * (1 - keep), s, s * keep, x, y + s * (1 - keep), s, s * keep);
      } else if (h.phase === 'fill') {
        const k = Math.min(1, h.t / HOLE.fill);
        ctx.drawImage(brick, 0, s * (1 - k), s, s * k, x, y + s * (1 - k), s, s * k);
      } else {
        // açık çukurun kapanmasına az kaldıysa kenarlar titrer
        const left = HOLE.open * w.holdMul - h.t;
        if (left < 1.2) { ctx.fillStyle = `rgba(0,0,0,${0.12 + 0.1 * Math.sin(g.time * 18)})`; ctx.fillRect(x, y + s * 0.85, s, s * 0.15); }
      }
    }

    // ıspanaklar
    for (const it of w.items.values()) {
      const bob = Math.sin(g.time * 3 + it.c) * 0.04;
      const img = canFrame(it.gold);
      if (it.gold) {
        const gr = ctx.createRadialGradient(X(it.c + 0.5), Y(it.r + 0.6), 1, X(it.c + 0.5), Y(it.r + 0.6), s * 0.7);
        gr.addColorStop(0, 'rgba(255,230,90,0.55)'); gr.addColorStop(1, 'rgba(255,230,90,0)');
        ctx.fillStyle = gr; ctx.fillRect(X(it.c - 0.2), Y(it.r - 0.2), s * 1.4, s * 1.4);
      }
      blit(ctx, img, X(it.c + 0.5), Y(it.r + 1 + bob), false);
    }

    // korsanlar
    for (const p of g.pirates) {
      if (p.state === 'dead') continue;
      let pose, fr;
      if (p.state === 'trapped') { pose = 'trapped'; fr = Math.floor(p.anim * 2) % FRAMES.trapped; }
      else { pose = poseFor(w, p); fr = this.frameOf(pose, p, g); }
      const img = pirateFrame(pose, fr, p.variant, Boolean(p.carry));
      const hang = pose === 'rope' ? 0.15 : 0;
      const alpha = p.state === 'spawn' ? Math.max(0.15, 1 - p.t / 0.6) : 1;
      blit(ctx, img, X(p.x + 0.5), Y(p.y + 1 + hang), p.facing < 0, alpha);
    }

    // Popeye
    this.drawPlayer(g, X, Y);

    // parçacıklar ve puan yazıları
    for (const f of g.fx) {
      ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
      ctx.fillStyle = f.col;
      ctx.fillRect(X(f.x) - f.size * s / 2, Y(f.y) - f.size * s / 2, f.size * s, f.size * s);
    }
    ctx.globalAlpha = 1;
    for (const t of g.texts) {
      ctx.globalAlpha = Math.max(0, 1 - t.t / 0.9);
      outlinedText(ctx, t.txt, X(t.x), Y(t.y - t.t * 0.8), s * 0.42, '#fff6b0', '#2a1408', 0.18);
    }
    ctx.globalAlpha = 1;
  }

  frameOf(pose, a, g) {
    const n = FRAMES[pose];
    if (pose === 'run' || pose === 'climb' || pose === 'rope') return Math.floor(a.anim * 4) % n;
    if (pose === 'fall') return Math.floor(g.time * 8) % n;
    return Math.floor(g.time * 2) % n;
  }

  drawPlayer(g, X, Y) {
    const ctx = this.ctx, pl = g.player, s = this.tile;
    let pose, fr, flip = pl.facing < 0;
    if (pl.state === 'dead') { pose = 'die'; fr = Math.min(FRAMES.die - 1, Math.floor((pl.t / PLAYER.deathTime) * FRAMES.die * 1.3)); }
    else if (pl.state === 'win') { pose = 'win'; fr = Math.floor(pl.t * 6) % FRAMES.win; }
    else if (pl.state === 'dig') { pose = 'dig'; fr = Math.min(FRAMES.dig - 1, Math.floor((1 - pl.digT / PLAYER.digTime) * FRAMES.dig)); flip = pl.digDir < 0; }
    else { pose = poseFor(g.world, pl); fr = this.frameOf(pose, pl, g); }
    const hang = pose === 'rope' ? 0.15 : 0;
    const fx = X(pl.x + 0.5), fy = Y(pl.y + 1 + hang);
    if (g.mods.muscle && pl.state !== 'dead') {
      const blink = g.superT > 0 && g.superT < 2 && !g.boosts.has('muscle') ? (Math.sin(g.time * 20) > 0 ? 1 : 0.3) : 1;
      const gr = ctx.createRadialGradient(fx, fy - s * 0.5, 2, fx, fy - s * 0.5, s * 0.85);
      gr.addColorStop(0, `rgba(120,255,120,${0.5 * blink})`); gr.addColorStop(1, 'rgba(120,255,120,0)');
      ctx.fillStyle = gr; ctx.fillRect(fx - s, fy - s * 1.4, s * 2, s * 1.8);
    }
    const blinkReady = g.state === 'ready' && Math.floor(g.time * 3) % 2 === 1;
    blit(ctx, popeyeFrame(pose, fr), fx, fy, flip, blinkReady ? 0.55 : 1, g.mods.muscle ? 1.08 : 1);
  }

  /** Menü: canlı kapak sahnesi */
  drawMenu(t) {
    if (!this.coverCv || this._coverT === undefined || t - this._coverT > 0.08) {
      if (!this.coverCv) this.coverCv = canvas(this.W, this.H);
      const c = this.coverCv.getContext('2d');
      c.clearRect(0, 0, this.W, this.H);
      drawCover(c, this.W, this.H, t);
      this._coverT = t;
    }
    this.ctx.drawImage(this.coverCv, 0, 0);
  }
}
