// Ortak çizim yardımcıları. Tüm karakter ve nesne çizimleri "birim" ölçüyle yapılır (1 = bir kare).
// Kalın kontur + dolgu + parlama: oyunun karikatür çizgi dili buradan gelir.

export const OL = '#1c120b';      // kontur rengi
export const OLW = 0.045;         // kontur kalınlığı (birim)

/** Çizgi uzuv: önce kontur, sonra dolgu (yuvarlak uçlu) */
export function seg(c, x1, y1, x2, y2, w, col, ol = OLW) {
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = OL; c.lineWidth = w + ol * 2; c.stroke();
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
}

/** Yol çizip konturla doldurur. fill renk ya da degrade olabilir */
export function shape(c, build, fill, ol = OLW) {
  c.beginPath(); build(c);
  c.lineJoin = 'round';
  if (ol > 0) { c.strokeStyle = OL; c.lineWidth = ol * 2; c.stroke(); }
  c.fillStyle = fill; c.fill();
}

export function ell(c, x, y, rx, ry, fill, rot = 0, ol = OLW) {
  shape(c, (p) => p.ellipse(x, y, Math.max(0.001, rx), Math.max(0.001, ry), rot, 0, Math.PI * 2), fill, ol);
}

/** Yumuşak parlama lekesi (konturuz) */
export function gloss(c, x, y, rx, ry, a = 0.45, rot = 0) {
  c.save();
  c.globalAlpha *= a;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
  c.restore();
}

/** Yuvarlatılmış dikdörtgen yolu */
export function rrect(p, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  p.moveTo(x + k, y);
  p.arcTo(x + w, y, x + w, y + h, k);
  p.arcTo(x + w, y + h, x, y + h, k);
  p.arcTo(x, y + h, x, y, k);
  p.arcTo(x, y, x + w, y, k);
  p.closePath();
}

/** Dikey doğrusal degrade */
export function vgrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s));
  return g;
}

export function hgrad(c, x0, x1, stops) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  stops.forEach((s, i) => g.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s));
  return g;
}

/** Renk karıştırma: a ile b arasında t (0..1) */
export function mix(a, b, t) {
  const pa = hex(a), pb = hex(b);
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * t), g = Math.round(pa[1] + (pb[1] - pa[1]) * t), bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
  return `rgb(${r},${g},${bl})`;
}
function hex(h) {
  if (h.startsWith('rgb')) return h.match(/\d+/g).slice(0, 3).map(Number);
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((x) => x + x).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const lighten = (c, t) => mix(c, '#ffffff', t);
export const darken = (c, t) => mix(c, '#000000', t);

/** Tohumlu rastgele (aynı tohum = aynı doku) */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}

/** Yeni tuval */
export function canvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(w));
  cv.height = Math.max(1, Math.ceil(h));
  return cv;
}

export function prep(c) {
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
}

/** Kalın konturlu yazı (başlık, puan) */
export function outlinedText(c, text, x, y, size, fill, ol = OL, olw = 0.16) {
  c.font = `900 ${size}px "Arial Black", "Roboto Black", "Segoe UI Black", Impact, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.strokeStyle = ol;
  c.lineWidth = size * olw;
  c.strokeText(text, x, y);
  c.fillStyle = fill;
  c.fillText(text, x, y);
}
