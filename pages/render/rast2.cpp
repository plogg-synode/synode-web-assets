// z-buffer rasterizer with part id + depth output. Input: nt tris (9 pos + 3 rgb + alpha + id) , nl lines (6 pos + 3 rgb + alpha)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
int main(int c,char**v){int W=atoi(v[2]),H=atoi(v[3]);FILE*f=fopen(v[1],"rb");int nt,nl;if(fread(&nt,4,1,f)!=1||fread(&nl,4,1,f)!=1)return 1;
 std::vector<float> T((size_t)nt*14),Lb((size_t)nl*10);if(fread(T.data(),4,T.size(),f)!=T.size())return 1;if(nl&&fread(Lb.data(),4,Lb.size(),f)!=Lb.size())return 1;fclose(f);
 std::vector<float> Z((size_t)W*H,1e9f),R((size_t)W*H*3,0.f),A((size_t)W*H,0.f);std::vector<int> ID((size_t)W*H,-1);
 std::vector<int> op,tr;for(int i=0;i<nt;i++)(T[(size_t)i*14+12]<0.99f?tr:op).push_back(i);
 std::sort(tr.begin(),tr.end(),[&](int a,int b){return (T[(size_t)a*14+2]+T[(size_t)a*14+5]+T[(size_t)a*14+8])>(T[(size_t)b*14+2]+T[(size_t)b*14+5]+T[(size_t)b*14+8]);});
 auto draw=[&](int i,bool wz){float*t=&T[(size_t)i*14];float x0=t[0],y0=t[1],z0=t[2],x1=t[3],y1=t[4],z1=t[5],x2=t[6],y2=t[7],z2=t[8];
  int minx=std::max(0,(int)floor(std::min({x0,x1,x2}))),maxx=std::min(W-1,(int)ceil(std::max({x0,x1,x2})));
  int miny=std::max(0,(int)floor(std::min({y0,y1,y2}))),maxy=std::min(H-1,(int)ceil(std::max({y0,y1,y2})));
  float area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabs(area)<1e-9)return;
  for(int y=miny;y<=maxy;y++)for(int x=minx;x<=maxx;x++){float px=x+.5f,py=y+.5f;
   float w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))/area,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))/area,w2=1-w0-w1;
   if(w0<0||w1<0||w2<0)continue;float z=w0*z0+w1*z1+w2*z2;size_t k=(size_t)y*W+x;if(z>=Z[k])continue;
   float a=t[12];if(wz){Z[k]=z;ID[k]=(int)t[13];A[k]=1.f;R[k*3]=t[9];R[k*3+1]=t[10];R[k*3+2]=t[11];}
   else{float na=a+A[k]*(1-a);if(na>0){for(int j=0;j<3;j++)R[k*3+j]=(t[9+j]*a+R[k*3+j]*A[k]*(1-a))/na;}A[k]=na;}}};
 for(int i:op)draw(i,true);
 for(int i=0;i<nl;i++){float*l=&Lb[(size_t)i*10];float dx=l[3]-l[0],dy=l[4]-l[1];int n=(int)ceil(std::max(fabs(dx),fabs(dy)))+1;
  for(int s=0;s<=n;s++){float u=(float)s/n;int x=(int)(l[0]+dx*u),y=(int)(l[1]+dy*u);if(x<0||y<0||x>=W||y>=H)continue;float z=l[2]+(l[5]-l[2])*u;size_t k=(size_t)y*W+x;
   if(Z[k]<1e8f&&z>Z[k]+0.0035f*fabs(Z[k]))continue;float a=l[9];float na=a+A[k]*(1-a);if(na>0){for(int j=0;j<3;j++)R[k*3+j]=(l[6+j]*a+R[k*3+j]*A[k]*(1-a))/na;}A[k]=na;}}
 for(int i:tr)draw(i,false);
 FILE*o=fopen(v[4],"wb");fwrite(R.data(),4,R.size(),o);fwrite(A.data(),4,A.size(),o);fwrite(Z.data(),4,Z.size(),o);fwrite(ID.data(),4,ID.size(),o);fclose(o);return 0;}
