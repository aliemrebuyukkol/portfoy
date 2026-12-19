import {illustration} from './illustration.js'
import {smooth} from './depth.js'

export const decreaseSteps=[
 ['İlk ilmekten ip çek','Tığı sıradaki V’nin iki telinin altına sok. Uzun ipi yakalayıp sadece bu V’nin içinden çıkar.','Tığın üstünde iki halka var.','İkisini birlikte kapatma. İkinci ilmeğe geçene kadar iki halkayı tığda tut.'],
 ['Yanındaki ilmeğe geç','İlk iki halka tığda kalsın. Bir sonraki V’ye bat ve aynı şekilde bir halka daha çıkar.','Şimdi tığda üç halka var.','Yan yana iki ayrı V kullandığını kontrol et. Aynı boşluğa ikinci kez girme.'],
 ['Üçünü birlikte kapat','Uzun ipi bir kez yakala. Kancayı aşağı çevirip üç halkanın içinden tek seferde geçir.','Tığda tek halka kaldı. İki ilmekten bir sık iğne yaptın.','İpi çok sıkma. Üç halkayı da tığın kalın kısmına doğru kaydırarak gevşet.']
]
// Enlarged schematic. The two base stitches stay fixed while the three loops
// are loaded on the shaft, then released one at a time as the hook retracts.
export function drawDecrease(canvas,step,t,left=false){
 const c=canvas.getContext('2d'),b=illustration(c)
 c.setTransform(canvas.width/640,0,0,canvas.height/374,0,0)
 c.clearRect(0,0,640,374);c.save()
 if(left){c.translate(640,0);c.scale(-1,1)}
 c.lineJoin='round';c.lineCap='round'
 const a=t+step
 const first=smooth(a,.05,.46),next=smooth(a,1.02,1.47)
 const lift=smooth(a,.46,.95),lift2=smooth(a,1.47,1.96)
 const pull=smooth(a,2.19,2.89)
 const x=312-63*first-116*next+43*lift+58*lift2+186*pull
 const y=105+112*(first-lift+next-lift2)-19*pull
 const bases=[282,209]
 for(const u of bases){
  b.yarn(`M${u-32} 248 q25 -59 68 -8`,0,18)
  b.yarn(`M${u-29} 254 q13 36 30 49 q24 -30 30 -50`,0,19)
 }
 b.swatch(335,298,6)
 const loops=[[1,395,143],[lift,282,93],[lift2,209,46]]
 const points=loops.map(([amount,base,d],i)=>{
  const fall=smooth(pull,(2-i)*.26,.43+(2-i)*.26)
  const cx=base+(x+d-base)*amount-(d+14)*fall
  const cy=244+(y-22-244)*amount+fall*104
  return [amount,base,cx,cy]
 })
 for(const [amount,base,u,v] of points)if(amount)b.yarn(`M${base-10} 254 Q${u-22} ${v+30} ${u} ${v}`,1,14)
 const caught=smooth(a,2,2.19)
 b.yarn(`M-10 50 Q125 40 ${x+9} ${y+8} Q${x-15} ${y+50} ${a<1?282:a<2?209:209+110*caught} 230`,1,13)
 b.hook(x,y,0,pull)
 for(const [amount,base,u,v] of points)if(amount)b.yarn(`M${u} ${v} Q${u+28} ${v+6} ${base+12} 252`,1,14)
 for(const u of bases)b.yarn(`M${u-32} 248 q27 26 68 -8`,0,17)
 if(a<.42)b.arrow(242,120,270,205,10)
 else if(a>=1&&a<1.42)b.arrow(153,120,198,215,18)
 else if(a>=2&&a<2.65)b.arrow(240,37,448,36,-26)
 c.restore()
}
