import {projects,lessons} from './catalog.js'
import {drawDecrease,decreaseSteps} from './decrease.js'
import {plan} from './garden.js'
import {lessonFor,target,chapter,gaugeText,terms} from './shelf.js'
import {icon} from './art.js'
import {guides,handed} from './guides.js'
import {drawFrame} from './motion.js'
import {drawHands} from './hands.js'
import {hasHands} from './grips.js'
import {guidedMove,mountFirst} from './first.js'

import {endingSteps as endings} from './model.js'
export {endings}
const button=(act,title,cls='btn',attrs='')=>`<button type="button" data-act="${act}" class="${cls}" ${attrs}>${title}</button>`
const link=(act,title)=>button(act,title,'link')
const watch=(id,title)=>button('showHow:'+id,icon('play',14,true)+(title||lessons[id].name),'showMotion')
const helpText=[
 'Önce ipin iki ucunu göster. Yumağa bağlı olanı bulmasını iste.',
 'Bir ilmek ekle ve bekle. İki ilmeğin aynı şişte olduğunu birlikte sayın.',
 'Bir ilmek ör. Yeni halka oluşmadan eskisini bırakmamasını hatırlat.',
 'Düzden terse geçerken ipin şişlerin arasından geçtiğini göster.',
 'Uca uzak ilmeği işaret et. İki halkadan hangisini kaldıracağını sor.',
 'Halkayı biraz büyüt. Tığın rahatça kaydığını birlikte kontrol edin.',
 'İlk V şeklini parmağınla göster. Tığdaki halkayı saymadan zincirleri saydır.',
 'İki halkayı tığda beklet. İkisini birlikte nasıl kapattığını bir kez yavaşça göster.',
 'İlk iki halkayı geçince dur. Kalan ikisini birlikte sayın.',
 'Kesmeden önce yeterli ip payını göster. Ucu hangi halkadan geçireceğini sor.',
 'İpi arkadan öne nasıl taşıdığını göster. Bir çifti beraber örün.',
 'İki ilmeği birlikte ör. Eksilen ilmek sayısını sorun.',
 'Tığdaki üç halkayı say. Tek çekişte nasıl geçildiğini göster.',
 'Aynı deliğe ikinci kez girmeden önce yerini parmakla göster.'
]
export function lessonAt(p,w){
 const i=projects.indexOf(p)
 if(w.ready===false)return p.type?6:1
 if(w.row===w.total)return p.finishLesson??(p.type?9:i===7?11:4)
 return [2,10,7,2,7,7,10,11,12,13][i]??lessonFor(p,w.row+1)
}
export function coachPrompt(p,w){
 const n=w.row+1
 if(w.ready===false)return 'Malzemeleri masaya koy. Başlangıcı bir kez göster, sonra aynı hareketi kendi ipinde denemesini iste.'
 if(w.row===w.total)return 'Önce parçanın önünü ve arkasını göster. Son ipi kesmeden önce hangi bağlantının gevşeyebileceğini beraber kontrol edin.'
 const shape=p.counts&&plan(p.counts,n)
 const prompt=shape?.mode==='dec'?'Yan yana iki V’yi göster. İkisini birleştirince neden tek ilmek kaldığını beraber sayın.':helpText[lessonAt(p,w)]
 return prompt+' Sonunda birlikte '+target(p,n)+' sayın.'
}
export function spiralStep(p,w){
 const shape=plan(p.counts,w.row+1)
 const {mode,count,singles,output,repeats}=shape
 const done=w.stitches||0
 const offset=done%output
 const block=Math.min(repeats,Math.floor(done/output)+1)
 let title='Sıradaki V’ye 1 sık iğne yap.'
 if(done>=count)title='Tur tamam. İlk işarete döndün mü?'
 else if(mode==='ring')title='İkinci zincirin içine 1 sık iğne yap.'+(done?' Aynı boşluğu kullan.':' İlk ilmeğe işaret tak.')
 else if(offset>=singles&&mode==='inc')title=offset===singles?'Sıradaki V’ye 1 sık iğne yap.':'Aynı V’ye bir sık iğne daha yap.'
 else if(offset>=singles&&mode==='dec')title='Sıradaki iki ilmeği birlikte kapat.'
 return {title,block,mode,count,repeats,output,offset,done}
}
const labelFor=a=>a.done===a.count?'Tur sonu':['inc','dec'].includes(a.mode)?'Tekrar '+a.block+' / '+a.repeats:'Bu turda'
const dotClass=(i,done)=>i===done?'currentDot':i<done?'doneDot':''
export function updateSpiral(root,p,w){
 const a=spiralStep(p,w)
 const {count,done}=a
 const dial=root.querySelector('.orbit')
 dial.querySelectorAll('circle').forEach((dot,i)=>{
  const cls=dotClass(i,done)
  if(dot.getAttribute('class')!==cls)dot.setAttribute('class',cls)
 })
 dial.querySelector('b').textContent=done+' / '+count
 dial.querySelector('small').textContent=labelFor(a)
 dial.querySelector('strong').textContent=a.title
 const plus=dial.querySelector('.soft'),minus=dial.querySelector('.link')
 plus.dataset.act='stitch:'+(done+1)
 minus.dataset.act='stitch:'+(done-1)
 plus.disabled=done===count
 minus.disabled=!done
 const next=root.querySelector('.stepDo button')
 next.classList.toggle('secondaryStep',done<count)
 if(done===count)next.focus({preventScroll:true})
 else if(!done)plus.focus({preventScroll:true})
}
function spiral(p,w,left){
 const a=spiralStep(p,w)
 const {title,count,done}=a
 const point=i=>{
  const a=2*Math.PI*i/count*(left?1:-1)
  const x=100+82*Math.sin(a),y=100-82*Math.cos(a)
  const cls=dotClass(i,done)
  return `<circle class="${cls}" cx="${x}" cy="${y}" r="${Math.min(8,205/count)}"/>`
 }
 return `<section class="orbit" aria-label="İlmek rehberi"><div class="orbitDial">
 <svg viewBox="0 0 200 200" aria-hidden="true">${Array.from({length:count},(_,i)=>point(i)).join('')}</svg>
 <b>${done} / ${count}</b></div>
 <div><div aria-live="polite" aria-atomic="true"><small>${labelFor(a)}</small>
 <strong>${title}</strong></div>
 <div class="orbitButtons">${button('stitch:'+(done+1),'Bir ilmek yaptım','soft',done>=count?'disabled':'')}${button('stitch:'+(done-1),'Geri al','link',!done?'disabled':'')}</div></div></section>`
}
const decrease='İlk ilmeğe batıp bir halka çıkar. Kapatmadan yanındakine batıp bir halka daha çıkar. Tığdaki üç halkayı tek seferde kapat. İki eski ilmek yerine bir yeni ilmek var.'
export function counterScreen(s,focus,audio,stitchList,notes){
 const i=s.current,p=projects[i],w=s.work[i]
 const ready=w.ready===false,full=w.row===w.total,done=w.ended,n=w.row+1
 const finish=endings(p),j=w.finishAt??0,last=j===finish.length-1
 const heading=done?'Ellerine sağlık!':ready?'İlk hazırlık':full?'Son dokunuşlar':chapter(p,n)
 const subtitle=done?'Tamamlandı':ready?'Başlangıç':full?(j+1)+' / '+finish.length:n+' / '+w.total
 const how=done?p.name+' tamamlandı.':ready?p.prep:full?finish[j]:p.work(n)
 const main=done?button('discover','Yeni tarif seç'):ready?button('prepared','Hazırım, başlayalım'):full?
  button(last?'finish':'finishNext',last?'Projeyi bitir':'Devam et'):button('plus',icon('check')+({sıra:'Sırayı ördüm',tur:'Turu ördüm',adım:'Yaptım'}[p.unit]),p.counts&&(w.stitches||0)<p.countAt(n)?'btn secondaryStep':'btn')
 const id=lessonAt(p,w),body=!ready&&!full
 const shaping=body&&p.counts&&plan(p.counts,n)
 const check=ready?p.tools:full?'':'Hedefin '+target(p,n)+'.'
 const visual=body&&p.counts?spiral(p,w,s.left):''
 const back=ready||done?'':full&&j>0?link('finishPrev','Önceki adım'):w.row?link('minus','Bir adım geri'):link('prepareAgain','Hazırlığa dön')
 const help=full&&j>0?(how.includes('zincir')?watch(6):''):ready?watch(p.type?5:0,'İlk düğüm')+watch(id):shaping?.mode==='dec'?watch(14,'Eksiltmeyi izle'):watch(id)
 const actions=body||full?`<details class="toolsFold"><summary>Sayaç ve notlar</summary>
 <div class="row">${shaping?link('stitch:0','İlmekleri sıfırla'):''}${link('adjust','Sayacı düzelt')}${link('mark',w.mark===w.row?'İşareti kaldır':'İşaret koy')}
 ${w.mark!==null?link('revert','İşarete dön · '+w.mark):''}${link('focus',focus?'Odaktan çık':'Ekranı açık tut')}</div>
 ${notes}</details>`:''
 return `<div class="guidePage ${focus?'quiet':''}">
 <div class="guideHead"><img src="assets/${p.photo}.webp" alt=""><strong>${p.name}</strong><b>${subtitle}</b></div>
 <progress aria-label="Tamamlanan ${p.unit}" max="${w.total}" value="${w.row}"></progress>
 <section class="stepPaper">
 ${ready||done?`<img class="guideCover" src="assets/${p.photo}.webp" alt="${p.name} örneği">`:''}
 <div id="spoken"><div class="row"><h1>${heading}</h1>${audio}</div>
 ${ready?`<p class="materialsLine"><b>Yanına al</b> · ${check}</p>`:''}
 <p class="stepWords">${shaping&&n===1?'Altı sık iğneyi aynı boşluğa ör.':how}</p>
 ${body&&!shaping?`<b class="targetLine">${icon('mark',16)} ${check}</b>`:''}
 ${body&&p.measure&&n===w.total?`<p>${p.measure}</p>`:''}</div>
 ${visual}
 ${!done&&help?`<div class="motionLinks">${help}${body&&!p.type&&how.includes('ters')&&how.includes('düz')?watch(id===3?2:3):''}</div>`:''}
 <div class="stepDo">${main}</div>${back}
 </section>
 ${done?`<div class="extras"><details><summary>Bitirme adımlarını gör</summary>${finish.map(text=>'<p>'+text+'</p>').join('')}</details></div>`:`<div class="extras">
 ${body&&!shaping?stitchList:''}
 <details><summary>Takıldım</summary>
 <p>${shaping?(shaping.mode==='dec'?decrease+' ':'')+'Her turun ilk ilmeğine işareti taşı. Turu kapatma, zincir çekme ve örgüyü çevirme.':handed(guides[id][0][3],s.left)}</p>
 <div class="motionLinks">${p.lessons.filter(k=>k!==id).map(k=>watch(k)).join('')}</div></details>
 <details><summary>Birine öğretiyorum</summary><p>${coachPrompt(p,w)}</p></details>
 ${actions}
 <details><summary>Malzeme ve ölçü</summary><p>${p.tools}</p><p>${p.prep}</p>${gaugeText(p)}</details>${terms(p)}</div>`}
 </div>`
}
export function quickLesson(s,id,step,audio){
 const p=projects[s.current],w=s.work[s.current]
 let line=(id===14?decreaseSteps:guides[id])[step]
 if(id===7&&w&&w.row<w.total){
  if(!step&&w.row>0)line=['V’nin altına gir','Sıradaki ilmeğin üstündeki V’yi bul. Tığı V’nin iki telinin altından geçir.','İki tel de tığın üzerinde. Daha ip çekmedin.','İlmek atlama. Bir önceki sırada ördüğün ilk ilmeği bul.']
  if(!step&&p.counts&&!w.row)line=['Ortayı bul','Tığdaki halkayı sayma. Tığdan ikinci zincire gir. Bu turun tamamını aynı boşluğa öreceksin.','Tığın ucu ikinci zincirin içinden geçti.','İlk sık iğneyi işaretle. Tur tamamlanana kadar zincirdeki aynı deliği kullan.']
  if(step===2&&p.counts&&!w.row)line=[line[0],'İpi tekrar yakala. İki halkadan birlikte çek. Altı sık iğne olana kadar aynı boşluğa dön.',...line.slice(2)]
 }
 const [title,how,check,fix]=line.map(t=>handed(t,s.left))
 return `<section class="walk"><div class="walkTop"><b>${id===14?'Sık iğne eksiltme':lessons[id].name}</b><span>${step+1} / 3</span></div>
 <div class="walkProgress">${[0,1,2].map(k=>'<i class="'+(k<=step?'past':'')+'"></i>').join('')}</div>
 ${guidedMove({title,how,check,fix},audio,step===2?'counter':'howNext',step===2?'Örgüme dön':'Sonraki hareket')}
 </section>`
}
export function mountQuick(root,s,id,step,resume){
 if(id===14)return mountFirst(root,s,resume,(canvas,t)=>drawDecrease(canvas,step,t,s.left))
 const draw=hasHands(id)?drawHands:drawFrame
 return mountFirst(root,s,resume,(canvas,t)=>draw(canvas,id,step,t,s.left,false,false,id===7&&s.work[s.current]?.row===0?0:undefined))
}
