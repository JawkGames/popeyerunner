// Shared Jawk-style wardrobe and permanent skills. Pure state for regression tests.
export const SUITS = [
  {id:'sailor',cost:0, color:'#2358ab'},
  {id:'captain',cost:350,color:'#e8eaf1'},
  {id:'deck',cost:550,color:'#159b9a'},
  {id:'fisher',cost:800,color:'#d84b42'},
  {id:'spinach',cost:1000,color:'#63bc4a'},
  {id:'engineer',cost:1300,color:'#e18838'},
  {id:'night',cost:1700,color:'#7a4fb7'},
  {id:'admiral',cost:-5,color:'#e8bb35'},
];
export const CHEST = {free:80, ad:100, ads:6};
export const adsFor = cost => cost<0 ? -cost : Math.max(2,Math.min(5,Math.ceil(cost/350)));
export const skillAds = 3;
const clean = (v,max=1e9) => Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const today = (d=new Date()) => [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
export function economyState(old={},unlocked=1){
  old=old&&typeof old==='object'?old:{};
  const owned=[0,...(Array.isArray(old.owned)?old.owned:[])].map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<SUITS.length);
  const s={coins: old.coins===undefined?Math.min(1200,Math.max(0,clean(unlocked)-1)*25):clean(old.coins),
    suit:owned.includes(Number(old.suit))?Number(old.suit):0,
    owned:[...new Set(owned)], watches:{}, skills:{}, skillWatches:{}, chest:{day:'',free:false,ads:0}};
  for(const [k,v] of Object.entries(old.watches||{})) if(SUITS[k])s.watches[k]=clean(v,adsFor(SUITS[k].cost));
  for(const [k,v] of Object.entries(old.skills||{}))s.skills[k]=clean(v,3);
  for(const [k,v] of Object.entries(old.skillWatches||{}))s.skillWatches[k]=clean(v,skillAds-1);
  if(old.chest&&typeof old.chest.day==='string') s.chest={day:old.chest.day,free:old.chest.free===true,ads:clean(old.chest.ads,CHEST.ads)};
  return s;
}
export class Economy {
  constructor(data,flush){this.data=data;this.changed=flush;}
  get coins(){return this.data.coins;}
  get suit(){return this.data.suit;}
  owned(i){return this.data.owned.includes(i);}
  watches(i){return this.data.watches[i]||0;}
  rank(id){return this.data.skills[id]||0;}
  skillWatches(id){return this.data.skillWatches[id]||0;}
  earn(coins){const c=clean(coins); if(c){this.data.coins=clean(this.coins+c);this.changed();}return c;}
  buy(i){const s=SUITS[i];if(!s||this.owned(i)||s.cost<0||this.coins<s.cost)return false;
    this.data.coins-=s.cost;this.data.owned.push(i);this.data.suit=i;this.changed();return true;}
  wear(i){if(!this.owned(i))return false;this.data.suit=i;this.changed();return true;}
  watch(i,earned){const s=SUITS[i];if(!earned||!s||this.owned(i))return false;
    const n=Math.min(adsFor(s.cost),this.watches(i)+1);this.data.watches[i]=n;
    if(n>=adsFor(s.cost)){this.data.owned.push(i);this.data.suit=i;}this.changed();return true;}
  rankCost(spec){return spec.cost[this.rank(spec.id)]??null;}
  upgrade(spec){const c=this.rankCost(spec);if(c===null||this.coins<c)return false;
    this.data.coins-=c;this.data.skills[spec.id]=this.rank(spec.id)+1;
    // Earned ad progress is never destroyed by an alternative coin purchase.
    if(this.rankCost(spec)===null)this.data.skillWatches[spec.id]=0;
    this.changed();return true;}
  watchSkill(spec,earned){if(!earned||this.rankCost(spec)===null)return false;
    const n=this.skillWatches(spec.id)+1;
    if(n>=skillAds){this.data.skills[spec.id]=this.rank(spec.id)+1;this.data.skillWatches[spec.id]=0;}
    else this.data.skillWatches[spec.id]=n;
    this.changed();return true;}
  chest(d=new Date()){const key=today(d);if(this.data.chest.day!==key){this.data.chest={day:key,free:false,ads:0};this.changed();}
    return this.data.chest;}
  claimFree(d){const s=this.chest(d);if(s.free)return false;s.free=true;this.earn(CHEST.free);return true;}
  claimAd(earned,d){if(!earned)return false;const s=this.chest(d);if(s.ads>=CHEST.ads)return false;s.ads++;this.earn(CHEST.ad);return true;}
}
