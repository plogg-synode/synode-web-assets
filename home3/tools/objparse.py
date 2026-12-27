# fast OBJ -> per (group, material) triangle arrays, saved as npz
import sys, numpy as np, re, collections
path=sys.argv[1]; out=sys.argv[2]
V=[]; groups=collections.OrderedDict(); g='root'; m='none'
cur=None
def key():
    global cur
    k=(g,m); cur=groups.setdefault(k,[])
with open(path,'r',errors='replace') as f:
    key()
    for line in f:
        c=line[:2]
        if c=='v ': V.append(line[2:].split()[:3])
        elif c=='f ':
            idx=[int(t.split('/')[0]) for t in line[2:].split()]
            for i in range(1,len(idx)-1): cur.append((idx[0],idx[i],idx[i+1]))
        elif c=='g ': g=line[2:].strip(); key()
        elif line.startswith('usemtl '): m=line[7:].strip(); key()
V=np.array(V,dtype=np.float64)
d={'V':V}; names=[]
for i,((gg,mm),T) in enumerate(groups.items()):
    if not T: continue
    T=np.array(T,dtype=np.int64)
    T=np.where(T>0,T-1,len(V)+T)
    d['t%d'%i]=T; names.append((i,gg,mm,len(T)))
np.savez(out,**d)
import json; json.dump(names,open(out+'.json','w'))
print(len(V),'verts',sum(n[3] for n in names),'tris',len(names),'groups')
