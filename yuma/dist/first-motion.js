import {smooth} from './depth.js'
import {illustration} from './illustration.js'
import {drawHands} from './hands.js'
import {kitten,ball} from './kitten.js'

const mix=(x,y,a)=>x+(y-x)*a
const pair=(a,b,p)=>a.map((v,i)=>mix(v,b[i],p)).join(' ')

function ring(c,x,y,r,progress){
 const grow=1+.14*Math.sin(progress*Math.PI*4)
 c.save()
 c.beginPath();c.arc(x,y,r*grow,0,2*Math.PI)
 c.fillStyle='#ffdc8242';c.fill()
 c.strokeStyle='#fffdfa';c.lineWidth=9;c.stroke()
 c.strokeStyle='#85511c';c.lineWidth=4;c.stroke()
 c.restore()
}
function pinch(b,x,y,right,angle=-.45){
 b.base(x,y+8,right)
 b.pad(x,y-15,right,angle)
}
function ends(c,b,step,t){
 const s=smooth(t,.04,.86)
 const x=step?288-157*s:386-246*s
 const y=step?207:253
 const bx=507,by=197
 if(step)pinch(b,x-18,y,false)
 b.yarn(`M${x} ${y} Q${(x+bx)/2} ${step?323-107*s:304} ${bx} ${by+52}`,1,17)
 ball(c,bx,by,93,-(step?2.5+s:s*2.5))
 if(!step){
  if(t<.83)b.arrow(x-12,181,x-95,181,5)
  ring(c,x,y,25,t)
 }else{
  b.thumb(x-25,y+5)
  c.save();c.setLineDash([6,9])
  b.line(`M${x+5} 123 V145 H419 V123`,'#73442a',4)
  c.restore()
  if(t<.79)b.arrow(x-20,103,x-85,103,4)
 }
}
// A single tabletop view carries the two coloured sections through five
// movements. The ball end forms a bight, never a free end through the loop.
function slip(c,b,time){
 const cross=smooth(time,.03,.92),hold=smooth(time,1,1.76)
 const lift=smooth(time,2.04,2.89),tight=smooth(time,3.08,3.88)
 const x=310,y=249
 const radius=1-tight*.84
 const lx=-70+337*hold-69*tight,ly=330-64*hold+21*tight
 const rx=475-115*cross-24*hold+18*tight-55*Math.sin(cross*Math.PI),ry=99+120*cross-124*lift-68*Math.sin(cross*Math.PI)
 pinch(b,lx+7,ly,false)
 pinch(b,rx,ry,true,-.15)
 const bend=pair([461,126],[x-52*radius,y-42*radius],cross)
 const top=pair([423,149],[306,y-169*radius],cross)
 const mid=pair([479,145],[310,249-166*lift],cross)
 // Trace the tail up the right edge. The ball strand returns across it.
 b.yarn(`M49 315 Q${188-22*tight} 310 ${x} ${y} C${pair([366,225],[x+142*radius,y-61*radius],cross)} ${pair([397,205],[x+103*radius,y-169*radius],cross)} ${top} C${pair([433,131],[x-88*radius,y-170*radius],cross)} ${pair([449,117],[x-117*radius,y-82*radius],cross)} ${bend}`,0,16)
 const turn=pair([465,128],[x-28*radius,y-15*radius],cross)
 b.yarn(`M${bend} L${turn} Q${pair([471,132],[x-12*radius-60*lift,y-4*radius-164*lift],cross)} ${mid} C${pair([475,157],[327+50*lift,254-174*lift],cross)} ${pair([482,186],[335+52*lift,259-68*lift],cross)} ${pair([499,203],[353-49*lift,263-14*lift],cross)} Q${485-95*cross} ${249+36*cross} 692 260`,1,16)
 b.thumb(lx,ly)
 b.thumb(rx+7,ry+8,true,-.17)
 if(time<.74)b.arrow(409,90,237,199,66)
 else if(time<=2)ring(c,308,249,34,time)
 else if(time<2.79)b.arrow(215,218,218,95,-15)
 else if(time>3&&time<3.87)b.arrow(249,214,147,248,14)
 else if(time>3.87)ring(c,310,246,31,time)
}
function tool(c,b,step,t,crochet){
 const enter=step===0?smooth(t,.06,.87):1,fit=step===1?smooth(t,.04,.88):0
 const tip=662-447*enter
 const y=137+8*fit,top=62+69*fit
 const gripX=tip+225
 pinch(b,262-18*fit,y+72)
 pinch(b,gripX,173,true)
 b.yarn(`M-34 308 Q174 279 300 ${y+52} q17 -21 38 -6 q10 26 -36 20`,0,16)
 b.yarn(`M306 ${y+49} Q${202+96*fit} ${top} 320 ${top}`,1,16)
 if(crochet)b.hook(tip,145,.06)
 else b.needle(tip,145,.06)
 b.yarn(`M320 ${top} Q${413-61*fit} ${top} 330 ${y+50} Q433 ${295-49*fit} 675 ${305-82*fit}`,1,16)
 b.thumb(265-18*fit,y+87)
 b.thumb(gripX,168,true)
 if(!step&&t<.83)b.arrow(489,94,368,100,-9)
 if(step&&t<.86)b.arrow(391,311,501,291,16)
 if(fit>.86)ring(c,327,154,43,t)
}
function grasp(c,b,t,crochet){
 const s=smooth(t,.04,.9)
 if(crochet){
  const iy=157-93*s
  b.base(165,290);b.pad(256,248)
  b.index(-23,269,136,iy)
  pinch(b,479,164,true)
  b.yarn('M293 232 Q293 110 330 118',0)
  b.yarn(`M-20 ${iy+58} Q90 ${iy-36} 127 ${iy-23} Q163 ${iy-20} 304 231`,1)
  b.hook(246,135,.1)
  b.yarn('M330 118 Q369 126 291 232 q-10 21 -55 164',0)
  b.thumb(255,260);b.thumb(472,161,true)
  ring(c,133,iy,35,t)
 }else{
  const X=500-119*s,Y=254-81*s
  pinch(b,146,186);pinch(b,X+131,Y+58,true)
  b.yarn('M284 247 Q253 119 292 116',0)
  b.needle(358,121,Math.PI-.18)
  b.yarn('M292 116 Q330 129 296 244 Q232 329 196 400',0)
  b.yarn('M289 243 Q331 265 332 402',1)
  b.needle(X,Y,.41,true)
  b.thumb(144,195);b.thumb(X+130,Y+63,true)
  if(t<.8)b.arrow(523,156,431,110,13)
  else ring(c,X,Y,25,t)
 }
}
function count(c,b,t,crochet){
 if(crochet){
  b.hook(202,100,.06)
  b.yarn('M342 206Q288 54 343 86Q393 123 342 206Q458 245 662 260',1)
  b.yarn('M340 195 Q303 186 268 215 Q287 241 316 259 Q341 231 340 195',0,17)
  b.yarn('M310 255Q310 304 222 360',0)
  const s=smooth(t,.08,.79)
  const x=s<.5?268+96*s:316+48*(s-.5)
  const y=s<.5?215+88*s:259-128*(s-.5)
  ring(c,x,y,24,t)
 }else{
  b.yarn('M276 259Q237 135 277 118',0)
  b.yarn('M385 252Q335 129 369 108',1)
  b.needle(494,108,Math.PI-.14)
  b.yarn('M277 118Q326 118 276 259 Q246 299 132 370',0)
  b.yarn('M276 259 Q328 215 385 252',0)
  b.yarn('M369 108Q411 100 385 252 Q462 281 610 307',1)
  const s=smooth(t,.37,.63)
  ring(c,277+92*s,139-11*s,42,t)
 }
}
// Count only finished stitches. The active loop on the hook is excluded.
function practice(c,b,t,crochet){
 if(crochet){
  b.yarn('M349 151 Q309 43 349 53',1)
  b.hook(213,64,.06)
  b.yarn('M349 53 Q385 68 349 151 Q436 170 655 255',1)
  b.yarn('M256 314 Q237 353 147 395',0)
  for(let i=2;i>=0;i--){
   c.save();c.translate(349-31*i,142+56*i)
   b.yarn('M0 0 Q-43 -11 -67 15 Q-50 43 -31 56 Q-5 44 0 0',0,17)
   c.restore()
  }
  const step=smooth(t,.17,.30)+smooth(t,.46,.59)-smooth(t,.76,.88)
  ring(c,317-31*step,162+56*step,40,t)
  if(t>.84)b.arrow(440,202,343,218,11)
 }else{
  for(let i=0;i<3;i++){
   const x=209+i*92,y=145-i*13
   b.yarn(`M${x} ${y+120} q-43 -121 0 -137`,i===2?1:0)
  }
  b.needle(498,104,Math.PI-.14)
  b.yarn('M209 265 Q249 224 301 252 Q350 215 393 239 M209 265 Q165 318 119 391',0)
  b.yarn('M393 239 Q457 282 597 307',1)
  for(let i=0;i<3;i++)b.yarn(`M${209+i*92} ${128-i*13} q43 7 0 137`,i===2?1:0)
  const step=smooth(t,.21,.4)+smooth(t,.6,.79)
  ring(c,209+92*step,145-13*step,41,t)
 }
}
export function drawFirst(canvas,kind,t,left=false,crochet=false,pin=0){
 const c=canvas.getContext('2d')
 c.setTransform(canvas.width/640,0,0,canvas.height/374,0,0)
 c.clearRect(0,0,640,374)
 c.save()
 c.lineCap='round';c.lineJoin='round'
 if(left){c.translate(640,0);c.scale(-1,1)}
 const b=illustration(c)
 if(kind==='welcome')kitten(c,t,pin)
 else if(kind<2)ends(c,b,kind,t)
 else if(kind<6)slip(c,b,kind-2+t)
 else if(kind<8)tool(c,b,kind-6,t,crochet)
 else if(kind===8)grasp(c,b,t,crochet)
 else if(kind===13)practice(c,b,t,crochet)
 else if(kind===12)count(c,b,t,crochet)
 else{
  c.restore()
  drawHands(canvas,crochet?6:1,kind-9,t,left,false,true)
  return
 }
 c.restore()
}
