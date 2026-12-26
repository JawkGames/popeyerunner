import { SUITS,CHEST,adsFor,skillAds } from './economy.js';
import { previewURL } from './artpack.js';
const img=(type,id,alt='')=>{const u=previewURL(type,id);return u?`<img alt="${alt}" src="${u}">`:'';};
export const coinHTML=n=>`<span class="money">${img('props','coin')}<b>${n.toLocaleString()}</b></span>`;
export function wardrobePanel(ui){
  const t=ui.t, e=ui.save.economy, items=SUITS.map((s,i)=>{
    const owned=e.owned(i), worn=i===e.suit, progress=e.watches(i);
    return `<article class="outfit ${worn?'worn':''}" style="--uniform:${s.color}">
      <div class="outfit-preview">${img('hero',i)}</div>
      ${owned?`<button class="btn ${worn?'ghost':'green'}" data-act="wear" data-arg="${i}" ${worn?'disabled':''}>${t(worn?'using':'wear')}</button>`:
        `<div class="shop-actions">${s.cost>=0?`<button class="btn gold" data-act="purchase" data-arg="${i}" ${e.coins<s.cost?'disabled':''}>${coinHTML(s.cost)}</button>`:''}
          <button class="btn ad" data-act="watchSuit" data-arg="${i}"><span>▶ ${t('watch')}</span><small>${progress}/${adsFor(s.cost)}</small></button></div>`}
    </article>`;
  }).join('');
  return `${ui._head(t('wardrobe'))}<div class="panel-wallet">${coinHTML(e.coins)}</div><div class="wardrobe-grid">${items}</div>`;
}
export function skillsPanel(ui,specs,icon){
  const t=ui.t,e=ui.save.economy,cards=specs.map(s=>{
    const rank=e.rank(s.id),c=e.rankCost(s),p=e.skillWatches(s.id);
    return `<div class="card skill-card"><img alt="" src="${icon(s.key)}"><div class="info"><b>${t('b.'+s.key+'.0')}</b>
      <p>${s.step} · ${rank}/${s.cost.length}</p><div class="rank-gems">${s.cost.map((_,i)=>`<i class="${i<rank?'on':''}"></i>`).join('')}</div></div>
      <div class="acts">${c===null?`<strong>${t('max')}</strong>`:`<button class="btn gold" data-act="buySkill" data-arg="${s.id}" ${e.coins<c?'disabled':''}>${coinHTML(c)}</button>
      <button class="btn ad" data-act="watchSkill" data-arg="${s.id}">▶ ${t('watch')} <small>${p}/${skillAds}</small></button>`}</div></div>`;
  }).join('');
  return `${ui._head(t('skills'))}<div class="panel-wallet">${coinHTML(e.coins)}</div><div class="cards">${cards}</div>`;
}
export function chestPanel(ui){
  const t=ui.t,e=ui.save.economy,d=e.chest();
  return `${ui._head(t('chest'))}<div class="panel-wallet">${coinHTML(e.coins)}</div><div class="chestbody">${img('props','chest')}<div class="stack">
    ${!d.free?`<button class="btn green" data-act="freeChest">${t('free')} · ${coinHTML(CHEST.free)}</button>`:`<span class="claimed">✓ ${t('free')}</span>`}
    ${d.ads<CHEST.ads?`<button class="btn ad" data-act="adChest">▶ ${t('watch')} · ${coinHTML(CHEST.ad)}</button><small>${CHEST.ads-d.ads} / ${CHEST.ads} · ${t('spinsLeft')}</small>`:`<span>${t('tomorrow')}</span>`}
  </div></div>`;
}
