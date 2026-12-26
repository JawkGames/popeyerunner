// Karo çizimleri (dünya temasına göre). Her karo bir kez, ekrandaki kare boyunda tuvale çizilir ve önbellekte tutulur.
// Stil tablosu: dünya kimliği -> tuğla stili. Yeni dünya = STYLE'a bir satır.

import { canvas, prep, vgrad, lighten, darken, rng, rrect, OL } from './lib.js';
import { propFrame } from '../artpack.js';

const STYLE = { harbor: 'brick', ship: 'plank', lighthouse: 'stone', warehouse: 'crate', ice: 'ice', cove: 'rock' };

const cache = new Map();

/** Karo görseli: kind = brick | trap | steel | ladder | rope | exit */
export function tileImage(world, kind, size) {
  const key = `${world.id}|${kind}|${size}`;
  let cv = cache.get(key);
  if (!cv) {
    cv = canvas(size, size);
    const c = cv.getContext('2d');
    prep(c);
    c.scale(size, size);
    DRAW[kind](c, world, size);
    // Only use new generated tile art where type is immediately recognizable.
    if(kind==='steel')propFrame(c,'steel',.5,.5,1.07);
    if(kind==='brick'&&['harbor','warehouse','ship'].includes(world.id))propFrame(c,'crate',.5,.5,1.07);
    cache.set(key, cv);
  }
  return cv;
}

export function clearTileCache() { cache.clear(); }

const DRAW = {
  brick: (c, W, px) => solidBlock(c, W, px, false),
  trap: (c, W, px) => solidBlock(c, W, px, true),
  steel: (c, W) => steel(c, W),
  ladder: (c, W) => ladder(c, W, false),
  exit: (c, W) => ladder(c, W, true),
  rope: (c, W) => rope(c, W),
};

// ---------------- kazılabilir blok ----------------
function solidBlock(c, W, px, trap) {
  const [base, dark, light] = W.brick;
  const style = STYLE[W.id] || 'brick';
  const r = rng(trap ? 77 : 13);
  c.fillStyle = W.mortar;
  c.fillRect(0, 0, 1, 1);
  if (style === 'brick') bricks(c, base, dark, light, r);
  else if (style === 'plank') planks(c, base, dark, light, r);
  else if (style === 'stone') stones(c, base, dark, light, r);
  else if (style === 'crate') crate(c, base, dark, light);
  else if (style === 'ice') ice(c, base, dark, light, r);
  else rock(c, base, dark, light, r);
  // ince taneli doku
  for (let i = 0; i < 26; i++) {
    c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.10)';
    const s = 0.02 + r() * 0.03;
    c.fillRect(r(), r(), s, s);
  }
  if (trap) { // tuzak: çok ince bir çatlak ipucu
    c.strokeStyle = 'rgba(0,0,0,0.28)';
    c.lineWidth = Math.max(1 / px, 0.012);
    c.beginPath(); c.moveTo(0.18, 0.08); c.lineTo(0.3, 0.3); c.lineTo(0.24, 0.46); c.lineTo(0.36, 0.62); c.stroke();
  }
}

function bevelRect(c, x, y, w, h, base, dark, light, rad = 0.04) {
  c.fillStyle = vgrad(c, y, y + h, [lighten(base, 0.08), base, darken(base, 0.12)]);
  c.beginPath(); rrect(c, x, y, w, h, rad); c.fill();
  c.fillStyle = light; c.globalAlpha = 0.55; c.fillRect(x + rad * 0.5, y + 0.015, w - rad, 0.035); c.globalAlpha = 1;
  c.fillStyle = dark; c.globalAlpha = 0.6; c.fillRect(x + rad * 0.5, y + h - 0.045, w - rad, 0.035); c.globalAlpha = 1;
}

function bricks(c, base, dark, light, r) {
  const rows = [[0.03, 0.46, 0], [0.52, 0.45, 0.5]];
  for (const [y, h, off] of rows) {
    for (let x = -off; x < 1; x += 0.5) {
      const tint = r() * 0.12 - 0.06;
      const col = tint > 0 ? lighten(base, tint) : darken(base, -tint);
      bevelRect(c, x + 0.025, y, 0.45, h - 0.02, col, dark, light);
    }
  }
}

function planks(c, base, dark, light, r) {
  for (let i = 0; i < 3; i++) {
    const y = i / 3 + 0.01, h = 1 / 3 - 0.025;
    const col = r() < 0.5 ? base : lighten(base, 0.06);
    bevelRect(c, 0.01, y, 0.98, h, col, dark, light, 0.02);
    c.strokeStyle = darken(base, 0.25); c.globalAlpha = 0.35; c.lineWidth = 0.012;
    for (let k = 0; k < 3; k++) {
      const gy = y + 0.06 + k * 0.08 + r() * 0.03;
      c.beginPath(); c.moveTo(0.05, gy); c.bezierCurveTo(0.3, gy + 0.02, 0.6, gy - 0.02, 0.95, gy + 0.01); c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = '#3a2a1a';
    for (const nx of [0.08, 0.92]) { c.beginPath(); c.arc(nx, y + h / 2, 0.025, 0, Math.PI * 2); c.fill(); }
  }
}

function stones(c, base, dark, light, r) {
  const blocks = [[0.02, 0.02, 0.58, 0.46], [0.62, 0.02, 0.36, 0.46], [0.02, 0.52, 0.34, 0.46], [0.38, 0.52, 0.6, 0.46]];
  for (const [x, y, w, h] of blocks) {
    const col = r() < 0.5 ? base : darken(base, 0.06);
    bevelRect(c, x, y, w, h, col, dark, light, 0.08);
    c.fillStyle = 'rgba(80,110,60,0.25)';
    if (r() < 0.6) { c.beginPath(); c.ellipse(x + w * r(), y + h * 0.85, 0.08, 0.03, 0, 0, Math.PI * 2); c.fill(); }
  }
}

function crate(c, base, dark, light) {
  bevelRect(c, 0.02, 0.02, 0.96, 0.96, base, dark, light, 0.03);
  c.strokeStyle = darken(base, 0.3); c.lineWidth = 0.05;
  c.strokeRect(0.08, 0.08, 0.84, 0.84);
  c.fillStyle = lighten(base, 0.05);
  c.save(); c.beginPath(); c.rect(0.1, 0.1, 0.8, 0.8); c.clip();
  c.strokeStyle = darken(base, 0.18); c.lineWidth = 0.13;
  c.beginPath(); c.moveTo(0.1, 0.9); c.lineTo(0.9, 0.1); c.stroke();
  c.strokeStyle = lighten(base, 0.12); c.lineWidth = 0.09;
  c.beginPath(); c.moveTo(0.1, 0.9); c.lineTo(0.9, 0.1); c.stroke();
  c.restore();
  c.fillStyle = '#4a4a4a';
  for (const [x, y] of [[0.13, 0.13], [0.87, 0.13], [0.13, 0.87], [0.87, 0.87]]) { c.beginPath(); c.arc(x, y, 0.03, 0, Math.PI * 2); c.fill(); }
}

function ice(c, base, dark, light, r) {
  const g = c.createLinearGradient(0, 0, 1, 1);
  g.addColorStop(0, light); g.addColorStop(0.5, base); g.addColorStop(1, dark);
  c.fillStyle = g; c.beginPath(); rrect(c, 0.02, 0.02, 0.96, 0.96, 0.08); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 0.035;
  c.beginPath(); c.moveTo(0.12, 0.3); c.lineTo(0.12, 0.12); c.lineTo(0.42, 0.12); c.stroke();
  c.strokeStyle = 'rgba(40,90,140,0.45)'; c.lineWidth = 0.018;
  c.beginPath(); c.moveTo(0.55, 0.2); c.lineTo(0.68, 0.45); c.lineTo(0.6, 0.62); c.lineTo(0.78, 0.86); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0.2 + r() * 0.6, 0.3 + r() * 0.6, 0.02 + r() * 0.02, 0, Math.PI * 2); c.fill(); }
}

function rock(c, base, dark, light, r) {
  const pts = [[0.02, 0.1], [0.3, 0.02], [0.7, 0.04], [0.98, 0.14], [0.96, 0.6], [0.9, 0.98], [0.4, 0.96], [0.04, 0.9]];
  c.fillStyle = vgrad(c, 0, 1, [lighten(base, 0.1), base, darken(base, 0.2)]);
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  c.strokeStyle = darken(base, 0.35); c.lineWidth = 0.025;
  c.beginPath(); c.moveTo(0.2, 0.3); c.lineTo(0.45, 0.42); c.lineTo(0.5, 0.7); c.moveTo(0.45, 0.42); c.lineTo(0.8, 0.35); c.stroke();
  c.fillStyle = light; c.globalAlpha = 0.4;
  c.beginPath(); c.ellipse(0.3, 0.16, 0.16, 0.05, -0.1, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(255,210,120,0.5)'; c.beginPath(); c.arc(0.2 + r() * 0.6, 0.5 + r() * 0.4, 0.015, 0, Math.PI * 2); c.fill(); }
}

// ---------------- çelik ----------------
function steel(c, W) {
  const [base, dark] = W.steel;
  c.fillStyle = darken(dark, 0.3); c.fillRect(0, 0, 1, 1);
  c.fillStyle = vgrad(c, 0, 1, [lighten(base, 0.25), base, dark]);
  c.beginPath(); rrect(c, 0.03, 0.03, 0.94, 0.94, 0.06); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 0.03;
  c.beginPath(); c.moveTo(0.08, 0.86); c.lineTo(0.08, 0.08); c.lineTo(0.9, 0.08); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.beginPath(); c.moveTo(0.92, 0.12); c.lineTo(0.92, 0.92); c.lineTo(0.1, 0.92); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 0.06;
  c.beginPath(); c.moveTo(0.2, 0.75); c.lineTo(0.75, 0.2); c.stroke();
  for (const [x, y] of [[0.17, 0.17], [0.83, 0.17], [0.17, 0.83], [0.83, 0.83]]) {
    c.fillStyle = darken(base, 0.35); c.beginPath(); c.arc(x, y, 0.055, 0, Math.PI * 2); c.fill();
    c.fillStyle = lighten(base, 0.45); c.beginPath(); c.arc(x - 0.015, y - 0.015, 0.03, 0, Math.PI * 2); c.fill();
  }
}

// ---------------- merdiven ----------------
function ladder(c, W, glow) {
  const [wood, dark] = W.ladder;
  const railCol = glow ? '#ffd84a' : wood;
  const railDark = glow ? '#b57d10' : dark;
  if (glow) {
    const g = c.createRadialGradient(0.5, 0.5, 0.1, 0.5, 0.5, 0.7);
    g.addColorStop(0, 'rgba(255,240,140,0.55)'); g.addColorStop(1, 'rgba(255,240,140,0)');
    c.fillStyle = g; c.fillRect(0, 0, 1, 1);
  }
  // basamaklar
  for (const y of [0.18, 0.5, 0.82]) {
    c.fillStyle = OL; c.fillRect(0.2, y - 0.055, 0.6, 0.11);
    c.fillStyle = railCol; c.fillRect(0.2, y - 0.035, 0.6, 0.07);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0.2, y - 0.035, 0.6, 0.02);
  }
  // korkuluklar (kare boyunca, üst üste gelince birleşir)
  for (const x of [0.2, 0.8]) {
    c.fillStyle = OL; c.fillRect(x - 0.075, 0, 0.15, 1);
    c.fillStyle = vgrad(c, 0, 1, [railCol, railDark]);
    c.fillRect(x - 0.05, 0, 0.1, 1);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - 0.04, 0, 0.025, 1);
  }
}

// ---------------- halat ----------------
function rope(c, W) {
  const y = 0.2;
  c.strokeStyle = OL; c.lineWidth = 0.14; c.lineCap = 'butt';
  c.beginPath(); c.moveTo(0, y); c.lineTo(1, y); c.stroke();
  c.strokeStyle = W.rope; c.lineWidth = 0.09;
  c.beginPath(); c.moveTo(0, y); c.lineTo(1, y); c.stroke();
  c.strokeStyle = darken(W.rope, 0.35); c.lineWidth = 0.025;
  for (let x = -0.1; x < 1.1; x += 0.125) { c.beginPath(); c.moveTo(x, y - 0.045); c.lineTo(x + 0.08, y + 0.045); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 0.015;
  c.beginPath(); c.moveTo(0, y - 0.025); c.lineTo(1, y - 0.025); c.stroke();
}
