// Kayıt (localStorage): ayarlar, açılan bölümler, rekorlar, kaldığın yer.

import { DEFAULT_SETTINGS, normalizeLevel } from './config.js';

import { Economy, economyState } from './economy.js';

const KEY = 'popeyerunner.v1';

export class Save {
  constructor() {
    this.data = { settings: { ...DEFAULT_SETTINGS }, unlocked: 1, hiScore: 0, best: {}, checkpoint: null };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object') {
        Object.assign(this.data, raw);
        this.data.settings = { ...DEFAULT_SETTINGS, ...(raw.settings || {}) };
      }
    } catch (_) { /* bozuk kayıt: varsayılanlarla devam */ }
    this.data.unlocked=normalizeLevel(this.data.unlocked);
    if (!this.data.best||typeof this.data.best!=='object') this.data.best={};
    if (this.data.checkpoint&&typeof this.data.checkpoint==='object') this.data.checkpoint.level=normalizeLevel(this.data.checkpoint.level); else this.data.checkpoint=null;
    this.data.economy=economyState(this.data.economy,this.data.unlocked);
    this.economy=new Economy(this.data.economy,()=>this.flush());
    this._timer = null;
  }

  get settings() { return this.data.settings; }
  get unlocked() { return this.data.unlocked; }
  get hiScore() { return this.data.hiScore; }
  get checkpoint() { return this.data.checkpoint; }

  /** Diske yazmayı kısa süre erteler (sık çağrılsa da tek yazım) */
  touch() {
    if (this._timer) return;
    this._timer = setTimeout(() => { this._timer = null; this.flush(); }, 400);
  }

  flush() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (_) { /* depolama kapalıysa kayıtsız oynanır */ }
  }

  setHiScore(score) {
    if (score > this.data.hiScore) { this.data.hiScore = score; this.touch(); }
  }

  levelDone(n, points) {
    this.data.unlocked = Math.max(this.data.unlocked, normalizeLevel(n + 1));
    this.data.best[n] = Math.max(this.data.best[n] || 0, points);
    this.touch();
  }

  setCheckpoint(cp) { this.data.checkpoint = cp; this.touch(); }
  clearCheckpoint() { this.data.checkpoint = null; this.touch(); }
}
