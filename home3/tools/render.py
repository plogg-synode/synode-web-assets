# usage: render.py vehicle.bin out.png yaw pitch [hide=a,b] [style=shaded|drawing]
import sys,json,struct,subprocess,numpy as np
from PIL import Image
PAL=json.load(open('/tmp/tools/pal.json'))
args=dict(a.split('=',1) for a in sys.argv[5:] if '=' in a)
d=open(sys.argv[1],'rb').read(); ml=struct.unpack('<I',d[4:8])[0]; meta=json.loads(d[8:8+ml]); B=d[8+ml:]
yaw=float(sys.argv[3]); pitch=float(sys.argv[4]); hide=args.get('hide','').split(','); style=args.get('style','shaded'); exT=float(args.get('ex','0'))
W,H,SS=int(args.get('w',1400)),int(args.get('h',820)),2
SHIFT=float(args.get('shift','0'));FIT=float(args.get('fit','0.9'))
PAL.update(meta.get('mats',{}))
mn=np.array(meta['min']); ex=np.array(meta['ext']); cen=mn+ex/2; R=np.linalg.norm(ex)/2
fov=0.62; dist=R*FIT/np.sin(fov/2)/min(1,W/H*0.95)
eye=cen+dist*np.array([np.sin(yaw)*np.cos(pitch),np.sin(pitch),np.cos(yaw)*np.cos(pitch)])
z=(eye-cen)/np.linalg.norm(eye-cen); x=np.cross([0,1,0],z); x/=np.linalg.norm(x); y=np.cross(z,x)
f=1/np.tan(fov/2)
def proj(P):
    r=P-eye; cx=r@x; cy=r@y; cz=-(r@z)
    return np.c_[((cx/cz*f/(W/H)+SHIFT)*0.5+0.5)*W*SS,(1-(cy/cz*f*0.5+0.5))*H*SS,cz]
L1=np.array([-.45,.85,.55]);L1/=np.linalg.norm(L1);L2=np.array([.75,.35,-.35]);L2/=np.linalg.norm(L2);L3=np.array([.2,.25,1.]);L3/=np.linalg.norm(L3)
tris=[];lines=[]
for p in meta['parts']:
    if p['id'] in hide: continue
    off=np.array(p['ex'])*exT
    for g in p['geos']:
        P=np.frombuffer(B,np.uint16,g['nv']*3,g['p']).reshape(-1,3)/65535*ex+mn+off
        N=np.frombuffer(B,np.int8,g['nv']*3,g['n']).reshape(-1,3)/127.0
        it=np.uint16 if g['b']==2 else np.uint32
        I=np.frombuffer(B,it,g['ni'],g['i']).reshape(-1,3).astype(int); E=np.frombuffer(B,it,g['ne'],g['e']).reshape(-1,2).astype(int)
        m=PAL[g['m']]; c=np.array(m['c']); a=m.get('a',1.0); met=m.get('m',0); 
        n=N[I].mean(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
        V=P[I]; vd=eye-V.mean(1); vd/=np.linalg.norm(vd,axis=1,keepdims=True)
        n=np.where((np.einsum('ij,ij->i',n,vd)<0)[:,None],-n,n)
        hemi=.5+.5*n[:,1]; amb=(0.74+0.26*hemi)*0.5
        dif=amb+np.clip(n@L1,0,1)*.5+np.clip(n@L2,0,1)*.16+np.clip(n@L3,0,1)*.14
        h=L1[None,:]+vd; h/=np.linalg.norm(h,axis=1,keepdims=True); sp=np.clip(np.einsum('ij,ij->i',n,h),0,1)**(90-76*m.get('r',0.5))
        col=c[None,:]*dif[:,None]*(1-met*.4)+sp[:,None]*(0.22+0.33*met)
        if style=='drawing': col=col*0+1.0
        S=proj(V.reshape(-1,3)).reshape(-1,3,3)
        tris.append(np.c_[S.reshape(-1,9),col,np.full(len(I),a)])
        if len(E):
            Q=proj(P[E].reshape(-1,3)).reshape(-1,6)
            lc=[0.055,0.1,0.105] if style=='shaded' else [0.055,0.5,0.43]
            lines.append(np.c_[Q,np.tile(lc,(len(E),1)),np.full(len(E),0.42 if style=='shaded' else 0.8)])
T=np.concatenate(tris).astype(np.float32); Lw=np.concatenate(lines).astype(np.float32) if lines else np.zeros((0,10),np.float32)
with open('/tmp/w/r.bin','wb') as fo: fo.write(struct.pack('<ii',len(T),len(Lw))); fo.write(T.tobytes()); fo.write(Lw.tobytes())
subprocess.run(['/tmp/tools/rast','/tmp/w/r.bin','/tmp/w/r.ppm',str(W*SS),str(H*SS),'/tmp/w/r.pgm'],check=True)
rgb=Image.open('/tmp/w/r.ppm').resize((W,H),Image.LANCZOS); al=Image.open('/tmp/w/r.pgm').resize((W,H),Image.LANCZOS)
rgb.putalpha(al)
if sys.argv[2].endswith('.webp'): rgb.save(sys.argv[2],'WEBP',quality=int(args.get('q','80')),method=6)
else: rgb.save(sys.argv[2])
print('ok')
