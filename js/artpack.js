// Runtime atlas from generated source sheets. DrawImage only, no raster
// reconstruction. All game directions and fallback drawing remain available.
const CELL=160;
const assets={};
export const PROP={can:0,goldCan:1,leaf:2,coin:3,chest:4,shield:5,crate:6,steel:7,burger:8,apple:9,fish:10,diamond:11};
const load = (key,path) => new Promise(resolve=>{
  const im=new Image(); im.onload=()=>{assets[key]=im;resolve(true);};im.onerror=()=>resolve(false);
  im.src=new URL('../assets/art/'+path,import.meta.url).href;
});
export async function loadArt(){return Promise.all([load('hero','sailor.webp'),load('menuHero','sailor-menu.webp'),load('pirates','pirates.webp'),load('props','props.webp'),load('harbor','harbor.webp')]);}
let suit=0;
export const setSuit = i => {suit=Number.isInteger(i)?Math.min(7,Math.max(0,i)):0;};
export const getSuit=()=>suit;
const poseIndex={stand:[0],run:[1,3,2,3],climb:[4,5],rope:[6,7],fall:[8],dig:[0,9,9,0],die:[10,10,8],win:[11,0],trapped:[10]};
const pickPose=(pose,frame)=>{const seq=poseIndex[pose]||poseIndex.stand;return seq[Math.floor(frame)%seq.length];};
function paint(ctx,img,col,row,x,y,w,h=w,flip=false,cell=CELL){
  if(!img)return false;
  ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
  ctx.drawImage(img,col*cell,row*cell,cell,cell,-w/2,-h/2,w,h);ctx.restore();return true;
}
export function heroFrame(ctx,pose,frame,x,y,w,h=w,flip=false,look=suit){
  return paint(ctx,assets.hero,pickPose(pose,frame),look,x,y,w,h,flip);
}
export function foeFrame(ctx,variant,pose,frame,x,y,w,h=w,flip=false){
  const i=['trapped','scared','climb','rope','fall'].includes(pose)?3:pose==='stand'?0:1+(Math.floor(frame)%2);
  return paint(ctx,assets.pirates,i,variant%4,x,y,w,h,flip);
}
export function propFrame(ctx,name,x,y,w,h=w){
  const i=PROP[name];return i===undefined?false:paint(ctx,assets.props,i%4,Math.floor(i/4),x,y,w,h);
}
const urls=new Map();
export function previewURL(type,id=0) {
  const key=type+':'+id, img=type==='hero'?assets.hero:type==='pirates'?assets.pirates:assets.props;
  if(!img)return '';
  if(urls.has(key))return urls.get(key);
  const c=document.createElement('canvas');c.width=CELL;c.height=CELL;const cx=c.getContext('2d');
  if(type==='hero')paint(cx,img,0,id,CELL/2,CELL/2,CELL);
  else if(type==='pirates')paint(cx,img,0,id,CELL/2,CELL/2,CELL);
  else {const i=PROP[id];if(i===undefined)return '';paint(cx,img,i%4,Math.floor(i/4),CELL/2,CELL/2,CELL);}
  const u=c.toDataURL();urls.set(key,u);return u;
}
export function harborScene(ctx,w,h) {
  const img=assets.harbor;if(!img)return false;
  const scale=Math.max(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;
  ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);return true;
}
export function menuScene(ctx,w,h,t=0,name='',loading=false){
  if(!harborScene(ctx,w,h))return false;
  const portrait=h>w, size=Math.min(h*.65,w*.42), y=h*.84-size*.5;
  const bob=Math.sin(t*2.4)*size*.012;
  const flex=!loading&&Math.floor(t/2)%4===3, k=suit*2+(flex?1:0);
  if(!paint(ctx,assets.menuHero,k%4,Math.floor(k/4),w*(portrait?.25:.235),y+bob,size,size,false,320))heroFrame(ctx,flex?'win':'stand',0,w*(portrait?.25:.235),y+bob,size,size);
  const f=Math.floor(t*3)%2, enemySize=size*.72;
  foeFrame(ctx,1,'run',f,w*.81,h*.88-enemySize*.5+bob,enemySize,enemySize,true);
  if(!portrait)foeFrame(ctx,2,'stand',0,w*.925,h*.89-enemySize*.39,enemySize*.78,enemySize*.78,true);
  if(loading){
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    const fs=Math.min(w*.12,h*.19);ctx.font=`900 ${fs}px Lilita, system-ui,sans-serif`;
    ctx.strokeStyle='#102b4b';ctx.lineWidth=fs*.16;ctx.strokeText('POPEYE',w/2,h*.2);ctx.fillStyle='#fff8e0';ctx.fillText('POPEYE',w/2,h*.2);
    ctx.font=`900 ${fs*.78}px Lilita, system-ui,sans-serif`;ctx.strokeText(name,w/2,h*.2+fs*.8);ctx.fillStyle='#ffcd35';ctx.fillText(name,w/2,h*.2+fs*.8);ctx.restore();
  }
  return true;
}
