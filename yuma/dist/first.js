import {projects} from './catalog.js'
import {icon,logo} from './art.js'
import {drawFirst} from './first-motion.js'
import {handed} from './guides.js'

// One action, one visual check and one concrete recovery per scene.
const cord=[
 ['İpin ucunu bul','Yumağın dışındaki serbest ucu tut. Biraz ip çek.','İpi çektikçe yumak dönüyor.','İp karışıyorsa yumağı masaya koy. Dışta kalan ucu parmağınla takip et.'],
 ['Bir karış ayır','Elini aç. Başparmağınla serçe parmağın arasındaki mesafe kadar ip ayır.','Bu parça kısa uç. Geri kalanı yumağa bağlı.','Ölçmek zorunda değilsin. Düğümü tutacak kadar fazlalık bırakman yeterli.'],
 ['Halka yap','İki renk tek bir ipi gösteriyor. Yumağa giden turuncu kısmı yeşil kısa ucun üzerinden geçir.','İp kendi üstünden geçiyor. Ortası açık.','İpi masaya yatır. Bir elinle kısa ucu sabit tutarken diğer elinle bir çember çiz.'],
 ['Kesişimi tut','İki rengin buluştuğu yeri {B} başparmağınla işaret parmağının arasına al.','Halka açık kalıyor.','Halka dağılıyorsa biraz büyüt. İki ipi aynı anda tut.'],
 ['İçinden ip çek','Turuncu kısmı halkanın arkasına getir. {A} elinle ortasından tutup sana doğru çek.','İlk halkanın içinden küçük bir halka çıktı.','İpin ucunu tamamen geçirme. İki parmağınla yalnızca ortadaki kıvrımı çek.'],
 ['Düğümü sık','Yeni halkayı {A} elinle tut. {B} elinle kısa ucu yavaşça çek.','Altta düğüm, üstte açık bir halka var.','Halka kaybolduysa bir önceki harekete dön. Üstteki halkayı tutarken yalnızca kısa ucu çek.']
]
const needles=[
 ['Halkayı şişe geçir','Şişin sivri ucunu halkanın ortasından geçir.','İp, şişi bir kez çevreliyor.','Şiş girmiyorsa önce üstteki halkayı iki parmağınla genişlet.'],
 ['İlk ilmeğinle tanış','Şişteki halkaya ilmek diyoruz. Uzun ipi çekerek halkayı küçült.','İlmek şişin üzerinde kayabiliyor.','İpi çok sıktıysan halkayı parmaklarınla gevşet. Şişin kalın kısmında dene.'],
 ['İkinci şişi al','İlmekli şişi {B} elinde tut. Boş şişi {A} eline al.','İki şişin ucu birbirine bakıyor.','İlmeği sivri uca yaklaştır. Düşmesin diye başparmağınla altından destekle.'],
 ['Halkanın içine gir','Boş şişi ilmeğin sana yakın kenarının altından arkaya geçir.','İki şiş çapraz duruyor.','İpi arkada bırak. Şişler arasına giremiyorsan önce ilmeği büyüt.'],
 ['Yeni halkayı çek','Uzun ipi {A} şişin ucuna bir kez dola. Şişle birlikte halkanın içinden öne çek.','Her şişte bir halka var.','Eski halkayı bırakma. Yalnızca sardığın ipi {A} şişin ucuyla geri getir.'],
 ['Yeni halkayı geri tak','{B} şişi yeni halkaya alttan geçir. Sonra {A} şişi çıkar.','İki halka aynı şişte yan yana duruyor.','Şiş ucu sığmıyorsa yeni halkayı biraz uzat.'],
 ['İlmekleri say','Şişi çevreleyen halkaları tek tek say.','Aynı şişte iki ilmek var.','Şişten sarkan ip uçlarını sayma. Şişin üstünden geçen iki kıvrıma bak.'],
 ['Bir ilmek daha at','Şişin ucuna en yakın halkaya gir. İpi dola, yeni halkayı çek ve aynı şişe geri tak.','Tek şişte üç ilmek var.','Yeni ilmeği takarken eskisini şişten düşürme. Gerekirse hareketi yeniden izle.']
]
const hook=[
 ['Tığı halkaya geçir','Tığın kıvrık ucunu halkanın ortasından geçir.','Halka tığın üzerinde duruyor.','Halka çok küçükse önce iki parmağınla genişlet.'],
 ['Halkayı ayarla','Tığın üzerindeki halkaya ilmek diyoruz. Uzun ipi hafifçe çek.','Halka tığın düz kısmında kayıyor.','Tığın en ince yerinde sıkma. Halkayı düz gövdeye kaydır.'],
 ['İpi parmağına al','Tığı {A} elinde tut. Yumağa giden ipi {B} işaret parmağının üzerinden geçir.','İp parmağın üzerinden rahatça akıyor.','Parmağını gevşet. İp kaymalı, parmağına dolanmamalı.'],
 ['Düğümü sabitle','Düğümün altını {B} başparmağın ve orta parmağınla tut.','Tığdaki halka rahatça hareket ediyor.','Düğüm dönüyorsa parmaklarını tığa yaklaştır.'],
 ['Kancaya ip al','Tığın kıvrık ucuna kanca diyoruz. Kancayı uzun ipin altına getirip ipi yakala.','Turuncu ip kancanın oyuğunda.','Tığı hafifçe çevir. İpin tamamı kancaya otursun.'],
 ['İpi içinden geçir','Kancayı biraz aşağı çevir. Yakaladığın ipi tığdaki halkanın içinden çek.','Tığda yine tek halka kaldı.','Kanca takılıyorsa tığdaki halkayı biraz gevşet.'],
 ['İlk zincirini bul','Tığın altındaki V şekline bak. Bu, ördüğün ilk zincir.','Altta bir V, tığda bir halka var.','Tığın üzerindeki halkayı zincir sayısına katma.'],
 ['İki zincir daha çek','İpi kancaya alıp halkadan geçir. Bir kez daha yap. Şimdi tığdan aşağı doğru V’leri say.','Üç V var. İşaretli ikinci V’ye birazdan tığı sokacağız.','Tığdaki halkayı sayma. Onun hemen altındaki V ilk zincirin.']
]
export const firstState=()=>({at:0,active:true,tool:0,done:[]})
export function validFirst(f){
 return f?.constructor===Object&&Number.isInteger(f.at)&&f.at>=0&&f.at<=16&&
  [0,1].includes(f.tool)&&typeof f.active==='boolean'&&Array.isArray(f.done)&&
  f.done.length===new Set(f.done).size&&f.done.every(n=>[0,1,2].includes(n))&&
  (f.at<7&&f.done.length===0||f.done.includes(0))&&(f.at!==16||f.done.includes(f.tool+1))
}
export function advance(f,action,value){
 if(action==='firstBack')f.at=Math.max(0,f.at-1)
 else if(action==='firstChoose'&&f.at===7&&[0,1].includes(value)){f.tool=value;f.at=8}
 else if(action==='firstReview'&&f.at===15)f.at=f.tool?12:11
 else if(action==='firstRepeat')f.at=1
 else if(action==='firstOptions'&&f.done.includes(0))f.at=7
 else if(action==='firstNext'&&f.at!==7&&f.at<16){
  f.at++
  const key=f.at===7?0:f.at===16?f.tool+1:null
  if(key!==null&&!f.done.includes(key)){f.done.push(key);return 20}
 }
 return 0
}
export function introStep(f,left){
 const common=f.at<=6,index=f.at-(common?1:8),list=common?cord:f.tool?hook:needles
 const [title,how,check,fix]=list[index].map(t=>handed(t,left))
 return {title,how,check,fix,index,total:list.length,kind:common?index:index+6}
}
const arrow='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12H20M13 5L20 12L13 19"/></svg>'
const button=(act,label,cls='btn')=>`<button type="button" data-act="${act}" class="${cls}">${label}</button>`
export function firstHeader(f){
 return `${f.at?button('firstBack',arrow+'Geri','walkBack'):'<span class="brand">'+logo+'yuma</span>'}
 ${button('firstExit',f.at?'Kaydet ve çık':'Atölyeye geç','skipFirst')}`
}
const cat='<canvas class="mascot" aria-hidden="true" width="1152" height="672"></canvas>'
export function toolIcon(t){
 return `<svg aria-hidden="true" viewBox="0 0 80 68" width="72" height="61" stroke-linecap="round" stroke-linejoin="round">${t?
 '<path d="M14 23Q0 8 25 15L69 56" stroke="#935329" fill="none" stroke-width="9"/><path d="M14 23Q0 8 25 15L69 56" stroke="#f1b958" fill="none" stroke-width="6"/><path d="M42 31L68 56" stroke="#356452" stroke-width="14"/><path d="M43 28L69 52" stroke="#62957b" stroke-width="3"/>':
 '<path d="M14 13L20 11L66 58L54 52Z" fill="#e8af61" stroke="#9c5a33" stroke-width="2"/><circle cx="16" cy="12" r="7" fill="#bc683e"/><path d="M58 9L65 16L13 59L22 46Z" fill="#7eb598" stroke="#235944" stroke-width="2"/><circle cx="63" cy="12" r="7" fill="#235944"/>'}</svg>`
}
export function firstPage(s,score,audio){
 const f=s.first
 if(!f.at)return `<section class="helloFirst">
 ${cat}
 <div><h1>İlk ilmeğini<br>birlikte atalım.</h1>
 <p>Başlamak için bir parça ip yeter.<br>İpin yoksa sadece izleyebilirsin.</p>
 ${button('firstNext','Sıfırdan başla '+arrow)}
 </div></section>`
 if(f.at===7&&s.plan){
  const p=projects[s.plan.project]
  return `<section class="chooseTool"><div class="wonKnot">${icon('check')} İlk düğüm ${score?'+20 yün puanı':'tamamlandı'}</div>
  <h1>${p.type?'Tığını al':'Şişlerini al'}</h1><p>${p.name} için ${p.type?'zincir çekmeyi':'ilmek atmayı'} öğrenelim. Malzemen yoksa hareketi izle.</p>
  ${button('firstChoose:'+p.type,toolIcon(p.type)+'<strong>'+(p.type?'Tığ ile devam et':'Şiş ile devam et')+'</strong>'+arrow,'selectTool')}
  ${button('firstChoose:'+(1-p.type),p.type?'Şişe geç':'Tığa geç','link')} ${button('firstRepeat','Düğümü tekrar dene','link')}</section>`
 }
 if(f.at===7)return `<section class="chooseTool">
 <div class="wonKnot">${icon('check',22)} İlk düğüm ${score?'· +20 yün puanı':'tamamlandı'}</div>
 <h1>Elinde ne var?</h1><p>Birini seç. Malzemen yoksa izlemek istediğin hareketi seçebilirsin.</p>
 ${[0,1].map(i=>button('firstChoose:'+i,toolIcon(i)+'<span><strong>'+(i?'Bir tığ':'İki şiş')+'</strong><small>'+(i?'Ucu kancalı · Zincir çek':'Uçları sivri · İlmek at')+'</small></span>'+arrow,'selectTool')).join('')}
 ${button('firstRepeat','Düğümü tekrar dene','link')}
 </section>`
 if(f.at===16)return `<section class="helloFirst finishFirst">${cat}<div>
 <div class="wonKnot">${icon('check')} ${score?'+20 yün puanı':'Tamamlandı'}</div>
 <h1>${f.tool?'Üç zincirin hazır!':'Üç ilmek attın!'}</h1>
 <p>${f.tool?'Şimdi tığı ikinci V’ye geçirip ilk sık iğneni yapabilirsin.':'Şimdi ilk sıranı düz örmeyi öğrenebilirsin.'}</p>
 ${button('openRow:'+f.tool,(f.tool?'Sık iğneyi öğren':'Düz örgüyü öğren')+arrow)}
 ${button('firstOptions','Diğer tekniği dene','link')}</div></section>`
 const item=introStep(f,s.left)
 return `<section class="walk">
 <div class="walkTop"><b>${f.at<7?'İlk düğüm':f.tool?'İlk zincir':'İlk ilmek'}</b>
 <span>${item.index+1} / ${item.total}</span></div>
 <div class="walkProgress" aria-hidden="true">${Array.from({length:item.total},(_,n)=>`<i class="${n<=item.index?'past':''}"></i>`).join('')}</div>
 ${guidedMove(item,audio,'firstNext',item.index+1===item.total?'Tamamladım':'Devam et',f.at===15,f.tool)}
 </section>`
}
export function guidedMove(item,audio,action,label,review=false,crochet=false){
 return `<div class="walkBody"><div class="walkFilm">
 <canvas width="1152" height="672" role="img" aria-label="${item.how}"></canvas>
 <div class="walkPlayer">
 <button id="walkPlay" type="button"></button>
 <input aria-label="Hareketi ileri geri sar" type="range" min="0" max="1000" value="0">
 <button id="walkSlow" type="button" aria-pressed="false">Yavaş</button></div></div>
 <div class="walkText"><div id="spoken"><div class="row"><h1>${item.title}</h1>${audio}</div><p>${item.how}</p></div>
 <div class="walkCheck">${icon('check',19)}<span>${item.check}</span></div>
 <details class="walkHelp"><summary>Takıldım</summary><p>${item.fix}</p>${review?button('firstReview',crochet?'Zincir çekmeyi yeniden izle':'İlmek atmayı yeniden izle','link'):''}<button id="walkRetry" type="button" class="link">Yavaşça tekrar göster</button></details>
 ${button(action,label+arrow)}
 </div></div>`
}
let slow=false
const replay='<svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const pause='<svg width="18" height="18" viewBox="0 0 22 22" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-width="4"><path d="M7 4v14M15 4v14"/></svg>'
export function mountFirst(root,s,resume,paint){
 const canvas=root.querySelector('canvas')
 if(!canvas)return ()=>{}
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const cat=canvas.classList.contains('mascot')
 const item=cat||paint?null:introStep(s.first,s.left)
 const play=root.querySelector('#walkPlay'),bar=root.querySelector('input'),speed=root.querySelector('#walkSlow')
 let pos=resume?.pos??(media.matches&&!cat?1:0),running=false,raf=0,last=0
 function draw(){
  if(paint)paint(canvas,pos)
  else drawFirst(canvas,cat?'welcome':item.kind,pos,!cat&&s.left,!!s.first.tool,s.row?.pin)
  if(bar){bar.value=String(Math.round(pos*1000));bar.setAttribute('aria-valuetext',Math.round(pos*100)+'%')}
 }
 function labels(){
  if(!play)return
  play.innerHTML=running?pause:pos>=1?replay:icon('play',18,true)
  play.title=running?'Duraklat':pos>=1?'Tekrar izle':'Oynat'
  play.setAttribute('aria-label',play.title)
  speed.setAttribute('aria-pressed',String(slow))
 }
 function stop(){running=false;cancelAnimationFrame(raf);labels()}
 function tick(now){
  if(!running)return
  const dt=Math.min(110,now-last)
  if(dt>=32){
   last=now
   pos=cat?pos+dt/1000:Math.min(1,pos+dt/(slow?10000:5000))
   draw()
   if(!cat&&pos>=1||cat&&pos>4.15){stop();return}
  }
  raf=requestAnimationFrame(tick)
 }
 function start(){
  stop();if(pos>=1)pos=0
  running=true;last=performance.now();draw();labels();raf=requestAnimationFrame(tick)
 }
 if(!cat){
  play.onclick=()=>running?stop():start()
  bar.oninput=()=>{pos=Number(bar.value)/1000;stop();draw()}
  bar.onpointerdown=stop
  speed.onclick=()=>{slow=!slow;labels();if(pos>=1)start()}
  root.querySelector('#walkRetry').onclick=()=>{
   root.querySelector('details').open=false;pos=0;slow=true;start()
   canvas.scrollIntoView({block:'nearest'});play.focus({preventScroll:true})
  }
 }
 if(media.matches||resume&&!resume.running){draw();labels()}else start()
 function visibility(){if(document.hidden)stop()}
 document.addEventListener('visibilitychange',visibility)
 media.addEventListener?.('change',stop)
 return ()=>{
  const snapshot={pos,running}
  stop();document.removeEventListener('visibilitychange',visibility)
  media.removeEventListener?.('change',stop)
  return snapshot
 }
}
