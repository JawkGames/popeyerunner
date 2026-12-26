// Açılış: yükleme ekranı (kapak siyah-beyazdan soldan sağa renklenir), modüllerin kurulması, oyun döngüsü.

import { FIXED_DT } from './config.js';
import { loadArt,menuScene,setSuit } from './artpack.js';
import { platform } from './platform.js';
import { Save } from './save.js';
import { Localization } from './i18n.js';
import { AudioManager } from './audio.js';
import { Input } from './input.js';
import { Render } from './render.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { ads } from './ads.js';
import { drawCover } from './art/scenes.js';

const $ = (id) => document.getElementById(id);
platform.applyBodyClass();

const save = new Save();
setSuit(save.economy.suit);
const loc = new Localization(save.settings.lang);
const audio = new AudioManager(save.settings);
const input = new Input();
const render = new Render($('game'));
const ui = new UI({ save, audio, loc, input });
const game = new Game({ save, audio, input, ui });
game.onLevelReady = (g) => render.setLevel(g);
ui.bind(game);
input.attach({ pad: $('pad'), knob: $('padKnob'), digL: $('digL'), digR: $('digR') });

// ---------- yükleme ekranı ----------
function paintCover() {
  const pr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.round(window.innerWidth * pr)), h = Math.max(2, Math.round(window.innerHeight * pr));
  const color = $('coverColor'), gray = $('coverGray');
  if (!color) return;
  color.width = w; color.height = h;
  if(!menuScene(color.getContext('2d'),w,h,0,'RUNNER',true))drawCover(color.getContext('2d'),w,h,0);
  gray.width = w; gray.height = h;
  gray.getContext('2d').drawImage(color, 0, 0);
}
let shown = 0, target = 0, loaded = false;
function setProgress(p) { target = Math.max(target, p); }
function loadingFrame() {
  shown += (target - shown) * 0.12 + 0.004;
  if (shown > target) shown = target;
  $('coverColor').style.clipPath = `inset(0 ${(100 - shown * 100).toFixed(2)}% 0 0)`;
  if (loaded && shown >= 0.995) {
    $('loading').remove();
    ui.showMenu();
    last = performance.now();
    requestAnimationFrame(frame);
  } else requestAnimationFrame(loadingFrame);
}

// ---------- oyun döngüsü (sabit adım) ----------
let last = 0, acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  let n = 0;
  while (acc >= FIXED_DT && n < 5) {
    game.update(FIXED_DT);
    input.endFrame();
    acc -= FIXED_DT;
    n++;
  }
  if (n >= 5) acc = 0;
  if (game.inLevel) { render.draw(game); ui.updateHud(game); }
  else render.drawMenu(now / 1000);
  requestAnimationFrame(frame);
}

// ---------- pencere olayları ----------
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { render.resize(); if ($('loading')) paintCover(); }, 120);
});
document.addEventListener('visibilitychange', () => {
  audio.setBackground(document.hidden);
  if (document.hidden) { input.reset(); ui.pause(); save.flush(); }
});
window.addEventListener('blur',()=>{audio.setBackground(true);input.reset();save.flush();});
window.addEventListener('focus',()=>audio.setBackground(document.hidden));
window.addEventListener('pagehide',()=>{audio.setBackground(true);save.flush();});
window.addEventListener('pageshow',()=>audio.setBackground(document.hidden));
const unlock = () => audio.unlock();
window.addEventListener('pointerdown', unlock, { passive: true });
window.addEventListener('keydown', unlock);
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Geliştirici kancası: adresin sonuna ?debug eklenince konsoldan erişilir
if (location.search.includes('debug')) window.__pr = { game, ui, render, save, input, audio };

// ---------- başlat ----------
paintCover();
requestAnimationFrame(loadingFrame);
(async () => {
  setProgress(0.1);
  await Promise.all([loc.init(),loadArt()]);
  paintCover();
  ui.applyTexts();
  setProgress(0.25);
  await audio.preload((p) => setProgress(0.25 + p * 0.7));
  ads.init(audio);
  setProgress(1);
  loaded = true;
})();
