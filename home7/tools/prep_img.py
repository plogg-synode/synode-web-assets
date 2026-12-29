#!/usr/bin/env python3
"""Prepare home7 images: webp files + base64 .webp.txt for jsDelivr. Run from home7/."""
import os, base64, numpy as np
from PIL import Image, ImageFilter, ImageOps
A='assets'; R='ref/img'; O='img'; os.makedirs(O,exist_ok=True)
def save(im,name,q=80,lossless=False):
    p=f'{O}/{name}.webp'
    im.save(p,'WEBP',quality=q,method=6,lossless=lossless)
    b=open(p,'rb').read(); open(p+'.txt','w').write(base64.b64encode(b).decode())
    print(f'{name:14s} {im.size} {len(b)//1024}KB')
def cutout_white(im, thr=244):
    im=im.convert('RGB'); a=np.asarray(im).astype(int); h,w,_=a.shape
    white=(a.min(axis=2)>=thr)
    # flood from borders through white pixels
    from collections import deque
    bg=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if white[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if white[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<w and white[ny,nx] and not bg[ny,nx]: bg[ny,nx]=True; q.append((ny,nx))
    alpha=Image.fromarray(np.where(bg,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    # keep soft near-white fringe semi transparent
    out=im.convert('RGBA'); out.putalpha(alpha); return out
# hero robot (B)
rb=cutout_white(Image.open(f'{A}/src-robot.webp')); rb=rb.resize((1000,1000),Image.LANCZOS); save(rb,'robot',82)
# worker photo
w=Image.open(f'{A}/src-worker.webp').convert('RGB'); w=w.resize((1120,int(1120*w.height/w.width)),Image.LANCZOS); save(w,'worker',78)
# coupling (film poster)
c=Image.open(f'{A}/src-coupling.jpg').convert('RGB'); save(c,'coupling',80)
# livingchy
l=Image.open(f'{A}/src-livingchy.avif').convert('RGB'); l=l.resize((1200,int(1200*l.height/l.width)),Image.LANCZOS); save(l,'livingchy',78)
# video frames (C teams) – crop UI chrome, keep product
def frame(src,box,name,size,hide=None,bright=1.0):
    from PIL import ImageDraw, ImageEnhance
    im=Image.open(src).convert('RGB').crop(box); im=im.resize(size,Image.LANCZOS)
    if hide:
        x0,y0,x1,y1=hide; c=im.getpixel((x0+4,y0-6)); ImageDraw.Draw(im).rectangle(hide,fill=c)
    if bright!=1.0: im=ImageEnhance.Brightness(im).enhance(bright)
    save(im,name,82)
frame(f'{A}/src-f60.png',(300,50,1050,590),'f-engine',(750,540))
frame(f'{A}/src-b97.5.png',(150,60,990,665),'f-assembly',(800,576))
frame(f'{A}/src-b103.png',(545,0,1156,440),'f-service',(800,576),hide=(536,292,780,372))
frame(f'{A}/src-b104.5.png',(300,216,960,691),'f-detail',(800,576),bright=1.25)
frame(f'{A}/src-f103.png',(330,40,1156,635),'f-buggy',(760,548))
frame(f'{A}/src-f31.png',(200,40,1050,652),'f-turbine',(780,562))
# home6 renders reused
import shutil
for n in ['utv-gold','grill-draw','cnc','ebike']:
    shutil.copy(f'{R}/{n}.webp',f'{O}/{n}.webp'); open(f'{O}/{n}.webp.txt','w').write(base64.b64encode(open(f'{O}/{n}.webp','rb').read()).decode())
# logos: grey, alpha
for n in ['mitsubishi','motrec','aeron','tiffin','bush','apc']:
    im=Image.open(f'{A}/logo-{n}.png').convert('RGBA'); a=np.asarray(im).astype(float)
    lum=(0.3*a[...,0]+0.59*a[...,1]+0.11*a[...,2])
    alpha=a[...,3]*(1-np.clip((lum-200)/55,0,1))  # drop white
    g=np.full(a.shape[:2],62.0)
    out=np.dstack([g,g+4,g+4,alpha]).astype('uint8'); im2=Image.fromarray(out,'RGBA')
    bb=im2.getbbox(); im2=im2.crop(bb); im2=im2.resize((int(im2.width*96/im2.height),96),Image.LANCZOS) if im2.height>96 else im2
    save(im2,'logo-'+n,90,lossless=True)
# poster for video dialog = coupling
