// Native earned-reward event is the only way to grant a real AdMob reward.
// Dismissal/failed show/cancel do not count; the web overlay is clearly a test.
import {AD_CONFIG} from './config.js';
import {platform} from './platform.js';
const KINDS={
  interstitial:{prepare:'prepareInterstitial',show:'showInterstitial',id:'interstitialId',dismissed:'interstitialAdDismissed',failed:'interstitialAdFailedToShow',reward:false,secs:1.4},
  rewarded:{prepare:'prepareRewardVideoAd',show:'showRewardVideoAd',id:'rewardedId',dismissed:'onRewardedVideoAdDismissed',failed:'onRewardedVideoAdFailedToShow',earned:'onRewardedVideoAdReward',reward:true,secs:2.6},
  rewardedInterstitial:{prepare:'prepareRewardInterstitialAd',show:'showRewardInterstitialAd',id:'rewardedInterstitialId',dismissed:'onRewardedInterstitialAdDismissed',failed:'onRewardedInterstitialAdFailedToShow',earned:'onRewardedInterstitialAdReward',reward:true,secs:1.6},
};
export class AdsManager {
  constructor(){
    this.initialized=false;this.consentAllowed=false;this.ready={};this.preparing={};this.pending=null;
    this.busy=false;this.lastInterstitialAt=0;this.lastRewardAt=-Infinity;this.audio=null;
  }
  _plugin(){return window.Capacitor?.Plugins?.AdMob||window.capacitorAdMob?.AdMob||window.capacitorStripe?.AdMob||null;}
  async init(audio){
    if(this.initialized||this.initPromise)return this.initPromise;
    this.audio=audio||this.audio;this.lastInterstitialAt=performance.now();
    if(!platform.isNativeApp()){this.initialized=true;return;}
    const ad=this._plugin();if(!ad)return;
    this.initPromise=(async()=>{
      try{
        let info=await ad.requestConsentInfo();
        if(info?.isConsentFormAvailable&&info?.status==='REQUIRED')info=await ad.showConsentForm();
        this.consentAllowed=info?.canRequestAds===true;
        if(!this.consentAllowed)return;
        await ad.initialize({initializeForTesting:AD_CONFIG.isTestMode});
        for(const [kind,k] of Object.entries(KINDS)){
          await ad.addListener(k.dismissed,()=>this._finish(kind,true));
          await ad.addListener(k.failed,()=>this._finish(kind,false));
          if(k.earned)await ad.addListener(k.earned,()=>{if(this.pending?.kind===kind)this.pending.earned=true;});
        }
        this.initialized=true;
        for(const kind of Object.keys(KINDS))this._prepare(kind);
      }catch(e){this.consentAllowed=false;console.warn('[ads] unavailable',e);}
    })().finally(()=>{this.initPromise=null;});
    return this.initPromise;
  }
  async privacy(){
    if(!platform.isNativeApp())return;
    const ad=this._plugin();if(!ad)return;
    try{await ad.showPrivacyOptionsForm();const info=await ad.requestConsentInfo();this.consentAllowed=info?.canRequestAds===true;
      if(this.consentAllowed&&!this.initialized)await this.init(this.audio);
      else if(this.consentAllowed)for(const k of Object.keys(KINDS))this._prepare(k);
    }catch{}
  }
  async _prepare(kind){
    if(!this.initialized||!this.consentAllowed)return false;
    if(this.preparing[kind])return this.preparing[kind];
    const ad=this._plugin(),k=KINDS[kind];if(!ad||!AD_CONFIG[k.id])return false;
    this.preparing[kind]=(async()=>{
      try{await ad[k.prepare]({adId:AD_CONFIG[k.id],isTesting:AD_CONFIG.isTestMode,npa:true});return this.ready[kind]=true;}
      catch{return this.ready[kind]=false;}
    })().finally(()=>{this.preparing[kind]=null;});
    return this.preparing[kind];
  }
  _finish(kind,dismissed){
    const p=this.pending;if(!p||p.kind!==kind)return;
    this.pending=null;clearTimeout(p.timer);
    p.resolve(Boolean(dismissed&&(!KINDS[kind].reward||p.earned)));
  }
  _simulate(kind){
    return new Promise(resolve=>{
      const el=document.createElement('div');el.className='sim-ad';
      const rewarded=KINDS[kind].reward;
      el.innerHTML=`<div class="sim-ad-box"><small>WEB TEST · NO REAL ADS</small><strong>${rewarded?'REWARD PREVIEW':'INTERSTITIAL PREVIEW'}</strong><div class="sim-ad-bar"><i></i></div><button type="button">×</button></div>`;
      document.body.appendChild(el);let closed=false;
      const end=ok=>{if(closed)return;closed=true;clearTimeout(timer);el.remove();resolve(ok);};
      el.querySelector('button').addEventListener('click',()=>end(false));
      const bar=el.querySelector('i');bar.style.transition=`width ${KINDS[kind].secs}s linear`;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.width='100%'}));
      const timer=setTimeout(()=>end(true),KINDS[kind].secs*1000+120);
    });
  }
  async _show(kind){
    if(this.busy)return false;this.busy=true;this.audio?.setAdPaused?.(true);
    let ok=false;
    try{
      if(!platform.isNativeApp())ok=await this._simulate(kind);
      else{
        if(!this.initialized)await this.init(this.audio);
        if(!this.initialized||!this.consentAllowed)return false;
        if(!this.ready[kind]&&!await this._prepare(kind))return false;
        this.ready[kind]=false;
        const ad=this._plugin();
        ok=await new Promise(resolve=>{
          const p={kind,earned:false,resolve,timer:null};this.pending=p;
          p.timer=setTimeout(()=>this._finish(kind,false),180000);
          // Promise resolution is NOT an earned reward; wait for SDK events.
          try{Promise.resolve(ad[KINDS[kind].show]()).catch(()=>this._finish(kind,false));}catch{this._finish(kind,false);}
        });
      }
    }catch{ok=false;}finally{
      this.busy=false;this.audio?.setAdPaused?.(false);
      if(platform.isNativeApp())this._prepare(kind);
    }
    if(ok&&KINDS[kind].reward)this.lastRewardAt=performance.now();
    return ok;
  }
  async maybeInterstitial(cleared=0){
    if(cleared<=AD_CONFIG.freeStages)return false;
    const now=performance.now();
    if(now-this.lastInterstitialAt<AD_CONFIG.interstitialCooldown*1000||now-this.lastRewardAt<AD_CONFIG.afterRewardQuiet*1000)return false;
    const ok=await this._show('interstitial');if(ok)this.lastInterstitialAt=performance.now();return ok;
  }
  showRewarded(){return this._show('rewarded');}
  showRewardedInterstitial(){return this._show('rewardedInterstitial');}
}
export const ads=new AdsManager();
