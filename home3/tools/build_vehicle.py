import sys,os,json,struct,subprocess,numpy as np,collections,gzip
sys.path.insert(0,'/tmp/tools'); import glbload
SRC=sys.argv[1]; OUT=sys.argv[2]; SCALE_BUDGET=float(sys.argv[3]) if len(sys.argv)>3 else 1.0
AXLE=sys.argv[4] if len(sys.argv)>4 else None
j,prims=glbload.load(SRC)
GROUP={'BRBumperFront_XBumperFrontModelRigidbodyFOR_Bronco_21':'bumperF','BrakeFL_XYWheel_FLWheels':'brakes','WheelsBrakeFR_XYWheel_FR':'brakes','WheelsBrakeRL_XYWheel_RL':'brakes',
 'BumperRear_XBumperRear':'bumperR','Chassis_XZChassis':'body','Doors_XDoors':'doors','Mirrors_XMirrors':'doors','FendersFront_XFendersFront':'body','FendersRear_XFendersRear':'body',
 'Grille_XGrille':'front','Headlights_XHeadlights':'front','Hood_XHood':'hood','Interior_XZInterior':'interior','Seats_XSeats':'interior','SteeringWheel_XSteeringWheel':'interior',
 'Roof_XRoof':'roof','Sideskirts_XSideskirts':'body','Suspension_XSuspension':'susp','Taillights_XTaillights':'tail','Trunk_XTrunk':'tail','Windows_XZWindows':'WIN'}
MAT={'BRChassis_XZSG1':'vpaint','BRSeats_XSG3':'vpaint','BRBumperFront_XSG3':'vblack','BRBumperFront_XSG1':'vgloss','BRBumperFront_XSG7':'vrubber','BRBumperFront_XSG9':'vgloss',
 'BRBumperFront_XSG5':'vmetal','BRBumperFront_XSG11':'vmetal','Base_Material':'vdark','Material.009':'vrim','BRTrunk_XSG1.001':'vtire','BRTrunk_XSG1':'vtire','BRBrakeFL_XYSG1':'vdark',
 'BRBumperRear_XSG1':'vrubber','BRBumperRear_XSG3':'vchrome','BRBumperRear_XSG5':'vtail','BRBumperRear_XSG7':'vlens','BRChassis_XZSG3':'vrubber','BRChassis_XZSG5':'vmetal',
 'BRChassis_XZSG7':'vgloss','BRChassis_XZSG9':'vdark','BRDoors_XSG1':None,'BRTrunk_XSG5':'vglass','BRHeadlights_XSG1':'vlens','BRHeadlights_XSG3':'vchrome','BRInterior_XZSG1':'vint',
 'BRInterior_XZSG3':'vint','BRInterior_XZSG5':'vgloss','BRInterior_XZSG7':'vamber','BRInterior_XZSG9':'vamber','BRInterior_XZSG11':'vint','BRInterior_XZSG13':'vlight','BRInterior_XZSG15':None,
 'BRInterior_XZSG17':'vint','BRInterior_XZSG19':'vmetal','BRInterior_XZSG21':'vint','BRInterior_XZSG23':'vint','BRMirrors_XSG1':'vchrome','BRMirrors_XSG3':'vblack','BRRoof_XSG1':'vrubber',
 'BRRoof_XSG3':'vmetal','BRSeats_XSG1':'vint','BRSuspension_XSG1':'vdark','BRTrunk_XSG3':None}
# ---- world -> engine frame: front +x, up +y, floor y=0, length 3.2
allp=np.concatenate([p['pos'] for p in prims]); mn,mx=allp.min(0),allp.max(0)
L=mx[2]-mn[2]; S=3.2/L; cz=(mn[2]+mx[2])/2; cx=(mn[0]+mx[0])/2
def xf(P): return np.c_[(P[:,2]-cz)*S,(P[:,1]-mn[1])*S,-(P[:,0]-cx)*S]
buckets=collections.OrderedDict()
def add(part,mat,P,I):
    if mat is None or len(I)==0: return
    k=(part,mat); b=buckets.setdefault(k,[[],[],0])
    b[0].append(P); b[1].append(I+b[2]); b[2]+=len(P)
wheelcent=[]
for p in prims:
    path=p['path']; g=path[-2].replace('BRModelRigidbodyFOR_Bronco_21','') if len(path)>1 else ''
    m=MAT.get(p['mat'],'vdark'); P=xf(p['pos']); I=p['idx']
    if g.startswith('Empty'):
        add('wheels',m,P,I)
        if 'CameraTargets' in p['name']: wheelcent.append((P.min(0)+P.max(0))/2)
        continue
    part=GROUP.get(g)
    if part is None: print('UNMAPPED',g,p['name']); continue
    if AXLE and g=='Suspension_XSuspension': continue
    if part=='WIN':
        V=P[I]; c=V.mean(1); n=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
        # engine frame: x forward. windshield: front-most band facing forward/up; door glass: side-facing within door span
        ws=(c[:,0]>0.1*S/S*0.22*S) & (np.abs(n[:,0])+np.abs(n[:,1])>0.6)
        door=(~ws)&(np.abs(n[:,2])>0.7)&(c[:,0]>-0.21*S)&(c[:,0]<0.2*S)
        rest=~(ws|door)
        for sel,pt in ((ws,'body'),(door,'doors'),(rest,'roof')): add(pt,m,P,I[sel])
        continue
    add(part,m,P,I)
if AXLE:
    ja,pa=glbload.load(AXLE)
    AXMAT={'Material.001':'vmetal','Material.003':'vgloss','Material.004':'vdark','Material.010':'vpaint','Material.011':'vgloss','Material.005':'vgloss',
           'Material.006':'vblack','Material.007':'vdark','Material.008':'vgloss','Material.002':'vrubber','Base_Material.001':'vdark'}
    KX=0.285/0.448; DZ=0.537-0.419
    for p in pa:
        n=p['name']
        if 'wheel_and_tire' in n or 'CameraTargets' in n or 'Kitbash' in n: continue
        P=p['pos'].copy(); I=p['idx']; w=P[:,0].max()-P[:,0].min()
        # x: hub-side pieces move inward as a whole, pieces spanning the axle are compressed along x (their round sections lie in y-z)
        if w<0.25: P[:,0]+=P[:,0].mean()*(KX-1)
        elif (np.abs(P[:,0])<0.03).sum()==0:
            for sg in (P[:,0]>0, P[:,0]<=0):
                if sg.any(): P[sg,0]+=P[sg,0].mean()*(KX-1)
        else: P[:,0]*=KX
        # z: rear axle moves forward to the body's rear axle line (blend for long pieces like the driveshaft)
        t=np.clip((-P[:,2]-0.2)/0.22,0,1); P[:,2]+=DZ*t
        add('susp',AXMAT.get(p['mat'],'vdark'),xf(P),I)
# ---- weld + decimate
RATIO={'body':0.55,'hood':0.6,'doors':0.5,'roof':0.4,'front':0.3,'bumperF':0.6,'bumperR':0.6,'wheels':0.06,'brakes':0.25,'susp':0.45,'interior':0.22,'tail':0.3}
RATIO_MAT={('wheels','vtire'):0.32,('wheels','vdark'):0.05,('wheels','vrim'):0.05,('tail','vtire'):0.32}
def weld(P,I,eps=2e-5):
    q=np.round(P/eps).astype(np.int64); u,inv=np.unique(q,axis=0,return_inverse=True)
    inv=inv.reshape(-1); Pw=np.zeros((len(u),3)); cnt=np.zeros(len(u))
    np.add.at(Pw,inv,P); np.add.at(cnt,inv,1); Pw/=cnt[:,None]
    I2=inv[I]; ok=(I2[:,0]!=I2[:,1])&(I2[:,1]!=I2[:,2])&(I2[:,0]!=I2[:,2]); I2=I2[ok]
    # drop duplicate faces
    s=np.sort(I2,axis=1); _,keep=np.unique(s,axis=0,return_index=True); I2=I2[np.sort(keep)]
    return Pw,I2
def decimate(P,I,target,lock=1):
    if len(I)<=target or len(I)<60: return P,I
    fi='/tmp/w/qin.bin'; fo='/tmp/w/qout.bin'
    with open(fi,'wb') as f: f.write(struct.pack('<ii',len(P),len(I))); f.write(P.astype(np.float32).tobytes()); f.write(I.astype(np.uint32).tobytes())
    subprocess.run(['/tmp/tools/qem',fi,fo,str(int(target)),'7',str(lock)],check=True,capture_output=True)
    d=open(fo,'rb').read(); nv,nt=struct.unpack('<ii',d[:8])
    P2=np.frombuffer(d,np.float32,nv*3,8).reshape(-1,3).astype(np.float64); I2=np.frombuffer(d,np.uint32,nt*3,8+nv*12).reshape(-1,3).astype(np.int64)
    return P2,I2
def shade(P,I,crease=48,ecrease=40,edges=True):
    V=P[I]; fn=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]); area=np.linalg.norm(fn,axis=1); keep=area>1e-14
    I=I[keep]; fn=fn[keep]; area=area[keep]; fnu=fn/area[:,None]
    F=len(I); cv=I.reshape(-1); cf=np.repeat(np.arange(F),3)
    order=np.argsort(cv,kind='stable'); cvs=cv[order]; cfs=cf[order]
    uv,start,cnt=np.unique(cvs,return_index=True,return_counts=True)
    gc=np.repeat(cnt,cnt); gs=np.repeat(start,cnt)  # per sorted corner
    rep=np.repeat(np.arange(len(cvs)),gc)
    within=np.arange(len(rep))-np.repeat(np.cumsum(gc)-gc,gc)
    partner=np.repeat(gs,gc)+within
    fa=cfs[rep]; fb=cfs[partner]
    d=np.einsum('ij,ij->i',fnu[fa],fnu[fb]); w=(d>np.cos(np.radians(crease))).astype(np.float64)
    acc=np.zeros((len(cvs),3)); np.add.at(acc,rep,fn[fb]*w[:,None])
    cn=acc/ (np.linalg.norm(acc,axis=1,keepdims=True)+1e-20)
    # smooth outline normal per vertex
    sm=np.zeros((len(P),3)); np.add.at(sm,cv,np.repeat(fn,3,axis=0)); sm/=np.linalg.norm(sm,axis=1,keepdims=True)+1e-20
    # corner normal back to original corner order
    cnorm=np.zeros((len(cvs),3)); cnorm[order]=cn
    qn=np.round(cnorm*60).astype(np.int64)
    key=np.c_[cv,qn]; uk,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
    nv=len(uk); NP=P[uk[:,0]]; NN=np.zeros((nv,3)); NN[inv]=cnorm; NO=sm[uk[:,0]]
    NI=inv.reshape(-1,3)
    E=np.zeros((0,2),np.int64)
    if edges:
        e=np.r_[I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]; ef=np.r_[np.arange(F),np.arange(F),np.arange(F)]
        es=np.sort(e,axis=1); ue,einv,ecnt=np.unique(es,axis=0,return_inverse=True,return_counts=True); einv=einv.reshape(-1)
        sel=np.zeros(len(ue),bool); sel[ecnt==1]=True; sel[ecnt>2]=True
        two=np.where(ecnt==2)[0]; o2=np.argsort(einv,kind='stable'); es2=einv[o2]; ef2=ef[o2]
        st=np.searchsorted(es2,two); f1=ef2[st]; f2=ef2[st+1]
        dd=np.einsum('ij,ij->i',fnu[f1],fnu[f2]); sel[two[dd<np.cos(np.radians(ecrease))]]=True
        E=ue[sel]
        # map original vertex ids to a split vertex id (first occurrence)
        first=np.full(len(P),-1,np.int64); first[uk[:,0][::-1]]=np.arange(nv)[::-1]
        E=first[E]; E=E[(E>=0).all(1)]
    return NP,NN,NO,NI,E
geos=collections.OrderedDict(); tot=0; totE=0
for (part,mat),(Ps,Is,_) in buckets.items():
    P=np.concatenate(Ps); I=np.concatenate(Is); P,I=weld(P,I)
    r=RATIO_MAT.get((part,mat),RATIO.get(part,0.5))*SCALE_BUDGET
    tgt=max(min(len(I),40),int(len(I)*r))
    if AXLE and part=='susp':
        tgt=min(len(I),max(350,int(len(I)*0.006*SCALE_BUDGET))); eps=0.004
        while len(I)>3*tgt and eps<0.06: P,I=weld(P,I,eps); eps*=1.5
    P2,I2=decimate(P,I,tgt,0 if (part=='wheels' and mat in ('vrim','vdark')) or part=='brakes' or (AXLE and part=='susp') else 1)
    V=P2[I2]; hh=V[:,:,1].max(1)-V[:,:,1].min(1); ar=np.linalg.norm(np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]),axis=1)
    I2=I2[~((hh>0.2)&(ar/(hh*hh+1e-9)<0.02))]
    noedge=mat in ('vtire','vint','vlens','vglass','vamber','vlight') or part in ('interior',)
    NP,NN,NO,NI,E=shade(P2,I2,edges=not noedge, ecrease=(55 if part in ('wheels','brakes','susp','front') else 40))
    geos[(part,mat)]=(NP,NN,NO,NI,E); tot+=len(NI); totE+=len(E)
    print(f'{part:9s} {mat:8s} {len(I):7d} -> {len(NI):6d} tris  v={len(NP):6d} e={len(E):5d}')
print('TOTAL tris',tot,'edges',totE)
# ---- anchors / explode / labels
allP=np.concatenate([g[0] for g in geos.values()]); bmin,bmax=allP.min(0),allP.max(0)
print('bounds',np.round(bmin,3),np.round(bmax,3))
wc=np.array(wheelcent); front_r=wc[np.argmax(wc[:,0]+wc[:,2])]  # front, +z side
def pc(part,filt=None):
    P=np.concatenate([g[0] for k,g in geos.items() if k[0]==part])
    if filt is not None: P=P[filt(P)]
    return ((P.min(0)+P.max(0))/2).round(3).tolist()
side=lambda P:P[:,2]>0.0
ANCH={'body':pc('body',lambda P:(P[:,2]>0.3)&(P[:,1]>0.9)),'hood':pc('hood'),'doors':pc('doors',side),'roof':pc('roof'),'front':pc('front',side),
 'bumperF':pc('bumperF'),'bumperR':pc('bumperR',side),'wheels':front_r.round(3).tolist(),'brakes':pc('brakes',lambda P:(P[:,0]>0)&(P[:,2]>0)),'susp':pc('susp',lambda P:P[:,0]>0),
 'interior':pc('interior'),'tail':pc('tail')}
EX={'body':[0,0.0001,0],'hood':[0.18,0.3,0],'doors':[0,0.16,0],'roof':[0,0.55,0],'front':[0.32,0.05,0],'bumperF':[0.42,-0.04,0],'bumperR':[-0.4,-0.04,0],
 'wheels':[0,-0.08,0],'brakes':[0,-0.03,0],'susp':[0,-0.14,0],'interior':[0,0.26,0],'tail':[-0.34,0.04,0]}
ORDER=['body','hood','doors','roof','front','bumperF','bumperR','wheels','brakes','susp','interior','tail']
# ---- pack
qmin=bmin-1e-4; qext=(bmax-bmin)+2e-4
blob=bytearray(); meta={'v':1,'min':qmin.round(6).tolist(),'ext':qext.round(6).tolist(),'parts':[]}
def pad():
    while len(blob)%4: blob.append(0)
for part in ORDER:
    pm={'id':part,'anchor':ANCH[part],'ex':EX[part],'geos':[]}
    for (pp,mat),(NP,NN,NO,NI,E) in geos.items():
        if pp!=part: continue
        g={'m':mat,'nv':len(NP),'ni':int(NI.size),'ne':int(E.size)}
        q=np.clip(np.round((NP-qmin)/qext*65535),0,65535).astype(np.uint16)
        g['p']=len(blob); blob+=q.tobytes(); pad()
        g['n']=len(blob); blob+=np.clip(np.round(NN*127),-127,127).astype(np.int8).tobytes(); pad()
        g['o']=len(blob); blob+=np.clip(np.round(NO*127),-127,127).astype(np.int8).tobytes(); pad()
        it=np.uint16 if len(NP)<65536 else np.uint32; g['b']=2 if it==np.uint16 else 4
        g['i']=len(blob); blob+=NI.astype(it).reshape(-1).tobytes(); pad()
        g['e']=len(blob); blob+=E.astype(it).reshape(-1).tobytes(); pad()
        pm['geos'].append(g)
    meta['parts'].append(pm)
mj=json.dumps(meta,separators=(',',':')).encode()
raw=struct.pack('<4sI',b'SYNV',len(mj))+mj
while len(raw)%4: raw+=b' '
# fix header length to include padding: store json length padded
mjp=mj+b' '*((4-(8+len(mj))%4)%4)
raw=struct.pack('<4sI',b'SYNV',len(mjp))+mjp+bytes(blob)
open(OUT,'wb').write(raw); gz=gzip.compress(raw,9); open(OUT+'.gz','wb').write(gz)
print('raw',len(raw),'gz',len(gz))
json.dump({'anchors':ANCH,'scale':S},open(OUT+'.info.json','w'))
