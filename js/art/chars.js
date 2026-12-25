// Karakter çizimleri: Popeye ve korsanlar. Ortak iskelet (rig) + karaktere özel kafa/gövde/kıyafet.
// Birim: 1 = bir kare; orijin ayakların ortası (0,0), yukarı negatif y. Karakter sağa bakar; sola bakış çizerken aynalanır.
// Pozlar: stand, run, climb (arkadan), rope (halatta asılı), fall, dig, die, win, trapped, carry ekleri.

import { seg, shape, ell, gloss, OL, lighten, darken, rrect } from './lib.js';

const TAU = Math.PI * 2;

// ==================== kıyafet / renk tabloları ====================
export const POPEYE = {
  skin: '#f4c48e', skinD: '#d9965f', shirt: '#22335f', shirtL: '#3a5291', collar: '#d63a2c', pants: '#2f66c4', pantsD: '#1f4a92',
  shoe: '#2a1a12', cap: '#fbfbf2', capBand: '#22335f', pipe: '#c78f4b', tattoo: '#28407a',
  thigh: 0.17, shin: 0.17, upper: 0.15, fore: 0.17, foreW: 0.085, fist: 0.065, hipY: -0.37, shY: -0.63, torsoW: 0.15,
};

// Korsan çeşitleri: bandana / çizgi rengi farklı (aynı anda sahnede olanlar ayırt edilsin)
export const PIRATE_VARIANTS = [
  { band: '#d8352a', stripe: '#d8352a' },
  { band: '#7d3cc8', stripe: '#3b6fd1' },
  { band: '#2f9e47', stripe: '#2f9e47' },
  { band: '#f08a1c', stripe: '#c43a7a' },
  { band: '#1d8fb0', stripe: '#1d2f6b' },
];
const PIRATE = {
  skin: '#e7b182', skinD: '#c08055', shirt: '#f7f2e6', pants: '#3b3240', pantsD: '#29222d', shoe: '#2b1b12', beard: '#2a1a12', belt: '#3a2414', buckle: '#f2c94c',
  thigh: 0.16, shin: 0.16, upper: 0.15, fore: 0.15, foreW: 0.055, fist: 0.055, hipY: -0.36, shY: -0.64, torsoW: 0.19,
};

// ==================== pozlar ====================
// Açılar radyan, 0 = aşağı, + = ileri (sağa). legs/arms: [arka, ön] -> [üst açı, alt açı]
function poseOf(name, t) {
  const s = Math.sin(t * TAU), co = Math.cos(t * TAU);
  switch (name) {
    case 'run': return {
      bob: -Math.abs(s) * 0.035, tilt: 0.08,
      legs: [[-0.55 * s, -0.55 * s - 0.55 * Math.max(0, -co)], [0.55 * s, 0.55 * s - 0.55 * Math.max(0, co)]],
      arms: [[0.55 * s, 0.55 * s - 1.2], [-0.55 * s, -0.55 * s - 1.3]],
    };
    case 'rope': return {
      bob: 0.02 * s, tilt: 0, hang: true,
      legs: [[0.15 + 0.15 * s, 0.05 + 0.2 * s], [-0.1 - 0.15 * s, -0.2]],
      arms: [[Math.PI - 0.25 + 0.25 * s, Math.PI - 0.1 + 0.2 * s], [Math.PI + 0.25 - 0.25 * s, Math.PI + 0.1 - 0.2 * s]],
    };
    case 'fall': return {
      bob: 0, tilt: -0.05,
      legs: [[-0.45 + 0.1 * s, -0.1], [0.45 - 0.1 * s, 0.9]],
      arms: [[Math.PI - 0.7 + 0.3 * s, Math.PI - 0.3], [Math.PI + 0.7 - 0.3 * s, Math.PI + 0.4]],
    };
    case 'dig': { // t: 0 hazırlık -> 1 yumruk yere
      const k = Math.min(1, t * 1.6);
      return {
        bob: 0.02 * k, tilt: 0.18 * k,
        legs: [[-0.35, -0.05], [0.4, 0.05]],
        arms: [[-0.6, -1.4], [1.9 - 1.15 * k, 1.6 - 0.95 * k]],
      };
    }
    case 'win': return {
      bob: -Math.abs(s) * 0.05, tilt: 0,
      legs: [[-0.25, -0.1], [0.25, 0.1]],
      arms: [[Math.PI - 0.6, Math.PI - 2.3 + 0.3 * s], [Math.PI + 0.6, Math.PI + 2.3 - 0.3 * s]],
    };
    case 'trapped': return {
      bob: 0.02 * s, tilt: 0,
      legs: [[-0.15, -0.1], [0.15, 0.1]],
      arms: [[Math.PI - 0.5 + 0.5 * s, Math.PI - 0.2 + 0.4 * s], [Math.PI + 0.5 - 0.5 * s, Math.PI + 0.2 - 0.4 * s]],
    };
    default: return { // stand
      bob: 0.008 * s, tilt: 0,
      legs: [[-0.12, -0.08], [0.12, 0.06]],
      arms: [[0.25, -0.35], [-0.12, -0.75]],
    };
  }
}

const P = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];

// ==================== ortak uzuvlar ====================
function leg(c, k, hip, a, b, col, colD) {
  const knee = P(hip[0], hip[1], a, k.thigh);
  const foot = P(knee[0], knee[1], b, k.shin);
  seg(c, hip[0], hip[1], knee[0], knee[1], 0.085, col);
  seg(c, knee[0], knee[1], foot[0], foot[1], 0.075, colD);
  ell(c, foot[0] + 0.05, foot[1] + 0.005, 0.095, 0.05, k.shoe, 0);
  gloss(c, foot[0] + 0.07, foot[1] - 0.018, 0.04, 0.012, 0.35);
  return foot;
}

function arm(c, k, sh, u, f, sleeve, popeye) {
  const el = P(sh[0], sh[1], u, k.upper);
  const hand = P(el[0], el[1], f, k.fore);
  seg(c, sh[0], sh[1], el[0], el[1], popeye ? 0.06 : 0.07, sleeve);
  // ön kol: kalın, uca doğru şişkin (Popeye'da çok iri)
  const mx = el[0] + (hand[0] - el[0]) * 0.58, my = el[1] + (hand[1] - el[1]) * 0.58;
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]);
  ell(c, mx, my, k.fore * 0.6, k.foreW, k.skin, ang);
  if (popeye) { // çapa dövmesi
    c.save(); c.translate(mx, my); c.rotate(ang); c.strokeStyle = k.tattoo; c.lineWidth = 0.014;
    c.beginPath(); c.moveTo(-0.03, 0); c.lineTo(0.035, 0); c.moveTo(0.02, -0.025); c.quadraticCurveTo(0.045, 0, 0.02, 0.025); c.moveTo(-0.03, -0.012); c.lineTo(-0.03, 0.012); c.stroke(); c.restore();
  }
  gloss(c, mx - 0.01, my - k.foreW * 0.45, k.fore * 0.3, k.foreW * 0.25, 0.3, ang);
  ell(c, hand[0], hand[1], k.fist, k.fist * 0.92, k.skin);
  return hand;
}

// ==================== Popeye ====================
function popeyeTorso(c, k, hip, sh, tilt) {
  shape(c, (p) => {
    p.moveTo(hip[0] - 0.1, hip[1] + 0.02);
    p.quadraticCurveTo(hip[0] - 0.13, (hip[1] + sh[1]) / 2, sh[0] - 0.09, sh[1] - 0.01);
    p.quadraticCurveTo(sh[0], sh[1] - 0.05, sh[0] + 0.1, sh[1]);
    p.quadraticCurveTo(hip[0] + 0.15 + tilt * 0.1, (hip[1] + sh[1]) / 2, hip[0] + 0.11, hip[1] + 0.02);
    p.closePath();
  }, k.shirt);
  // yaka (arkada kare denizci yakası)
  shape(c, (p) => { p.moveTo(sh[0] - 0.1, sh[1] - 0.02); p.lineTo(sh[0] - 0.13, sh[1] + 0.09); p.lineTo(sh[0] - 0.01, sh[1] + 0.05); p.closePath(); }, k.collar, 0.03);
  // kemer çizgisi + düğmeler
  c.fillStyle = k.shirtL; c.globalAlpha = 0.5;
  c.beginPath(); c.ellipse(sh[0] + 0.02, sh[1] + 0.1, 0.05, 0.08, 0.2, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#f5d76e';
  for (const dy of [0.1, 0.17]) { c.beginPath(); c.arc(sh[0] + 0.08, sh[1] + dy, 0.016, 0, TAU); c.fill(); }
  // pantolon üstü
  shape(c, (p) => rrect(p, hip[0] - 0.11, hip[1] - 0.04, 0.22, 0.1, 0.04), k.pants, 0.035);
}

function popeyeHead(c, k, x, y) {
  // kulak
  ell(c, x - 0.07, y + 0.0, 0.035, 0.045, k.skin);
  // kafa + iri çene
  shape(c, (p) => {
    p.moveTo(x - 0.1, y - 0.06);
    p.quadraticCurveTo(x - 0.11, y + 0.09, x - 0.01, y + 0.12);
    p.quadraticCurveTo(x + 0.12, y + 0.17, x + 0.19, y + 0.09);
    p.quadraticCurveTo(x + 0.22, y + 0.03, x + 0.14, y + 0.03);
    p.quadraticCurveTo(x + 0.12, y - 0.13, x + 0.0, y - 0.13);
    p.quadraticCurveTo(x - 0.09, y - 0.12, x - 0.1, y - 0.06);
    p.closePath();
  }, k.skin);
  gloss(c, x + 0.02, y - 0.07, 0.05, 0.025, 0.35);
  // burun
  ell(c, x + 0.135, y - 0.005, 0.035, 0.028, k.skin);
  // kısık göz + kaş
  c.strokeStyle = OL; c.lineWidth = 0.02; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 0.055, y - 0.03); c.quadraticCurveTo(x + 0.085, y - 0.045, x + 0.11, y - 0.028); c.stroke();
  c.beginPath(); c.moveTo(x + 0.06, y - 0.065); c.lineTo(x + 0.115, y - 0.058); c.stroke();
  // ağız + pipo
  c.beginPath(); c.moveTo(x + 0.09, y + 0.07); c.quadraticCurveTo(x + 0.14, y + 0.08, x + 0.17, y + 0.06); c.stroke();
  seg(c, x + 0.15, y + 0.065, x + 0.26, y + 0.04, 0.022, '#7a4a22', 0.015);
  shape(c, (p) => rrect(p, x + 0.235, y - 0.03, 0.055, 0.075, 0.015), k.pipe, 0.02);
  c.fillStyle = '#3a2410'; c.fillRect(x + 0.245, y - 0.027, 0.035, 0.012);
  // denizci şapkası
  shape(c, (p) => { p.moveTo(x - 0.1, y - 0.1); p.quadraticCurveTo(x + 0.01, y - 0.26, x + 0.13, y - 0.1); p.closePath(); }, k.cap, 0.03);
  shape(c, (p) => rrect(p, x - 0.12, y - 0.12, 0.27, 0.045, 0.02), k.capBand, 0.025);
  gloss(c, x - 0.01, y - 0.17, 0.05, 0.02, 0.5);
}

function drawPopeyeSide(c, pose, t) {
  const k = POPEYE, ps = poseOf(pose, t);
  const hip = [0, k.hipY + ps.bob];
  const sh = [0.03 + ps.tilt * 0.12, k.shY + ps.bob];
  const head = [sh[0] + 0.02 + ps.tilt * 0.08, sh[1] - 0.17];
  arm(c, k, [sh[0] - 0.02, sh[1] + 0.02], ps.arms[0][0], ps.arms[0][1], darken(k.shirt, 0.15), true);
  leg(c, k, [hip[0] - 0.03, hip[1]], ps.legs[0][0], ps.legs[0][1], k.pantsD, darken(k.pantsD, 0.1));
  leg(c, k, [hip[0] + 0.03, hip[1]], ps.legs[1][0], ps.legs[1][1], k.pants, k.pantsD);
  popeyeTorso(c, k, hip, sh, ps.tilt);
  popeyeHead(c, k, head[0], head[1]);
  arm(c, k, [sh[0] + 0.03, sh[1] + 0.03], ps.arms[1][0], ps.arms[1][1], k.shirt, true);
}

function drawPopeyeBack(c, t) {
  const k = POPEYE, s = Math.sin(t * TAU);
  const hip = [0, k.hipY], sh = [0, k.shY];
  // bacaklar (sırayla basamak)
  for (const side of [-1, 1]) {
    const up = side * s > 0 ? 0.08 * Math.abs(s) : 0;
    seg(c, side * 0.06, hip[1], side * 0.1, hip[1] + 0.17 - up, 0.085, k.pants);
    seg(c, side * 0.1, hip[1] + 0.17 - up, side * 0.1, -0.04 - up, 0.075, k.pantsD);
    ell(c, side * 0.1, -0.02 - up, 0.06, 0.045, k.shoe);
  }
  shape(c, (p) => rrect(p, -0.15, sh[1] - 0.02, 0.3, hip[1] - sh[1] + 0.06, 0.08), k.shirt);
  shape(c, (p) => { p.moveTo(-0.14, sh[1]); p.lineTo(0.14, sh[1]); p.lineTo(0.12, sh[1] + 0.13); p.lineTo(-0.12, sh[1] + 0.13); p.closePath(); }, k.collar, 0.03);
  c.strokeStyle = '#fff'; c.lineWidth = 0.014;
  c.beginPath(); c.moveTo(-0.1, sh[1] + 0.1); c.lineTo(0.1, sh[1] + 0.1); c.stroke();
  shape(c, (p) => rrect(p, -0.13, hip[1] - 0.04, 0.26, 0.09, 0.03), k.pants, 0.035);
  // kollar yukarıda, sırayla
  for (const side of [-1, 1]) {
    const reach = side * s > 0 ? 0.1 * Math.abs(s) : 0;
    const hy = sh[1] - 0.2 - reach;
    seg(c, side * 0.12, sh[1] + 0.03, side * 0.22, sh[1] - 0.06, 0.06, k.shirt);
    ell(c, side * 0.24, (sh[1] - 0.06 + hy) / 2, 0.06, 0.085, k.skin);
    ell(c, side * 0.25, hy, 0.06, 0.055, k.skin);
  }
  // kafa arkası
  ell(c, -0.12, sh[1] - 0.15, 0.035, 0.045, k.skin);
  ell(c, 0.12, sh[1] - 0.15, 0.035, 0.045, k.skin);
  ell(c, 0, sh[1] - 0.15, 0.115, 0.12, k.skin);
  shape(c, (p) => { p.moveTo(-0.12, sh[1] - 0.23); p.quadraticCurveTo(0, sh[1] - 0.4, 0.12, sh[1] - 0.23); p.closePath(); }, k.cap, 0.03);
  shape(c, (p) => rrect(p, -0.13, sh[1] - 0.25, 0.26, 0.045, 0.02), k.capBand, 0.025);
}

function drawPopeyeDie(c, t) {
  const k = POPEYE;
  const squash = Math.min(1, t * 3);
  c.save();
  c.scale(1 + squash * 0.25, 1 - squash * 0.45);
  drawPopeyeSide(c, 'fall', 0.25);
  c.restore();
  // dönen yıldızlar
  for (let i = 0; i < 3; i++) {
    const a = t * 7 + (i * TAU) / 3;
    star(c, Math.cos(a) * 0.22, -0.72 + Math.sin(a) * 0.06 + squash * 0.25, 0.055, '#ffe14a');
  }
  // şapka uçar
  c.save(); c.translate(0.1 + t * 0.4, -0.95 - t * 0.5 + squash * 0.2); c.rotate(t * 5);
  shape(c, (p) => { p.moveTo(-0.11, 0); p.quadraticCurveTo(0, -0.16, 0.11, 0); p.closePath(); }, k.cap, 0.03);
  c.restore();
}

// ==================== Korsan ====================
function pirateTorso(c, k, v, hip, sh) {
  const g = c.createLinearGradient(0, sh[1], 0, hip[1]);
  g.addColorStop(0, k.shirt); g.addColorStop(1, darken(k.shirt, 0.08));
  shape(c, (p) => {
    p.moveTo(hip[0] - 0.13, hip[1] + 0.02);
    p.quadraticCurveTo(hip[0] - 0.17, (hip[1] + sh[1]) / 2, sh[0] - 0.12, sh[1]);
    p.quadraticCurveTo(sh[0], sh[1] - 0.05, sh[0] + 0.12, sh[1]);
    p.quadraticCurveTo(hip[0] + 0.26, (hip[1] + sh[1]) / 2 + 0.03, hip[0] + 0.15, hip[1] + 0.02);
    p.closePath();
  }, g);
  // çizgiler (gövdeye kırpılmış)
  c.save();
  c.beginPath();
  c.moveTo(hip[0] - 0.13, hip[1] + 0.02);
  c.quadraticCurveTo(hip[0] - 0.17, (hip[1] + sh[1]) / 2, sh[0] - 0.12, sh[1]);
  c.quadraticCurveTo(sh[0], sh[1] - 0.05, sh[0] + 0.12, sh[1]);
  c.quadraticCurveTo(hip[0] + 0.26, (hip[1] + sh[1]) / 2 + 0.03, hip[0] + 0.15, hip[1] + 0.02);
  c.closePath(); c.clip();
  c.fillStyle = v.stripe;
  for (let y = sh[1] + 0.03; y < hip[1]; y += 0.065) c.fillRect(-0.3, y, 0.6, 0.03);
  c.restore();
  // kemer
  shape(c, (p) => rrect(p, hip[0] - 0.14, hip[1] - 0.05, 0.3, 0.06, 0.02), k.belt, 0.025);
  shape(c, (p) => rrect(p, hip[0] + 0.02, hip[1] - 0.055, 0.06, 0.07, 0.012), k.buckle, 0.02);
  shape(c, (p) => rrect(p, hip[0] - 0.13, hip[1] + 0.005, 0.27, 0.07, 0.03), k.pants, 0.03);
}

function pirateHead(c, k, v, x, y) {
  ell(c, x - 0.08, y + 0.01, 0.03, 0.04, k.skin);
  ell(c, x + 0.01, y, 0.125, 0.125, k.skin);
  // sakal
  shape(c, (p) => {
    p.moveTo(x - 0.07, y + 0.02);
    p.quadraticCurveTo(x - 0.06, y + 0.17, x + 0.06, y + 0.16);
    p.quadraticCurveTo(x + 0.15, y + 0.14, x + 0.14, y + 0.04);
    p.quadraticCurveTo(x + 0.04, y + 0.08, x - 0.07, y + 0.02);
    p.closePath();
  }, k.beard, 0.025);
  // iri burun
  ell(c, x + 0.125, y + 0.005, 0.045, 0.038, lighten(k.skinD, 0.15));
  // göz bandı + öfkeli kaş
  c.strokeStyle = OL; c.lineWidth = 0.016;
  c.beginPath(); c.moveTo(x - 0.1, y - 0.06); c.lineTo(x + 0.12, y - 0.02); c.stroke();
  ell(c, x + 0.075, y - 0.03, 0.035, 0.03, '#141010', 0, 0.015);
  c.lineWidth = 0.025;
  c.beginPath(); c.moveTo(x + 0.02, y - 0.085); c.lineTo(x + 0.11, y - 0.06); c.stroke();
  // kızgın ağız
  c.lineWidth = 0.018;
  c.beginPath(); c.moveTo(x + 0.06, y + 0.075); c.lineTo(x + 0.12, y + 0.065); c.stroke();
  // küpe
  c.strokeStyle = '#f2c94c'; c.lineWidth = 0.014;
  c.beginPath(); c.arc(x - 0.08, y + 0.06, 0.018, 0, TAU); c.stroke();
  // bandana
  shape(c, (p) => { p.moveTo(x - 0.125, y - 0.01); p.quadraticCurveTo(x - 0.1, y - 0.16, x + 0.02, y - 0.14); p.quadraticCurveTo(x + 0.13, y - 0.13, x + 0.13, y - 0.04); p.quadraticCurveTo(x, y - 0.08, x - 0.125, y - 0.01); p.closePath(); }, v.band, 0.025);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [dx, dy] of [[-0.06, -0.08], [0.02, -0.11], [0.08, -0.08]]) { c.beginPath(); c.arc(x + dx, y + dy, 0.012, 0, TAU); c.fill(); }
  // düğüm kuyrukları
  shape(c, (p) => { p.moveTo(x - 0.12, y - 0.04); p.lineTo(x - 0.22, y - 0.02); p.lineTo(x - 0.19, y + 0.03); p.lineTo(x - 0.12, y - 0.01); p.closePath(); }, darken(v.band, 0.1), 0.02);
}

function drawPirateSide(c, pose, t, vi, carry) {
  const k = PIRATE, v = PIRATE_VARIANTS[vi % PIRATE_VARIANTS.length], ps = poseOf(pose, t);
  const hip = [0, k.hipY + ps.bob];
  const sh = [0.02 + ps.tilt * 0.1, k.shY + ps.bob];
  const head = [sh[0] + 0.03, sh[1] - 0.15];
  arm(c, k, [sh[0] - 0.04, sh[1] + 0.02], ps.arms[0][0], ps.arms[0][1], darken(k.shirt, 0.1), false);
  leg(c, k, [hip[0] - 0.04, hip[1]], ps.legs[0][0], ps.legs[0][1], k.pantsD, darken(k.pantsD, 0.1));
  leg(c, k, [hip[0] + 0.04, hip[1]], ps.legs[1][0], ps.legs[1][1], k.pants, k.pantsD);
  pirateTorso(c, k, v, hip, sh);
  pirateHead(c, k, v, head[0], head[1]);
  const hand = arm(c, k, [sh[0] + 0.04, sh[1] + 0.03], ps.arms[1][0], ps.arms[1][1], k.shirt, false);
  if (carry) drawCanSmall(c, hand[0] + 0.03, hand[1] - 0.02, 0.6);
}

function drawPirateBack(c, t, vi, carry) {
  const k = PIRATE, v = PIRATE_VARIANTS[vi % PIRATE_VARIANTS.length], s = Math.sin(t * TAU);
  const hip = [0, k.hipY], sh = [0, k.shY];
  for (const side of [-1, 1]) {
    const up = side * s > 0 ? 0.08 * Math.abs(s) : 0;
    seg(c, side * 0.07, hip[1], side * 0.1, hip[1] + 0.17 - up, 0.085, k.pants);
    seg(c, side * 0.1, hip[1] + 0.17 - up, side * 0.1, -0.04 - up, 0.075, k.pantsD);
    ell(c, side * 0.1, -0.02 - up, 0.065, 0.045, k.shoe);
  }
  shape(c, (p) => rrect(p, -0.18, sh[1] - 0.02, 0.36, hip[1] - sh[1] + 0.06, 0.1), k.shirt);
  c.save(); c.beginPath(); rrect(c, -0.18, sh[1] - 0.02, 0.36, hip[1] - sh[1] + 0.06, 0.1); c.clip();
  c.fillStyle = v.stripe; for (let y = sh[1] + 0.03; y < hip[1]; y += 0.065) c.fillRect(-0.3, y, 0.6, 0.03); c.restore();
  shape(c, (p) => rrect(p, -0.17, hip[1] - 0.05, 0.34, 0.06, 0.02), k.belt, 0.025);
  for (const side of [-1, 1]) {
    const reach = side * s > 0 ? 0.1 * Math.abs(s) : 0;
    const hy = sh[1] - 0.2 - reach;
    seg(c, side * 0.15, sh[1] + 0.03, side * 0.24, hy + 0.03, 0.07, k.shirt);
    ell(c, side * 0.25, hy, 0.055, 0.05, k.skin);
  }
  ell(c, 0, sh[1] - 0.14, 0.12, 0.12, k.skin);
  shape(c, (p) => { p.moveTo(-0.125, sh[1] - 0.13); p.quadraticCurveTo(0, sh[1] - 0.33, 0.125, sh[1] - 0.13); p.quadraticCurveTo(0, sh[1] - 0.18, -0.125, sh[1] - 0.13); p.closePath(); }, v.band, 0.025);
  shape(c, (p) => { p.moveTo(-0.02, sh[1] - 0.16); p.lineTo(-0.08, sh[1] - 0.04); p.lineTo(0.0, sh[1] - 0.06); p.lineTo(0.06, sh[1] - 0.03); p.lineTo(0.03, sh[1] - 0.16); p.closePath(); }, darken(v.band, 0.1), 0.02);
  if (carry) drawCanSmall(c, 0, sh[1] + 0.12, 0.55);
}

// ==================== yardımcılar ====================
export function star(c, x, y, r, col) {
  shape(c, (p) => {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i) p.lineTo(px, py); else p.moveTo(px, py);
    }
    p.closePath();
  }, col, 0.015);
}

/** Korsanın taşıdığı küçük ıspanak kutusu */
function drawCanSmall(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s * 0.5, s * 0.5);
  shape(c, (p) => rrect(p, -0.18, -0.24, 0.36, 0.48, 0.06), '#2f9e44', 0.05);
  c.fillStyle = '#f7f1d2'; c.fillRect(-0.17, -0.08, 0.34, 0.16);
  c.fillStyle = '#2f9e44'; c.beginPath(); c.ellipse(0, 0, 0.08, 0.05, 0.6, 0, TAU); c.fill();
  c.restore();
}

// ==================== dışa açık çiziciler ====================
/** Popeye: pose + t (0..1 döngü) */
export function drawPopeye(c, pose, t) {
  if (pose === 'climb') drawPopeyeBack(c, t);
  else if (pose === 'die') drawPopeyeDie(c, t);
  else drawPopeyeSide(c, pose, t);
}

export function drawPirate(c, pose, t, variant = 0, carry = false) {
  if (pose === 'climb') drawPirateBack(c, t, variant, carry);
  else drawPirateSide(c, pose, t, variant, carry);
}

/** Arayüz ikonu için Popeye başı (merkez 0,0, yaklaşık 0.9 birim) */
export function drawPopeyeHead(c) {
  c.save(); c.scale(2.4, 2.4); c.translate(-0.05, 0.03);
  popeyeHead(c, POPEYE, 0, 0);
  c.restore();
}

export function drawPirateHead(c, variant = 0) {
  c.save(); c.scale(2.6, 2.6); c.translate(-0.02, 0.0);
  pirateHead(c, PIRATE, PIRATE_VARIANTS[variant], 0, 0);
  c.restore();
}
