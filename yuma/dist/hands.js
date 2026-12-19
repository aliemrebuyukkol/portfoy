import {illustration} from './illustration.js'
import {smooth} from './depth.js'

const mix=(a,b,t)=>a+(b-a)*t
const pulse=t=>Math.sin(Math.PI*t)
const pt=(x,y)=>x+' '+y
const shaft=(x,y,angle,x2)=>y+(x2-x)*Math.tan(angle)

// The illustrations emphasise contact, not depth. The back half of each
// loop is drawn first and the near strand passes over the tool.
function knit(b,t,id,worked,rowWidth=3){
 const row=worked!==undefined
 const purl=id===3,cast=id===1,dec=id===11
 const enter=smooth(t,.07,.91),wrap=smooth(t,1,1.49),pull=smooth(t,1.49,1.95)
 const release=smooth(t,2.05,2.89),arc=pulse(wrap)
 const move=cast?0:(dec?103:58)*release
 const x=343-(dec?128:86)*enter+(dec?107:65)*pull+(cast?82:9)*release
 const y=172-(purl?78:92)*enter+53*pull-(cast?-38:51)*release
 const a=.36+.18*enter-.13*pull+.08*release
 const gx=478-38*enter+37*pull+42*release,gy=shaft(x,y,a,gx)
 const ix=431-51*enter-70*arc+29*pull+48*release
 const iy=(purl?136:81)-17*enter-18*arc+18*pull+12*release
 const ox=377-move,oy=126+move*.16
 const lx=147-move*.58,ly=shaft(ox,oy,Math.PI-.16,lx)
 b.base(lx,ly+32);b.pad(lx+35,ly-12)
 b.base(gx,gy+32,true);b.pad(gx-14,gy+6,true)
 b.index(gx+144,gy+30,ix,iy,true)
 // In the first row, the supply needle loses one stitch each cycle.
 const finished=[]
 if(row){
  const start=312-(rowWidth-1-worked)*43-(worked<rowWidth-1?move*.5:0)
  b.yarn(`M${start-16} ${252+(rowWidth-1-worked)*7} Q${start-90} 321 ${start-94} 402`,0,13)
  for(let k=0;k<rowWidth-worked;k++)b.yarn(`M${296-k*43-(k?move*.5:0)} ${252+k*7} q23 19 ${k?43+(k===1?move*.5:0):30} ${k?-7:0}`,0,14)
  for(let k=0;k<worked;k++){
   const u=x+88+42*k,v=shaft(x,y,a,u),base=367+k*50
   b.yarn(`M${base-48} 253 q33 25 48 0 Q${u-32} ${v-24} ${u} ${v-20}`,1,13)
   finished.push(`M${u} ${v-20} Q${u+30} ${v-8} ${base+5} 253`)
  }
 }else if(!cast)b.swatch(312,238)
 else{
  b.yarn(`M${296-41*release} 243 q16 23 30 -4 q-9 -17 -26 1 Q239 291 212 397`,0,14)
  b.yarn(`M${326-41*release} 243 Q337 269 306 237`,1,13)
 }
 const loops=[]
 for(let k=0;k<(row?rowWidth-worked:cast?1:5);k++){
  const active=k<(dec?2:1),fall=active&&!cast?release:0
  const cx=312-k*43-(cast?release*41:0)-fall*6-(row&&!active?move*.5:0)
  const cy=137+k*7+fall*70
  const tip=pt(cx,cy-21)
  const baseY=cast?244:252+k*7
  b.yarn(`M${cx-16} ${baseY} Q${cx-36} ${cy+4} ${tip}`,0,16)
  loops.push(`M${tip} Q${cx+33} ${cy-9} ${cx+14} ${baseY}`)
 }
 const nx=mix(x+44,339,cast?release:0),ny=mix(shaft(x,y,a,x+44),131,cast?release:0)
 const feed=pt(ix-6,iy-26)
 const folded=pt(mix(321,nx+22,wrap),mix(purl?194:159,ny+20,wrap))
 const bridge=pt(mix(308,nx,wrap),mix(244,ny-21,wrap))
 const indexStrand=`Q${ix+7} ${iy-38} ${ix+34} ${iy-18} Q${ix+72} ${iy+10} 691 ${iy+86}`
 function feedThread(){
  b.yarn(`M${bridge} Q${mix(310,nx+25,wrap)} ${mix(183,ny-8,wrap)} ${folded} Q${ix-52} ${iy+18} ${feed} ${indexStrand}`,1)
 }
 if(!purl&&wrap<.01)feedThread()
 if(wrap>0)b.yarn(`M306 244 Q${mix(306,nx-47,wrap)} ${mix(244,ny+29,wrap)} ${bridge}`,1,15)
 const work=()=>{
  b.needle(x,y,a,true)
  for(const strand of finished)b.yarn(strand,1,13)
 }
 if(!purl&&pull<.55)work()
 b.needle(ox,oy,Math.PI-.16)
 if(purl&&pull>=.55)work()
 for(const l of loops)b.yarn(l,0,16)
 if(purl&&pull<.55||!purl&&pull>=.55)work()
 if(purl||wrap>=.01)feedThread()
 if(row&&wrap>.01)b.yarn(`M${bridge} Q${nx+32} ${ny-2} ${mix(321,326,wrap)} 245`,1,14)
 if(purl&&release>.13)b.yarn(`M286 226 q21 ${24*release} 45 -4`,1,14*release)
 b.thumb(lx+16,ly+22,false,-.64)
 b.thumb(gx,gy+10,true,-.57)
 if(t<.8)b.arrow(387,152,310,98,8)
 else if(t>1&&t<1.57)b.arrow(328,23,263,62,21)
 else if(t>=1.57&&t<1.97)b.arrow(337,62,381,119,-13)
 else if(t>2.05&&t<2.77)b.arrow(268,75,194,88,9)
}
function knot(b,t,hook){
 const cross=smooth(t,.05,.86),lift=smooth(t,1.04,1.91)
 const clear=smooth(t,1.91,2.25),place=smooth(t,2.16,2.54),tight=smooth(t,2.55,2.95)
 const cx=297,cy=247-44*tight
 const px=418-95*cross+142*clear-40*place,py=107+105*cross-139*lift+115*clear
 const lx=cx-38-56*tight,ly=cy+13+31*tight
 const r=(.56+.44*cross)*(1-.81*tight)
 b.base(lx-30,ly+14);b.pad(lx+24,ly-7)
 b.base(px+43,py+18,true);b.pad(px+3,py-11,true,-.19)
 const tip=pt(cx+13,cy-8-163*lift+94*tight)
 const back=pt(cx-31*lift,cy-6-113*lift+73*tight)
 const arch=pt(cx+6,cy-169*r)
 const toolX=687-459*place
 const bend=pt(cx+118-113*cross,cy-141+140*cross)
 b.yarn(`M-24 340 Q137 326 ${cx} ${cy} C${cx-123*r} ${cy-72*r} ${cx-78*r} ${cy-166*r} ${arch} C${cx+82*r} ${cy-174*r} ${cx+122*r} ${cy-56*r-95*(1-cross)} ${bend}`,0,16)
 const w=31*lift*(1-.29*tight)
 if(lift>0)b.yarn(`M${bend} Q${back} ${tip}`,1,16)
 if(place>0){
  if(hook)b.hook(toolX,160,.09)
  else b.needle(toolX,160,.09)
 }
 if(t<1)b.yarn(`M${bend} Q${px+82} ${py+39} 690 277`,1,16)
 else b.yarn(`M${tip} C${cx+15+w} ${cy-165*lift+91*tight} ${cx+23+w} ${cy-39*lift} ${cx+28} ${cy-3} Q412 229 690 277`,1,16)
 b.thumb(lx,ly,false,-.5)
 b.thumb(px+13,py+11,true,clear*-.53+.19)
 if(t<.83)b.arrow(491,123,406,195,26)
 if(t>1&&t<1.86)b.arrow(204,188,206,91,-16)
 if(t>2.1&&t<2.51)b.arrow(422,123,352,119,10)
 if(t>2.54&&t<2.93)b.arrow(218,187,141,220,12)
}
function crochet(b,t,id,first){
 const chain=id===6
 const prep=smooth(t,.06,.91)
 const catchYarn=smooth(t,1.02,1.48),draw=smooth(t,1.48,1.94)
 const through=smooth(t,2.04,2.84),settle=smooth(t,2.79,2.99)
 const x=chain?294-52*prep-32*catchYarn+15*draw+142*through-94*settle:291-55*prep+30*draw+132*through-110*settle
 const y=chain?147-25*prep-31*catchYarn+33*draw+10*pulse(through):135+87*prep-11*catchYarn-112*draw+26*through
 const a=.11-.16*(chain?catchYarn:prep)+.18*draw+.15*pulse(through)
 const gx=x+201,gy=shaft(x,y,a,gx)
 const ix=140+21*catchYarn-22*through,iy=69-12*prep-14*catchYarn+21*through
 const cx=296,cy=chain?209:226
 b.base(173,281);b.pad(267,cy+27)
 b.index(-25,264,ix,iy)
 b.base(gx,gy+30,true);b.pad(gx,gy-8,true,-.22)
 if(!chain){
  b.swatch(421,250,6)
  for(let j=0;j<6;j++)b.yarn(`M${441-43*j} 220 q-24 49 -43 8 q27 -12 43 -8`,0,15)
 }else if(first){
  const made=smooth(through,.41,.96)
  const x0=cx-32*made,y0=cy+7+56*made
  b.yarn(`M${x0} ${y0} q-9 90 -111 194`,0)
  b.yarn(`M${x0} ${y0} q-24 8 -14 20 q28 4 17 -21`,0,13)
  if(made>.01)b.yarn(`M${cx+3} ${cy+6} q${-66*made} ${made*3} ${-32*made} ${56*made} q${54*made} ${-36*made} ${32*made} ${-56*made}`,0,16)
 }else{
  for(let j=3;j>=0;j--)b.yarn(`M${cx-18*j} ${cy+j*38} q-43 28 -20 52 q46 -19 20 -52`,0,16)
 }
 const legs=[]
 function loop(u,amount,kind){
  if(amount<=.01)return
  const h=shaft(x,y,a,u),ax=mix(cx,u,amount),ay=mix(cy,h-20,amount)
  const w=26*amount
  b.yarn(`M${cx-9} ${cy+9} Q${ax-w} ${ay+14} ${ax} ${ay}`,kind)
  legs.push([`M${ax} ${ay} Q${ax+w+8} ${ay+9} ${cx+9} ${cy+12}`,kind])
 }
 loop(Math.max(x+12,chain?334:376),1-smooth(through,.51,.88),0)
 if(!chain)loop(Math.max(304,x+12),draw*(1-smooth(through,.1,.55)),1)
 const end=smooth(through,.66,1)
 const contact=smooth(t,chain?1.02:1.08,1.53)
 const tipX=mix(cx+6,x+12,contact)+43*end
 const tipY=mix(cy,y+5,contact)-20*end
 b.yarn(`M-24 95 Q${ix-72} ${iy-35} ${ix-24} ${iy-25} Q${ix} ${iy-32} ${tipX} ${tipY}`,1)
 b.hook(x,y,a,pulse(through))
 for(const [path,kind] of legs)b.yarn(path,kind)
 b.yarn(`M${tipX} ${tipY} Q${tipX+26*end} ${tipY+10} ${cx+7} ${cy+11}`,1)
 b.thumb(255,cy+46,false,-.48)
 b.thumb(gx-8,gy+6,true,-.48)
 if(t<.91){
  if(chain)b.arrow(192,151,247,199,13)
  else b.arrow(312,162,285,209,-8)
 }else if(t>1&&t<1.8)b.arrow(293,74,225,68,17)
 else if(t>2&&t<2.85)b.arrow(309,60,405,77,-19)
}
// The first two single crochets start in a bare three-chain foundation.
// Keep each loop attached to the shaft until its own release frame.
function foundation(b,t,worked){
 const enter=smooth(t,.04,.94),catch1=smooth(t,1,1.47)
 const lift=smooth(t,1.5,1.97),catch2=smooth(t,2.01,2.4)
 const close=smooth(t,2.42,2.88),reset=smooth(t,2.88,3)
 const x=329-83*enter-28*catch1+57*lift-59*catch2+184*close-110*reset
 const y=116+102*enter-26*catch1-86*lift-30*catch2+34*close
 const a=.11-.19*enter+.17*lift+.15*pulse(close)
 const gx=x+204,gy=shaft(x,y,a,gx)
 const ix=129+28*catch1-26*lift+16*catch2,iy=79+20*enter-41*lift
 b.base(145,295);b.pad(208,243)
 b.index(-27,284,ix,iy)
 b.base(gx,gy+21,true);b.pad(gx,gy-10,true,-.18)
 const left=233+worked*102
 b.yarn(`M${left-99} 230Q${left-175} 254 ${left-186} 389`,0,15)
 for(let i=0;i<3;i++){
  const u=left+i*102
  b.yarn(`M${u} 228 q-2 37 -27 37 q-44 0 -78 -37 q46 -41 78 -37 q26 0 27 37`,0,16)
 }
 if(worked)b.yarn('M371 202Q359 147 399 138Q438 139 411 215Q395 177 392 154Q378 132 349 217',1,16)
 const front=[]
 function loop(cx,baseX,amount,color){
  if(amount<=.005)return
  const top=shaft(x,y,a,cx)-20
  const base=baseX===358?211:194
  const u=mix(baseX,cx,amount),v=mix(base,top,amount)
  b.yarn(`M${baseX-12} ${base} Q${u-29*amount} ${v+7} ${u} ${v}`,color,15)
  front.push([`M${u} ${v} Q${u+38*amount} ${v+9} ${baseX+12} ${base-5}`,color])
 }
 loop(Math.max(x+12,395),358,1-smooth(close,.73,.98),0)
 loop(Math.max(x+10,328),303,lift*(1-smooth(close,.33,.64)),1)
 const take=catch1*(1-catch2)
 const feedX=mix(360,x+12,take+catch2)+56*smooth(close,.78,1)+40*lift*(1-catch2)
 const feedY=mix(212,y+6,take+catch2)-20*smooth(close,.78,1)-23*lift*(1-catch2)
 b.yarn(`M-21 93 Q${ix-64} ${iy-44} ${ix} ${iy-25} Q${ix+35} ${iy-19} ${feedX} ${feedY}`,1,16)
 b.hook(x,y,a,pulse(lift)+pulse(close))
 if(enter>.32&&lift<.63)b.yarn('M230 228 q46 -41 78 -37 q26 0 27 37',0,16)
 for(const [path,k] of front)b.yarn(path,k,15)
 if(catch1>0){
  const tail=mix(357,315,catch1)
  const rise=smooth(lift,.02,1)*(1-catch2)
  const rootX=mix(tail,328,rise),rootY=mix(194,shaft(x,y,a,328)-20,rise)
  b.yarn(`M${feedX} ${feedY} Q${feedX+31} ${feedY+20} ${rootX} ${rootY}`,1,15)
 }
 if(close>.01){
  b.yarn(`M276 209 Q310 ${203-103*close} 356 202 Q349 ${201-74*close} 312 186 L300 199`,1,15*close)
 }
 if(close>.93)b.yarn(`M${feedX} ${feedY} Q${feedX-24} ${feedY+11} 329 187`,1,14*smooth(close,.93,1))
 b.thumb(207,266,false,-.42);b.thumb(gx,gy+9,true,-.44)
 if(t<.84)b.arrow(261,110,275,197,-15)
 else if(t>1&&t<1.41)b.arrow(267,141,190,169,16)
 else if(t>1.5&&t<1.91)b.arrow(177,210,227,118,-22)
 else if(t>2&&t<2.38)b.arrow(299,35,220,61,12)
 else if(t>2.4&&t<2.85)b.arrow(298,38,416,59,-14)
}
export function drawHands(canvas,id,step,at,left=false,zoom=false,first=false,worked,rowWidth){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 c.setTransform(w/640,0,0,h/374,0,0)
 c.clearRect(0,0,640,374)
 c.save()
 c.lineCap='round';c.lineJoin='round'
 if(left){c.translate(640,0);c.scale(-1,1)}
 if(zoom){c.translate(320,176);c.scale(1.32,1.32);c.translate(-320,-176)}
 const b=illustration(c)
 if(id===0||id===5)knot(b,step+at,id===5)
 else if(id===7&&worked!==undefined)foundation(b,step+at,worked)
 else if(id===6||id===7)crochet(b,step+at,id,first)
 else knit(b,step+at,id,worked,rowWidth)
 c.restore()
}
