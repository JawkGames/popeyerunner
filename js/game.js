// Oyun kuralları: bölüm yükleme, durumlar, puan, çarpışma, çukur kapanması, güçler, yol haritası (yapay zekâ).
// Durumlar: menu | ready (ilk tuşu bekler) | play | dead | win | over

import { COLS, ROWS, PLAYER, PIRATE, SCORE, SUPER, BOOST_SPECS, LEVELS_PER_WORLD, levelSpec, normalizeLevel } from './config.js';
import { levelRows } from './endless.js';
import { World } from './world.js';
import { Player } from './player.js';
import { Pirate, spawnCell } from './pirate.js';
import { neighbors } from './movegraph.js';

const nb = [];

export class Game {
  constructor({ save, audio, input, ui }) {
    this.save = save; this.audio = audio; this.input = input; this.ui = ui;
    this.state = 'menu';
    this.paused = false;
    this.levelNo = 1; this.score = 0; this.lives = PLAYER.lives;
    this.levelStartScore = 0;
    this.fx = []; this.texts = [];
    this.boosts = new Map();   // id -> { stage: bool, timer }
    this.mods = {};
    this.flow = new Float32Array(COLS * ROWS);
    this.thinkT = 0;
    this.time = 0;
    this._seed = 12345;
    this.onLevelReady = null;  // çizici bölüm değişince bilgilendirilir
  }

  get inLevel() { return this.state !== 'menu'; }

  rand() { this._seed ^= this._seed << 13; this._seed ^= this._seed >>> 17; this._seed ^= this._seed << 5; return ((this._seed >>> 0) % 1000003) / 1000003; }

  toMenu() { this.state = 'menu'; this.paused = false; }

  startRun(n, score = 0, lives = this.startLives()) {
    this.score = score; this.lives = lives;
    this.boosts.clear();
    this._boostLevel = 0;
    this.loadLevel(n);
  }

  loadLevel(n) {
    this.levelNo = normalizeLevel(n);
    this.spec = levelSpec(this.levelNo);
    this.world = new World(levelRows(this.levelNo));
    this.stageGold=0;this.stageDoubled=false;this._clearShown=false;
    const [pc, pr] = this.world.playerStart;
    this.player = new Player(pc, pr);
    this.pirates = this.world.pirateStarts.map(([c, r], i) => new Pirate(c, r, i));
    this.fx.length = 0; this.texts.length = 0;
    // bölüm boyu güçler başka bölüme geçince biter (aynı bölümde ölünce sürer); süreliler devam eder
    if (this._boostLevel !== this.levelNo) { for (const [id, b] of this.boosts) if (b.stage) this.boosts.delete(id); this._boostLevel = this.levelNo; }
    this.superT = 0;
    this.levelStartScore = this.score;
    this._seed = 9173 * this.levelNo + 7;
    this.state = 'ready';
    this.paused = false;
    this.time = 0;
    this.applyMods();
    this.buildFlow();
    this.save.setCheckpoint({ level: this.levelNo, score: this.score, lives: this.lives });
    if (this.onLevelReady) this.onLevelReady(this);
    this.audio.music(this.spec.music);
    this.ui.onLevelStart(this);
  }

  startLives() { return Math.min(PLAYER.maxLives,PLAYER.lives+this.save.economy.rank('heart')); }

  // ==================== güçler ====================
  grantAdBoost(id, long) {
    const spec = BOOST_SPECS[id];
    if (!spec) return;
    if (spec.instant) { if (id === 'life') this.lives = Math.min(PLAYER.maxLives, this.lives + 1); this.audio.play('life'); return; }
    const cur = this.boosts.get(id);
    if (long) this.boosts.set(id, { stage: true, timer: 0 });
    else if (!cur || !cur.stage) this.boosts.set(id, { stage: false, timer: Math.max(cur ? cur.timer : 0, spec.short) });
    this.applyMods();
    this.audio.play('pickup');
  }

  boostList() { return [...this.boosts].map(([id, b]) => ({ id, ...b })); }

  applyMods() {
    const m = {};
    for (const [id] of this.boosts) Object.assign(m, BOOST_SPECS[id].mods);
    m.speed=(m.speed||0)+.04*this.save.economy.rank('boots');
    m.hold=(m.hold||1)+.15*this.save.economy.rank('hold');
    if (this.superT > 0) m.muscle = 1;
    this.mods = m;
    if (this.world) this.world.holdMul = m.hold || 1;
  }

  // ==================== yardımcı sorgular ====================
  /** Başka bir korsanın bulunduğu / gittiği kare mi (self hariç) */
  reserved(c, r, self) {
    for (const p of this.pirates) {
      if (p === self || !p.alive) continue;
      if ((p.c === c && p.r === r) || (p.tc === c && p.tr === r)) return true;
    }
    return false;
  }

  /** Bu karede üstüne basılabilecek (duran ya da çukurda sıkışmış) bir korsan var mı */
  pirateFloor(c, r, self) {
    for (const p of this.pirates) {
      if (p === self || !p.alive || p.state === 'spawn') continue;
      if (p.state === 'trapped' && p.c === c && p.r === r) return true;
      if (!p.moving && p.c === c && p.r === r) return true;
    }
    return false;
  }

  pirateAt(c, r) {
    for (const p of this.pirates) if (p.alive && p.cellC === c && p.cellR === r) return true;
    return false;
  }

  playerNear(c, r, d) { return Math.abs(this.player.x - c) + Math.abs(this.player.y - r) <= d; }

  /** Oyuncuya olan adım sayısı haritası (ters yönlü BFS) */
  buildFlow() {
    const w = this.world, N = COLS * ROWS, D = this.flow;
    D.fill(Infinity);
    if (!this._rev) { this._rev = Array.from({ length: N }, () => []); this._q = new Int32Array(N); }
    const rev = this._rev;
    for (const a of rev) a.length = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (w.solid(c, r)) continue;
      for (const [x, y] of neighbors(w, c, r, nb)) rev[y * COLS + x].push(r * COLS + c);
    }
    const start = this.player.cellR * COLS + this.player.cellC;
    const q = this._q;
    let h = 0, t = 0;
    D[start] = 0; q[t++] = start;
    while (h < t) {
      const k = q[h++];
      for (const j of rev[k]) if (D[j] === Infinity) { D[j] = D[k] + 1; q[t++] = j; }
    }
  }

  // ==================== olaylar ====================
  onDig(c, r) {
    this.audio.play('shield', 0.7);
    this.audio.play('crash', 0.25, 1.4);
    this.burst(c + 0.5, r + 0.3, 10, this.spec.world.brick[0], 0.18);
  }

  onTrap(p) {
    this.addScore(SCORE.trap, p.x + 0.5, p.y);
    this.audio.play('pop', 0.6);
  }

  playerArrived(pl) {
    const w = this.world, c = pl.c, r = pl.r;
    const it = w.itemAt(c, r);
    if (it) this.collect(it);
    if (w.exitOpen && r === 0 && pl.state === 'play') this.winLevel();
  }

  collect(it) {
    this.world.takeItem(it.c, it.r);
    if (it.gold) {
      this.superT = SUPER.time + this.save.economy.rank('spinach');
      this.applyMods();
      this.addScore(SCORE.power, it.c + 0.5, it.r);
      this.audio.play('pickup');
      this.ui.toast('superSpinach');
      this.burst(it.c + 0.5, it.r + 0.5, 18, '#ffd84a', 0.25);
      return;
    }
    this.addScore(SCORE.spinach, it.c + 0.5, it.r);
    this.audio.play('gem', 0.9);
    this.burst(it.c + 0.5, it.r + 0.5, 12, '#5fd36f', 0.2);
    if (this.world.spinachLeft === 0) this.allCollected();
  }

  allCollected() {
    if (this.world.exitOpen) return;
    this.world.openExit();
    this.audio.play('warp');
    this.ui.toast('exitOpen');
    if (this.player.r === 0 && this.player.state === 'play' && !this.player.moving) this.winLevel();
  }

  addScore(n, x, y) {
    const before = this.score;
    this.score += n;
    this.save.setHiScore(this.score);
    if (x !== undefined) this.texts.push({ x, y, t: 0, txt: `+${n}` });
    return before;
  }

  burst(x, y, n, col, spd) {
    for (let i = 0; i < n; i++) {
      const a = this.rand() * Math.PI * 2, s = spd * (0.4 + this.rand());
      this.fx.push({ x, y, vx: Math.cos(a) * s * 10, vy: Math.sin(a) * s * 10 - 2, t: 0, life: 0.45 + this.rand() * 0.35, col, size: 0.05 + this.rand() * 0.06 });
    }
  }

  killPlayer() {
    if (this.state !== 'play') return;
    this.player.die();
    this.state = 'dead';
    this.audio.play('die');
    this.audio.stopMusic();
  }

  winLevel() {
    if (this.state !== 'play') return;
    this.player.win();
    this.state = 'win';
    this.addScore(SCORE.clear);
    this.lives = Math.min(PLAYER.maxLives, this.lives + 1);
    this.audio.play('clear');
    this.audio.stopMusic();
    this.save.levelDone(this.levelNo, this.score - this.levelStartScore);
    this.stageGold=Math.min(180,25+Math.floor(Math.max(0,this.score-this.levelStartScore)/250));
    this.save.economy.earn(this.stageGold);
    this.save.setCheckpoint({level:this.levelNo+1,score:this.score,lives:this.lives});
  }

  respawnPirate(p) {
    const cell = spawnCell(this) || p.home;
    p.place(cell[0], cell[1]);
    p.state = 'spawn'; p.t = 0.6; p.justOut = false; p.wait = 0;
    this.audio.play('ghost', 0.5);
  }

  // ==================== döngü ====================
  update(dt) {
    this.time += dt;
    if (this.state === 'menu' || this.paused) return;
    this.updateFx(dt);
    if (this.state === 'ready') {
      if (this.input.dir >= 0 || this.input.digPressed) this.state = 'play';
      else return;
    }
    if (this.state === 'dead') {
      this.player.t += dt;
      if (this.player.t >= PLAYER.deathTime) this.afterDeath();
      return;
    }
    if (this.state === 'win') {
      this.player.t += dt;
      if (this.player.t >= PLAYER.winTime && !this._clearShown) { this._clearShown = true; this.ui.showClear(this); }
      return;
    }
    if (this.state !== 'play') return;
    this._clearShown = false;

    // güç süreleri
    let changed = false;
    for (const [id, b] of this.boosts) if (!b.stage) { b.timer -= dt; if (b.timer <= 0) { this.boosts.delete(id); changed = true; } }
    if (this.superT > 0) { this.superT -= dt; if (this.superT <= 0) changed = true; }
    if (changed) this.applyMods();

    const w = this.world;
    for (const h of w.update(dt)) this.holeClosed(h);
    if (this.state !== 'play') return;

    this.player.update(dt, this);
    if (this.state !== 'play') return;

    this.thinkT -= dt;
    if (this.thinkT <= 0) { this.thinkT = PIRATE.think; this.buildFlow(); }
    for (const p of this.pirates) p.update(dt, this);

    // çarpışma
    const pl = this.player;
    for (const p of this.pirates) {
      if (!p.harmful) continue;
      const d = Math.hypot(p.x - pl.x, p.y - pl.y);
      if (d < PLAYER.catchDist) {
        if (this.mods.muscle) {
          p.kill(this);
          this.addScore(SCORE.kill, p.x + 0.5, p.y);
          this.audio.play('squash');
          this.burst(p.x + 0.5, p.y + 0.5, 16, '#ffe14a', 0.3);
        } else { this.killPlayer(); return; }
      }
    }
  }

  holeClosed(h) {
    const pl = this.player;
    for (const p of this.pirates) {
      if (!p.alive) continue;
      if ((p.state === 'trapped' && p.c === h.c && p.r === h.r) || (p.cellC === h.c && p.cellR === h.r)) {
        p.kill(this);
        this.addScore(SCORE.kill, h.c + 0.5, h.r);
        this.audio.play('squash', 0.8);
        this.burst(h.c + 0.5, h.r + 0.5, 10, '#ffffff', 0.15);
      }
    }
    if (pl.cellC === h.c && pl.cellR === h.r) this.killPlayer();
  }

  updateFx(dt) {
    for (const f of this.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 18 * dt; }
    this.fx = this.fx.filter((f) => f.t < f.life);
    for (const t of this.texts) t.t += dt;
    this.texts = this.texts.filter((t) => t.t < 0.9);
  }

  afterDeath() {
    this.lives -= 1;
    if (this.lives <= 0) {
      this.state = 'over';
      this.save.setCheckpoint({level:this.levelNo,score:this.levelStartScore,lives:this.startLives()});
      this.audio.play('gameover');
      this.ui.showGameOver(this);
      return;
    }
    const keep = this.score;
    this.loadLevel(this.levelNo);
    this.score = keep;
  }

  // ==================== bölüm sonu / oyun bitti seçenekleri ====================
  doubleStageScore() {
    if(this.state!=='win'||this.stageDoubled)return false;
    this.stageDoubled=true; this.addScore(this.score-this.levelStartScore);
    this.save.economy.earn(this.stageGold);this.save.setCheckpoint({level:this.levelNo+1,score:this.score,lives:this.lives});return true;
  }

  nextLevel() {
    this.loadLevel(this.levelNo + 1);
  }

  reviveHere() {
    // Paid continuation preserves collected spinach and score; returning
    // carried spinach before resetting pirates avoids lost objectives.
    this.lives=3;
    for(const p of this.pirates)if(p.carry){this.world.returnItem(p.carry.it,p.cellC,p.cellR);p.carry=null;}
    this.world.carried=0;this.world.holes.clear();this.world.dirty=true;
    this.player=new Player(...this.world.playerStart);
    this.pirates=this.world.pirateStarts.map(([c,r],i)=>new Pirate(c,r,i));
    this.state='ready';this.paused=false;this.superT=0;this.time=0;this.applyMods();this.buildFlow();
    this.save.setCheckpoint({level:this.levelNo,score:this.levelStartScore,lives:this.lives});
    if(this.onLevelReady)this.onLevelReady(this);
    this.audio.music(this.spec.music);this.ui.onLevelStart(this);
  }
  retryFree(){const base=this.levelStartScore;this.startRun(this.levelNo,base,this.startLives());}
  restartStage() { this.lives = 1; this.loadLevel(this.levelNo); }
  restartWorld() {
    const first = Math.floor((this.levelNo - 1) / LEVELS_PER_WORLD) * LEVELS_PER_WORLD + 1;
    this.startRun(first, 0, this.startLives());
  }
}
