import {handed} from './guides.js'
import {introStep} from './first.js'

// Stage 0 is the materials page. The next 14 poses use the beginner course.
// The row counter and finishing instructions are independent per project.
export const ROWS=15
const weave=['weave','İp uçlarını gizle','Ucu yün iğnesine geçir. Arka yüzde birkaç ilmeğin altından yürüt. Bir yan sıradan geri dön.','Uç hafifçe çekince çıkmıyor.','Örgüyü büzme. Her ucu ayrı ayrı gizle. Gevşekse bir kez daha yön değiştir.']
const tie=['tie','Son halkayı sabitle','İpi 20 cm pay bırakarak kes. Kesik ucu son halkanın içinden tamamen geçirip çek.','Açık halka kalmadı.','Kısa başlangıç ucunu değil, yumağa giden ipi kes. Düğümün dibinden kesme.']
export const endings=[
 [
  ['two','İki ilmek ör','Örgüyü çevir. İlk iki ilmeği düz ör. Üçüncüyü şimdilik beklet.','{A} şişte iki, {B} şişte bir ilmek var.','İki ilmeği ayrı ayrı ör. Kenar çok sıkı olmasın.'],
  ['over','İlkini aşır','{B} şişin ucuyla {A} şişte uçtan uzak olan halkayı kaldır. Diğer halkanın üzerinden ve şişin ucundan geçir.','İki şişte de birer ilmek kaldı.','Uca yakın halkayı parmağınla tut. Sadece arkasındaki halkayı kaldır.'],
  ['last','Son ilmeği ör','{B} şişte bekleyen son ilmeği düz ör.','{A} şişte iki ilmek var. Diğer şiş boş.','İpin arkada durduğunu kontrol et. Gevşek ör.'],
  ['overLast','Bir kez daha aşır','Uçtan uzaktaki ilmeği, uca yakın olanın üzerinden aşırıp bırak.','{A} şişte tek halka kaldı.','Son halkayı şişin üstünde tut. Bir sonraki adımda sabitleyeceğiz.'],
  tie,weave,
  ['cinch','Ortayı büz','Şeridi yatay koy. Altıncı ve yedinci sıraların arasını bul. İki uzun kenarı burada birbirine yaklaştır.','İki kanat aynı boyda.','Kısa uçları üst üste getirip ortayı bul. Şeridi açıp aynı yeri tut.'],
  ['wrap','Dört kez sar','Aynı renkten yaklaşık 30 cm ayrı bir ip kes. Bir ucunu arkada bırakıp şeridin ortasına dört tur sar.','Yan yana dört sargı var.','İki ucu bağlamak için pay bırak. Pay yetmezse daha uzun bir iple yeniden sar.'],
  ['knot','Arkadan bağla','Fiyongu çevir. İki ucu arkada iki kez bağla. Uçları yün iğnesiyle sargıların altından geçirip gizle.','Ortayı bıraktığında fiyonk şeklini koruyor.','Uçlar gevşiyorsa sargının altında yön değiştir. Sabitlendiğinde yalnızca fazlalığı kes.']
 ],
 [
  ['tie','Son halkayı sabitle','Dikiş için 35 cm ip bırakıp kes. Tığla kesik ucu son halkadan tamamen geçir ve sıkıştır.','Son halka kapandı. Uzun bir dikiş ipin var.','Dönüş zinciri çekme. Uzun ucu henüz kısaltma.'],
  ['ring','Halkadan geçir','Şeridin bir ucunu metal halkanın ortasından geçir. Halkayı şeridin ortasına kaydır.','Halkanın iki yanında altışar sıra var.','Şerit sıkışıyorsa daha geniş bir halka kullan.'],
  ['fold','İkiye katla','İki kısa ucu üst üste getir. Metal halka kat yerinde kalsın.','Şerit kıvrılmadan iki kat oldu.','Her iki katın da kenarlarını hizala. Uzun ip dikiş kenarında kalmalı.'],
  ['sew','Kenarları birleştir','Uzun ucu iğneye geçir. Her iki katın karşılıklı kenar ilmeklerinden geç. İlk köşeden diğerine dik, sonra geri dön.','İki kısa kenar birleşti.','Her dikişte iğnenin iki katı da aldığını kontrol et. Şeridi çekecek kadar sıkma.'],
  weave,
  ['test','Birleşimi kontrol et','Halkayı ve dikişi nazikçe iki yana çek. Dikiş açılmıyorsa dışarıda kalan ip fazlasını kes.','Halka kat yerinde duruyor, dikiş kapalı.','Arada boşluk varsa ipi kesmeden önce dikiş adımına dönüp boşluğu kapat.']
 ]
]
export const lastStage=p=>ROWS+endings[p.type].length
export function validMini(w,p){
 if(!Number.isInteger(w.stage)||w.stage<0||w.stage>lastStage(p)||!Number.isInteger(w.stitches))return false
 if(w.ended&&(w.stage!==lastStage(p)||!/^\d{4}-\d\d-\d\d$/.test(w.date)))return false
 if(w.stage<ROWS)return w.row===0&&w.stitches===0
 if(w.stage===ROWS)return w.row<p.rows
 return w.row===p.rows&&w.stitches===0
}
export function miniStep(w,p,left){
 if(w.stage<ROWS){
  const item=introStep({at:w.stage+(w.stage>=7?1:0),tool:p.type},left)
  // The third chain here leads into a project, not a question about which V to use.
  if(w.stage===14&&p.type)item.check='Üç zincir var. Tığdaki halkayı sayma.'
  return {...item,section:w.stage<7?'İlk düğüm':'Hazırlık'}
 }
 const list=endings[p.type],index=w.stage-ROWS-1
 const [kind,title,how,check,fix]=list[index].map(t=>handed(t,left))
 return {kind,title,how,check,fix,section:'Son dokunuşlar',index,total:list.length}
}
export function updateMini(w,p,action,value){
 if(w.ended)return false
 const stage=w.stage
 if(action==='miniBack'){
  if(stage===ROWS){
   if(w.row>0)w.row--
   else w.stage=0
   w.stitches=0
  }
  else if(stage>0){
   if(stage===ROWS+1)w.row=p.rows-1
   w.stage--;w.stitches=0
  }
 }else if(stage===0){
  if(action==='miniReady'){w.row=1;w.stage=ROWS}
  if(action==='miniPrepare')w.stage=1
  if(action==='miniSet')w.stage=ROWS
 }else if(stage===ROWS){
  if(action==='miniStitch'&&Number.isInteger(value)&&value>=0&&value<=p.count)w.stitches=value
  if(action==='miniRow'&&(w.stitches===0||w.stitches===p.count)){
   w.row++;w.stitches=0
   if(w.row===p.rows)w.stage++
   return true
  }
 }else if(action==='miniNext'&&stage<lastStage(p))w.stage++
 return false
}
