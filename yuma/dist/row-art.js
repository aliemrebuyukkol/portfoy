import {smooth} from './depth.js'
import {illustration} from './illustration.js'
import {drawHands} from './hands.js'
import {kitten} from './kitten.js'
const xs=[158,315,472]
export const spots=(tool,left)=>xs.map(x=>({x:left?640-x:x,y:tool?293:283}))
function setup(canvas,left){
 const c=canvas.getContext('2d')
 c.setTransform(canvas.width/640,0,0,canvas.height/374,0,0)
 c.clearRect(0,0,640,374);c.save()
 c.lineJoin='round';c.lineCap='round'
 if(left){c.translate(640,0);c.scale(-1,1)}
 return c
}
function needles(b,n){
 const at=2-n
 const tip=xs[at]+69
 // Work is held on two needles. Leave a gap between their tips.
 for(const [i,x] of xs.entries()){
  const k=+(i>at)
  b.yarn(`M${x-15} 192 q-33 -109 12 -112`,k,21)
 }
 b.needle(tip,110,Math.PI,false,650)
 if(n)b.needle(tip+20,110,0,true)
 else b.needle(574,149,.24,true)
 for(const [i,x] of xs.entries()){
  const k=+(i>at)
  b.yarn(`M${x-3} 80 q40 0 16 112`,k,21)
  if(i<2)b.yarn(`M${x+13} 192 q57 32 127 0`,k,17)
  b.yarn(`M${x-15} 192 q11 20 28 0`,k,17)
 }
 b.yarn('M143 192Q72 204 26 346',0,17)
 b.yarn('M485 192Q551 213 676 160',1,17)
}
function chains(b,n){
 b.yarn('M474 158 Q419 24 474 35',1,20)
 b.hook(382,63,.07)
 b.yarn('M474 35 Q517 36 474 158 Q542 139 661 188',1,20)
 b.yarn('M92 159 Q39 197 12 275',0,17)
 for(const [i,x] of xs.entries()){
  b.yarn(`M${x+53} 98 Q${x+115} 151 ${x+53} 204`,0,19)
  b.yarn(`M${x+53} 98 Q${x-15} 100 ${x-74} 151 Q${x-15} 202 ${x+53} 204`,0,20)
 }
 if(n){
  b.yarn('M280 123 Q314 28 378 87 Q377 115 340 117 M340 117 Q358 69 305 116 Q355 49 474 158',1,18)
 }
}
export function drawBoard(canvas,{tool,n},left){
 const c=setup(canvas,left),b=illustration(c)
 if(tool)chains(b,n)
 else needles(b,n)
 for(const {x,y} of spots(tool,false)){
  b.line(`M${x} 210 V${y-19}`,'#935936',3)
 }
 c.restore()
}
// Cut at the exact contact frames. Adjacent clips share the same pose.
const cuts=[[0,1,1.49,2,3],[0,1,1.48,2,2.4,3]]
export function drawMove(canvas,{tool,n,phase},left,t){
 const a=cuts[tool],time=a[phase-1]+t*(a[phase]-a[phase-1])
 drawHands(canvas,tool?7:2,0,time,left,false,false,n)
 // Give the learner a beat to see each loop before the next movement.
 if(tool&&phase===3&&t>.77&&t<1){
  const c=canvas.getContext('2d')
  c.save()
  if(left){c.translate(640,0);c.scale(-1,1)}
  for(const [j,x] of [328,395].entries()){
   const wave=smooth(t,.77+.07*j,.93+.07*j)
   if(wave<=0||wave>=1)continue
   c.globalAlpha=Math.sin(wave*Math.PI)
   c.beginPath();c.arc(x,105+j*6,27+10*wave,0,Math.PI*2)
   c.strokeStyle='#fff';c.lineWidth=8;c.stroke()
   c.strokeStyle='#844922';c.lineWidth=4;c.stroke()
  }
  c.restore()
 }
}
export function drawPrize(canvas,pin,seconds=0){
 const c=setup(canvas,false)
 kitten(c,seconds,pin)
 c.restore()
}
