import test from 'node:test';import assert from 'node:assert/strict';
import {LEVELS,parseLevel} from '../js/levels.js';
import {levelRows,verifyGeneratedRows} from '../js/endless.js';
import {levelSpec,normalizeLevel,COLS,ROWS} from '../js/config.js';
import {neighbors} from '../js/movegraph.js';
import {Game} from '../js/game.js';
import {Economy,economyState} from '../js/economy.js';
const no=()=>{};const stub=()=>new Proxy({},{get:()=>no});
test('first 36 authored rows are exactly original; 280 generated and distant stages deterministic/strongly connected',()=>{
 for(let n=1;n<=36;n++)assert.deepEqual(levelRows(n),LEVELS[n-1]);
 const distinct=new Set();
 for(const n of [...Array.from({length:280},(_,i)=>i+37),1000,10000,1000000,Number.MAX_SAFE_INTEGER-2]){
  const rows=levelRows(n);assert.ok(verifyGeneratedRows(rows),n);assert.deepEqual(rows,levelRows(n));distinct.add(rows.join('\n'));
  const L=parseLevel(rows);assert.ok(L.pirates.length<=5);assert.ok(L.spinach.length>=8);
 }
 assert.ok(distinct.size>260);assert.ok(levelSpec(100000).speedMul<1.31);
 assert.equal(normalizeLevel(-4),1);
});
function route(world,from,to){
 const key=([x,y])=>y*COLS+x, target=key(to), queue=[from], prev=new Map([[key(from),null]]);
 let found=false;
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(key(p)===target){found=true;break;}
  for(const q of neighbors(world,...p))if(!prev.has(key(q))){prev.set(key(q),p);queue.push(q);}
 }
 assert.ok(found,'movement route missing: '+from+' to '+to);
 const out=[];let cur=to;while(prev.get(key(cur))!==null){out.unshift(cur);cur=prev.get(key(cur));}return out;
}
function walk(g,to){
 const p=g.player,world=g.world;
 for(const [x,y] of route(world,[p.c,p.r],to)){
  assert.ok(!p.moving);
  const dx=x-p.c,dy=y-p.r; g.input.dir=dx===1?1:dx===-1?3:dy===1?2:0;
  p.decide(g);assert.equal(p.tc,x);assert.equal(p.tr,y);g.input.dir=-1;
  // Step exactly one actual actor movement, invoking Game's arrival handler.
  const dt=1/p.speed(p.kind,g.mods);
  const left=p.advance(dt,p.speed(p.kind,g.mods));assert.ok(left>=0);g.playerArrived(p);
  assert.equal(p.c,x);assert.equal(p.r,y);
  if(g.state==='win')break;
 }
}
test('actual Runner actor can collect/escape 12 procedural levels and progress past 36, coin double only once',()=>{
 for(const n of [37,38,41,55,61,72,108,132,199,300,500,1000]){
  const econ=new Economy(economyState(),no);let checkpoint;
  const g=new Game({save:{economy:econ,setCheckpoint:c=>checkpoint=c,setHiScore:no,levelDone:no},audio:stub(),ui:stub(),input:{dir:-1,digPressed:0}});
  g.startRun(n);g.pirates=[];g.state='play';
  for(const item of [...g.world.items.values()].filter(it=>!it.gold))walk(g,[item.c,item.r]);
  assert.equal(g.world.spinachLeft,0);assert.ok(g.world.exitOpen);
  const L=parseLevel(levelRows(n));const x=Array.from(L.tiles).findIndex(t=>t===6);
  assert.ok(x>=0);walk(g,[x%COLS,0]);assert.equal(g.state,'win');
  assert.equal(checkpoint.level,n+1);assert.ok(econ.coins>0);
  const once=econ.coins;assert.ok(g.doubleStageScore());assert.equal(econ.coins,once*2);assert.equal(g.doubleStageScore(),false);
  g.nextLevel();assert.equal(g.levelNo,n+1);
 }
});
