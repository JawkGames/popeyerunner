// Popeye Runner — tüm sabitler tek merkezde.
// Hız, süre, puan, güç ve dünya ayarları buradan okunur; oyun mantığında sayı yazılmaz.

import { deviceLanguage } from './lang/index.js';

// Oyun sürümü (her değişiklikte artırılır; Android sürüm adı da buradan okunur)
export const META = { surum: '1.0.0', ad: 'Popeye Runner' };

// ==================== REKLAM (AdMob) ====================
export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~3693243395',
  interstitialId: 'ca-app-pub-7983529419004158/6371056820',          // geçiş
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/4511501041',  // ödüllü geçiş (kısa)
  rewardedId: 'ca-app-pub-7983529419004158/6810361327',              // düz ödüllü (uzun)
  isTestMode: false,
  interstitialCooldown: 75, // iki geçiş reklamı arası en az (sn)
  afterRewardQuiet: 45,     // ödüllü reklamdan sonra geçiş reklamı çıkmayan süre (sn)
};

// ==================== ALAN ====================
export const COLS = 26;
export const ROWS = 14;
export const FIXED_DT = 1 / 60;
export const MAX_TILE_PX = 96;

// Karo türleri (levels.js haritadaki harfleri bunlara çevirir)
export const T = { EMPTY: 0, BRICK: 1, STEEL: 2, LADDER: 3, ROPE: 4, TRAP: 5, EXIT: 6 };

// ==================== OYUNCU / KORSANLAR ====================
// Hızlar kare/sn. Korsan hızları dünya ve bölüm ilerledikçe levelSpec().speedMul ile çarpılır.
export const PLAYER = {
  run: 5.0, climb: 4.3, rope: 4.4, fall: 8.5,
  digTime: 0.3,        // kazma hareketi (sn); bu sürede yürüyemez
  lives: 5, maxLives: 9,
  catchDist: 0.62,     // korsanla bu mesafeden yakın olursa yakalanır
  deathTime: 1.5,
  winTime: 1.2,
};
export const PIRATE = {
  run: 3.15, climb: 2.75, rope: 2.85, fall: 7.0,
  trapTime: 2.6,       // çukurda kaç sn sıkışık kalır
  climbOut: 2.2,       // çukurdan çıkış hızı (kare/sn)
  respawnDelay: 1.4,   // ölen korsan bu süre sonra tepeden yeniden doğar
  carry: [3, 9],       // ıspanağı taşıma süresi (sn, en az / en çok)
  think: 0.15,         // oyuncuya giden yol haritası yenileme aralığı (sn)
  wander: 0.12,        // her kararda rastgele sapma olasılığı (bölüm ilerledikçe azalır)
};
export const HOLE = { dig: 0.3, open: 6.2, fill: 0.9 }; // kazılan tuğla: açılma, açık kalma, dolma (sn)

export const SCORE = { spinach: 250, power: 500, trap: 75, kill: 250, clear: 1500, lifeLeft: 100 };
export const SUPER = { time: 9 };    // altın ıspanak: korsanları devirme süresi (sn)

// ==================== GÜÇLER (reklamla) ====================
// short: kısa reklam (ödüllü geçiş) kaç sn; long: uzun reklam (ödüllü) = bölüm boyunca.
// mods: oyunun okuduğu değerler. instant: anında verilir (yalnızca uzun reklam).
export const BOOST_SPECS = {
  muscle: { short: 20, mods: { muscle: 1 } },          // dokunduğun korsan devrilir
  slow:   { short: 35, mods: { slow: 0.62 } },         // korsanlar yavaşlar
  hold:   { short: 40, mods: { hold: 1.8 } },          // çukurlar daha uzun açık kalır
  boots:  { short: 40, mods: { speed: 0.25 } },        // daha hızlı koşma / tırmanma
  life:   { instant: true, mods: {} },                 // +1 can
};

// ==================== DÜNYALAR ====================
// Görünüm: arka plan sahnesi, karo renkleri. Korsan hızı: pirate. Her dünyada LEVELS_PER_WORLD bölüm.
export const LEVELS_PER_WORLD = 6;
export const WORLDS = [
  { id: 'harbor', scene: 'harbor', pirate: 0.86,
    sky: ['#ff9a5a', '#ffd9a0'], brick: ['#c4543a', '#9c3b28', '#e27a55'], mortar: '#5c2a1c', steel: ['#8d98a6', '#5f6a78'], ladder: ['#a8743e', '#6c4421'], rope: '#d8b07a', panel: 'rgba(40,18,10,0.30)' },
  { id: 'ship', scene: 'ship', pirate: 0.9,
    sky: ['#14244d', '#3d5b94'], brick: ['#b9844c', '#8a5d31', '#d8a466'], mortar: '#4a2e15', steel: ['#5a6370', '#3a414c'], ladder: ['#c79a5e', '#7d5a2f'], rope: '#e5cf98', panel: 'rgba(8,14,32,0.32)' },
  { id: 'lighthouse', scene: 'lighthouse', pirate: 0.94,
    sky: ['#3a4b5e', '#8fa3b5'], brick: ['#a4a094', '#7c786d', '#c4c0b2'], mortar: '#3e3b34', steel: ['#5d6e7c', '#3a4753'], ladder: ['#b07c45', '#6e4a25'], rope: '#d9c08e', panel: 'rgba(16,22,30,0.32)' },
  { id: 'warehouse', scene: 'warehouse', pirate: 0.98,
    sky: ['#4b2f22', '#8a5a3c'], brick: ['#c99a55', '#9a6e35', '#e4b874'], mortar: '#4c3218', steel: ['#6f7f8c', '#47535e'], ladder: ['#9c6b37', '#5c3d1c'], rope: '#cfae78', panel: 'rgba(30,16,8,0.30)' },
  { id: 'ice', scene: 'ice', pirate: 1.02,
    sky: ['#0d1f3f', '#2f6f9e'], brick: ['#a8dcf2', '#6fb3d8', '#d8f3ff'], mortar: '#2a5a80', steel: ['#7b8ea3', '#4d5d70'], ladder: ['#b5834b', '#6f4c26'], rope: '#e6d8b4', panel: 'rgba(6,16,34,0.30)' },
  { id: 'cove', scene: 'cove', pirate: 1.06,
    sky: ['#160b14', '#4a1f2a'], brick: ['#8b5a3a', '#643d26', '#ad7650'], mortar: '#2a160e', steel: ['#555a63', '#33373e'], ladder: ['#a36d36', '#603e1b'], rope: '#c9a46a', panel: 'rgba(10,4,8,0.34)' },
];

/** n. bölümün (1..) ayarları — her şey buradan türetilir */
export function levelSpec(n) {
  const w = Math.min(WORLDS.length - 1, Math.floor((n - 1) / LEVELS_PER_WORLD));
  const s = (n - 1) % LEVELS_PER_WORLD;
  const W = WORLDS[w];
  return {
    n, w, s, world: W,
    speedMul: W.pirate + 0.012 * s,
    wander: Math.max(0.03, PIRATE.wander - 0.015 * w),
    music: `w${w % 3}`,
  };
}

export const stageLabel = (n) => `${Math.floor((n - 1) / LEVELS_PER_WORLD) + 1}-${((n - 1) % LEVELS_PER_WORLD) + 1}`;

export const DEFAULT_SETTINGS = { lang: deviceLanguage(), musicOff: false, muted: false, leftHand: false };
