import {illustration} from './illustration.js'
import {smooth} from './depth.js'
import {drawFirst} from './first-motion.js'
import {drawHands} from './hands.js'

const PI=Math.PI
const mix=(a,b,t)=>a+(b-a)*t
function begin(canvas,left=false){
 const c=canvas.getContext('2d')
 c.setTransform(canvas.width/640,0,0,canvas.height/374,0,0)
 c.clearRect(0,0,640,374);c.save()
 c.lineCap='round';c.lineJoin='round'
 if(left){c.translate(640,0);c.scale(-1,1)}
 return c
}
const thread=[
 ['#903c38','#d66958','#ffb089','#c35648'],
 ['#355739','#769052','#c0ce8e','#556d43']
]
function cord(c,path,tool=0,w=17){
 const [edge,mid,light,rib]=thread[tool],p=new Path2D(path)
 c.save()
 for(const [i,[color,width]] of [[edge,w+2.7],[mid,w],[light,w*.6],[rib,w*.73]].entries()){
  if(i===2)c.translate(-1,-1.6)
  if(i===3){c.setLineDash([1.4,4.8]);c.globalAlpha*=.6}
  c.strokeStyle=color;c.lineWidth=width;c.stroke(p)
 }
 c.restore()
}
function shadow(c,x,y,w,h){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI)
 c.fillStyle='#96502619';c.fill()
}
// Knit bumps and crossed crochet posts are drawn in the strip's local frame.
function column(c,tool,x,y,scale=1,marked=false){
 c.save();c.translate(x,y);c.scale(1,scale)
 for(let j=0;j<3-tool;j++){
  const v=(j-1+tool*.5)*36
  const path=tool?
   `M-13 ${v-22} Q8 ${v} 16 ${v+15} M18 ${v-18} Q-8 ${v} -17 ${v+17}`:
   `M-17 ${v-20} Q25 ${v-22} 13 ${v+3} Q7 ${v+20} -14 ${v+18}`
  cord(c,path,tool,18)
  if(!tool)cord(c,`M-12 ${v-5} Q-4 ${v+9} 15 ${v}`,tool,16)
 }
 if(marked){
  c.beginPath();c.arc(0,-74,6,0,2*PI);c.fillStyle='#b75c29';c.fill()
 }
 c.restore()
}
function strip(c,tool,pinch=0){
 shadow(c,320,249-tool*15,217,16)
 for(let i=0;i<12;i++){
  const d=(i-5.5)/5.5
  column(c,tool,320+36*(i-5.5),187,1-pinch*.65*Math.pow(1-Math.abs(d),1.5))
 }
}
function gold(c,x,front){
 for(const [color,w,off] of [['#775024',20,0],['#d99a3d',16,0],['#ffe3a1',8,-2],['#fff7d3',3,-3]]){
  c.beginPath();c.ellipse(x+off,187,43,109,0,front?-PI/2:PI/2,front?PI/2:1.5*PI)
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
}
function stitchNeedle(b,x,y,a){
 const dx=Math.cos(a),dy=Math.sin(a)
 const line=`M${x} ${y} l${-dx*132} ${-dy*132}`
 b.line(line,'#54534c',8);b.line(line,'#f1f0e1',4)
 const X=x-132*dx,Y=y-132*dy
 b.line(`M${X} ${Y}l${dx*17} ${dy*17}`,'#5f5b4c',4)
}
// The leading half passes through the ring, then rotates out of the plane.
function keyFob(c,b,kind,t){
 const s=smooth(t,.05,.91)
 const ring=kind==='ring',fold=ring?0:kind==='fold'?s:1
 const testing=kind==='test'?Math.sin(PI*s)*.95:0
 const X=ring?585-265*s:320+94*fold+testing*10
 c.save();c.translate(94*fold,0)
 shadow(c,320-104*fold,251,221-93*fold,15)
 gold(c,X-94*fold,false)
 for(let i=0;i<6;i++)column(c,1,122+36*i,187+18*fold)
 for(let i=5;i>=0;i--){
  const d=18+36*i
  c.save()
  c.translate(320+d*Math.cos(PI*fold),187-13*fold-d*.41*Math.sin(PI*fold))
  c.rotate(-.18*Math.sin(PI*fold));c.scale(Math.max(.24,Math.abs(Math.cos(PI*fold))),1)
  column(c,1,0,0)
  c.restore()
 }
 gold(c,X-94*fold,true)
 if(ring&&s<.95)b.arrow(548,50,334,50,-16)
 if(kind==='fold'&&s<.96)b.arrow(470,120,160,116,131)
 if(kind==='sew'||kind==='test'){
  const q=kind==='sew'?s*6:6
  for(let i=0;i<6;i++){
   const r=Math.max(0,Math.min(1,q-i))
   if(r===0)continue
   const y=145+(i<3?i:5-i)*29
   cord(c,`M143 ${y} q${-49*r} ${-15*r} ${-49*r} ${20*r}`,1,10)
  }
  if(q<6){
   const y=145+29*(q<=3?q:6-q),x=106+Math.cos(q*PI*2)*42
   stitchNeedle(b,x,y,2.7)
   cord(c,`M${x+114} ${y-53} Q362 8 514 142`,1,8)
  }
  if(kind==='test'){b.arrow(84,188,5,188,0);b.arrow(388,188,487,188,0)}
 }
 c.restore()
}
function bow(c,b,kind,t){
 const s=smooth(t,.05,.9),pinch=kind==='cinch'?s:1
 if(kind==='cinch'){
  const y=64+73*s
  b.base(182,y,false);b.pad(286,y)
  b.base(470,374-y,true);b.pad(352,374-y,true)
 }
 strip(c,0,pinch)
 if(kind==='cinch'){
  b.thumb(280,70+60*s,false,-.12);b.thumb(360,306-60*s,true,-.12)
  if(s<.74){b.arrow(334,42,334,116,0);b.arrow(305,330,305,257,0)}
  return
 }
 const q=kind==='wrap'?4*s:4
 for(let i=0;i<4;i++){
  const f=Math.min(1,Math.max(0,q-i))
  if(f)cord(c,`M${300+i*14} 155 q${-6*f} ${24*f} 0 ${64*f}`,0,13)
 }
 if(kind==='wrap'&&q<4){
  const y=155+64*(q%1)
  cord(c,`M${300+Math.floor(q)*14} ${y} C398 ${y+32} 453 ${85+Math.sin(q*PI*2)*80} 653 93`,0,12)
 }
 if(kind==='knot'){
  const shrink=1-smooth(t,.52,.94)
  for(const side of [-1,1]){
   const x=320+side*146*shrink
   cord(c,`M320 186 Q${x} ${186+side*89*shrink} ${x} ${186-side*105*shrink}`,0,11)
  }
  cord(c,`M309 195 q${28+26*(1-s)} -38 28 -7 q-11 19 -27 0`,0,11)
 }
}
function weave(c,b,t,tool){
 const s=smooth(t,.03,.93)
 const start=tool?209:145,length=tool?143:340
 const x=start+length*(1-Math.abs(2*s-1)),y=171+36*smooth(s,.45,.55)
 if(tool)keyFob(c,b,'sew',1)
 else strip(c,0)
 const p=`M${start} 171 H${start+length*Math.min(1,2*s)}`+(s>.5?`q16 18 0 36 H${x}`:'')
 cord(c,p,tool,10)
 for(let j=0;j<(tool?4:10);j++)cord(c,`M${start+10+j*36} 154q-10 32 0 61`,tool,13)
 if(s<1)stitchNeedle(b,x,y,PI*smooth(s,.43,.56))
}
function fasten(c,b,t,tool){
 const s=smooth(t,.03,.7),pull=smooth(t,.7,.96)
 const r=1-.91*pull
 for(let i=0;i<3;i++)column(c,tool,284+36*i,310,.8)
 cord(c,`M303 267 C${320-r*124} ${259-243*r} ${320+r*126} ${259-243*r} 337 267`,tool)
 const x=480-296*s-55*pull,y=135+57*s-88*pull
 cord(c,`M326 255 Q413 190 ${x} ${y}`,tool,14)
 b.thumb(x-20,y-12,false,-.18)
 if(s<.97)b.arrow(395,67,224,67,13)
}
function passOver(c,b,t,last){
 const s=smooth(t,.09,.92),lift=Math.sin(PI*s),reset=smooth(t,.83,.99)
 const x=402-207*s,y=150-113*lift+91*s
 const tipX=x+8-reset*59,tipY=y+6-reset*39
 const angle=PI-.35
 // One supply needle lifts the back loop. The waiting stitch rides its shaft.
 const u=Math.max(86,tipX-185),v=tipY+(tipX-u)*Math.tan(.35)
 const tip=illustration(c)
 if(!last)cord(c,`M236 266 Q${u-27} ${v-10} ${u} ${v-18}`)
 cord(c,'M313 268 Q273 103 318 130')
 cord(c,`M368 274 Q${x-46} ${y-24} ${x} ${y-14}`)
 tip.needle(238,148,.07,true)
 tip.needle(tipX,tipY,angle)
 if(!last)cord(c,`M${u} ${v-18} Q${u+11} ${v+48} 255 276`)
 cord(c,'M318 130 Q352 132 331 268')
 cord(c,`M${x} ${y-14} Q${x+29} ${y-4} 385 276`)
 for(let i=0;i<5;i++)column(c,0,236+36*i,310,.82)
 if(s<.62)b.arrow(446,89,228,123,87)
}
function turn(c,b,t,tool){
 const s=smooth(t,.12,.9),angle=PI*s
 c.save()
 c.translate(320,185)
 c.scale(Math.cos(angle),1)
 c.translate(-320,-185)
 if(!tool){
  for(let i=0;i<3;i++)cord(c,`M${243+i*74} 212 q-34 -143 5 -129`,0)
  b.needle(142,107,0,true)
  for(let i=0;i<3;i++)cord(c,`M${248+74*i} 83 q45 2 18 128`,0)
 }else{
  for(let i=0;i<2;i++)cord(c,`M${322+i*129} 161 q-28 57 -131 0 q64 -54 131 0`,1,21)
  cord(c,'M194 159 q-88 -32 -5 -65 q40 14 5 65',1,14)
 }
 for(let i=0;i<6;i++)column(c,tool,230+i*36,tool?214:249,.84)
 c.restore()
 if(tool)b.hook(mix(132,387,s),69,.04)
 if(s<.9)b.arrow(167,285,473,286,100)
 else if(tool)b.arrow(398,89,361,136,-8)
}
export function drawMini(canvas,kind,tool,t,left=false){
 if(typeof kind==='number')return drawFirst(canvas,kind,t,left,!!tool)
 if(kind==='two'||kind==='last'){
  const first=kind==='two'&&t<.5
  return drawHands(canvas,2,0,3*(kind==='two'?(first?2*t:2*t-1):t),left,false,false,first?0:1,kind==='last'?2:3)
 }
 const c=begin(canvas,left),b=illustration(c)
 if(kind==='turn')turn(c,b,t,tool)
 else if(kind==='over'||kind==='overLast')passOver(c,b,t,kind==='overLast')
 else if(kind==='tie')fasten(c,b,t,tool)
 else if(kind==='weave')weave(c,b,t,tool)
 else if(kind==='cinch'||kind==='wrap'||kind==='knot')bow(c,b,kind,t)
 else keyFob(c,b,kind,t)
 c.restore()
}
export function drawStrip(canvas,p,w,fraction=1){
 const c=begin(canvas),tool=p.type
 const row=w.row
 const stitches=w.stitches
 for(let i=0;i<p.rows;i++){
  const x=122+36*i
  if(i>=row){
   c.setLineDash([5,8]);c.lineWidth=3;c.strokeStyle='#b190614f'
   c.beginPath();c.roundRect(x-14,130+tool*16,28,114-tool*32,13);c.stroke();c.setLineDash([])
  }
  if(i===row-1){
   c.save();c.translate(0,10*(1-fraction));c.globalAlpha=.45+.55*fraction
   column(c,tool,x,187);c.restore()
  }else if(i<row)column(c,tool,x,187)
  if(i===row&&stitches){
   c.save();c.beginPath();c.rect(x-28,121+tool*18,56,12+stitches*37);c.clip()
   column(c,tool,x,187);c.restore()
  }
 }
 const x=122+36*Math.min(row,11)
 const b=illustration(c)
 b.arrow(x,62,x,106,0)
 shadow(c,320,274,210,11)
 c.restore()
}
