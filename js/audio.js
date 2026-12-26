// Ses: assets/sounds içindeki OGG efektler (CC0) + kodla çalınan özgün denizci ezgileri (adım sıralayıcı).
// Ses düğmesi: 1. dokunuş müziği kapatır, 2. dokunuş efektleri de kapatır, 3. dokunuş hepsini açar.

const SOUNDS = ['gem', 'shield', 'crash', 'pop', 'squash', 'ghost', 'warp', 'clear', 'die', 'gameover', 'life', 'pickup', 'click', 'victory'];

// Özgün ezgiler. lead: sekizlik notalar (MIDI, 0 = sus), bass: dörtlük notalar.
const TUNES = {
  menu: { bpm: 132,
    lead: [67, 0, 71, 74, 72, 71, 69, 0, 67, 0, 64, 67, 69, 0, 0, 0, 67, 0, 71, 74, 76, 74, 72, 71, 69, 71, 72, 69, 67, 0, 0, 0],
    bass: [43, 50, 47, 50, 48, 52, 45, 50, 43, 50, 47, 50, 50, 54, 43, 0] },
  w0: { bpm: 150,
    lead: [74, 73, 74, 76, 78, 76, 74, 71, 69, 71, 73, 74, 76, 0, 73, 0, 74, 73, 74, 76, 78, 79, 81, 78, 76, 74, 73, 71, 74, 0, 0, 0],
    bass: [50, 57, 50, 57, 45, 52, 45, 52, 50, 57, 50, 57, 45, 52, 50, 0] },
  w1: { bpm: 140,
    lead: [69, 0, 72, 0, 76, 74, 72, 71, 69, 71, 72, 74, 76, 0, 0, 0, 77, 76, 74, 72, 74, 72, 71, 69, 68, 71, 74, 71, 69, 0, 0, 0],
    bass: [45, 52, 45, 52, 41, 48, 41, 48, 38, 45, 40, 47, 45, 52, 45, 0] },
  w2: { bpm: 156,
    lead: [64, 0, 67, 71, 76, 0, 74, 71, 72, 0, 71, 69, 67, 69, 71, 0, 64, 0, 67, 71, 76, 78, 79, 76, 74, 72, 71, 69, 71, 0, 0, 0],
    bass: [40, 47, 40, 47, 36, 43, 36, 43, 38, 45, 38, 45, 35, 42, 40, 0] },
};

const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioManager {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.raw = new Map();
    this.buffers = new Map();
    this.track = null;
    this.tempo = 1;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.hidden = false;
  }

  /** Efekt dosyalarını indirir; her dosyada onProgress(0..1) çağrılır */
  async preload(onProgress) {
    let done = 0;
    await Promise.all(SOUNDS.map(async (name) => {
      try {
        const res = await fetch(`./assets/sounds/${name}.ogg`);
        if (res.ok) this.raw.set(name, await res.arrayBuffer());
      } catch (_) { /* ses inemezse oyun sessiz devam eder */ }
      done++;
      if (onProgress) onProgress(done / SOUNDS.length);
    }));
    if (this.ctx) this._decode();
  }

  _decode() {
    for (const [name, ab] of this.raw) {
      if (this.buffers.has(name)) continue;
      this.buffers.set(name, null);
      try {
        this.ctx.decodeAudioData(ab.slice(0), (buf) => this.buffers.set(name, buf), () => {});
      } catch (_) { /* yok say */ }
    }
  }

  /** İlk dokunuşta ses motorunu açar */
  unlock() {
    if (this.hidden||this.adPaused) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.ctx.destination);
      this.applyVolumes();
      this._decode();
    }
    if (!this.hidden&&!this.adPaused&&this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.track && !this.timer) this._start();
  }

  applyVolumes() {
    if (!this.ctx) return;
    this.sfxGain.gain.value = this.settings.muted||this.hidden||this.adPaused ? 0 : 0.9;
    this.musicGain.gain.value = this.settings.muted || this.settings.musicOff || this.hidden || this.adPaused ? 0 : 0.42;
  }

  /** 0 = hepsi açık, 1 = müzik kapalı, 2 = hepsi kapalı */
  get soundState() { return this.settings.muted ? 2 : this.settings.musicOff ? 1 : 0; }

  cycleSound() {
    const s = (this.soundState + 1) % 3;
    this.settings.musicOff = s >= 1;
    this.settings.muted = s === 2;
    this.applyVolumes();
    return s;
  }

  setBackground(hidden){this.hidden=hidden;this._syncSuspension();}
  setAdPaused(paused){this.adPaused=Boolean(paused);this._syncSuspension();}
  _syncSuspension(){
    if(!this.ctx)return;
    this.applyVolumes();
    try{const p=this.hidden||this.adPaused?this.ctx.suspend():this.ctx.resume();p?.catch?.(()=>{});}catch{}
  }

  play(name, vol = 1, rate = 1) {
    if (!this.ctx || this.settings.muted || this.hidden || this.adPaused) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxGain);
    src.start();
  }

  // ---------- müzik ----------
  music(key, tempo = 1) {
    if (this.track === key && this.timer) { this.tempo = tempo; return; }
    this.stopMusic();
    this.track = key;
    this.tempo = tempo;
    this.step = 0;
    if (this.ctx) this._start();
  }

  stopMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.track = null;
  }

  _start() {
    this.nextTime = this.ctx.currentTime + 0.05;
    this.timer = setInterval(() => this._tick(), 50);
  }

  _tick() {
    const tune = TUNES[this.track], ctx = this.ctx;
    if (!tune || !ctx || this.hidden || this.adPaused || ctx.state !== 'running') return;
    const stepDur = 60 / (tune.bpm * this.tempo) / 2;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.02;
    while (this.nextTime < ctx.currentTime + 0.14) {
      const i = this.step % tune.lead.length;
      if (tune.lead[i]) this._note(tune.lead[i], this.nextTime, stepDur * 0.9, 'square', 0.085);
      if (i % 2 === 0 && tune.bass[(i / 2) % tune.bass.length]) this._note(tune.bass[(i / 2) % tune.bass.length], this.nextTime, stepDur * 1.7, 'triangle', 0.2);
      if (i % 4 === 2) this._hat(this.nextTime);
      this.step++;
      this.nextTime += stepDur;
    }
  }

  _note(midi, at, dur, type, vol) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq(midi);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(at);
    o.stop(at + dur + 0.02);
  }

  _hat(at) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(1800, at);
    o.frequency.exponentialRampToValueAtTime(300, at + 0.04);
    g.gain.setValueAtTime(0.03, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(at);
    o.stop(at + 0.06);
  }
}
