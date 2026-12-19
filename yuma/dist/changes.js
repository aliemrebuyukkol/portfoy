import {illustration} from './illustration.js'
import {stripe} from './sequence.js'
import {smooth} from './depth.js'
import {drawMini} from './mini-art.js'
import {handed} from './guides.js'

// Keep the outgoing strand behind the hook. Pull the new colour through
// both live loops in one motion, leave the hook ready for the turning chain.
const color=n=>stripe(n)==='yeşil'?0:3
function shade(canvas,t,left,type,n=2){
 const old=color(n),incoming=color(n+1)
 const c=canvas.getContext('2d'),b=illustration(c)
 c.setTransform(canvas.width/640,0,0,canvas.height/374,0,0)
 c.clearRect(0,0,640,374);c.save()
 if(left){c.translate(640,0);c.scale(-1,1)}
 c.lineJoin='round';c.lineCap='round'
 const catchYarn=smooth(t,.08,.31),pull=smooth(t,.31,.69),settle=smooth(t,.69,.96)
 const x=210-60*catchYarn+214*pull-92*settle,y=135-40*catchYarn+42*pull-16*settle
 b.swatch(450,264,8,old)
 b.yarn('M-10 305 Q135 192 259 259',old,16)
 const loops=[0,1].map(j=>{
  const drop=smooth(pull,.15+.32*j,.61+.32*j)
  const base=243+53*j
  const u=(1-drop)*(x+56+j*54)+drop*base,v=y-21+drop*(230-y)
  b.yarn(`M${base-5} 267 Q${u-26} ${v+18} ${u} ${v}`,old,18)
  return [base,u,v]
 })
 const u=65+(x+10-65)*catchYarn+46*settle,v=75+(y+7-75)*catchYarn-28*settle
 b.yarn(`M-16 15 Q${u-52} ${v-17} ${u} ${v}`,incoming,17)
 b.hook(x,y,0,pull)
 b.yarn(`M${u} ${v} C${u+31} ${v+8} ${u-46} 215 ${40+216*catchYarn} 252 Q134 318 82 345`,incoming,17)
 for(const [base,U,V] of loops)b.yarn(`M${U} ${V} Q${U+22} ${V+13} ${base+8} 265`,old,17)
 if(t<.27)b.arrow(190,46,91,64,24)
 if(t>.3&&t<.72)b.arrow(203,48,410,54,-17)
 c.restore()
}
export const shortMoves={
 15:{name:'Sıra dönüşü',draw:(c,t,left,type)=>drawMini(c,'turn',type,t,left),
  text:(p,left,n)=>p.type?['Örgüyü çevir',(p.sequence(n)[0]==='Y'?'İki':'Bir')+' dönüş zinciri çek. Tığı halkada tutup örgünün diğer yüzünü kendine çevir.','İlk V tığın hemen yanında. Zincirleri tekrar çekmeden bu V’den başla.','Dönüş zincirini yeni sıranın ilmeklerinden sayma.']:
  ['Şişleri değiştir',handed('Örgüyü çevir. Dolu şişi {B} eline, boş şişi {A} eline al.',left),'Yumağa bağlı ip şişin ucundaki ilk ilmekten geliyor.','İp kenara takıldıysa şişlerin arasından geçir.']},
 16:{name:'Bitirme',draw:(c,t,left)=>drawMini(c,'weave',0,t,left),
  text:()=>['İp ucunu gizle','İpi yün iğnesine tak. Parçanın arka yüzünde birkaç ilmeğin altından ilerle. Yan sıradan geri dön.','İpi hafifçe çektiğinde kaymıyor ve örgü büzülmüyor.','Dikiş için gereken ipi şimdilik bırak. Diğer uçları tek tek gizle.']},
 17:{name:'Renk değiştirme',draw:shade,
  text:(p,left,n)=>['Son çekişte renk değiştir','Son sık iğnenin iki halkası tığda kalsın. Yeni '+stripe(n+1)+' ipi yakala ve iki halkanın içinden tek seferde çek.','Tığında yeni renkten tek halka kaldı. Son sık iğne tamam.','Kısa ucu örme. Yeni ipten bir karış pay bırak ve yumağa bağlı tarafı yakala.']}
}
