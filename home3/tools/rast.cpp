// tiny z-buffer rasterizer: tris (x,y,z per vertex + rgba) then lines (x0,y0,z0,x1,y1,z1,rgba)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
int main(int c,char**v){int W=atoi(v[3]),H=atoi(v[4]);FILE*f=fopen(v[1],"rb");int nt,nl;fread(&nt,4,1,f);fread(&nl,4,1,f);
 std::vector<float> T(nt*13),Lb(nl*10);fread(T.data(),4,nt*13,f);fread(Lb.data(),4,nl*10,f);fclose(f);
 std::vector<float> Z(W*H,1e9),R(W*H*3),A(W*H,0);for(int i=0;i<W*H;i++){R[i*3]=0.957;R[i*3+1]=0.961;R[i*3+2]=0.949;}
 // opaque first, then alpha (sorted far to near)
 std::vector<int> op,tr;for(int i=0;i<nt;i++)(T[i*13+12]<0.99?tr:op).push_back(i);
 std::sort(tr.begin(),tr.end(),[&](int a,int b){return (T[a*13+2]+T[a*13+5]+T[a*13+8])>(T[b*13+2]+T[b*13+5]+T[b*13+8]);});
 auto draw=[&](int i,bool wz){float*t=&T[i*13];float x0=t[0],y0=t[1],z0=t[2],x1=t[3],y1=t[4],z1=t[5],x2=t[6],y2=t[7],z2=t[8];
  int minx=std::max(0,(int)floor(std::min({x0,x1,x2}))),maxx=std::min(W-1,(int)ceil(std::max({x0,x1,x2})));
  int miny=std::max(0,(int)floor(std::min({y0,y1,y2}))),maxy=std::min(H-1,(int)ceil(std::max({y0,y1,y2})));
  float area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabs(area)<1e-9)return;
  for(int y=miny;y<=maxy;y++)for(int x=minx;x<=maxx;x++){float px=x+.5f,py=y+.5f;
   float w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))/area,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))/area,w2=1-w0-w1;
   if(w0<0||w1<0||w2<0)continue;float z=w0*z0+w1*z1+w2*z2;int k=y*W+x;if(z>=Z[k])continue;
   float a=t[12];if(wz)Z[k]=z;A[k]=std::max(A[k],wz?1.f:a*1.6f);R[k*3]=R[k*3]*(1-a)+t[9]*a;R[k*3+1]=R[k*3+1]*(1-a)+t[10]*a;R[k*3+2]=R[k*3+2]*(1-a)+t[11]*a;}};
 for(int i:op)draw(i,true);
 for(int i=0;i<nl;i++){float*l=&Lb[i*10];float dx=l[3]-l[0],dy=l[4]-l[1];int n=(int)ceil(std::max(fabs(dx),fabs(dy)))+1;
  for(int s=0;s<=n;s++){float u=(float)s/n;int x=(int)(l[0]+dx*u),y=(int)(l[1]+dy*u);if(x<0||y<0||x>=W||y>=H)continue;float z=l[2]+(l[5]-l[2])*u;int k=y*W+x;
   if(z>Z[k]+l[9]*0)if(z>Z[k]*1.0f+0.004f)continue;float a=l[9];A[k]=std::max(A[k],a);R[k*3]=R[k*3]*(1-a)+l[6]*a;R[k*3+1]=R[k*3+1]*(1-a)+l[7]*a;R[k*3+2]=R[k*3+2]*(1-a)+l[8]*a;}}
 for(int i:tr)draw(i,false);
 FILE*o=fopen(v[2],"wb");fprintf(o,"P6 %d %d 255\n",W,H);for(int i=0;i<W*H*3;i++){int q=(int)(std::min(1.f,std::max(0.f,R[i]))*255);fputc(q,o);}fclose(o);FILE*m=fopen(v[5],"wb");fprintf(m,"P5 %d %d 255\n",W,H);for(int i=0;i<W*H;i++)fputc((int)(std::min(1.f,A[i])*255),m);fclose(m);return 0;}
