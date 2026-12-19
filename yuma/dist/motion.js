// Vector drawing in a 480 × 280 working area. The same time value always
// produces the same pose, including when dragging the playhead backwards.
const old=['#345d55','#649487','#b8d3b7']
const yarn=['#a4432c','#e17b53','#ffc39b']
const wood=['#6f4324','#bd8554','#ffe2a5','#d1955a','#7c482b']
const green=['#172f30','#32695e','#91b8a2','#376e61','#183e39']
const gold=['#86542a','#ce8c38','#ffe6a3','#db9847','#83491d']
const mix=(x,y,t)=>x+(y-x)*t
function ease(t,a=0,b=1){
 const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return v*v*(3-2*v)
}
function brush(c){
 function line(d,w,color,dash=[]){
  c.lineCap='round';c.lineJoin='round';c.setLineDash(dash)
  c.lineWidth=w;c.strokeStyle=color;c.stroke(new Path2D(d));c.setLineDash([])
 }
 function strand(d,color=old,w=13){
  const [dark,mid,shine]=color
  line(d,w+2,dark)
  line(d,w,mid)
  c.save();c.translate(-1,-2)
  line(d,w*.4,shine+'99')
  line(d,w*.6,shine+'77',[1.2,6.4])
  c.restore()
  line(d,1.2,dark+'77',[2,4])
 }
 function tool(x,y,angle,palette=green,hook=false){
  c.save()
  c.translate(x,y);c.rotate(angle*Math.PI/180)
  const g=c.createLinearGradient(0,-11,0,11)
  palette.forEach((v,k)=>g.addColorStop(k/4,v))
  const d=hook?'M380 -11 H87 Q68 -11 35 -6 C14 -6 10 -16 1 -6 C-12 10 8 24 27 6 Q10 11 17 2 Q35 6 77 11 H380Z':
   'M380 -11 H65 Q43 -11 2 -2 Q-3 0 2 2 Q43 11 65 11 H380Z'
  const p=new Path2D(d)
  c.fillStyle=g;c.strokeStyle=palette[0];c.lineWidth=1.2
  c.shadowColor='#43281135';c.shadowBlur=6;c.shadowOffsetY=4;c.fill(p);c.shadowColor='transparent';c.stroke(p)
  line('M65 -6 H370',1.1,'#fff6df80')
  if(hook)line('M183 0 H360',24,green[1])
  c.restore()
 }
 function cue(x,y,r=28){
  c.save()
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle='#ffdb641c';c.fill();c.strokeStyle='#fffcec';c.lineWidth=5;c.stroke()
  c.lineWidth=2;c.strokeStyle='#553f2d';c.setLineDash([4,5]);c.stroke()
  c.restore()
 }
 function route(x,y,x2,y2){
  if(Math.hypot(x2-x,y2-y)<12)return
  const a=Math.atan2(y2-y,x2-x)
  c.save();c.translate(x2,y2);c.rotate(a)
  const d='M'+(-Math.hypot(x2-x,y2-y))+' 0 H0 M-10 -7 L0 0 -10 7'
  line(d,7,'#fffdf3');line(d,3,'#553f2d');c.restore()
 }
 function fabric(x,y,count,rows=3){
  for(let k=rows-1;k>=0;k--){
   for(let j=0;j<count;j++){
    c.save();c.translate(x-j*44,y+32*k)
    strand('M-18 -13 Q-16 6 0 21 Q16 6 18 -13',old,14)
    c.restore()
   }
  }
 }
 return {line,strand,tool,cue,route,fabric}
}
function slip(b,t,hook){
 const {tool,strand,cue,route}=b
 const twist=ease(t,0,.88),lift=ease(t,1,1.88),insertion=ease(t,2,2.5),tight=ease(t,2.48,3)
 const size=83*twist-68*tight,y=171+34*tight
 const top=148-lift*85+tight*35
 strand(`M-10 228 Q123 237 213 ${y} C${213+size*1.65} ${y-size*.45} ${213+size*1.12} ${y-size*1.55} 213 ${y-size*1.55} C${213-size*1.4} ${y-size*1.55} ${213-size*1.6} ${y-size*.2} 231 ${y+8}`,old,15)
 strand(`M231 ${y+8} C${310+40*twist} 201 398 113 484 126`,yarn)
 if(lift>0){
  const spread=lift*(36-tight*15)
  strand(`M220 ${y+3} C${204-spread} ${top+30} ${216-spread} ${top} 224 ${top} Q${245+spread} ${top-6} 245 ${y}`,yarn)
 }
 if(insertion>0){
  tool(430-272*insertion,147-42*insertion+23*tight,8,hook?gold:wood,hook)
  strand(`M224 ${top} Q${245+36-tight*15} ${top-6} 245 ${y}`,yarn)
 }
 if(t<1){cue(219,y,27);route(287,175,293,113)}
 else if(t<2){cue(222,top,26);route(148,156,148,77)}
 else{cue(231,121+22*tight,44);route(370,78,298,69)}
}
function knit(b,t,i){
 const {strand,tool,cue,route,fabric}=b
 const purl=i===3,cast=i===1,dec=i===11
 const insert=ease(t,0,.85),wrap=ease(t,1,1.47),pull=ease(t,1.42,1.97),release=ease(t,2.1,2.88)
 const x=mix(purl?350:276,dec?146:194,insert)+48*pull+44*release
 const y=mix(purl?98:190,purl?84:51,insert)+(purl?-39:46)*pull-22*release
 const ox=cast?0:-release*(dec?106:66)
 const front=()=>tool(290+ox,100,165,wood)
 const moving=()=>tool(x,y,purl?35:42)
 if(!cast)fabric(237,204,6)
 const leg=(k,far)=>{
  const z=237-50*k
  const top=84+13*k
  if(far)strand(`M${z-22} ${199+k*2} Q${z-31} ${top} ${z} ${top}`,old)
  else strand(`M${z} ${top} Q${z+28} ${top} ${z+22} ${199+k*2}`,old)
 }
 const lead=`M237 201 Q${343-92*wrap} ${purl?247:44} 478 ${purl?183:32}`
 if(!purl&&!wrap)strand(lead,yarn)
 if(!purl&&pull<.5)moving()
 front()
 // Form the exposed leg above the tool, holding the next stitches stationary.
 for(let k=cast?0:5;k>=0;k--){
  const dropping=k===0||(k===1&&dec)
  const z=237-50*k+(dropping?release*(cast?-18:15):0),base=116+13*k
  const height=base-32+(dropping&&!cast?release*76:0)
  const spread=(dropping&&!cast?22-5*release:18)
  strand(`M${z-spread} ${199+k*2} Q${z-spread-9} ${height} ${z} ${height} Q${z+spread+6} ${height} ${z+spread} ${199+k*2}`,old)
 }
 if(purl||pull>=.5)moving()
 // Redraw the near leg of the loop over the inserted tip. A purl enters
 // from the opposite side. Do not cover the loop being pulled forward.
 if(t<1.6&&insert>.4){
  if(purl)leg(0,true)
  else{
   leg(0,false)
   if(dec)leg(1,false)
  }
 }
 if(purl&&!wrap)strand(lead,yarn)
 const loopX=x+43,loopY=y+(purl?32:37)
 if(wrap>0){
  const cx=cast?mix(loopX,271,release):loopX,cy=cast?mix(loopY,107,release):loopY
  const a=mix(237,cx,wrap),h=mix(185,cy,wrap)
  strand(`M237 196 Q${a-54*wrap} ${h+62*wrap} ${a-11*wrap} ${h-14*wrap} Q${a+27*wrap} ${h-35*wrap} ${a+19*wrap} ${h+16*wrap} C${a+22} ${h+41} 400 ${purl?233:49} 490 ${purl?176:44}`,yarn)
 }
 if(purl&&release>.4)strand('M227 179 Q269 195 301 173',yarn,11)
 if(t<1){cue(x,y,23);route(purl?330:270,purl?59:99,purl?245:212,purl?51:37)}
 else if(t<2){cue(loopX,loopY,42);route(342,purl?142:56,342,purl?66:132)}
 else if(cast){cue(271,108,35);route(357,68,284,68)}
 else{cue(256,159,dec?62:43);route(163,38,93,56)}
}
function bind(b,t){
 const {strand,tool,route,cue,fabric}=b
 const first=ease(t,0,.36),second=ease(t,.4,.86),enter=ease(t,1,1.46),lift=ease(t,1.4,2)
 const over=ease(t,2,2.52),down=ease(t,2.5,2.94)
 fabric(352,213,6)
 const x=294-94*over,y=128-lift*66+down*117
 tool(221,86,30)
 if(second)strand(`M224 200 Q221 ${207-second*137} 248 ${184-second*104} Q279 93 260 197`,yarn)
 tool(110+enter*196-over*104,154-enter*36-lift*64+down*103,159,wood)
 if(first)strand(`M277 201 C261 154 ${x-28} ${210-(226-y)*first} ${x} ${206-(226-y)*first} Q${x+34} ${y-22} 315 207`,old)
 strand('M258 188 Q373 95 480 97',yarn)
 if(t<1){cue(268,123,61);route(353,70,300,44)}
 else if(t<2){cue(x,y,39);route(358,143,358,72)}
 else{cue(x,y,31);route(219,36,157,93)}
}
function rib(b,t){
 const {tool,strand,fabric,cue,route}=b
 const n=t<1?1:t<2?2:6
 const filled=t<2?t:2+4*ease(t,2,2.95)
 tool(410,76,180,wood)
 fabric(368,153,7,4)
 for(let i=0;i<7;i++){
  const x=107+i*43,v=ease(filled,i,i+.88)
  strand(`M${x-13} 142 Q${x-21} 44 ${x} 47 T${x+13} 142`,v>.45?yarn:old)
  for(let j=0;j<4;j++){
   const y=153+32*j
   if(i%2)strand(`M${x-15} ${y} q14 14 30 0`,old,14)
  }
  if(i<n&&v>0){
   if(i%2)strand(`M${x-15} 126 q14 ${v*18} 30 0`,yarn)
   else strand(`M${x-15} 111 q4 ${v*22} 15 26 q13 -16 15 -26`,yarn,10)
  }
 }
 const x=107+Math.min(5,Math.floor(filled))*43
 cue(x,97,37);route(x-22,30,x+21,30)
}
function finishOff(b,t){
 const {strand,tool,cue,route,fabric}=b
 fabric(233,189,6,4)
 const extend=ease(t,0,.87),pull=ease(t,1,1.85),sew=ease(t,2,2.92)
 const y=130-67*extend+111*pull
 tool(148+352*pull,y+17,5,gold,true)
 strand(`M213 193 Q142 ${y} 204 ${y} C280 ${y} 227 151 246 190`,yarn)
 const end=443-210*pull-152*sew
 if(sew)tool(end,191,0,green)
 strand(`M246 190 Q${384-102*pull} ${226-85*sew} ${end} ${109+88*sew}`,yarn)
 if(sew>.4)strand('M153 174 Q157 191 175 209',old)
 cue(t<1?204:end,t<1?y:109+88*sew,30)
 if(t<1)route(119,141,119,66)
 else if(t<2)route(326,95,253,63)
 else route(198,141,84,141)
}
function crochet(b,t,i){
 const {tool,strand,fabric,route,cue}=b
 const chain=i===6,double=i===8,half=i===12,increase=i===13
 if(increase&&t<1){
  // Work the first stitch before returning to its shared base.
  crochet(b,t*2.999,7)
  return
 }
 const grab=chain?ease(t,1,1.9):ease(t,half||increase?1:0,half||increase?1.43:double?.47:.86)
 const out=chain?ease(t,2,2.9):ease(t,double?.45:1.4,double?.95:1.97)
 const close=ease(t,2,2.87),middle=double?ease(t,1,1.87):0
 const x=chain?214-60*ease(t,0,.85)-45*grab+138*out:198-80*grab+46*out+57*middle+101*close+75*ease(t,2.85,3)
 const y=chain?137-26*ease(t,0,.85)-28*grab+32*out:85+67*grab-79*out+13*close
 const angle=chain?10:13-20*grab+19*out
 const baseX=x+21
 const baseY=y+5
 if(!chain){
  fabric(356,183,7,4)
  for(let j=0;j<7;j++){
   const cx=356-j*44
   strand(`M${cx-20} 159 Q${cx} 183 ${cx+20} 159`,old,14)
  }
  if(increase){
   strand('M180 169 Q202 130 273 120 M180 169 Q240 165 288 114',old,13)
   strand('M249 115 q15 19 39 -1',old)
  }
 }else{
  for(let j=0;j<4;j++)strand(`M${235-24*j} ${184+31*j} q-51 -10 -34 25 q34 28 34 -25`,old,14)
 }
 const wrap=double||half
 const band=wrap?ease(t,0,.49):0
 const waiting=chain?out:close
 const frontX=chain?220:182
 const entry=chain?185:170
 // Three phases: catch at the base, draw up, then pass through the old loops.
 const drawX=chain?mix(frontX+28*(1-ease(t,0,.85)),baseX,grab):mix(167,baseX,grab)
 const drawY=chain?mix(121,y,grab):mix(169,y,grab)
 strand(`M-10 33 Q81 9 ${drawX} ${drawY} Q${drawX+15} ${drawY+34} ${frontX} ${entry+13}`,yarn)
 tool(x,y,angle,gold,true)
 if(!chain&&out<.6)strand('M160 159 Q180 182 200 159',old,15)
 function loop(cx,cy,opacity,color){
  if(opacity<=0)return
  const head=mix(174,cy-24,opacity)
  strand(`M${frontX} ${entry+16} Q${cx-24} ${cy+49} ${cx-11} ${head+9} Q${cx+20} ${head-18} ${cx+11} ${head+30} Q${cx+8} ${cy+54} ${frontX+20} ${entry+18}`,color,12)
 }
 const slope=Math.tan(angle*Math.PI/180)
 const height=cx=>y+slope*(cx-x)
 const last=chain?236:293
 loop(last,height(last),1-ease(waiting,.64,.94),old)
 if(wrap)loop(247,height(247),band*(1-ease(double?middle:close,.48,.76)),old)
 if(!chain)loop(201,height(201),out*(1-ease(double?middle:close,.18,.54)),yarn)
 if(double&&middle>0)loop(246,height(246),middle*(1-ease(close,.21,.63)),yarn)
 if(waiting>.19)loop(x+41,height(x+41),ease(waiting,.19,.86),yarn)
 if(chain&&waiting>.53)strand('M221 157 Q254 210 184 192',old)
 if(increase&&close>.5)strand('M185 164 Q202 95 242 95 L209 125',yarn,12)
 if(chain&&t<1){cue(235,height(235),31);route(236,78,171,58)}
 else if(half&&t<1){cue(251,94,32);route(199,46,273,46)}
 else if(t<1&&!chain){cue(182,162,34);route(119,89,157,134)}
 else if(t<2){cue(baseX,baseY,31);route(90,147,90,75)}
 else{cue(baseX,baseY,29);route(202,36,329,36)}
}
export function drawFrame(canvas,i,step,progress,left,zoom){
 const c=canvas.getContext('2d')
 const w=canvas.width,h=canvas.height
 c.setTransform(w/480,0,0,h/280,0,0)
 c.clearRect(0,0,480,280)
 if(left){c.translate(480,0);c.scale(-1,1)}
 if(zoom){c.translate(240,136);c.scale(1.32,1.32);c.translate(-240,-129)}
 const b=brush(c)
 const t=step+Math.min(.99999,Math.max(0,progress))
 if(i===0||i===5)slip(b,t,i===5)
 else if(i===4)bind(b,t)
 else if(i===10)rib(b,t)
 else if(i===9)finishOff(b,t)
 else if([1,2,3,11].includes(i))knit(b,t,i)
 else crochet(b,t,i)
}
