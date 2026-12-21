// Exact chart thumbnails, not photographs. Input: asset index and 64 bits
// in front-view order. Colour identifies the stitch, not a yarn change.
#include <webp/encode.h>
#include <cmath>
#include <cstdio>
#include <iostream>
#include <string>
#include <algorithm>
using namespace std;
int main(){
 int id;string chart;
 const int colors[]={0xa74636,0x24665d,0x88486b,0x9b5924,0x435f86,0x617036,0x984758,0x486c75};
 const int W=512;
 static uint8_t rgb[W*W*3];
 while(cin>>id>>chart){
  if(chart.size()!=64)return 1;
  int tint=colors[(id+id/8)%8];
  for(int y=0;y<W;y++)for(int x=0;x<W;x++){
   int i=(y*W+x)*3;
   float a=(x-40)/54.f,b=(y-40)/54.f;
   float u=(a-floor(a)-.5)*54,v=(b-floor(b)-.5)*54;
   bool active=a>=0&&a<8&&b>=0&&b<8;
   bool ink=active&&chart[int(b)*8+int(a)]=='1';
   float dx=max(0.f,abs(u)-14),dy=max(0.f,abs(v)-14);
   float rim=clamp(11.5f-sqrtf(dx*dx+dy*dy),0.f,1.f);
   float shadow=clamp(11.5f-sqrtf(dx*dx+powf(max(0.f,abs(v-1.7f)-14),2)),0.f,1.f);
   float grain=sin(1.15*u+.65*v)*2+sin(x*108.77+y*17.2)*2;
   int base=ink?tint:0xfff5df;
   for(int c=0;c<3;c++){
    float bg=237-10*c+8-(x+y)*.012;
    float fg=((base>>(16-8*c))&255)-v*.36+grain;
    rgb[i+c]=clamp((active?rim*fg+(1-rim)*(bg-shadow*38):bg)+grain*.55f,0.f,255.f);
   }
  }
  uint8_t *out=nullptr;size_t size=WebPEncodeRGB(rgb,W,W,3*W,89,&out);
  if(!size)return 2;
  auto file=fopen(("dist/assets/chart"+to_string(id)+".webp").c_str(),"wb");
  if(!file||fwrite(out,1,size,file)!=size)return 3;
  fclose(file);WebPFree(out);
 }
}
