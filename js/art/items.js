// Nesneler ve arayüz ikonları: ıspanak kutusu, altın ıspanak, güç ikonları, dokunmatik tuş ikonları.
// Birim: kutu merkezde (0,0), yaklaşık 0.6 birim boy.

import { shape, ell, gloss, rrect, seg, OL, vgrad, hgrad, darken, lighten } from './lib.js';
import { star, drawPopeyeHead } from './chars.js';

const TAU = Math.PI * 2;

/** Ispanak kutusu. gold: altın ıspanak (güç) */
export function drawCan(c, gold = false) {
  const body = gold ? ['#fff3a0', '#f2b822', '#a86d07'] : ['#59c86a', '#2b9442', '#155f26'];
  const w = 0.38, h = 0.5;
  // gövde
  shape(c, (p) => rrect(p, -w / 2, -h / 2, w, h, 0.05), hgrad(c, -w / 2, w / 2, [body[2], body[0], body[1], body[2]]), 0.04);
  // etiket
  c.save(); c.beginPath(); rrect(c, -w / 2, -h / 2, w, h, 0.05); c.clip();
  c.fillStyle = gold ? '#fff8d6' : '#f8f2d4';
  c.fillRect(-w / 2, -0.1, w, 0.2);
  c.fillStyle = gold ? '#c88a0a' : '#2b9442';
  // yaprak amblemi
  for (const [a, s] of [[-0.6, 1], [0.6, 1], [0, 1.15]]) {
    c.save(); c.translate(0, 0.03); c.rotate(a); c.scale(s, s);
    c.beginPath(); c.moveTo(0, 0.05); c.quadraticCurveTo(-0.05, -0.03, 0, -0.1); c.quadraticCurveTo(0.05, -0.03, 0, 0.05); c.fill();
    c.restore();
  }
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-w / 2, 0.1, w, 0.02);
  c.restore();
  // kapak
  ell(c, 0, -h / 2, w / 2, 0.05, hgrad(c, -w / 2, w / 2, ['#9aa3ad', '#f2f5f7', '#b9c0c8']), 0, 0.03);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.012;
  c.beginPath(); c.ellipse(0, -h / 2, w / 2 - 0.04, 0.03, 0, 0, TAU); c.stroke();
  gloss(c, -0.09, 0.03, 0.025, 0.16, 0.45);
  if (gold) { star(c, 0.16, -0.27, 0.06, '#ffffff'); star(c, -0.17, 0.2, 0.04, '#fffbd0'); }
}

// ==================== güç ikonları (arayüz) ====================
// Merkez (0,0), yaklaşık 0.9 birim. Tablo: güç kimliği -> çizici
export const BOOST_ICONS = {
  muscle: (c) => { // kabarmış Popeye kolu
    seg(c, -0.32, 0.3, -0.05, 0.05, 0.2, '#22335f');
    ell(c, 0.08, -0.1, 0.24, 0.18, '#f4c48e', -0.9);
    ell(c, 0.25, -0.32, 0.12, 0.11, '#f4c48e');
    c.strokeStyle = '#28407a'; c.lineWidth = 0.03;
    c.beginPath(); c.moveTo(0.02, -0.08); c.lineTo(0.14, -0.2); c.moveTo(0.04, -0.2); c.lineTo(0.12, -0.08); c.stroke();
    gloss(c, 0.02, -0.18, 0.08, 0.04, 0.45, -0.9);
  },
  slow: (c) => { // kum saati + korsan bandanası rengi
    shape(c, (p) => { p.moveTo(-0.25, -0.38); p.lineTo(0.25, -0.38); p.lineTo(0.03, 0); p.lineTo(0.25, 0.38); p.lineTo(-0.25, 0.38); p.lineTo(-0.03, 0); p.closePath(); }, '#cfe9ff', 0.04);
    shape(c, (p) => { p.moveTo(-0.14, 0.3); p.lineTo(0.14, 0.3); p.lineTo(0, 0.12); p.closePath(); }, '#f2c14e', 0.02);
    shape(c, (p) => rrect(p, -0.32, -0.46, 0.64, 0.09, 0.03), '#8a5a2b', 0.035);
    shape(c, (p) => rrect(p, -0.32, 0.37, 0.64, 0.09, 0.03), '#8a5a2b', 0.035);
  },
  hold: (c) => { // açık çukur + kilit
    shape(c, (p) => rrect(p, -0.42, -0.05, 0.84, 0.4, 0.05), '#c4543a', 0.04);
    shape(c, (p) => rrect(p, -0.14, -0.05, 0.28, 0.32, 0.03), '#2a170d', 0.03);
    shape(c, (p) => rrect(p, -0.14, -0.42, 0.28, 0.22, 0.04), '#ffd84a', 0.035);
    c.strokeStyle = OL; c.lineWidth = 0.05;
    c.beginPath(); c.arc(0, -0.42, 0.09, Math.PI, 0); c.stroke();
  },
  boots: (c) => { // kanatlı bot
    ell(c, 0.05, 0.2, 0.3, 0.14, '#2a1a12');
    shape(c, (p) => rrect(p, -0.18, -0.25, 0.22, 0.45, 0.06), '#2f66c4', 0.04);
    shape(c, (p) => { p.moveTo(-0.2, -0.15); p.quadraticCurveTo(-0.5, -0.4, -0.42, -0.05); p.quadraticCurveTo(-0.35, 0.0, -0.2, -0.02); p.closePath(); }, '#ffffff', 0.03);
    gloss(c, 0.12, 0.14, 0.12, 0.04, 0.4);
  },
  life: (c) => {
    shape(c, (p) => { p.moveTo(0, 0.38); p.bezierCurveTo(-0.55, 0.0, -0.32, -0.45, 0, -0.2); p.bezierCurveTo(0.32, -0.45, 0.55, 0.0, 0, 0.38); p.closePath(); }, vgrad(c, -0.4, 0.4, ['#ff7b7b', '#d8252a']), 0.045);
    gloss(c, -0.16, -0.15, 0.08, 0.05, 0.6, -0.5);
  },
  spinach: (c) => { c.save(); c.scale(1.5, 1.5); drawCan(c, false); c.restore(); },
  head: (c) => drawPopeyeHead(c),
};

/** Kazma tuşu ikonu: dir -1 sol, +1 sağ (çapraz alttaki tuğlaya inen kalın ok) */
export function drawDigIcon(c, dir) {
  c.save(); c.scale(dir, 1);
  // tuğla
  shape(c, (p) => rrect(p, 0.0, 0.08, 0.44, 0.32, 0.05), vgrad(c, 0.08, 0.4, ['#e27a55', '#b4472f']), 0.045);
  c.strokeStyle = '#5c2a1c'; c.lineWidth = 0.03;
  c.beginPath(); c.moveTo(0.0, 0.24); c.lineTo(0.44, 0.24); c.moveTo(0.22, 0.08); c.lineTo(0.22, 0.24); c.moveTo(0.11, 0.24); c.lineTo(0.11, 0.4); c.moveTo(0.33, 0.24); c.lineTo(0.33, 0.4); c.stroke();
  // çatlak
  c.strokeStyle = '#1c120b'; c.lineWidth = 0.035;
  c.beginPath(); c.moveTo(0.18, 0.1); c.lineTo(0.24, 0.2); c.lineTo(0.2, 0.3); c.stroke();
  // ok
  shape(c, (p) => {
    p.moveTo(-0.38, -0.36); p.lineTo(-0.22, -0.44); p.lineTo(0.06, -0.08); p.lineTo(0.14, -0.16); p.lineTo(0.2, 0.06);
    p.lineTo(-0.03, 0.04); p.lineTo(0.05, -0.04); p.closePath();
  }, '#ffffff', 0.05);
  c.restore();
}

export { lighten, darken };
