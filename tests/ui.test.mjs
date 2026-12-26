import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {UI} from '../js/ui.js';import {Localization} from '../js/i18n.js';import {LANG_CODES} from '../js/lang/index.js';import {Economy,economyState} from '../js/economy.js';
test('16 language labels, unlimited pagination, and economy panels exist without browser gameplay',async()=>{
 globalThis.document={documentElement:{},body:{classList:{toggle(){}}}};
 const loc=new Localization('tr');const economy=new Economy(economyState({},500),()=>{});
 const save={unlocked:500,economy,settings:{lang:'tr'}},ui=new UI({save,audio:{},loc,input:{}});
 for(const lang of LANG_CODES){
   assert.ok(await loc.setLanguage(lang));
   for(const key of ['wardrobe','skills','chest','watch','free','buy','wear','retry','startPlay','tip6','sound.0','sound.1','sound.2'])assert.notEqual(loc.t(key),key,lang+' '+key);
 }
 ui.levelPage=Math.floor((500-1)/6/4);
 const panel=ui._levels();assert.match(panel,/data-act="level" data-arg="500"/);assert.doesNotMatch(panel,/\/36|\/48/);
 assert.match(ui._wardrobe(),/data-act="watchSuit"/);assert.match(ui._wardrobe(),/data-act="purchase"/);
 assert.match(ui._chest(),/data-act="freeChest"/);assert.match(ui._chest(),/data-act="adChest"/);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const id of ['btnWardrobe','btnSkills','btnChest','btnSoundMenu','btnLang','btnLangHud','menuWallet','hudWallet'])assert.ok(html.includes('id="'+id+'"'));
 delete globalThis.document;
});
