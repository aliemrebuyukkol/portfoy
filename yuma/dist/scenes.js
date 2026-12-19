import {smooth} from './depth.js'
import {handed} from './guides.js'
// x increases to the right, y down the fabric, z toward the knitter.
// Each technique has three continuous phases. Pose is a pure function of time.
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function needle(parts,tip,end,material){
 parts.push({points:[[...tip,1.8],[...blend(tip,end,.09),8],[...blend(tip,end,.18),11],end],radius:11,material})
}
function fabric(parts,start,count,y){
 for(let r=0;r<4;r++){
  for(let j=0;j<count;j++){
   const x=start-j*46,base=y+r*36
   parts.push({material:5,radius:10,points:[[x-19,base-12,-14],[x-11,base+13,0],[x,base+25,9],[x+14,base+8,0],[x+19,base-12,-14]]})
  }
 }
}
function knit(parts,t,id){
 const purl=id===3,cast=id===1,dec=id===11
 const pass=smooth(t,.04,.91),wind=smooth(t,1,1.47),pull=smooth(t,1.47,1.95)
 const leave=smooth(t,2.08,2.88),ahead=purl?1:-1
 const span=dec?2:1
 const shift=cast?0:leave*span*49
 const hold=[283-shift,104+shift*.2,0]
 needle(parts,hold,[-180,197,0],2)
 if(!cast)fabric(parts,236,6,215)
 for(let j=0;j<(cast?1:6);j++){
  const active=j<span
  const x=236-j*46-(cast?leave*36:0)+(active&&!cast?leave*7:0)
  const drop=active&&!cast?leave:0
  const h=113+9*j+drop*(dec?69:61)
  const spread=active?25-9*drop:18
  const anchor=cast?x:236-j*46
  parts.push({material:0,radius:8,points:[
   [anchor-14,214,-18],[x-spread,h+32,-25],[x-12,h-9,-21],
   [x,h-24,1],[x+14,h-12,20],[x+spread,h+29,28],[anchor+16,213,4]
  ]})
 }
 const to=[dec?158:197,purl?75:100,63*ahead]
 const from=[purl?329:281,purl?108:198,purl?64:71]
 const entered=blend(from,to,pass)
 const out=blend(entered,[269,purl?92:116,-ahead*58],pull)
 const tip=blend(out,cast?[341,135,36]:[288,65,9],leave)
 const end=[537,290,purl?42:67]
 needle(parts,tip,end,3)
 const near=blend(tip,end,.125)
 const start=[251,216,purl?12:-10],far=[513,purl?187:17,purl?48:-49]
 const open=[start,[251,170,start[2]],[294,purl?157:113,start[2]],[340,purl?147:86,far[2]],[365,purl?140:68,far[2]],[395,purl?135:49,far[2]],far]
 const [x,y,z]=near
 const base=[257,171-22*pull+40*leave,19*ahead]
 const closed=[start,[x-22,y+27,z-18],[x-8,y-10,z-21],[x+10,y-20,z],[x+22,y+10,z+20],base,far]
 const loop=open.map((p,k)=>blend(p,closed[k],wind))
 if(cast){
  const placed=[start,[235,141,-21],[248,104,-22],[258,85,0],[273,116,22],[270,151,13],far]
  for(let k=0;k<loop.length;k++)loop[k]=blend(loop[k],placed[k],leave)
 }
 parts.push({material:1,radius:8,points:loop})
 if(purl&&leave>.1)parts.push({material:1,radius:7*leave,points:[[218,192,30],[242,200,34],[260,189,31]]})
}
function hook(parts,x,y,z,tilt){
 const p=(dx,dy,dz=0)=>[x+dx,y+dy+dx*tilt,z+dz]
 parts.push({material:4,radius:9,points:[ [...p(13,11),4],p(0,7),p(-4,-2),p(5,-7),p(31,-4),p(66,0),p(214,0)]})
 parts.push({material:3,radius:16,points:[p(192,0),p(225,0),p(433,0)]})
}
function crochet(parts,t,id){
 const chain=id===6,hdc=id===12,dc=id===8,inc=id===13
 if(inc&&t<1){crochet(parts,t*3,7);return}
 const enter=chain?smooth(t,1,1.8):smooth(t,hdc||inc?1:dc?.21:0,hdc||inc?1.43:dc?.54:.85)
 const withdraw=chain?smooth(t,2,2.91):smooth(t,dc?.54:1.43,dc?.95:1.95)
 const last=smooth(t,2.03,2.95),middle=dc?smooth(t,1.04,1.95):0
 const catchLoop=hdc||dc?smooth(t,0,dc?.21:.85):0
 const x=chain?196-49*smooth(t,0,.84)-31*enter+(157-96*smooth(last,.68,1))*last:196-72*enter+29*withdraw+56*middle+(154-119*smooth(last,.68,1))*last
 const y=chain?123-20*enter+12*last:89+69*enter-78*withdraw+12*last+12*middle
 const z=chain?-12*enter+27*last:45-85*enter+50*withdraw+13*last
 const tilt=chain?.08:.15-.19*enter+.16*withdraw
 const cx=chain?217:199,cy=chain?183:171
 if(!chain){
  fabric(parts,337,7,196)
  for(let k=0;k<7;k++){
   const px=337-k*46
   parts.push({material:0,radius:8,points:[[px-24,164,3],[px,177,21],[px+24,164,3],[px,173,-21],[px-24,164,3]]})
  }
  if(inc)parts.push({material:0,radius:9,points:[[199,169,-10],[240,127,5],[270,116,19],[257,143,25],[198,182,15]]})
 }else{
  for(let j=0;j<4;j++){
   const a=220-28*j,b=185+33*j
   parts.push({material:0,radius:8,points:[[a,b,2],[a-33,b,20],[a-35,b+31,1],[a-5,b+24,-18],[a,b,2]]})
  }
 }
 hook(parts,x,y,z,tilt)
 function loop(target,opacity,material){
  if(opacity<=.001)return
  const a=x+Math.max(3,target-x)*opacity
  const b=y+(a-x)*tilt
  const base=[cx,cy,-8]
  const nodes=[base,[a-15,b+15,z-18],[a-8,b-14,z-12],[a,b-20,z+4],[a+13,b-8,z+20],[cx+14,cy+10,21]]
  parts.push({material,radius:8,points:nodes.map((p,k)=>blend([cx+k*3,cy,9],p,opacity))})
 }
 loop(chain?242:306,1-smooth(last,.55,.9),0)
 if(hdc||dc)loop(258,catchLoop*(1-smooth(dc?middle:last,.35,.65)),1)
 if(!chain)loop(202,withdraw*(1-smooth(dc?middle:last,.05,.42)),1)
 if(dc)loop(263,middle*(1-smooth(last,.12,.5)),1)
 const action=chain?enter:Math.max(enter,withdraw)
 const a=blend([cx+27,cy-49,20],[x+7,y+3,z-12],action)
 const newLoop=smooth(last,.58,.94)
 const held=blend(a,[x+52,y-16,z-14],newLoop)
 if(last>0){
  const pos=blend([cx,cy,0],[cx+16,cy-25,14],last)
  parts.push({material:0,radius:8,points:[[cx-12,cy+7,5],pos,[cx+28,cy-8*last,8],[cx,cy+8,8]]})
 }
 const end=[cx+8,cy+1,13]
 const caught=[held[0]+9,held[1]+15,z+17]
 const leg=blend(caught,[x+68,y+21,z+19],newLoop)
 const arch=blend(held,[x+63,y-11,z+7],newLoop)
 const leftLeg=blend(held,[x+39,y+20,z-17],newLoop)
 const anchor=blend(blend([66,37,9],held,.45),[cx-6,cy-21,-5],newLoop)
 parts.push({material:1,radius:7.5,points:[[-20,14,14],[66,37,9],anchor,leftLeg,held,arch,leg,end]})
}
function knot(parts,t,withHook){
 const close=smooth(t,.03,.87),lift=smooth(t,1.05,1.91)
 const place=smooth(t,2.02,2.49),tension=smooth(t,2.5,2.95)
 const r=close*(1-.78*tension),v=204-36*tension
 parts.push({material:0,radius:9,points:[[-80,216,2],[138,203,-12],[214,v,-14],
  [214+87*r,v-65*r,-6],[213,v-148*r,9],[214-84*r,v-62*r,14],[228,v,14]]})
 const rise=lift*(137-85*tension),spread=lift*(39-18*tension)
 parts.push({material:1,radius:9,points:[[228,v,14],[221-spread,v-rise*.5,-22],[228,v-rise,-6],[228+spread,v-rise*.5,22],[253,v-2,17],[342,161,-4],[536,75,-8]]})
 const tip=[513-356*place,104,0]
 if(place>0){
  if(withHook)hook(parts,...tip,.11)
  else needle(parts,tip,[556,144,0],2)
 }
}
function bindOff(parts,t){
 const first=smooth(t,.03,.45),second=smooth(t,.46,.93)
 const enter=smooth(t,1.03,1.46),raise=smooth(t,1.39,1.94)
 const over=smooth(t,2.02,2.65),drop=smooth(t,2.57,2.95)
 fabric(parts,352,7,217)
 needle(parts,[189,86,0],[524,222,0],3)
 const tip=[122+215*enter-164*over,153-30*enter-66*raise+119*drop,38-36*enter+23*over]
 needle(parts,tip,[-80,237,58],2)
 const x=296-134*over,y=210-98*first-70*raise+130*drop
 const r=20+20*raise-29*drop
 parts.push({material:0,radius:8,points:[[302,219,-11],[x+r,y+46,-28],[x,y,-9],[x-r,y+24,25],[267,207,24]]})
 const h=210-122*second
 parts.push({material:1,radius:8,points:[[235,215,-12],[220,h+25,-21],[238,h,0],[255,h+25,28],[265,179,26],[347,142,52],[535,57,50]]})
}
function rib(parts,t){
 const count=8
 needle(parts,[448,79,0],[-86,79,0],2)
 fabric(parts,379,count,158)
 for(let j=0;j<count;j++){
  const x=379-j*46
  const f=smooth(t,j<2?j:2+(j-2)/6,j<2?j+.89:2.15+(j-2)/6)
  parts.push({material:f>.5?1:0,radius:9,points:[[x-17,151,-7],[x-16,78,-23],[x,55+3*f,1],[x+17,78,21],[x+13,151,12]]})
  if(j%2){
   for(let k=0;k<4;k++){
    const y=155+36*k
    parts.push({material:5,radius:9,points:[[x-21,y,3],[x-10,y-6,22],[x+12,y-6,22],[x+21,y,3]]})
   }
  }
 }
 const f=t<=2?t:2+6*(t-2)
 const x=390-46*f
 const s=Math.sin(f*Math.PI)
 parts.push({material:1,radius:8,points:[[x+23,129,8],[x+15,98,-s*49],[x,65,-s*54],[x-7,40,-s*32],[8,12,-4]]})
}
function fasten(parts,t){
 const pull=smooth(t,0,.88),tail=smooth(t,1.03,1.88),weave=smooth(t,2.04,2.92)
 fabric(parts,310,7,166,0)
 hook(parts,204+339*tail,117-46*pull,-7,.09)
 const x=431-145*tail-194*weave
 const h=108-pull*66+tail*106
 const points=[[272,165,1],[248,h+16,-27],[264,h,-7],[294,h+16,17],[306,158,18]]
 if(t<2)points.push([391-93*tail,203-95*tail,27],[x,231-127*tail,36])
 else{
  needle(parts,[x,191,-2],[x+203,191,-2],2)
  points.push([318,192,18],[x+8,192,-2])
 }
 parts.push({material:1,radius:8,points})
}

export function scene(id,step,position){
 const t=step+position,parts=[]
 if(id===0||id===5)knot(parts,t,id===5)
 else if(id===4)bindOff(parts,t)
 else if(id===9)fasten(parts,t)
 else if(id===10)rib(parts,t)
 else if([1,2,3,11].includes(id))knit(parts,t,id)
 else crochet(parts,t,id)
 return parts
}
const cues={
 4:['İki ilmeği sırayla ör','İlk ördüğünü kaldır','İkinci ilmeğin üzerinden aşır'],
 9:['Tek ilmeği uzat','Kesik ucu dışarı çıkar','İpi ters yüzde gizle'],
 10:['Bir düz ör','İp öne · Bir ters ör','Düz ve tersi sırayla tekrarla'],
 0:['Kısa ucu sabit tut','Uzun ipi halkanın içinden çek','Halkayı şişin gövdesine al'],
 1:['Düğümün içinden gir','İlk ilmeği bırakma','Yeni ilmeği {B} şişe al'],
 2:['İp arkada · Şişi içeri sok','İpi dola ve kendine doğru çek','Eski ilmeği uçtan bırak'],
 3:['İp önde · Şişi önden geçir','Yeni halkayı arkaya it','Öndeki çıkıntıyı bul'],
 5:['İp uçlarını çaprazla','Uzun ipi öne çek','Halkayı tığa geçir'],
 6:['Tığda tek halka','Uzun ipi yakala','Yeni bir V oluştur'],
 7:['İkinci zincire bat','Tığda iki halka','İkisinden birlikte geç'],
 8:['Dola, bat, çek · Üç halka','İlk ikiden geç · İki halka','Son ikiden geç · Bir halka'],
 11:['İki ilmeğe birden gir','İkisini tek seferde ör','Bir ilmek eksildi'],
 12:['İpi bir kez dola','Üç halka say','Üçünden birlikte geç'],
 13:['İlk sık iğneyi ör','Aynı tabana tekrar bat','Bir tabanda iki sık iğne']
}
// Show a separate instruction exactly when a multi-part move changes direction.
const transitions={
 '1-1':[[0,'İpi şişin ucuna dola'],[.47,'Halkayı öne çek'],[.94,'Eski ilmek hâlâ yerinde']],
 '2-1':[[0,'İpi uca bir kez dola'],[.47,'Yeni halkayı öne çek'],[.94,'Eski ilmeği henüz bırakma']],
 '3-1':[[0,'Öndeki ipi uca dola'],[.47,'Yeni halkayı arkaya it']],
 '4-0':[[0,'İlk ilmeği ör'],[.46,'Şimdi ikinciyi ör']],
 '6-2':[[0,'Kancayı halkadan geçir'],[.9,'Tığda yine tek halka']],
 '7-1':[[0,'İpi kancaya al'],[.43,'Sadece battığın yerden çek'],[.94,'Tığda iki halka']],
 '8-0':[[0,'Tığa bir kez dola'],[.21,'Zincire bat'],[.54,'İpi çek'],[.91,'Tığda üç halka']],
 '12-1':[[0,'Tığı ilmeğe batır'],[.43,'İpi geri çek'],[.94,'Tığda üç halka']],
 '11-1':[[0,'İpi bir kez dola'],[.47,'İki ilmekten birlikte çek']]
}
export function cueText(id,step,left,at=0){
 const phases=transitions[id+'-'+step]
 let text=cues[id][step]
 if(phases)for(const [start,caption] of phases)if(at>=start)text=caption
 return handed(text,left)
}
