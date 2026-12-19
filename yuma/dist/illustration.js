// Vector artwork in knitter's-eye coordinates. One hand is drawn in layers
// so that the thumb can grasp the yarn while the other fingers support it.
export function illustration(ctx){
 const c=ctx
 const fill=(path,color,edge,w=2)=>{
  const p=new Path2D(path)
  c.fillStyle=color;c.fill(p)
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
 }
 function line(path,color,width=2){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))
 }
 function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function place(x,y,angle,flip,paint){
  c.save();c.translate(x,y);c.scale(flip?-1:1,1);c.rotate(angle);paint();c.restore()
 }
 const outline='#9b5542',crease='#ac573f99'
 const skin=(x,y,X,Y)=>grad(x,y,X,Y,'#ffdfb9','#fac395','#f5ae88','#dc8269')
 function nail(x,y,angle,size){
  place(x,y,angle,false,()=>{
   c.scale(size,size)
   fill('M-25 1 Q-25 -16 -5 -16 L9 -16 Q24 -15 24 0 Q24 15 11 16 L-6 16 Q-24 15 -25 1',grad(0,-16,0,16,'#ffe5d2','#f9b6a6','#e68e83'),'#bd695b',1.55)
   fill('M13 -15 Q29 0 13 15 Q24 15 24 0 Q24 -14 13 -15','#fff2d8')
   line('M-13 -9Q-5 -12 5 -11','#fff3df',3)
   line('M-27 -8Q-32 2 -23 11',crease,1.5)
  })
 }
 // Front digit: the pad rests directly on the tool or pinch point.
 function thumb(x,y,right=false,angle=-.52){
  place(x,y,angle,right,()=>{
   fill('M-310 -20 Q-233 -47 -176 -27 C-142 -27 -121 -32 -99 -31 Q-63 -31 -37 -35 C-19 -38 9 -36 19 -18 C33 10 16 31 -12 35 L-63 44 Q-84 50 -100 57 C-141 83 -198 94 -265 70 L-363 68 Z',skin(0,-36,0,60),outline,2.4)
   fill('M-238 -18 Q-162 -17 -122 -25 Q-75 -30 -36 -31 Q-76 -20 -80 -9 Q-110 -22 -238 -18','#fff4d74a')
   line('M-65 -20Q-56 -15 -58 -9 M-66 22 Q-61 16 -60 10 M-73 21Q-69 17 -69 13 M-154 -18 Q-143 -17 -138 -12',crease,1.8)
   nail(-12,-6,-.09,1.12)
  })
 }
 function base(x,y,right=false,angle=-.32){
  place(x,y,angle,right,()=>{
   fill('M-420 3 C-316 -5 -245 -125 -178 -104 Q-121 -92 -91 -66 Q-32 -42 -17 -18 L-32 62 Q-70 123 -151 130 Q-270 151 -542 270Z',grad(0,-118,0,115,'#fbc294','#e08c70','#fcc09a'),outline)
   for(let j=2;j>=0;j--){
    place(-49-26*j,1+39*j,.08*j,false,()=>{
     fill('M-126 -45 Q-81 -61 -38 -36 L-6 -15 C26 9 7 40 -19 36 L-91 26 Q-125 19 -137 4',grad(0,-38,0,30,'#ffe1b7','#efad85','#cc745e'),outline)
     line('M-47 -29 Q-35 -22 -28 -8 M-55 -26 Q-46 -21 -45 -17',crease)
    })
   }
  })
 }
 function pad(x,y,right=false,angle=-.4){
  place(x,y,angle,right,()=>{
   fill('M-215 34 Q-177 -24 -105 -31 Q-71 -35 -32 -34 C-6 -35 16 -31 23 -17 Q35 8 9 22 Q-10 33 -61 32 Q-126 24 -162 40 Q-196 51 -215 34',skin(0,-37,0,42),outline)
   line('M-60 -29Q-66 -24 -65 -13 M-100 -23Q-111 -14 -109 3',crease)
  })
 }
 // The index finger has a fixed palm attachment and two moving knuckles.
 function index(x,y,tipX,tipY,right=false){
  const d=right?-1:1
  const dx=(tipX-x)*d,dy=tipY-y
  const len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)
  const bend=Math.min(45,Math.max(10,65-len*.18))
  place(x,y,angle,right,()=>{
   const a=len*.42,b=len*.74
   const curve=`M-52 -18 Q${a-28} ${-bend-39} ${a+8} ${-bend-32} Q${b} ${-bend-23} ${len-12} -27 C${len+16} -21 ${len+30} 2 ${len+10} 19 Q${len+1} 28 ${len-25} 22 L${b} ${-bend+33} Q${a} ${-bend+30} ${a-22} ${-bend+42} Q29 44 -27 67 L-124 71 L-127 -9`
   fill(curve,skin(0,-bend-32,0,40),outline,2.3)
   line(`M${a-6} ${-bend-23} q5 7 2 15 M${a+1} ${-bend-21}q4 8 1 14 M${b-4} ${-bend-13}q-1 6 -6 13`,crease,1.7)
   nail(len-6,-6,.33,.76)
  })
 }
 const colors=[
  ['#164739','#408776','#87bc98','#275c50'],['#873315','#e66831','#ffa664','#c64d25'],
  ['#55745a','#83a77c','#b6c99a','#74986b'],
  ['#93704c','#edd5ac','#fff6dd','#c3a67f']]
 function yarn(path,kind=0,w=15){
  const [dark,mid,light,thread]=colors[kind]
  line(path,dark,w+2);line(path,mid,w)
  c.save()
  c.translate(-.9,-1.5);line(path,light,w*.56)
  c.lineCap='butt';c.setLineDash([1.35,4.2]);c.globalAlpha*=.55
  line(path,thread,w*.8)
  c.restore()
 }
 function needle(x,y,angle,dark=false,length=525){
  place(x,y,angle,false,()=>{
   const g=dark?grad(0,-11,0,11,'#133d3b','#85b5a3','#377266','#193c38'):grad(0,-11,0,11,'#bd7944','#ffe6a5','#e5ae67','#a86232')
   fill(`M0 0 Q18 -8 65 -11 H${length} V11 H65 Q16 8 0 0`,g,dark?'#193f38':'#965228',1.8)
   line('M12 -1 L66 -6 H370','#fff5ce77',1.8)
  })
 }
 function hook(x,y,angle,turn=0){
  place(x,y,angle,false,()=>{
   const g=grad(0,-12,0,12,'#b77322','#fff0a7','#f9c24a','#a15217')
   fill(`M15 ${14+turn*5} C-3 ${16+turn*5} -12 -7 8 -12 Q16 -15 52 -10 H409 V10 H54 Q39 9 28 3 Q9 -7 19 7 Q22 13 15 ${14+turn*5}`,g,'#8a4819',2)
   fill('M156 -18 L429 -18 V18 H156 C132 18 132 -18 156 -18',grad(0,-18,0,18,'#244b42','#679887','#215748','#173129'),'#254b43')
   line('M157 -11H391','#96bfaa',2.5)
  })
 }
 function swatch(x,y,count=6,kind=2){
  for(let r=4;r>=0;r--)for(let j=0;j<count;j++){
   const u=x-j*43,v=y+34*r+j*7
   yarn(`M${u-20} ${v} q6 21 20 35 q16 -17 20 -35`,kind,17)
  }
 }
 function arrow(x,y,X,Y,bend=-16){
  const a=Math.atan2(Y-y,X-x)
  place(x,y,a,false,()=>{
   const n=Math.hypot(X-x,Y-y)
   const path=`M0 0 Q${n*.45} ${bend} ${n} 0`
   line(path,'#fff9e9',8);line(path,'#773f37',4)
   place(n,0,Math.atan2(-bend,n*.55),false,()=>{
    const tip='M-14 -9 L0 0 L-14 9'
    line(tip,'#fff9e9',8);line(tip,'#773f37',4)
   })
  })
 }
 return {base,thumb,pad,index,hook,needle,line,swatch,yarn,arrow}
}
