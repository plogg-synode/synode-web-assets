import re
def tokens(d):
    for m in re.finditer(r'[MmLlHhVvCcSsZz]|-?\d*\.?\d+(?:e-?\d+)?', d):
        yield m.group(0)
def path_to_polys(d, steps=16):
    t=list(tokens(d)); i=0; polys=[]; cur=[]; x=y=0; sx=sy=0; cmd=None; lc=None
    def num():
        nonlocal i; v=float(t[i]); i+=1; return v
    def bez(p0,p1,p2,p3):
        out=[]
        for k in range(1,steps+1):
            u=k/steps; a=(1-u)**3; b=3*u*(1-u)**2; c=3*u*u*(1-u); e=u**3
            out.append((a*p0[0]+b*p1[0]+c*p2[0]+e*p3[0], a*p0[1]+b*p1[1]+c*p2[1]+e*p3[1]))
        return out
    while i<len(t):
        if re.match(r'[A-Za-z]',t[i]): cmd=t[i]; i+=1
        if cmd in 'Zz':
            if cur: polys.append(cur); cur=[]
            x,y=sx,sy; continue
        rel=cmd.islower(); C=cmd.upper()
        if C=='M':
            if cur: polys.append(cur)
            nx,ny=num(),num()
            if rel: nx+=x; ny+=y
            x,y=nx,ny; sx,sy=x,y; cur=[(x,y)]; cmd='l' if rel else 'L'; lc=None
        elif C=='L':
            nx,ny=num(),num()
            if rel: nx+=x; ny+=y
            x,y=nx,ny; cur.append((x,y)); lc=None
        elif C=='H':
            nx=num(); x=nx+x if rel else nx; cur.append((x,y)); lc=None
        elif C=='V':
            ny=num(); y=ny+y if rel else ny; cur.append((x,y)); lc=None
        elif C=='C':
            a=[num() for _ in range(6)]
            if rel: a=[a[0]+x,a[1]+y,a[2]+x,a[3]+y,a[4]+x,a[5]+y]
            cur+=bez((x,y),(a[0],a[1]),(a[2],a[3]),(a[4],a[5])); lc=(a[2],a[3]); x,y=a[4],a[5]
        elif C=='S':
            a=[num() for _ in range(4)]
            if rel: a=[a[0]+x,a[1]+y,a[2]+x,a[3]+y]
            c1=(2*x-lc[0],2*y-lc[1]) if lc else (x,y)
            cur+=bez((x,y),c1,(a[0],a[1]),(a[2],a[3])); lc=(a[0],a[1]); x,y=a[2],a[3]
    if cur: polys.append(cur)
    return polys
