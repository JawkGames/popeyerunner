// Girdi: klavye (oklar / WASD, Q-Z sol kaz, E-X sağ kaz) ve dokunmatik (yön tuş takımı + iki kazma tuşu).
// Dokunmatik tuşlar bilgisayarda da görünür ve fareyle çalışır. dir: 0 yukarı, 1 sağ, 2 aşağı, 3 sol, -1 yok.

const KEY_DIR = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
const KEY_DIG = { KeyQ: -1, KeyZ: -1, KeyJ: -1, KeyE: 1, KeyX: 1, KeyK: 1 };
const DEAD = 0.22; // yön tuş takımı ölü bölgesi (yarıçapa oran)

export class Input {
  constructor() {
    this.held = [];          // basılı yön tuşları (son basılan geçerli)
    this.padDir = -1;
    this.padId = null;
    this.digPressed = 0;     // bu karede basılan kazma yönü (-1 / 1)
    this.onKey = null;       // (code) => bool : oyun dışı kısayollar
    window.addEventListener('keydown', (e) => this._key(e, true));
    window.addEventListener('keyup', (e) => this._key(e, false));
    window.addEventListener('blur', () => this.reset());
  }

  get dir() {
    if (this.padDir >= 0) return this.padDir;
    return this.held.length ? this.held[this.held.length - 1] : -1;
  }

  reset() { this.held.length = 0; this.digPressed = 0; this._padEnd(); }
  endFrame() { this.digPressed = 0; }

  _key(e, down) {
    if (e.code in KEY_DIR) {
      const d = KEY_DIR[e.code];
      this.held = this.held.filter((x) => x !== d);
      if (down) this.held.push(d);
      e.preventDefault();
    } else if (e.code in KEY_DIG) {
      if (down && !e.repeat) this.digPressed = KEY_DIG[e.code];
      e.preventDefault();
    } else if (down && !e.repeat && this.onKey && this.onKey(e.code)) e.preventDefault();
  }

  /** Dokunmatik öğeleri bağlar: yön takımı (pad, knob) ve kazma tuşları */
  attach({ pad, knob, digL, digR }) {
    this.pad = pad; this.knob = knob;
    const opt = { passive: false };
    pad.addEventListener('pointerdown', (e) => {
      if (this.padId !== null) return;
      e.preventDefault();
      this.padId = e.pointerId;
      try { pad.setPointerCapture(e.pointerId); } catch (_) { /* yok say */ }
      this._padMove(e);
    }, opt);
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === this.padId) { e.preventDefault(); this._padMove(e); } }, opt);
    const end = (e) => { if (e.pointerId === this.padId) this._padEnd(); };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    for (const [el, d] of [[digL, -1], [digR, 1]]) {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.digPressed = d; el.classList.add('on'); }, opt);
      const up = () => el.classList.remove('on');
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _padMove(e) {
    const r = this.pad.getBoundingClientRect();
    const rad = r.width / 2;
    let dx = e.clientX - (r.left + rad), dy = e.clientY - (r.top + r.height / 2);
    const l = Math.hypot(dx, dy);
    const kl = Math.min(l, rad * 0.55);
    const kx = l ? (dx / l) * kl : 0, ky = l ? (dy / l) * kl : 0;
    this.knob.style.transform = `translate(${kx}px, ${ky}px)`;
    let d = -1;
    if (l >= rad * DEAD) d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
    this.padDir = d;
    this.pad.dataset.dir = String(d);
  }

  _padEnd() {
    this.padId = null;
    this.padDir = -1;
    if (this.knob) { this.knob.style.transform = ''; this.pad.dataset.dir = '-1'; }
  }
}
