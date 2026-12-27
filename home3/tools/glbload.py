import json,struct,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(path):
    f=open(path,'rb').read()
    cl=struct.unpack('<I',f[12:16])[0]; j=json.loads(f[20:20+cl]); off=20+cl
    bl=struct.unpack('<I',f[off:off+4])[0]; B=f[off+8:off+8+bl]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n=NC[a['type']]; dt=CT[a['componentType']]
        o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0); isz=np.dtype(dt).itemsize*n
        if st and st!=isz:
            raw=np.frombuffer(B,dtype=np.uint8,count=st*(a['count']-1)+isz,offset=o)
            arr=np.lib.stride_tricks.as_strided(raw,(a['count'],isz),(st,1)).copy().view(dt).reshape(a['count'],n)
        else: arr=np.frombuffer(B,dtype=dt,count=a['count']*n,offset=o).reshape(a['count'],n)
        if a.get('normalized'): arr=arr.astype(np.float32)/np.iinfo(dt).max
        return arr
    def local(n):
        if 'matrix' in n: return np.array(n['matrix'],dtype=np.float64).reshape(4,4).T
        M=np.eye(4)
        if 'scale' in n: M=np.diag(list(n['scale'])+[1])@M
        if 'rotation' in n:
            x,y,z,w=n['rotation']; R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
            M4=np.eye(4); M4[:3,:3]=R; M=M4@M
        if 'translation' in n: T=np.eye(4); T[:3,3]=n['translation']; M=T@M
        return M
    out=[]
    def walk(i,P,path):
        n=j['nodes'][i]; W=P@local(n); pth=path+[n.get('name','')]
        if 'mesh' in n:
            for pr in j['meshes'][n['mesh']]['primitives']:
                pos=acc(pr['attributes']['POSITION']).astype(np.float64)
                idx=acc(pr['indices']).reshape(-1).astype(np.int64) if 'indices' in pr else np.arange(len(pos))
                if pr.get('mode',4)!=4: continue
                pw=(np.c_[pos,np.ones(len(pos))]@W.T)[:,:3]
                if np.linalg.det(W[:3,:3])<0: idx=idx.reshape(-1,3)[:,[0,2,1]].reshape(-1)
                out.append(dict(node=i,name=n.get('name',''),path=pth,mat=(j.get('materials') or [{}])[pr.get('material',0)].get('name','mat%d'%pr.get('material',0)),mi=pr.get('material',-1),pos=pw,idx=idx.reshape(-1,3)))
        for c in n.get('children',[]): walk(c,W,pth)
    for r in j['scenes'][j.get('scene',0)]['nodes']: walk(r,np.eye(4),[])
    return j,out
