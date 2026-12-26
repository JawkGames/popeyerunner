import test from 'node:test';import assert from 'node:assert/strict';
import {Economy,economyState,SUITS,CHEST,adsFor,skillAds} from '../js/economy.js';
import {SKILLS} from '../js/config.js';
import {AudioManager} from '../js/audio.js';
import {AdsManager} from '../js/ads.js';

test('old progress migration, paid unlocks and actual equipped color',()=>{
 const data=economyState({},17);let writes=0;const e=new Economy(data,()=>writes++);
 assert.equal(e.coins,400);assert.ok(e.owned(0));
 assert.ok(!e.watch(2,false));assert.equal(e.watches(2),0);
 assert.ok(e.buy(1));assert.equal(e.suit,1);assert.equal(e.coins,50);
 assert.ok(!e.buy(2));assert.ok(!e.buy(7));
 for(let i=0;i<adsFor(SUITS[7].cost);i++)assert.ok(e.watch(7,true));
 assert.ok(e.owned(7));assert.equal(e.suit,7);assert.ok(!e.watch(7,true));
 assert.ok(e.wear(0));assert.equal(e.suit,0);assert.ok(writes>0);
});
test('skills with rank cap and no grant on ad cancel',()=>{
 const e=new Economy(economyState(),()=>{}),s=SKILLS[0];e.earn(1000);
 assert.ok(e.upgrade(s));assert.equal(e.rank(s.id),1);
 assert.ok(!e.watchSkill(s,false));assert.equal(e.skillWatches(s.id),0);
 for(let i=0;i<skillAds;i++)assert.ok(e.watchSkill(s,true));
 assert.equal(e.rank(s.id),2);assert.equal(e.rankCost(s),null);
 assert.ok(!e.watchSkill(s,true));assert.ok(!e.upgrade(s));
});

test('paying with coins after an earned ad preserves partial progress for the next rank',()=>{
  const e=new Economy(economyState(),()=>{}),s=SKILLS[0];e.earn(1000);
  assert.ok(e.watchSkill(s,true));assert.equal(e.skillWatches(s.id),1);
  assert.ok(e.upgrade(s));assert.equal(e.rank(s.id),1);assert.equal(e.skillWatches(s.id),1);
});
test('daily free once and six explicitly rewarded claims, resets local calendar day',()=>{
 const e=new Economy(economyState(),()=>{}),d=new Date(2026,11,27,12),tomorrow=new Date(2026,11,28,12);
 assert.ok(e.claimFree(d));assert.ok(!e.claimFree(d));assert.ok(!e.claimAd(false,d));
 for(let i=0;i<CHEST.ads;i++)assert.ok(e.claimAd(true,d));
 assert.ok(!e.claimAd(true,d));assert.equal(e.coins,CHEST.free+CHEST.ads*CHEST.ad);
 assert.ok(e.claimFree(tomorrow));assert.equal(e.chest(tomorrow).ads,0);
});
test('sound three states, no background audio or ad leakage',()=>{
 const settings={muted:false,musicOff:false};const a=new AudioManager(settings);let suspended=0,resumed=0;
 a.ctx={suspend(){suspended++;return Promise.resolve()},resume(){resumed++;return Promise.resolve()}};
 a.sfxGain={gain:{value:1}};a.musicGain={gain:{value:1}};
 assert.equal(a.cycleSound(),1);assert.equal(a.musicGain.gain.value,0);assert.ok(a.sfxGain.gain.value>0);
 assert.equal(a.cycleSound(),2);assert.equal(a.sfxGain.gain.value,0);assert.equal(a.cycleSound(),0);
 a.setBackground(true);assert.equal(a.sfxGain.gain.value,0);
 a.setAdPaused(true);a.setBackground(false);assert.equal(a.musicGain.gain.value,0);assert.equal(resumed,0);
 a.setAdPaused(false);assert.ok(a.sfxGain.gain.value>0);assert.equal(resumed,1);assert.ok(suspended>=2);
});
test('native SDK only pays on earned event and dismissal; consent denial gates show',async()=>{
 const listeners=new Map();let shows=0,consent=true,action='reward';
 const ad={
  requestConsentInfo:async()=>({canRequestAds:consent}),initialize:async()=>{},
  addListener:async(k,f)=>listeners.set(k,f),
  prepareRewardVideoAd:async()=>{},prepareRewardInterstitialAd:async()=>{},prepareInterstitial:async()=>{},
  showRewardVideoAd:async()=>{shows++;queueMicrotask(()=>{if(action==='reward')listeners.get('onRewardedVideoAdReward')();listeners.get(action==='fail'?'onRewardedVideoAdFailedToShow':'onRewardedVideoAdDismissed')();});return {type:'not-proof'};},
 };
 globalThis.window={Capacitor:{isNativePlatform:()=>true,Plugins:{AdMob:ad}}};
 const m=new AdsManager();await m.init({setAdPaused(){}});assert.equal(await m.showRewarded(),true);
 action='dismiss';assert.equal(await m.showRewarded(),false);
 action='fail';assert.equal(await m.showRewarded(),false);assert.equal(shows,3);
 consent=false;const denied=new AdsManager();await denied.init({setAdPaused(){}});
 assert.equal(await denied.showRewarded(),false);assert.equal(shows,3);
 delete globalThis.window;
});
