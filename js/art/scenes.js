// Arka plan sahneleri (dünyaya göre) ve kapak/menü sahnesi. Piksel ölçüsünde çizilir, ekran boyu değişince yeniden.
// Sahne tablosu: SCENES[dünya.scene](c, w, h, world). Yeni dünya = yeni sahne fonksiyonu.

import { rng, vgrad, lighten, darken, outlinedText, prep, OL } from './lib.js';
import { drawPopeye, drawPirate } from './chars.js';
import { drawCan } from './items.js';
import { tileImage } from './tiles.js';
import { WORLDS } from '../config.js';

const TAU = Math.PI * 2;

function sky(c, w, h, top, bottom) {
  c.fillStyle = vgrad(c, 0, h, [top, bottom]);
  c.fillRect(0, 0, w, h);
}

function sea(c, w, h, y, col, r) {
  c.fillStyle = vgrad(c, y, h, [lighten(col, 0.1), darken(col, 0.35)]);
  c.fillRect(0, y, w, h - y);
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = Math.max(1, h * 0.003);
  for (let i = 0; i < 60; i++) {
    const yy = y + (h - y) * (r() ** 1.5), xx = r() * w, l = w * (0.01 + r() * 0.03) * (1 + (yy - y) / (h - y));
    c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + l / 2, yy - h * 0.004, xx + l, yy); c.stroke();
  }
}

function clouds(c, w, h, r, col, n, yMax) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h * yMax, s = h * (0.03 + r() * 0.05);
    for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2) * s * 0.9, y + Math.sin(k * 1.7) * s * 0.25, s, s * 0.6, 0, 0, TAU); c.fill(); }
  }
}

function silhouette(c, pts, col) {
  c.fillStyle = col; c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fill();
}

function lighthouse(c, x, base, hgt, body, stripe, beam) {
  const wB = hgt * 0.22, wT = hgt * 0.13;
  c.fillStyle = body;
  c.beginPath(); c.moveTo(x - wB / 2, base); c.lineTo(x - wT / 2, base - hgt); c.lineTo(x + wT / 2, base - hgt); c.lineTo(x + wB / 2, base); c.closePath(); c.fill();
  c.fillStyle = stripe;
  for (let i = 1; i < 4; i += 2) {
    const y0 = base - (hgt * i) / 4, y1 = base - (hgt * (i + 1)) / 4;
    const w0 = wB + (wT - wB) * (i / 4), w1 = wB + (wT - wB) * ((i + 1) / 4);
    c.beginPath(); c.moveTo(x - w0 / 2, y0); c.lineTo(x - w1 / 2, y1); c.lineTo(x + w1 / 2, y1); c.lineTo(x + w0 / 2, y0); c.closePath(); c.fill();
  }
  c.fillStyle = '#ffe9a0'; c.fillRect(x - wT * 0.45, base - hgt - hgt * 0.12, wT * 0.9, hgt * 0.12);
  c.fillStyle = darken(body, 0.4); c.beginPath(); c.moveTo(x - wT * 0.6, base - hgt - hgt * 0.12); c.lineTo(x, base - hgt - hgt * 0.24); c.lineTo(x + wT * 0.6, base - hgt - hgt * 0.12); c.closePath(); c.fill();
  if (beam) {
    const g = c.createLinearGradient(x, 0, x + hgt * 3, 0);
    g.addColorStop(0, 'rgba(255,240,170,0.45)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, base - hgt - hgt * 0.06); c.lineTo(x + hgt * 3, base - hgt - hgt * 0.5); c.lineTo(x + hgt * 3, base - hgt + hgt * 0.3); c.closePath(); c.fill();
  }
}

function ship(c, x, base, s, col, sail) {
  c.fillStyle = col;
  c.beginPath(); c.moveTo(x - s, base - s * 0.25); c.lineTo(x + s * 1.1, base - s * 0.3); c.lineTo(x + s * 0.8, base); c.lineTo(x - s * 0.8, base); c.closePath(); c.fill();
  for (const [dx, hh] of [[-0.4, 1.3], [0.2, 1.6], [0.7, 1.1]]) {
    c.fillRect(x + dx * s - s * 0.02, base - s * 0.25 - hh * s, s * 0.04, hh * s);
    c.fillStyle = sail; c.beginPath(); c.moveTo(x + dx * s, base - s * 0.3 - hh * s * 0.9); c.quadraticCurveTo(x + dx * s + s * 0.35, base - s * 0.3 - hh * s * 0.55, x + dx * s, base - s * 0.35); c.closePath(); c.fill(); c.fillStyle = col;
  }
}

export const SCENES = {
  harbor(c, w, h) {
    const r = rng(11);
    sky(c, w, h, '#ff8a4c', '#ffe1a6');
    c.fillStyle = 'rgba(255,240,190,0.9)'; c.beginPath(); c.arc(w * 0.72, h * 0.5, h * 0.12, 0, TAU); c.fill();
    clouds(c, w, h, r, 'rgba(255,210,170,0.55)', 7, 0.45);
    sea(c, w, h, h * 0.6, '#3d7fb6', r);
    lighthouse(c, w * 0.88, h * 0.62, h * 0.32, '#f3ecdf', '#d64534', false);
    for (let i = 0; i < 9; i++) { // liman binaları
      const x = w * (0.02 + i * 0.075), bw = w * (0.05 + r() * 0.03), bh = h * (0.1 + r() * 0.12);
      c.fillStyle = ['#8a4b3a', '#a65e46', '#6f3d33', '#9c6a4c'][i % 4];
      c.fillRect(x, h * 0.6 - bh, bw, bh);
      c.fillStyle = darken(c.fillStyle, 0.3); c.beginPath(); c.moveTo(x - bw * 0.05, h * 0.6 - bh); c.lineTo(x + bw / 2, h * 0.6 - bh - bw * 0.35); c.lineTo(x + bw * 1.05, h * 0.6 - bh); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,220,140,0.85)';
      for (let k = 0; k < 4; k++) if (r() < 0.6) c.fillRect(x + bw * (0.15 + (k % 2) * 0.45), h * 0.6 - bh * (0.75 - Math.floor(k / 2) * 0.35), bw * 0.22, bh * 0.15);
    }
    c.strokeStyle = 'rgba(60,30,20,0.8)'; c.lineWidth = h * 0.006; // vinç
    c.beginPath(); c.moveTo(w * 0.7, h * 0.6); c.lineTo(w * 0.7, h * 0.3); c.lineTo(w * 0.8, h * 0.33); c.moveTo(w * 0.79, h * 0.33); c.lineTo(w * 0.79, h * 0.42); c.stroke();
    ship(c, w * 0.55, h * 0.64, h * 0.08, 'rgba(70,40,30,0.85)', 'rgba(255,245,220,0.8)');
    gulls(c, w, h, r, 'rgba(60,40,40,0.7)');
  },
  ship(c, w, h) {
    const r = rng(22);
    sky(c, w, h, '#0c1838', '#3b5a92');
    c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + r() * 0.7; c.fillRect(r() * w, r() * h * 0.55, 1.5, 1.5); } c.globalAlpha = 1;
    c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(w * 0.2, h * 0.18, h * 0.07, 0, TAU); c.fill();
    c.fillStyle = '#0c1838'; c.beginPath(); c.arc(w * 0.215, h * 0.17, h * 0.065, 0, TAU); c.fill();
    clouds(c, w, h, r, 'rgba(120,140,190,0.25)', 6, 0.4);
    sea(c, w, h, h * 0.62, '#1c3d6e', r);
    ship(c, w * 0.8, h * 0.66, h * 0.12, '#0d1426', 'rgba(200,210,240,0.35)');
    ship(c, w * 0.15, h * 0.68, h * 0.07, '#0d1426', 'rgba(200,210,240,0.25)');
  },
  lighthouse(c, w, h) {
    const r = rng(33);
    sky(c, w, h, '#2c3a4c', '#8aa0b4');
    clouds(c, w, h, r, 'rgba(40,50,64,0.55)', 10, 0.5);
    sea(c, w, h, h * 0.66, '#3b5568', r);
    silhouette(c, [[w * 0.55, h], [w * 0.62, h * 0.6], [w * 0.75, h * 0.55], [w * 0.92, h * 0.58], [w, h * 0.66], [w, h]], '#2a3038');
    lighthouse(c, w * 0.78, h * 0.56, h * 0.4, '#e9e4da', '#b83a2e', true);
    c.strokeStyle = 'rgba(220,230,255,0.25)'; c.lineWidth = 1.2; // yağmur
    for (let i = 0; i < 140; i++) { const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - h * 0.012, y + h * 0.04); c.stroke(); }
  },
  warehouse(c, w, h) {
    const r = rng(44);
    c.fillStyle = vgrad(c, 0, h, ['#3a2419', '#6b4430']); c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += h * 0.09) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.04)'; c.fillRect(x, 0, h * 0.085, h); }
    for (let i = 0; i < 4; i++) { // pencereler
      const x = w * (0.12 + i * 0.24), y = h * 0.12, ww = h * 0.2, hh = h * 0.22;
      c.fillStyle = 'rgba(255,220,150,0.6)'; c.fillRect(x, y, ww, hh);
      c.strokeStyle = '#2a170f'; c.lineWidth = h * 0.012; c.strokeRect(x, y, ww, hh);
      c.beginPath(); c.moveTo(x + ww / 2, y); c.lineTo(x + ww / 2, y + hh); c.moveTo(x, y + hh / 2); c.lineTo(x + ww, y + hh / 2); c.stroke();
      const g = c.createLinearGradient(x, y, x + ww * 0.5, h); g.addColorStop(0, 'rgba(255,220,150,0.18)'); g.addColorStop(1, 'rgba(255,220,150,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x, y + hh); c.lineTo(x + ww, y + hh); c.lineTo(x + ww * 1.6, h); c.lineTo(x + ww * 0.4, h); c.closePath(); c.fill();
    }
    c.fillStyle = '#2a170f'; for (let y = h * 0.42; y < h; y += h * 0.3) c.fillRect(0, y, w, h * 0.025);
    for (let i = 0; i < 6; i++) { const x = r() * w; c.fillStyle = '#7a5030'; c.fillRect(x, h * 0.86, h * 0.14, h * 0.14); c.strokeStyle = '#3a2414'; c.lineWidth = 2; c.strokeRect(x, h * 0.86, h * 0.14, h * 0.14); }
  },
  ice(c, w, h) {
    const r = rng(55);
    sky(c, w, h, '#071733', '#2a6795');
    for (let k = 0; k < 3; k++) { // kuzey ışıkları
      const g = c.createLinearGradient(0, h * 0.1, 0, h * 0.45);
      g.addColorStop(0, 'rgba(90,255,180,0)'); g.addColorStop(0.5, `rgba(${k === 1 ? '140,120,255' : '90,255,180'},0.25)`); g.addColorStop(1, 'rgba(90,255,180,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, h * (0.2 + k * 0.05));
      for (let x = 0; x <= w; x += w / 10) c.lineTo(x, h * (0.18 + k * 0.05) + Math.sin(x / w * 7 + k) * h * 0.06);
      c.lineTo(w, h * 0.5); c.lineTo(0, h * 0.5); c.closePath(); c.fill();
    }
    c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = 0.4 + r() * 0.6; c.fillRect(r() * w, r() * h * 0.5, 1.4, 1.4); } c.globalAlpha = 1;
    sea(c, w, h, h * 0.66, '#1d4f78', r);
    for (const [x, s] of [[0.15, 0.2], [0.45, 0.12], [0.82, 0.25]]) silhouette(c, [[w * x - h * s, h * 0.68], [w * x - h * s * 0.4, h * (0.68 - s)], [w * x + h * s * 0.2, h * (0.68 - s * 0.8)], [w * x + h * s, h * 0.68]], 'rgba(210,240,255,0.85)');
    c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 2, 0, TAU); c.fill(); }
  },
  cove(c, w, h) {
    const r = rng(66);
    c.fillStyle = vgrad(c, 0, h, ['#140910', '#3a1820']); c.fillRect(0, 0, w, h);
    silhouette(c, [[0, 0], [w, 0], [w, h * 0.12], [w * 0.8, h * 0.2], [w * 0.6, h * 0.08], [w * 0.4, h * 0.18], [w * 0.2, h * 0.1], [0, h * 0.2]], '#0b0508');
    for (let i = 0; i < 14; i++) { const x = r() * w; c.fillStyle = '#0b0508'; c.beginPath(); c.moveTo(x - h * 0.02, 0); c.lineTo(x, h * (0.12 + r() * 0.15)); c.lineTo(x + h * 0.02, 0); c.fill(); }
    sea(c, w, h, h * 0.72, '#1e3240', r);
    for (const x of [0.12, 0.5, 0.88]) { // meşaleler
      const g = c.createRadialGradient(w * x, h * 0.45, 2, w * x, h * 0.45, h * 0.25);
      g.addColorStop(0, 'rgba(255,160,60,0.45)'); g.addColorStop(1, 'rgba(255,160,60,0)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffb040'; c.beginPath(); c.ellipse(w * x, h * 0.44, h * 0.012, h * 0.025, 0, 0, TAU); c.fill();
      c.fillStyle = '#4a2a18'; c.fillRect(w * x - 2, h * 0.46, 4, h * 0.06);
    }
    c.fillStyle = 'rgba(255,215,90,0.8)'; for (let i = 0; i < 40; i++) c.fillRect(r() * w, h * (0.6 + r() * 0.1), 2, 2);
    ship(c, w * 0.7, h * 0.76, h * 0.07, '#0e0709', 'rgba(60,30,40,0.6)');
  },
};

function gulls(c, w, h, r, col) {
  c.strokeStyle = col; c.lineWidth = Math.max(1.2, h * 0.004);
  for (let i = 0; i < 6; i++) {
    const x = r() * w, y = h * (0.1 + r() * 0.3), s = h * (0.012 + r() * 0.012);
    c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - s * 0.7, x, y); c.quadraticCurveTo(x + s / 2, y - s * 0.7, x + s, y); c.stroke();
  }
}

/** Arka plan: sahne + oyun alanı panosu */
export function drawBackground(c, w, h, world, field) {
  prep(c);
  (SCENES[world.scene] || SCENES.harbor)(c, w, h, world);
  if (field) {
    const pad = field.tile * 0.12;
    c.fillStyle = world.panel;
    c.fillRect(field.x - pad, field.y - pad, field.w + pad * 2, field.h + pad * 2);
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = Math.max(2, field.tile * 0.06);
    c.strokeRect(field.x - pad, field.y - pad, field.w + pad * 2, field.h + pad * 2);
  }
}

/** Kapak / menü sahnesi. still: yükleme ekranı (hareketsiz) */
export function drawCover(c, w, h, t = 0) {
  prep(c);
  const W = WORLDS[0];
  SCENES.harbor(c, w, h);
  c.fillStyle = 'rgba(30,12,6,0.18)'; c.fillRect(0, 0, w, h);
  const ts = Math.max(18, Math.round(h / 9.5));
  const cols = Math.ceil(w / ts) + 1;
  const gy = h - ts * 1.5; // zemin
  // alt zemin + iskele yapısı
  const brick = tileImage(W, 'brick', ts), steel = tileImage(W, 'steel', ts), lad = tileImage(W, 'ladder', ts), rope = tileImage(W, 'rope', ts);
  for (let i = 0; i < cols; i++) { c.drawImage(i % 7 === 3 ? steel : brick, i * ts, gy); c.drawImage(brick, i * ts, gy + ts); }
  const px = Math.round(w * 0.18 / ts) * ts, ly = gy - ts * 4;
  for (let i = 0; i < 6; i++) c.drawImage(brick, px - ts * 3 + i * ts, ly);
  for (let k = 0; k < 4; k++) c.drawImage(lad, px + ts * 2, ly + k * ts);
  const rx = Math.round(w * 0.62 / ts) * ts;
  for (let i = 0; i < 5; i++) c.drawImage(brick, rx + i * ts, ly);
  for (let i = 0; i < Math.round((rx - px - ts * 3) / ts); i++) c.drawImage(rope, px + ts * 3 + i * ts, ly - ts);
  for (let k = 0; k < 4; k++) c.drawImage(lad, rx + ts * 5, ly + k * ts);
  // ıspanaklar
  const can = (x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(ts * 1.1 * s, ts * 1.1 * s); drawCan(c, false); c.restore(); };
  can(px - ts * 1.5, ly - ts * 0.45 + Math.sin(t * 3) * ts * 0.05);
  can(rx + ts * 2.5, ly - ts * 0.45 + Math.sin(t * 3 + 1) * ts * 0.05);
  can(w * 0.5, gy - ts * 0.45 + Math.sin(t * 3 + 2) * ts * 0.05);
  // Popeye halatta, korsanlar peşinde
  const fig = (draw, x, y, s, flip) => { c.save(); c.translate(x, y); c.scale((flip ? -1 : 1) * ts * s, ts * s); draw(); c.restore(); };
  const hx = px + ts * 5.7;
  fig(() => drawPopeye(c, 'rope', (t * 1.4) % 1), hx, ly + ts * 0.38, 1.25, false);
  fig(() => drawPirate(c, 'run', (t * 1.6) % 1, 0), w * 0.36, gy, 1.2, true);
  fig(() => drawPirate(c, 'run', (t * 1.6 + 0.5) % 1, 1), w * 0.82, gy, 1.2, true);
  fig(() => drawPopeye(c, 'win', (t * 1.2) % 1), w * 0.66, gy, 1.25, false);
  // başlık
  const fs = Math.min(w * 0.11, h * 0.2);
  c.save(); c.translate(w / 2, h * 0.2); c.rotate(-0.035);
  c.fillStyle = 'rgba(0,0,0,0.35)'; outlinedText(c, 'POPEYE', fs * 0.06, fs * 0.08, fs, 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0)', 0);
  outlinedText(c, 'POPEYE', 0, 0, fs, '#ffd84a', OL, 0.18);
  c.restore();
  c.save(); c.translate(w / 2, h * 0.2 + fs * 0.8); c.rotate(0.02);
  outlinedText(c, 'RUNNER', 0, 0, fs * 0.72, '#ff5a3c', OL, 0.2);
  c.restore();
}
