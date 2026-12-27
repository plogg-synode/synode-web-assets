import struct,subprocess,numpy as np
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
