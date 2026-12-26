// Endless stages keep the authored campaign intact. New stages are built around
// three navigable decks joined by redundant ladders. A real movement-graph check
// rejects layouts whose collectibles cannot all be reached in either direction.
import { COLS, ROWS, T, normalizeLevel, tier } from './config.js';
import { LEVELS, parseLevel } from './levels.js';
import { neighbors } from './movegraph.js';

const createRng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ a >>> 15, a | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
const pick = (r, a) => a[Math.floor(r() * a.length)];
const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
function make(n, salt, plain = false) {
  const r = createRng(Math.imul((n ^ Math.floor(n / 4294967296)) >>> 0, 0x9e3779b1) + salt * 7919);
  const d = tier(n);
  const a = Array.from({length: ROWS}, () => Array(COLS).fill('.'));
  // Floor rows never disappear; ladders are chosen across both sides of each deck.
  for (const y of [3,7,11]) for (let x = 0; x < COLS; x++) a[y][x] = r() < .13 + d * .16 ? '@' : '#';
  const decks = [2,6,10,13];
  for (let i = 0; i < 3; i++) {
    const xs = [int(r,2,8),int(r,17,23)];
    if (d < .6 || plain) xs.push(int(r,11,14));
    for (const x of xs) for (let y = decks[i]; y <= decks[i+1]; y++) a[y][x] = 'H';
  }
  // Rope bridges over selected deck gaps retain a solid route in both directions.
  // Traps are separate and do not carry a collectible directly above them.
  if (!plain) for (const y of [3,7,11]) {
    const count = 1 + Math.floor(d * 2.4);
    for (let i = 0; i < count; i++) {
      const x = int(r,2,COLS-5), length = int(r,1,3);
      if ([...Array(length)].some((_,j) => a[y][x+j] === 'H' || a[y-1][x+j] === 'H')) continue;
      for (let j=0;j<length;j++) { a[y][x+j] = '.'; a[y-1][x+j] = '-'; }
    }
    const tr = int(r,3,COLS-4);
    if (a[y][tr] === '#' && a[y-1][tr] === '.' && r() < d * .55) a[y][tr] = 'X';
  }
  const cells = y => Array.from({length:COLS-2},(_,i)=>i+1).filter(x =>
    a[y][x] === '.' && (y===ROWS-1 || ['#','@','H'].includes(a[y+1][x])));
  const exits = cells(2), ex = pick(r, exits);
  for (let y=0;y<=2;y++) a[y][ex]='E';
  const bottom = cells(13), px = pick(r,bottom); a[13][px]='P';
  const count = 2 + Math.floor(d*2);
  for (const y of decks) {
    for (let i=0;i<count;i++) {
      const available = cells(y);
      if (available.length) a[y][pick(r,available)]='$';
    }
  }
  // Power can is optional; placement stays on walkable deck cells.
  const gy=pick(r,[2,6,10]), gx=pick(r,cells(gy));
  if (Number.isInteger(gx)) a[gy][gx]='*';
  // Stagger pursuers away from spawn and other actors; keep their count bounded.
  const pirateCount = 2 + Math.floor(d*2.4);
  const candidates = [2,6,10].flatMap(y=>cells(y).map(x=>[x,y]));
  for (let i=0; i<pirateCount && candidates.length; i++) {
    const idx=int(r,0,candidates.length-1), [x,y]=candidates.splice(idx,1)[0]; a[y][x]='0';
  }
  return a.map(row=>row.join(''));
}

export function verifyGeneratedRows(rows) {
  let L;
  try { L=parseLevel(rows); } catch { return false; }
  if (!L.player || !L.pirates.length || !L.spinach.length) return false;
  const grid = open => ({
    tile(c,r) { const t=L.tiles[r*COLS+c]; return t===T.EXIT?(open?T.LADDER:T.EMPTY):t===T.TRAP?T.EMPTY:t; },
    solid(c,r) { const t=L.tiles[r*COLS+c]; return t===T.BRICK||t===T.STEEL; },
  });
  const walk = (start,open) => {
    const g=grid(open), seen=new Uint8Array(COLS*ROWS), q=[start], nb=[];
    seen[start[1]*COLS+start[0]]=1;
    for (let k=0;k<q.length;k++) for (const [x,y] of neighbors(g,...q[k],nb)) {
      const i=y*COLS+x; if(!seen[i]) {seen[i]=1;q.push([x,y]);}
    }
    return seen;
  };
  const pts=[L.player,...L.spinach,...L.supers,...L.pirates];
  const index=p=>p[1]*COLS+p[0];
  // Strong connectivity of the mandatory route is a stronger condition than
  // just reaching each spinach from spawn; it also allows arbitrary collection order.
  for(const p of pts) {
    const seen=walk(p,false);
    if(!pts.every(t=>seen[index(t)]))return false;
    const after=walk(p,true);
    if(!after.subarray(0,COLS).some(Boolean))return false;
  }
  return true;
}
export function levelRows(n) {
  n=normalizeLevel(n);
  if(n<=LEVELS.length)return LEVELS[n-1];
  for(let i=0;i<16;i++){const rows=make(n,i);if(verifyGeneratedRows(rows))return rows;}
  for(let i=16;i<32;i++){const rows=make(n,i,true);if(verifyGeneratedRows(rows))return rows;}
  throw new Error('Invalid generated stage '+n);
}
