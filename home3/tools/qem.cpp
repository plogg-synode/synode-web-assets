// Quadric edge-collapse simplifier (after Forstmann's fast QEM). Borders are locked.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <cstring>
#include <cstdint>
struct V3{double x,y,z;V3(){x=y=z=0;}V3(double a,double b,double c){x=a;y=b;z=c;}
 V3 operator+(const V3&o)const{return V3(x+o.x,y+o.y,z+o.z);} V3 operator-(const V3&o)const{return V3(x-o.x,y-o.y,z-o.z);}
 V3 operator*(double s)const{return V3(x*s,y*s,z*s);} double dot(const V3&o)const{return x*o.x+y*o.y+z*o.z;}
 V3 cross(const V3&o)const{return V3(y*o.z-z*o.y,z*o.x-x*o.z,x*o.y-y*o.x);} V3 norm()const{double l=sqrt(x*x+y*y+z*z);if(l<1e-30)return *this;return V3(x/l,y/l,z/l);} };
struct SM{double m[10];SM(double c=0){for(int i=0;i<10;i++)m[i]=c;}
 SM(double a,double b,double c,double d){m[0]=a*a;m[1]=a*b;m[2]=a*c;m[3]=a*d;m[4]=b*b;m[5]=b*c;m[6]=b*d;m[7]=c*c;m[8]=c*d;m[9]=d*d;}
 double det(int a11,int a12,int a13,int a21,int a22,int a23,int a31,int a32,int a33)const{return m[a11]*m[a22]*m[a33]+m[a13]*m[a21]*m[a32]+m[a12]*m[a23]*m[a31]-m[a13]*m[a22]*m[a31]-m[a11]*m[a23]*m[a32]-m[a12]*m[a21]*m[a33];}
 SM operator+(const SM&n)const{SM r;for(int i=0;i<10;i++)r.m[i]=m[i]+n.m[i];return r;} };
struct Tri{int v[3];double err[4];int deleted,dirty;V3 n;};
struct Vert{V3 p;int tstart,tcount;SM q;int border;};
struct Ref{int tid,tvertex;};
int LOCK=1;std::vector<Tri> T;std::vector<Vert> Vs;std::vector<Ref> R;
double vErr(const SM&q,double x,double y,double z){return q.m[0]*x*x+2*q.m[1]*x*y+2*q.m[2]*x*z+2*q.m[3]*x+q.m[4]*y*y+2*q.m[5]*y*z+2*q.m[6]*y+q.m[7]*z*z+2*q.m[8]*z+q.m[9];}
double cErr(int id_v1,int id_v2,V3&res){
 SM q=Vs[id_v1].q+Vs[id_v2].q;bool border=Vs[id_v1].border&&Vs[id_v2].border;double error=0;
 double det=q.det(0,1,2,1,4,5,2,5,7);
 if(det!=0&&!border){res.x=-1/det*(q.det(1,2,3,4,5,6,5,7,8));res.y=1/det*(q.det(0,2,3,1,5,6,2,7,8));res.z=-1/det*(q.det(0,1,3,1,4,6,2,5,8));error=vErr(q,res.x,res.y,res.z);}
 else{V3 p1=Vs[id_v1].p,p2=Vs[id_v2].p,p3=(p1+p2)*0.5;double e1=vErr(q,p1.x,p1.y,p1.z),e2=vErr(q,p2.x,p2.y,p2.z),e3=vErr(q,p3.x,p3.y,p3.z);
  error=fmin(e1,fmin(e2,e3));if(e1==error)res=p1;if(e2==error)res=p2;if(e3==error)res=p3;}
 return error;}
bool flipped(V3 p,int i0,int i1,Vert&v0,Vert&v1,std::vector<int>&deleted){
 for(int k=0;k<v0.tcount;k++){Tri&t=T[R[v0.tstart+k].tid];if(t.deleted)continue;int s=R[v0.tstart+k].tvertex;int id1=t.v[(s+1)%3],id2=t.v[(s+2)%3];
  if(id1==i1||id2==i1){deleted[k]=1;continue;}
  V3 d1=(Vs[id1].p-p).norm(),d2=(Vs[id2].p-p).norm();if(fabs(d1.dot(d2))>0.999)return true;
  V3 n=d1.cross(d2).norm();deleted[k]=0;if(n.dot(t.n)<0.2)return true;}
 return false;}
void updTris(int i0,Vert&v,std::vector<int>&deleted,int&dc){V3 p;
 for(int k=0;k<v.tcount;k++){Ref&r=R[v.tstart+k];Tri&t=T[r.tid];if(t.deleted)continue;if(deleted[k]){t.deleted=1;dc++;continue;}
  t.v[r.tvertex]=i0;t.dirty=1;t.err[0]=cErr(t.v[0],t.v[1],p);t.err[1]=cErr(t.v[1],t.v[2],p);t.err[2]=cErr(t.v[2],t.v[0],p);t.err[3]=fmin(t.err[0],fmin(t.err[1],t.err[2]));R.push_back(r);}}
void updMesh(int it){
 if(it>0){int dst=0;for(size_t i=0;i<T.size();i++)if(!T[i].deleted)T[dst++]=T[i];T.resize(dst);}
 for(auto&v:Vs){v.tstart=0;v.tcount=0;}
 for(auto&t:T)for(int j=0;j<3;j++)Vs[t.v[j]].tcount++;
 int ts=0;for(auto&v:Vs){v.tstart=ts;ts+=v.tcount;v.tcount=0;}
 R.resize(T.size()*3);
 for(size_t i=0;i<T.size();i++){Tri&t=T[i];for(int j=0;j<3;j++){Vert&v=Vs[t.v[j]];R[v.tstart+v.tcount].tid=i;R[v.tstart+v.tcount].tvertex=j;v.tcount++;}}
 if(it==0){
  std::vector<int> vc,vids;
  for(auto&v:Vs)v.border=0;
  for(size_t i=0;i<Vs.size();i++){Vert&v=Vs[i];vc.clear();vids.clear();
   for(int j=0;j<v.tcount;j++){Tri&t=T[R[v.tstart+j].tid];for(int k=0;k<3;k++){int ofs=0,id=t.v[k];while(ofs<(int)vc.size()){if(vids[ofs]==id)break;ofs++;}if(ofs==(int)vc.size()){vc.push_back(1);vids.push_back(id);}else vc[ofs]++;}}
   for(size_t j=0;j<vc.size();j++)if(vc[j]==1)Vs[vids[j]].border=1;}
  for(auto&v:Vs)v.q=SM(0.0);
  for(auto&t:T){V3 p[3];for(int j=0;j<3;j++)p[j]=Vs[t.v[j]].p;V3 n=(p[1]-p[0]).cross(p[2]-p[0]).norm();t.n=n;for(int j=0;j<3;j++)Vs[t.v[j]].q=Vs[t.v[j]].q+SM(n.x,n.y,n.z,-n.dot(p[0]));}
  for(auto&t:T){V3 p;for(int j=0;j<3;j++)t.err[j]=cErr(t.v[j],t.v[(j+1)%3],p);t.err[3]=fmin(t.err[0],fmin(t.err[1],t.err[2]));}
 }}
void compact(){int dst=0;for(auto&v:Vs)v.tcount=0;
 for(size_t i=0;i<T.size();i++)if(!T[i].deleted){T[dst++]=T[i];}
 T.resize(dst);for(auto&t:T)for(int j=0;j<3;j++)Vs[t.v[j]].tcount=1;
 dst=0;for(size_t i=0;i<Vs.size();i++)if(Vs[i].tcount){Vs[i].tstart=dst;Vs[dst].p=Vs[i].p;dst++;}
 for(auto&t:T)for(int j=0;j<3;j++)t.v[j]=Vs[t.v[j]].tstart;Vs.resize(dst);}
void simplify(int target,double agg){
 for(auto&t:T)t.deleted=0;int dc=0;int tc=T.size();std::vector<int> d0,d1;
 for(int it=0;it<120;it++){
  if(tc-dc<=target)break;
  if(it%5==0)updMesh(it);
  for(auto&t:T)t.dirty=0;
  double th=0.000000001*pow(double(it+3),agg);
  for(size_t i=0;i<T.size();i++){Tri&t=T[i];if(t.err[3]>th||t.deleted||t.dirty)continue;
   for(int j=0;j<3;j++)if(t.err[j]<th){int i0=t.v[j];Vert&v0=Vs[i0];int i1=t.v[(j+1)%3];Vert&v1=Vs[i1];
    if(v0.border!=v1.border)continue;
    if(LOCK&&v0.border&&v1.border)continue;
    V3 p;cErr(i0,i1,p);d0.resize(v0.tcount);d1.resize(v1.tcount);
    if(flipped(p,i0,i1,v0,v1,d0))continue;if(flipped(p,i1,i0,v1,v0,d1))continue;
    v0.p=p;v0.q=v1.q+v0.q;int tstart=R.size();
    updTris(i0,v0,d0,dc);updTris(i0,v1,d1,dc);
    int tcount=R.size()-tstart;
    if(tcount<=v0.tcount){if(tcount)memcpy(&R[v0.tstart],&R[tstart],tcount*sizeof(Ref));}else v0.tstart=tstart;
    v0.tcount=tcount;break;}
   if(tc-dc<=target)break;}
 }
 compact();}
int main(int argc,char**argv){
 if(argc<5){fprintf(stderr,"in out target agg\n");return 1;}
 FILE*f=fopen(argv[1],"rb");int32_t nv,nt;fread(&nv,4,1,f);fread(&nt,4,1,f);
 std::vector<float> P(nv*3);std::vector<uint32_t> I(nt*3);fread(P.data(),4,nv*3,f);fread(I.data(),4,nt*3,f);fclose(f);
 Vs.resize(nv);for(int i=0;i<nv;i++){Vs[i].p=V3(P[i*3],P[i*3+1],P[i*3+2]);}
 T.resize(nt);for(int i=0;i<nt;i++){for(int j=0;j<3;j++)T[i].v[j]=I[i*3+j];}
 if(argc>5)LOCK=atoi(argv[5]); simplify(atoi(argv[3]),atof(argv[4]));
 FILE*o=fopen(argv[2],"wb");nv=Vs.size();nt=T.size();fwrite(&nv,4,1,o);fwrite(&nt,4,1,o);
 for(auto&v:Vs){float a[3]={(float)v.p.x,(float)v.p.y,(float)v.p.z};fwrite(a,4,3,o);}
 for(auto&t:T){uint32_t a[3]={(uint32_t)t.v[0],(uint32_t)t.v[1],(uint32_t)t.v[2]};fwrite(a,4,3,o);}
 fclose(o);fprintf(stderr,"%d tris\n",nt);return 0;}
