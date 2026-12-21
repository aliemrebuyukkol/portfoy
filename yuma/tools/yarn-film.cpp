// Orthographic yarn renderer. World units equal pixels at 960x600.
// Build and encode all four clips with tools/films.sh.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
constexpr int W=960,H=600;
constexpr float pi=3.14159265f;
struct V{
 float x,y,z;
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator*(float s)const{return {x*s,y*s,z*s};}
};
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V unit(V a){return a*(1/sqrtf(max(.00001f,dot(a,a))));}
float sat(float x){return clamp(x,0.f,1.f);}
float ease(float t){t=sat(t);return t*t*(3-2*t);}
float noise(int i){unsigned x=(unsigned)i*2654435761u;x=(x^(x>>16))*2246822519u;return (x>>22)/1024.f-.5f;}
V cream{240,201,157},pine{55,129,109},pink{220,87,81},wood{205,137,76},gold{232,164,72};
V color[W*H];float depth[W*H];
unsigned char pixels[W*H*3];
float rot,oy;
V view(V p){
 float x=p.x-480,y=p.y-300;
 return {480+x*cosf(rot)-y*sinf(rot),300+oy+y*cosf(rot)+x*sinf(rot),p.z};
}
void sphere(V c,float r,V col,bool shine=false){
 int l=max(0,int(c.x-r)),h=min(W,int(c.x+r)+1);
 for(int y=max(0,int(c.y-r));y<min(H,int(c.y+r)+1);y++){
  float dy=y-c.y;
  for(int x=l;x<h;x++){
   int i=y*W+x;if(depth[i]>c.z+r)continue;
   float dx=x-c.x,k=r*r-dx*dx-dy*dy;
   if(k<0)continue;
   float dz=sqrtf(k),z=c.z+dz;
   if(depth[i]>=z)continue;
   depth[i]=z;
   float light=(-.38f*dx-.55f*dy+.75f*dz)/r;
   float spec=sat((-.21f*dx-.31f*dy+.927f*dz)/r);
   spec*=spec;spec*=spec;spec*=spec;spec*=spec;
   color[i]=col*(.64f+.44f*light)+V{1,.93,.85}*((shine?100:16)*spec);
  }
 }
}
template<class F>void yarn(F path,int n,float r,V col,float end=1){
 float phase=0;V prev=path(0);
 for(int i=0;i<=n*end;i++){
  float t=float(i)/n;V p=path(t);
  V d=unit(path(t+.0005f)-path(t-.0005f));
  V u=unit(cross(d,{0,0,1})),v=cross(d,u);
  phase+=sqrtf(dot(p-prev,p-prev))*1.32f/r;prev=p;
  for(int j=0;j<3;j++){
   float a=phase+j*2*pi/3;
   V offset=u*cosf(a)+v*sinf(a);
   sphere(view(p+offset*(.43f*r)),r*.59f,col*(1+noise(i/3+j)*.06f));
  }
 }
}
void strand(V a,V b,V c,V d,float r,V col,float end=1){
 yarn([=](float t){float s=1-t;return a*(s*s*s)+b*(3*s*s*t)+c*(3*t*t*s)+d*(t*t*t);},500,r,col,end);
}
void rod(V a,V b,float radius,V col,bool tip=true){
 for(int i=0;i<=850;i++){
  float t=i/850.f;float k=tip?min(1.f,.12f+7*t):1;
  sphere(view(a+(b-a)*t),radius*k,col*(.99f+.025f*sinf(90*t)),true);
 }
}
void ball(V c,float r,V col,float angle){
 sphere(view(c),r*.92f,col*.78f);
 for(int g=0;g<5;g++){
  float a=g*1.22f+angle;
  for(int j=-5;j<=5;j++){
   float y=j*.112f,rad=sqrtf(1-y*y);
   yarn([=](float t){
    float s=pi*(t*1.12f-.06f),x=cosf(s)*rad,z=sinf(s)*rad;
    float v=y+.16f*z;
    return c+V{x*cosf(a)-v*sinf(a),x*sinf(a)+v*cosf(a),z}*(r*(.89f+.024f*g));
   },190,.061f*r,col);
  }
 }
}
void heart(float t){
 rot=-.12f+.028f*sinf(2*pi*t);oy=6*sinf(2*pi*t);
 float f=ease((t-.06f)/.68f);
 strand({-100,490,4},{104,588,5},{155,317,8},{321,465,10},8,pine);
 strand({648,120,8},{829,25,5},{792,404,5},{990,216,6},8,pink);
 ball({123,350,102},96,pine,t*.4f);
 ball({842,204,94},87,pink,-.35f*t);
 rod({758,94,64},{181,94,64},12,wood);
 sphere(view({170,94,64}),23,wood,true);
 const char* mask[]={"0000000000000","0001100011000","0011110111100","0111111111110","0111111111110","0011111111100","0001111111000","0000111110000","0000011100000","0000001000000","0000000000000","0000000000000"};
 for(int y=11;y>=0;y--)for(int x=0;x<13;x++){
  float X=480+(x-6)*31,Y=135+y*32;
  float amount=ease((f*142-(11-y)*12-((y%2)?x:12-x))/5);
  V col=mask[y][x]=='1'?cream*(1-amount)+pink*amount:cream;
  float Z=54+4*sinf(x*.55f+y*.15f)+sinf(amount*pi)*11;
  for(int k:{-1,1}){
   V a={X+k*11.8f,Y-19,Z-7},b={X+k*10.f,Y-7,Z+9},c={X+k*6.f,Y+9,Z+5},d={X+k*2.f,Y+20,Z-4};
   yarn([=](float q){float h=1-q;return a*(h*h*h)+b*(3*q*h*h)+c*(3*q*q*h)+d*(q*q*q);},42,9,col);
  }
  if(!y)yarn([=](float q){return V{X-9+18*q,115-36*sinf(q*pi),64-20*cosf(q*pi)};},100,8,cream);
 }
 float x=784-107*sinf(t*pi);
 rod({x,100+15*sinf(t*4*pi),96},{1070,445,96},12,wood);
}
void cast(float t){
 rot=-.10f;oy=0;
 float f=ease((t-.05f)/.73f);
 rod({808,244,60},{-40,244,60},27,wood);
 float end=238+480*f;
 strand({77,650,16},{140,476,13},{80,290,32},{238,355,60},14,pine);
 yarn([](float q){float a=8*pi*q;return V{238+480*q+28*sinf(a),275+80*cosf(a),60+45*sinf(a)};},1600,15,pine,f);
 float a=8*pi*f;V p{end+28*sinf(a),275+80*cosf(a),60+45*sinf(a)};
 strand(p,p+V{60,138,0},{802,448,18},{1030,371,21},15,pine);
 rod({end+47,330-60*sinf(f*pi),126},{871,680,126},23,wood);
}
void chainFilm(float t){
 rot=-.14f;oy=0;
 float f=4*ease((t-.04f)/.75f);
 float x=295+f*101;
 for(int i=0;i<5;i++){
  float amount=i?ease(f-i+1):1;
  if(amount<=0)continue;
  float X=176+i*101;
  yarn([=](float q){float a=2*pi*q;return V{X+(1-cosf(a))*79*amount,300+sinf(a)*(50-13*cosf(a)),70+20*cosf(2*a)+25*sinf(a)};},405,15,pink,amount);
 }
 strand({x+6,280,68},{x-77,163,30},{670,79,10},{975,199,20},14,pink);
 V tip{x-29,266+12*sinf(f*2*pi),79};
 rod(tip+V{0,26,0},tip+V{533,176,0},15,gold,false);
 rod(tip+V{130,63,0},tip+V{580,190,0},28,pine,false);
 for(int i=0;i<160;i++){float a=1.57f+i*.027f;sphere(view(tip+V{26*cosf(a),26*sinf(a),0}),15-i*.047f,gold,true);}
 yarn([=](float q){return tip+V{83+20*q,42-36*cosf(q*pi*2),-28*sinf(q*2*pi)};},240,14,pink);
 strand({-55,401,8},{32,325,10},{90,378,30},{176,300,90},14,pink);
}
// A single twisted strand traces the petals, then the centre coils into place.
void bloom(float t){
 rot=-.12f+.15f*ease(t);oy=0;
 strand({-60,400,32},{155,469,32},{213,153,34},{488,300,34},13,pine);
 strand({476,309,40},{690,507,40},{743,171,40},{1020,240,40},13,pine);
 for(int side:{-1,1}){
  const float x=480+side*227;
  yarn([=](float u){
    float a=2*pi*u;
    return V{x+side*(49-49*cosf(a)),300+side*(56*(cosf(a)-1)+36*sinf(a)),47+9*sinf(a)};
  },370,13,pine,ease(t*5));
 }
 for(int k=0;k<8;k++){
  float f=ease((t-.055f*k)/.31f);
  if(f<=0)continue;
  float a=k*pi/4-pi/2;
  for(int j=0;j<2;j++){
   yarn([=](float u){
    float q=2*pi*u,r=34+(70-14*j)*(1-cosf(q)),w=(47-22*j)*sinf(q)*(1-.22f*cosf(q));
    return V{480+r*cosf(a)-w*sinf(a),300+r*sinf(a)+w*cosf(a),79+15*sinf(q)+6*j};
   },435,14,j?V{247,145,111}:pink,sat(2*f-j));
  }
 }
 yarn([](float u){float a=u*5*pi,r=54-52*u;return V{480+r*cosf(a),300+r*sinf(a),109+16*u};},650,14,gold,ease((t-.55f)/.32f));
}
void frame(int mode,float t){
 fill(depth,depth+W*H,0);
 if(!mode)heart(t);else if(mode==1)cast(t);else if(mode==2)chainFilm(t);else bloom(t);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int i=y*W+x;
  float z=depth[i],ao=0;
  for(int j=0;j<24;j++){
   float a=j*2.39996f,r=(j+1)*(z?1.12f:1.9f);
   int X=x+int(r*cosf(a)-(z?0:10)),Y=y+int(r*sinf(a)-(z?0:16));
   if(X>=0&&Y>=0&&X<W&&Y<H)ao+=sat((depth[Y*W+X]-z-1)/(r+5));
  }
  V c=z?color[i]:V{249,237,217}*(1.022f-.067f*(x+y)/(W+H));
  c=c*(1-ao*(z?.023f:.012f))+V{1,1,1}*(noise(i)*(z?13:4));
  int j=3*i;
  for(float v:{c.x,c.y,c.z})pixels[j++]=clamp(v,0.f,255.f);
 }
 fwrite(pixels,1,sizeof(pixels),stdout);
}
int main(int argc,char**argv){
 int mode=atoi(argv[1]),n=atoi(argv[2]);
 if(n==1)frame(mode,.85f);
 else for(int i=0;i<n;i++)frame(mode,float(i)/(n-1));
}
