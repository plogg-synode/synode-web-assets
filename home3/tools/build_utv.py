"""UTV (OBJ, z-up, +y forward, mm/4 units) + engine.glb layer -> SYNV. usage: build_utv.py out.bin budget_scale"""
import sys,json,struct,collections,gzip,numpy as np
sys.path.insert(0,'/tmp/tools'); import glbload, meshops
OUT=sys.argv[1]; SB=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
d=np.load('/tmp/w/src/utv.npz'); V=d['V']; names=json.load(open('/tmp/w/src/utv.npz.json'))
def base(g): return g.replace('_pivot','')
L=lambda s:set(s.split())
P_={}
P_['wheels']=L('Cylinder231 Cylinder453 Cylinder232 Cylinder233 InsertJam001 InsertJam004 InsertJam002 InsertJam003')
P_['brakes']=L('brake_disk_front003 brake_disk_front007 brake_disk_front005 brake_disk_front006 disk_abs_front001 disk_abs_front005 disk_abs_front003 disk_abs_front004 bolt_front_wheel003 bolt_front_wheel007 bolt_front_wheel005 bolt_front_wheel006 brake_caliper_front002 brake_caliper_front006 brake_caliper_front004 brake_caliper_front005')
P_['susp']=L('Cylinder237 Cylinder238 Object033 Cylinder243 Object046 Object040 shock_absorber_rear004 Object036 Object045 Box001 Object039 Object041 Object047 Object048 Object049 shock_absorber_rear005 Object050 Object051 Box002 Object052 Object487 Object488 Object489 Object490 Object053 Plane003 Object056 Object061 Object059 Object054 Object058 Object038 Object060 Object063 Plane004 Object064 Object065 Object066 Object067 Object068 Object069 Object070 Plane077 Plane078 Plane079 Plane080 Object485 Object486 Object062')
P_['frame']=L('Object029 Object484 Object493 Box846 Plane081 Plane086 Plane087')
P_['bed']=L('Box274 Object448 Box275 Plane063 Plane064 Object480 Object481 Object482 Object483 Obj054 Obj055')
P_['body']=L('Plane059 Plane060 Plane062 Object447 Plane071 Plane073 Object477 Plane072 Object443')
P_['hood']=L('Object446')
P_['front']=L('Object444 Object445 Plane061 Line037 Shape004 Rectangle001 Plane065 Box276 Plane068 Plane069 Object461 Object464 Plane066 Plane070 Object462 Object463 Object491 Object492')
P_['cage']=L('Line038 Line039 Cylinder454 Hex_Rnd001 Hex_Rnd002 Box277 Box278 Box282 Line040')
P_['interior']=L('Object450 Object453 Obj053 Box281 Tube001 Plane075 Plane076 Object478 Object479 Box838 Box839 Box840 Box841 Box842 Box843 Box844 Box845 Object494 Object465 Object466 Object467 Object468 Object469 Object470 Object471 Object472 Object473 Object474 Object475 Object476 Phps_Hex001 Phps_Hex002 Box279 Box280')
P_['engine']=L('Object454 Object455 Object456 Object457 Object458 Obj056 Line041 Box283 Box284 Box285 Box286 Rectangle002 Object436')
DROP=L('Torus001 Torus016 Torus002 Torus003 engine011 steel_black001 chrome_engine003 engine_005 Line034 Line035 filtr001 Line036 engine010 engine_black001 carter002 engine_004 starter001 spark001 bolt_engine007 Box273 Cylinder452 Object437 Object438 Object439 Object440 Object441 Object442 Plane088')
FLANGE=lambda b:b.startswith('Flange_Cap')
part_of={}
for k,v in P_.items():
    for n in v: part_of[n]=k
OM={'Main':'vpaint','Metal':'vblack','Metal2':'vmetal','IN':'vint','IN2':'vdark','Rubb':'vrubber','Crome':'vchrome','Crome2':'vchrome','Glass':'vlens','Rear':'vtail','BB':'vdark','_55':None}
# frame: OBJ (x right, y fwd, z up) -> engine (x fwd, y up, z right); length 3.2
TP=np.concatenate([d['t%d'%i].reshape(-1) for i,g,m,n in names if base(g) not in DROP]); U=V[np.unique(TP)]
mn,mx=U.min(0),U.max(0); S=3.2/(mx[1]-mn[1]); cx=(mn[0]+mx[0])/2; cy=(mn[1]+mx[1])/2; fz=106.7-81.4  # tire contact patch
def xf(P): return np.c_[(P[:,1]-cy)*S,(P[:,2]-fz)*S,(P[:,0]-cx)*S]
buckets=collections.OrderedDict()
def add(part,mat,P,I):
    if mat is None or len(I)==0: return
    b=buckets.setdefault((part,mat),[[],[],0]); b[0].append(P); b[1].append(I+b[2]); b[2]+=len(P)
unm=[]
for i,g,m,n in names:
    b=base(g)
    if b in DROP: continue
    part='wheels' if FLANGE(b) else part_of.get(b)
    if part is None: unm.append(b); continue
    mat=OM.get(m,'vdark')
    if mat=='vrubber' and part=='wheels': mat='vtire'
    if part=='cage' and mat=='vblack': mat='vgloss'
    if part=='susp' and mat=='vblack': mat='vdark'
    T=d['t%d'%i]; u,inv=np.unique(T.reshape(-1),return_inverse=True)
    add(part,mat,xf(V[u]),inv.reshape(-1,3))
if unm: print('UNMAPPED',unm)
# ---- procedural tires (clean silhouette instead of decimated 228k-tri tread scans)
def tire(cx_,cy_,cz_,N=16,M=2,dep=5.5):
    hw=35.6
    def prof(lugL,lugR):
        L=79.8 if lugL else 75.2; R=79.8 if lugR else 75.2
        sL=78.6 if lugL else 76.0; sR=78.6 if lugR else 76.0
        return [(-30,42),(-34,48),(-35.6,58),(-35.4,68),(-34.2,73.5),(-31,sL),(-27,L),(-5,L+(1.6 if lugL else 0)),(-3,75.2),(3,75.2),
                (5,R+(1.6 if lugR else 0)),(27,R),(31,sR),(34.2,73.5),(35.4,68),(35.6,58),(34,48),(30,42)]
    cols=[]
    for k in range(N):
        for h in range(2):
            lugL=(h==0); t0=(k+h*0.5)/N
            for m in range(M+1): cols.append((2*np.pi*(t0+m*0.5/(N*M)),prof(lugL,not lugL)))
    P=[];I=[]; npf=len(cols[0][1])
    for a,pr in cols:
        for dx,r in pr: P.append((cx_+dx,cy_+r*np.cos(a),cz_+r*np.sin(a)))
    nc=len(cols)
    for c in range(nc):
        c2=(c+1)%nc
        for j in range(npf):
            j2=(j+1)%npf
            a,b,cc,dd=c*npf+j,c2*npf+j,c2*npf+j2,c*npf+j2
            I+= [(a,b,cc),(a,cc,dd)]
    P=np.array(P); I=np.array(I)
    # orient outward from the core circle (r=62 in the mid plane)
    V3=P[I]; ce=V3.mean(1); n=np.cross(V3[:,1]-V3[:,0],V3[:,2]-V3[:,0])
    ry=ce[:,1]-cy_; rz=ce[:,2]-cz_; rr=np.hypot(ry,rz)+1e-9
    core=np.c_[np.full(len(ce),cx_),cy_+ry/rr*62,cz_+rz/rr*62]
    flip=np.einsum('ij,ij->i',n,ce-core)<0; I[flip]=I[flip][:,[0,2,1]]
    return P,I
for (tx,ty) in ((-255.5,331.0),(94.4,331.0),(-255.5,-197.0),(94.4,-197.0)):
    TP_,TI_=tire(tx,ty,106.7); add('wheels','vtire',xf(TP_),TI_)

# ---- engine.glb layer
EM={'Chrome':'vchrome','Chrome.001':'vchrome','Opaque(178,0,0)':'vpaint','Opaque(177,25,25)':'vpaint','Opaque(203,154,59)':'vamber','Opaque(255,255,168)':'vlight'}
def emat(name):
    if name in EM: return EM[name]
    try: r,g,b=[int(x) for x in name[7:-1].split(',')]
    except Exception: return 'vdark'
    l=(r+g+b)/3
    return 'vlight' if l>215 else 'vmetal' if l>115 else 'vdark' if l>45 else 'vgloss'
j,pr=glbload.load('/sessions/busy-awesome-pascal6e2157/mnt/uploads/engine.glb')
keep=[]
for p in pr:
    if any(s in p['path'] for s in ('Body1202','Body1477')): continue
    P=p['pos']; I=p['idx']
    if p['name']=='Body1168':
        c=P[I].mean(1); I=I[c[:,2]>-0.22]
    keep.append((emat(p['mat']),P,I))
EP=np.concatenate([P[np.unique(I)] for _,P,I in keep]); emn,emx=EP.min(0),EP.max(0)
# glb (x,y up,z front) -> OBJ (X=x, Y=-z, Z=y): engine front faces the rear of the vehicle
BAY_C=np.array([-80.0,-112.0]); BAY_Z0=88.0; LEN=150.0
es=LEN/(emx[2]-emn[2])
for mat,P,I in keep:
    Q=np.c_[(P[:,0]-(emn[0]+emx[0])/2)*es+BAY_C[0], -(P[:,2]-(emn[2]+emx[2])/2)*es+BAY_C[1], (P[:,1]-emn[1])*es+BAY_Z0]
    u,inv=np.unique(I.reshape(-1),return_inverse=True)
    add('engine',mat,xf(Q[u]),inv.reshape(-1,3))
print('engine dims (OBJ units)',np.round((emx-emn)*es,1),'scale u/m',round(es,1))
# ---- budgets (triangles, hi)
BUD={'body':9000,'hood':1800,'front':6000,'cage':4200,'bed':7000,'frame':4500,'wheels':3600,'brakes':3200,'susp':9000,'interior':8000,'engine':26000}
MATW={('wheels','vtire'):0.0001,('wheels','vblack'):2.2}
geos=collections.OrderedDict(); tot=0; totE=0
for part in BUD:
    ks=[k for k in buckets if k[0]==part]
    w={k:(sum(len(i) for i in buckets[k][1])**0.7)*MATW.get(k,1) for k in ks}; W=sum(w.values())
    for k in ks:
        Ps,Is,_=buckets[k]; P=np.concatenate(Ps); I=np.concatenate(Is); P,I=meshops.weld(P,I,2e-5)
        if len(I)==0: continue
        tgt=max(min(len(I),60),int(BUD[part]*SB*w[k]/W))
        if k==('wheels','vtire'): tgt=len(I)
        eps=0.0015
        while len(I)>4*tgt and eps<0.03 and k!=('wheels','vtire'): P,I=meshops.weld(P,I,eps); eps*=1.5
        lock=0 if part in ('wheels','brakes','susp','engine','interior','frame') else 1
        P2,I2=meshops.decimate(P,I,tgt,lock) if tgt<len(I) else (P,I)
        if len(I2)==0: continue
        mat=k[1]; noedge=mat in ('vtire','vint','vlens','vglass','vamber','vlight','vtail') or part=='interior'
        NP,NN,NO,NI,E=meshops.shade(P2,I2,edges=not noedge,ecrease=(55 if part in ('wheels','brakes','susp','engine','frame','cage') else 40))
        geos[k]=(NP,NN,NO,NI,E); tot+=len(NI); totE+=len(E)
        print(f'{part:9s} {mat:8s} {len(np.concatenate(Is)):8d} -> {len(NI):6d} e={len(E):5d}')
print('TOTAL tris',tot,'edges',totE)
allP=np.concatenate([g[0] for g in geos.values()]); bmin,bmax=allP.min(0),allP.max(0); print('bounds',bmin.round(3),bmax.round(3))
def pc(part,filt=None):
    P=np.concatenate([g[0] for k,g in geos.items() if k[0]==part])
    if filt is not None: P=P[filt(P)]
    return ((P.min(0)+P.max(0))/2).round(3).tolist()
near=lambda P:P[:,2]>0   # right (+z) side faces the default camera (yaw 0.75-0.95)
ANCH={'body':pc('body',lambda P:(P[:,2]>0.2)),'hood':pc('hood'),'front':pc('front',near),'cage':pc('cage',lambda P:(P[:,1]>1.75)&near(P)),
 'bed':pc('bed',near),'frame':pc('frame',near),'wheels':pc('wheels',lambda P:(P[:,0]>0)&near(P)),'brakes':pc('brakes',lambda P:(P[:,0]>0)&near(P)),
 'susp':pc('susp',lambda P:(P[:,0]>0)&near(P)),'interior':pc('interior',lambda P:(P[:,1]>1.0)&near(P)),'engine':pc('engine')}
EX={'body':[0,0.0001,0],'hood':[0.12,0.34,0],'front':[0.42,0.04,0],'cage':[0,0.62,0],'bed':[-0.42,0.34,0],'frame':[0,-0.1,0],
 'wheels':[0,-0.06,0],'brakes':[0,-0.03,0],'susp':[0,-0.14,0],'interior':[0,0.22,0],'engine':[-0.05,0.18,0]}
ORDER=list(BUD)
qmin=bmin-1e-4; qext=(bmax-bmin)+2e-4
blob=bytearray(); meta={'v':1,'min':qmin.round(6).tolist(),'ext':qext.round(6).tolist(),'parts':[]}
def pad():
    while len(blob)%4: blob.append(0)
for part in ORDER:
    pm={'id':part,'anchor':ANCH[part],'ex':EX[part],'geos':[]}
    for (pp,mat),(NP,NN,NO,NI,E) in geos.items():
        if pp!=part: continue
        g={'m':mat,'nv':len(NP),'ni':int(NI.size),'ne':int(E.size)}
        g['p']=len(blob); blob+=np.clip(np.round((NP-qmin)/qext*65535),0,65535).astype(np.uint16).tobytes(); pad()
        g['n']=len(blob); blob+=np.clip(np.round(NN*127),-127,127).astype(np.int8).tobytes(); pad()
        g['o']=len(blob); blob+=np.clip(np.round(NO*127),-127,127).astype(np.int8).tobytes(); pad()
        it=np.uint16 if len(NP)<65536 else np.uint32; g['b']=2 if it==np.uint16 else 4
        g['i']=len(blob); blob+=NI.astype(it).reshape(-1).tobytes(); pad()
        g['e']=len(blob); blob+=E.astype(it).reshape(-1).tobytes(); pad()
        pm['geos'].append(g)
    meta['parts'].append(pm)
mj=json.dumps(meta,separators=(',',':')).encode(); mj+=b' '*((4-(8+len(mj))%4)%4)
raw=struct.pack('<4sI',b'SYNV',len(mj))+mj+bytes(blob)
open(OUT,'wb').write(raw); gz=gzip.compress(raw,9); open(OUT+'.gz','wb').write(gz)
print('raw',len(raw),'gz',len(gz)); json.dump({'anchors':ANCH,'scale':S},open(OUT+'.info.json','w'),indent=0)
