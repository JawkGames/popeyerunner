// Karakter karelerinin önbelleği: her poz/kare bir kez, ekrandaki kare boyunda küçük tuvale çizilir.
// Oyun her karede yalnızca drawImage yapar (zayıf telefonlarda akıcılık için). Kare boyu değişince önbellek boşalır.

import { canvas, prep } from './art/lib.js';
import { drawPopeye, drawPirate } from './art/chars.js';
import { drawCan } from './art/items.js';
import { heroFrame,foeFrame,propFrame,getSuit } from './artpack.js';

// Poz başına kare sayısı
export const FRAMES = { stand: 2, run: 8, climb: 4, rope: 4, fall: 2, dig: 4, die: 10, win: 4, trapped: 4 };
const BOX = 1.8;      // kare tuvali = BOX × kare boyu
const ORIGIN_Y = 0.9; // ayak hizası (tuval yüksekliğine oran)

let size = 0;
const cache = new Map();

export function setSpriteSize(px) {
  if (px !== size) { size = px; cache.clear(); }
}

function make(key, draw) {
  let cv = cache.get(key);
  if (!cv) {
    const s = Math.ceil(size * BOX);
    cv = canvas(s, s);
    const c = cv.getContext('2d');
    prep(c);
    c.translate(s / 2, s * ORIGIN_Y);
    c.scale(size, size);
    draw(c);
    cache.set(key, cv);
    if(cache.size>240)cache.delete(cache.keys().next().value);
  }
  return cv;
}

const frameT = (pose, i) => (pose === 'die' || pose === 'dig' ? i / (FRAMES[pose] - 1) : i / FRAMES[pose]);

export function popeyeFrame(pose, i) {
  return make(`p|${getSuit()}|${pose}|${i}`, (c) => {
    if(!heroFrame(c,pose,i,0,-.73,1.48,1.48))drawPopeye(c, pose, frameT(pose, i));
  });
}

export function pirateFrame(pose, i, variant, carry) {
  return make(`k|${pose}|${i}|${variant}|${carry ? 1 : 0}`, (c) => {
    if(!foeFrame(c,variant,pose,i,0,-.65,1.30,1.30))drawPirate(c, pose, frameT(pose, i), variant, carry);
    else if(carry)propFrame(c,'can',-.25,-.53,.38);
  });
}

export function canFrame(gold) {
  return make(`can|${gold ? 1 : 0}`, (c) => { c.translate(0, -0.34); if(!propFrame(c,gold?'goldCan':'can',0,0,.72))drawCan(c, gold); });
}

/** Kareyi oyuncunun konumuna basar: (x, y) ayak noktası piksel, flip: sola bakış */
export function blit(ctx, img, x, y, flip, alpha = 1, scale = 1) {
  const s = img.width * scale;
  if (alpha !== 1) ctx.globalAlpha = alpha;
  if (flip) {
    ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
    ctx.drawImage(img, -s / 2, -s * ORIGIN_Y, s, s);
    ctx.restore();
  } else ctx.drawImage(img, x - s / 2, y - s * ORIGIN_Y, s, s);
  if (alpha !== 1) ctx.globalAlpha = 1;
}
