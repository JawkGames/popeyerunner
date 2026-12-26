#!/usr/bin/env python3
"""Build optimized runtime WebP atlases from the provided transparent PNG source sheets.
Pillow and NumPy only. No artwork generated here: preserves ImageGen shapes and
anti-aliased alpha; game uniform colors remap blue cloth, not skin or accessories.
python3 tools/pack-art.py (run from repo root).
"""
from PIL import Image
import numpy as np
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
SRC=ROOT/'tools/art-source'
OUT=ROOT/'assets/art'
SIZE=160
def frames(name,cols,rows):
 im=Image.open(SRC/(name+'-source.png')).convert('RGBA')
 assert im.width==cols*320 and im.height==rows*320
 return [im.crop((x*320,y*320,(x+1)*320,(y+1)*320)).resize((SIZE,SIZE),Image.Resampling.LANCZOS) for y in range(rows) for x in range(cols)]
hero=frames('sailor',4,3);pirates=frames('pirates',4,4);props=frames('props',4,3)
palettes=[None,(32,10,1.8),(119,160,1.05),(0,205,1.1),(56,179,1.13),(23,208,1.22),(190,174,.88),(37,200,1.32)]
def colorway(frame,p):
  if p is None:return frame
  hsv=np.array(frame.convert('RGB').convert('HSV')).astype(float)
  rgb=np.array(frame).astype(float)
  h,s,v=hsv[:,:,0],hsv[:,:,1],hsv[:,:,2]
  mask=(h>=132)&(h<=182)&(s>=42)&(rgb[:,:,3]>0)
  weight=np.clip((s-42)/25,0,1)*mask
  shift, sat, gain=p
  new=hsv.copy()
  new[:,:,0]=shift
  new[:,:,1]=np.clip(s*.65+sat*.35,0,255) if sat>20 else s*.12+sat
  new[:,:,2]=np.clip(v*gain+(34 if sat<=20 else 0),0,255)
  changed=np.array(Image.fromarray(new.astype('uint8'),'HSV').convert('RGB')).astype(float)
  rgb[:,:,:3]=rgb[:,:,:3]*(1-weight[:,:,None])+changed*weight[:,:,None]
  return Image.fromarray(rgb.astype('uint8'),'RGBA')

s=Image.new('RGBA',(SIZE*12,SIZE*len(palettes)),(0,0,0,0))
for y,p in enumerate(palettes):
 for x,im in enumerate(hero): s.alpha_composite(colorway(im,p),(x*SIZE,y*SIZE))
s.save(OUT/'sailor.webp','WEBP',quality=91,method=6)
# High-resolution idle/flex previews keep the landscape menu sharp on retina screens.
source=Image.open(SRC/'sailor-source.png').convert('RGBA')
hi=[source.crop((0,0,320,320)), source.crop((3*320,2*320,4*320,3*320))]
preview=Image.new('RGBA',(4*320,4*320),(0,0,0,0))
for look,p in enumerate(palettes):
 for i,im in enumerate(hi):
  k=look*2+i;preview.alpha_composite(colorway(im,p),((k%4)*320,(k//4)*320))
preview.save(OUT/'sailor-menu.webp','WEBP',quality=92,method=6)

for name,frames,cols in [('pirates',pirates,4),('props',props,4)]:
 atlas=Image.new('RGBA',(cols*SIZE,((len(frames)+cols-1)//cols)*SIZE),(0,0,0,0))
 for i,im in enumerate(frames):atlas.alpha_composite(im,((i%cols)*SIZE,(i//cols)*SIZE))
 atlas.save(OUT/(name+'.webp'),'WEBP',quality=92,method=6)

for name in ['sailor','pirates','props']:
 im=Image.open(OUT/(name+'.webp')).convert('RGBA');a=np.array(im)[:,:,3];assert (a==0).mean()>.30
 for y in range(0,im.height,SIZE):
  for x in range(0,im.width,SIZE): assert a[y,x]==0 and a[y+SIZE-1,x+SIZE-1]==0
 print(name,im.size,'alpha zero',round((a==0).mean()*100,2))
