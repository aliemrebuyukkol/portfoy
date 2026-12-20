import {illustration} from './illustration.js'
import {smooth} from './depth.js'

export const joinSteps=[
 ['İlk zinciri bul','Zinciri bükmeden iki ucu yaklaştır. Tığı ilk çektiğin V’nin içine sok.','Tığın üzerinde hem ilk zincir hem de son halka duruyor.','Tığa en yakın V’den başlama. İlk zincir, kısa ip ucunun yanında.'],
 ['Uzun ipi yakala','Yumağa bağlı ipi tığın kancasına al. Kancanın ağzını hafifçe aşağı çevir.','Yeni ip kancanın oyuğunda. İki eski halka hâlâ tığın üzerinde.','Kısa uç aşağıda kalsın. Tığı çok sıkı tutuyorsan halkaları biraz gevşet.'],
 ['Tek seferde geçir','Yakaladığın ipi önce ilk zincirden, hemen ardından tığdaki halkadan geçir.','Ortası açık küçük bir çember ve tığda tek halka var.','İkinci kez ip dolama. İlk zincirden çıkardığın halkayla devam et.']
]
// One timeline shared by all three steps, with the working strand layered
// between the hook and the two loops as they slide off.
export function drawJoin(canvas,step,t,left,n){
 const c=canvas.getContext('2d'),b=illustration(c),a=step+t
 c.setTransform(canvas.width/640,0,0,canvas.height/374,0,0)
 c.clearRect(0,0,640,374);c.save()
 if(left){c.translate(640,0);c.scale(-1,1)}
 c.lineJoin='round';c.lineCap='round'
 const bend=smooth(a,.02,.53),enter=smooth(a,.38,.96)
 const catchIp=smooth(a,1.04,1.83),turn=smooth(a,1.6,2.2),pull=smooth(a,2.02,2.86)
 const close=smooth(pull,.32,.96)
 const x=366-148*enter-30*catchIp+216*pull-97*close
 const y=84+42*enter-16*catchIp+18*pull-46*close
 const first=165+100*bend+31*close,last=439-124*enter+20*close
 const height=205-76*bend+40*close
 const old=last+6*(1-close),top=y-24+close*96
 const point=u=>[first+(last-first)*u-63*bend*Math.sin(2*Math.PI*u),
  height+(182-height)*u+(80+71*bend-30*close)*Math.sin(Math.PI*u)]
 b.yarn(`M${first-5} ${height+18} Q${first-97} 198 93 329`,2,14)
 for(let j=0;j<n-1;j++){
  const [u,v]=point(j/(n-1)),[U,V]=point((j+1)/(n-1))
  const dx=U-u,dy=V-v,len=Math.hypot(dx,dy)
  for(const side of [-1,1]){
   b.yarn(`M${u} ${v+13} Q${(U+u)/2+side*34*dy/len} ${(V+v)/2+7-side*34*dx/len} ${U} ${V+12}`,0,18)
  }
 }
 const rim=height-34+close*27
 b.yarn(`M${first-10} ${height+18} Q${first-50} ${rim-1} ${first} ${rim}`,0,19)
 b.yarn(`M${last} 194 Q${old-34} ${top} ${old} ${top}`,1,16)
 const u=124+(x+14-124)*catchIp+35*close,v=61+(y+8-61)*catchIp-30*close
 b.yarn(`M-15 60 Q110 3 ${u} ${v} Q${u-20} ${v+64} ${last} 191`,1,15)
 b.hook(x,y,0,turn)
 c.globalAlpha=smooth(catchIp,.82,.99);b.yarn(`M${u} ${v} Q${u+15} ${v+5} ${u-3} ${v+31}`,1,15)
 c.globalAlpha=1
 b.yarn(`M${first} ${rim} Q${first+43} ${rim} ${first+7} ${height+18}`,0,19)
 b.yarn(`M${old} ${top} Q${old+31} ${top+3} ${last} 194`,1,16)
 if(a<.72)b.arrow(first-63,height-95,first-8,height-48,8)
 else if(a>1&&a<1.68)b.arrow(212,61,142,51,-14)
 else if(a>2&&a<2.65)b.arrow(210,48,390,47,-16)
 c.restore()
}
