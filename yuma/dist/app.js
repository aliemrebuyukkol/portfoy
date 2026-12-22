import {detectLang,applyLang,translateDOM,translateText,langOptions,normalizeLang} from './i18n.js'
import {toolkitView,renderShapingResult,renderYarnResult} from './toolkit.js'
import {advice,adviceCount,patternIndex,categoryIndex} from './explore.js'
import {reel,mountFilm,enterStep,updatePick,updateRhythm} from './films.js'
import {projectTools,inventory,lotEditor,putLot,consume,undoUse,readLabor,previewCost,costView,laborEditor,journalView,validMediaID,gearInventory,gearEditor,putGear,toggleGearBusy} from './supplies.js'
import {pdfControls,manualPattern,manualForm,repeatSummary,resumeIndex,projectPage,counterPanel,cueForm,cuesList,setCue,timerBar,formatTimer,totalProjectSeconds,subCountersPanel,counterForm,addCounter,stepCounter,syncLinkedCounters} from './notebook.js'
import {validPDF,templates,needsPlus,editor,readPattern,measure,estimate} from './tailor.js'
import {advanceTrial,resetTrial,newDraft,selectOption,applyPlan,canContinue,planTask} from './plan.js'
import {welcomeHeader,onboarding,paintTrial,planView} from './onboarding.js'
import {paywallHeader,paywallView,offerControls,availablePlans,privacyInfo} from './paywall.js'
import {foundation,setSetup,joinRing} from './foundation.js'
import {checkV,setupEdit} from './setup.js'
import {correction,countHint,usingThread,setCount} from './thread.js'
import {landing,roadmap} from './path.js'
import {counterScreen,quickLesson,mountQuick,endings,updateSpiral} from './coach.js'
let howId=0,howStep=0
import {groups,shelves,choices,results,controls,activeCount,goalName,chapter,previewRows,browseRow,gaugeText,terms,practiceLink} from './shelf.js'
let options=choices(),limit=12,returnTo=null
import {miniPage,miniHeader,mountMini,keepsake} from './mini.js'
import {updateMini,ROWS,lastStage} from './mini-steps.js'
let miniHelp=null
import {rowStep,rowPage,rowHeader,moveRow,hintRow,mountRow,wardrobe,endAt} from './row.js'
import {drawPrize} from './row-art.js'
import {firstHeader,firstPage,mountFirst,advance} from './first.js'
import {projects,firstProject,types,lessons,stitchGoal,adjustable} from './catalog.js'
import {key,stamp,week,initial,blank,completed,coins,move,finish,finishLesson,track,restore,toggle,decor,furnish} from './model.js'
import {icon,logo,wool} from './art.js'
import {guides,tracks,handed,practice} from './guides.js'
import {completeGrip,won,gripTotal} from './grips.js'
import {mountPlayer,playerMarkup} from './player.js'
import {invitation,rehearsal,patterns,attempt,recommended,stitches as techniques} from './rehearsal.js'
let disposePlayer,pattern=0,placed=false


const $=q=>document.querySelector(q)
const main=$('main'), modal=$('dialog')
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ios=location.protocol==='file:'?window.webkit?.messageHandlers?.yuma:null
let state=initial(false), locked=false
const warn=text=>{ $('#warning').hidden=false; $('#warning').textContent=text }
try{
 const raw=ios?window.__yumaSave:localStorage.getItem(key)
 if(raw)state=restore(raw)
 else state.onboard=newDraft(state)
}catch{
 locked=true
 warn('Kayıt okunamadı. Eski veriyi korumak için bu oturum geçici. Profilinden yedek yükleyebilirsin.')
}
function save(){
 if(locked)return
 try{
  const body=JSON.stringify(state)
  if(ios)ios.postMessage({event:'save',body})
  else localStorage.setItem(key,body)
  $('#warning').hidden=true
 }
 catch{warn('Kayıt yapılamadı. Boş alanı kontrol et ve profilinden yedek al.')}
}
function resumePage(){
 return state.onboard?'onboard':state.making?'mini':state.row.active?'row':state.first.active&&state.first.at?'first':'home'
}
let firstEarned=0
let studioPane='summary',recipe=null,shelfOpen=false
let page=resumePage(),filter='all',query='',lesson=0,step=0,origin='',focusMode=false
let stitchOpen=false
let toaster, wake, lastFocus, pending=null
const btn=(action,label,cls='btn',attrs='')=>`<button type="button" data-act="${action}" class="${cls}" ${attrs}>${label}</button>`
const round=(action,image,label,cls='')=>btn(action,icon(image), 'round '+cls,`aria-label="${label}" title="${label}"`)
const link=(action,label)=>btn(action,label,'link')
const photo=p=>'assets/'+p.photo+'.webp'
const pct=w=>Math.floor(100*w.row/w.total)
const progress=n=>`<progress max="100" value="${n}" aria-label="İlerleme %${n}"></progress>`
const meta=(p)=>`<span class="meta">${icon(p.type?'hook':'needles',17)} ${types[p.type]} <i></i> ${icon('clock',16)} ${p.time}</span>`
const handSwitch=()=>`<div class="segments">${['Sağ el','Sol el'].map((x,i)=>btn('hand:'+i,x,state.left===!!i?'chosen':'','aria-pressed="'+(state.left===!!i)+'"')).join('')}</div>`
const activeLang=()=>detectLang(state.lang)
const SPEECH_LANGS={tr:'tr-TR',en:'en-US',de:'de-DE',fr:'fr-FR',es:'es-ES',it:'it-IT',nl:'nl-NL',ja:'ja-JP',ko:'ko-KR','zh-Hans':'zh-CN',ar:'ar-SA',pl:'pl-PL',sv:'sv-SE',ru:'ru-RU'}
const tkState={tab:'shaping',cur:48,delta:6,mode:'inc',sizeKind:'needles',mm:'4.0',gCraft:'all',yarn:{origSkeins:4,origGrams:50,origMeters:120,newGrams:100,newMeters:210,bufferPct:10}}
let gearID=0,timerStart=null,timerTick=null
function liveTimerExtra(){
 return timerStart===null?0:Math.max(0,Math.floor((Date.now()-timerStart)/1000))
}
function flushTimer(refresh=false){
 if(timerStart===null)return
 clearTimeout(timerTick);timerTick=null
 const elapsed=liveTimerExtra()
 timerStart=null
 const p=state.notebook?.[customIndex]
 if(p&&elapsed>0){
  const totalSec=(p.timerSec||0)+elapsed
  const addMin=Math.floor(totalSec/60)
  p.timerSec=totalSec%60
  if(addMin>0){
   const base=p.labor||{minutes:0,rate:0,extra:0,sale:0}
   p.labor={...base,minutes:Math.min(600000,(base.minutes||0)+addMin)}
  }
  save()
 }
 if(refresh&&page==='personalProject'){
  const box=$('#timerBox')
  if(box&&p){box.innerHTML=timerBar(p,false,0);translateDOM(box,activeLang())}
  refreshTools()
 }
}
function scheduleTimerTick(){
 clearTimeout(timerTick)
 if(timerStart===null)return
 timerTick=setTimeout(()=>{
  const p=state.notebook?.[customIndex],clock=$('#timerClock')
  if(timerStart===null||page!=='personalProject'||!p){flushTimer(false);return}
  if(clock)clock.textContent=formatTimer(totalProjectSeconds(p)+liveTimerExtra())
  scheduleTimerTick()
 },1000)
}
function startTimer(){
 if(page!=='personalProject'||!state.notebook?.[customIndex])return
 timerStart=Date.now()
 const box=$('#timerBox')
 if(box){box.innerHTML=timerBar(state.notebook[customIndex],true,0);translateDOM(box,activeLang())}
 scheduleTimerTick()
}
function showToolkit(tab=tkState.tab){
 tkState.tab=tab
 open('Örgü araçları',toolkitView(tab,tkState))
}
function showGear(){
 open('Şiş ve tığlarım',gearInventory(state,listSearch('Numara veya tür ara')))
}
function maybeRequestReview(){
 if(!ios||state.reviewed)return
 state.reviewed=true
 save()
 ios.postMessage({event:'requestReview'})
}
function toast(text){
 const el=$('#toast')
 clearTimeout(toaster)
 el.textContent=translateText(text,activeLang())
 el.classList.add('up')
 toaster=setTimeout(()=>el.classList.remove('up'),3100)
}
function listSearch(label){
 return `<label class="search listSearch">${icon('search')}<input type="search" id="listSearch" aria-label="${label}" placeholder="${label}"></label><small role="status" id="matches"></small>`
}
function open(title,body){
 if(!modal.open)lastFocus=document.activeElement?.dataset?.act
 modal.innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2>${round('close','close','Kapat')}</div>${body}`
 translateDOM(modal,activeLang())
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('button')?.focus({preventScroll:true})
}
function close(){
 modal.close()
 if(lastFocus)document.querySelector('[data-act="'+lastFocus+'"]')?.focus({preventScroll:true})
}
const tabs=[['home','home','Ana sayfa'],['learn','book','Dersler'],['projects','basket','Tarifler'],['studio','shop','Atölyem']]
let customIndex=0,editingManual=false,editingCue=null,paywallNext=null
function header(){
 if(page==='paywall'){
  $('#top').innerHTML=paywallHeader(!!ios)
  return
 }
 if(page==='personalProject'){
  $('#top').innerHTML=btn('home','‹ Ana sayfa','walkBack')+btn('book','Tarif defterim','skipFirst')
  return
 }
 if(page==='onboard'){
  $('#top').innerHTML=welcomeHeader(state.onboard)
  return
 }
 if(page==='plan'){
  $('#top').innerHTML=btn('home','‹ Ana sayfa','walkBack')+btn('newPlan','Düzenle','skipFirst')
  return
 }
 if(page==='counter'||page==='how'){
  const how=page==='how'
  $('#top').innerHTML=btn(how?'counter':'home',how?'‹ Örgüme dön':'‹ Ana sayfa','walkBack')+
  (how||state.work[state.current]?.setup!==undefined?handSwitch():btn('projects','Tarifler','skipFirst'))
  return
 }
 if(page==='mini'){
  $('#top').innerHTML=miniHeader(state,handSwitch(),miniHelp)
  return
 }
 if(page==='row'){
  $('#top').innerHTML=rowHeader(state.row,handSwitch())
  return
 }
 if(page==='first'){
  $('#top').innerHTML=firstHeader(state.first)
  const at=state.first.at
  if(at>0&&at!==7&&at!==16)$('#top').firstElementChild.insertAdjacentHTML('afterend',handSwitch())
  return
 }
 if(page==='lesson'){
  $('#top').innerHTML=btn('home',logo,'brand','aria-label="Yuma ana sayfa"')+handSwitch()
  return
 }
 const active=['drill','lesson'].includes(page)?'learn':page==='counter'?'projects':page
 $('#top').innerHTML=btn('home',logo,'brand','aria-label="Yuma ana sayfa"')+
 '<nav aria-label="Ana menü">'+tabs.map(([k,s,t])=>btn(k,icon(s,21)+t,'navitem',active===k?'aria-current="page"':'')).join('')+'</nav>'+
 `<div class="right"> ${round('favorites','heart','Favorilerim')}${btn('profile','<img src="assets/cat.webp" alt="">','avatar','aria-label="Profilim"')}</div>`
}
function card(i){
 const p=projects[i], saved=state.saved.includes(i), w=state.work[i]
 return `<article class="card">
 <button class="tile" data-act="detail:${i}">
 <span class="pic"><img loading="lazy" decoding="async" src="${photo(p)}" alt="" class="${p.repeat?'chartThumb':i?'':'coaster'}">
 <span class="level l${i}">${w?w.ended?'Tamamlandı':w.row+' / '+w.total+' '+p.unit:p.level}</span></span>
 <strong>${p.name}</strong>${p.repeat?'<small class="chartTag">Desen şeması</small>':''}${meta(p)}${w?progress(pct(w)):''}</button>
 ${btn('save:'+i,icon('heart',19,saved),'favorite '+(saved?'liked':''),`aria-pressed="${saved}" aria-label="${p.name} kaydet"`)}</article>`
}
function weekly(){
 const dates=week(), n=dates.filter(d=>state.days.includes(d)).length
 return `<section class="weekly">${wool}
 <div class="row"><h2>Haftalık hedefin</h2>${round('goal','edit','Hedefi düzenle')}</div>
 <p><b>${n} / ${state.goal} gün</b> ${n>=state.goal?'· Hedefine ulaştın!':'örgü ördün'}</p>
 <div class="week">${dates.map((d,i)=>`<div class="${d===stamp()?'today':''}"><span>${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i]}</span>
 <div class="day ${state.days.includes(d)?'yes':''}" aria-label="${state.days.includes(d)?'Tamamlandı':'Henüz etkinlik yok'}">${state.days.includes(d)?icon('check',18):''}</div></div>`).join('')}</div></section>`
}
function suggestion(){
 const list=tracks[state.track]
 if(state.first.done.includes(state.track+1)){
  const next=list.slice(2).find(i=>!state.learned.includes(i))
  if(next!==undefined)return next
 }
 return list.find(i=>!state.learned.includes(i))??list[0]
}
function home(){return landing(state,card,plus,state.notebook?.length?notebookCard(true):"")}
function gallery(){
 const ids=results(state,filter,query,options)
 const empty=query||activeCount(options)
 const more=ids.length-limit
 if(!ids.length)return `<div class="empty">${icon('basket',42)}<h2>${empty?'Bu seçimle tarif bulunamadı':({favorites:'Kalbe dokunarak tarif biriktir',ongoing:'İlk tarifini seçerek başla',done:'Bitirdiğin eserler burada görünecek'}[filter]||'Henüz tarif yok')}</h2>${btn(empty?'clearShelf':'discover',empty?'Aramayı ve filtreleri temizle':'Tüm tarifleri keşfet')}</div>`
 return `<div class="row resultHead"><strong role="status">${ids.length} tarif</strong>${empty?link('clearShelf','Temizle'):''}</div>
 <div class="gallery">${ids.slice(0,limit).map(card).join('')}</div>
 ${more>0?btn('showMore',Math.min(12,more)+' tarif daha göster','soft showMore'):''}`
}
function refreshShelf(){
 limit=12
 main.querySelectorAll('.shelfChip').forEach((b,i)=>b.setAttribute('aria-pressed',String(groups[i]===options.group)))
 $('#results').innerHTML=gallery()
 translateDOM($('#results'),activeLang())
 $('#choiceCount').textContent=activeCount(options)?' · '+activeCount(options):''
}
function library(){
 return `<div class="heading row"><h1>Tarifler <small class="libraryCount">${projects.length}</small></h1>
 <div class="chips" style="margin:0">${btn('toolkit:shaping',icon('ruler',18)+' Araçlar','soft')}${btn('book',icon('book',18)+' Defterim','soft')}</div></div>
 <div class="shelfTabs">${Object.entries(shelves).map(([id,title])=>btn('filter:'+id,title,id===filter?'selected':'','aria-pressed="'+(id===filter)+'"')).join('')}</div>
 <div class="shelfBar">
 <label class="search">${icon('search')}<input type="search" id="search" placeholder="Tarif veya desen ara" aria-label="Tarif ara" value="${esc(query)}"></label>
 <button data-act="filters" aria-controls="options" aria-expanded="${shelfOpen}" class="soft"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 5H19M1 15H19"/><circle cx="6" cy="5" r="3" fill="#e6eddf"/><circle cx="14" cy="15" r="3" fill="#e6eddf"/></svg><span>Filtrele<span id="choiceCount">${activeCount(options)?' · '+activeCount(options):''}</span></span></button></div>
 <div class="shelfChips" role="group" aria-label="Tarif kategorileri">
 ${btn('allGroups',icon('basket',18)+groups.length+' kategori','soft groupDoor')}
 ${groups.map((name,i)=>btn('category:'+i,`<img src="${photo(projects.find(p=>p.group===name))}" alt="">${name}`,'shelfChip','aria-pressed="'+(options.group===name)+'"')).join('')}</div>
 <div id="options" ${shelfOpen?'':'hidden'}> <label class="byOneOnly"><input type="checkbox" data-shelf="guided" ${options.guided?'checked':''}>Tek tek anlatım</label>${controls(options)}</div>
 <div id="results">${gallery()}</div>`
}
const lessonLink=i=>btn('lesson:'+i,icon(state.learned.includes(i)?'check':'book')+lessons[i].name,'soft')
function detail(i){
 recipe=i
 if(projects[i].mini){act('start:'+i);return}
 const p=projects[i],w=state.work[i]
 open(p.name,`<img class="cover ${p.repeat?'chartCover':i>=12?'bookCover':i?'':'coaster'}" alt="" src="${photo(p)}">
 ${p.repeat?`<p class="chartKey"><b>8 × 8 desen şeması</b> · Renkler ilmek türünü gösterir. Tek renk ip kullan. ${p.tip}${state.left?' Sol elde şemayı aynadan görür gibi ters yönde uygula.':''}</p>`:''}
 ${meta(p)}<p>${p.level} · ${p.design} · ${w?.total||p.rows} ${p.unit}</p>
 ${p.sequence?'<p class="learnBadge">'+icon(p.type?'hook':'needles',17)+' Her ilmek için ayrı anlatım</p>':''}
 ${btn('start:'+i,w?w.ended?'Tamamlanan projeyi gör':'Örmeye devam et':'Adım adım başla','btn full')}
 <h3>Yanına al</h3><p>${p.tools}</p><details><summary>Hazırlık ve ölçü</summary><p>${p.prep}</p>${gaugeText(p)}</details>
 ${previewRows(p,w?.total??p.rows)}${terms(p)}${practiceLink(p)}<p class="hint">Ölçü, ip ve el sıkılığına göre değişir. Süreler yaklaşık, görseller temsilidir.</p>
 <details><summary>İlgili teknikler</summary><div class="chips">${p.lessons.map(lessonLink).join('')}</div></details>`)
}
function learn(){
 const list=tracks[state.track],n=list.filter(i=>state.learned.includes(i)).length
 const next=list.find(i=>state.lessonSteps[i]!==undefined&&!state.learned.includes(i))??suggestion()
 return `<section class="classes"><div class="heading row"><h1>Dersler</h1>${handSwitch()}</div>
 <div class="segments">${types.map((x,i)=>btn('track:'+i,icon(i?'hook':'needles',18)+x,i===state.track?'chosen':'','aria-pressed="'+(i===state.track)+'"')).join('')}</div>
 <button class="lessonHero" data-act="lesson:${next}">
 <img fetchpriority="high" src="assets/film-${state.track?'hook':'needles'}.jpg" alt="">
 <span><small>${n===list.length?'Tekrar zamanı':state.lessonSteps[next]!==undefined?'Yarım kalan ders':n?'Sıradaki teknik':'İlk teknik'} · ${n} / ${list.length}</small>
 <strong>${lessons[next].name}</strong>${progress(Math.round(100*n/list.length))}
 <b>${icon('play',16)} ${state.lessonSteps[next]!==undefined?'Devam et':'Dersi aç'}</b></span></button>
 <div class="studyGrid"><div><h2>İlk projene giden yol</h2>
 ${roadmap(state)}</div>
 <section>${invitation(state)}<div class="studyDoors">${btn('motifs',icon('book',18)+patterns.length+' desen','soft')}${btn('advice',icon('leaf',18)+adviceCount+' ipucu','soft')}</div><details class="tech" open><summary>Teknikleri tek tek öğren · ${n} / ${list.length}</summary>
 ${list.map((i,k)=>`<button class="list" data-act="lesson:${i}"><span class="num ${state.learned.includes(i)?'yes':''}">${state.learned.includes(i)?icon('check'):k+1}</span>
 <span><strong>${lessons[i].name}</strong><span class="meta">${state.learned.includes(i)?'Tekrar et':state.lessonSteps[i]?'Kaldığın yerden devam et':'3 hareket'}</span></span>${icon('play',17)}</button>`).join('')}</details>
 <details class="tech"><summary>Birine örgü öğretiyorum</summary><p>Karşılıklı oturmak yerine yan yana oturun. Hareketi yavaşça bir kez göster. Sonra ipi ona bırak ve kendi hızında denemesini bekle.</p><p>Tarifin içinde “Birine öğretiyorum” bölümünü aç. Her adım için kısa bir açıklama ve birlikte kontrol edebileceğiniz bir sonuç bulacaksın.</p>${link('detail:48','Peçete halkasını birlikte ör')}</details></section></div></section>`
}
function lessonPage(){
 const l=lessons[lesson],steps=guides[lesson]
 const tabs=[...steps.map(g=>g[0]),'Kontrol']
 const label=origin==='returnRecipe'?'Tarife dön':origin==='plan'?'Planıma dön':origin==='drill'?'Provaya dön':origin==='counter'?'Projeye dön':'Derslere dön'
 return `<div class="classroom">
 <div class="row">${link(origin||'learn',label)}</div>
 <h1>${l.name}</h1>
 <div class="parts" role="group" aria-label="Ders adımları">
 ${tabs.map((t,k)=>btn('part:'+k,'<span>'+(k===3?icon('check',17):k+1)+'</span><b>'+t+'</b>',k===step?'current':'',
   'aria-label="'+(k+1)+'. '+t+'" '+(step===k?'aria-current="step"':''))).join('')}</div>
 ${step===3?`<section class="single panel quiz"><span class="kicker">Kısa kontrol</span><h2>${l.question}</h2>
 ${l.answers.map((a,i)=>btn('answer:'+i,a,'option')).join('')}
 <div role="status" id="feedback"></div>
 <details class="help"><summary>Uygulama alıştırması</summary><p>${practice[lesson]}</p></details>
 ${link('prev','Son hareketi izle')}</section>`:
 playerMarkup(lesson,step,state.left,speechButton(),won(state,lesson,step))}</div>`
}
const speechButton=()=>('speechSynthesis' in window?round('speak','sound','Yönergeyi sesli oku'):'')
function stitches(p,w){
 const count=stitchGoal(p,w)
 const value=w.stitches??0,unit=goalName(p,w.row+1)
 return `<details class="stitches" ${stitchOpen?'open':''}>
 <summary>${unit[0].toLocaleUpperCase("tr-TR")+unit.slice(1)} sayacı · ${value} / ${count}</summary>
 <div class="loops">${Array.from({length:count},(_,k)=>btn('stitch:'+(k+1),k+1,'',
   `aria-label="${k+1}. ${unit}" aria-pressed="${value>k}" aria-current="${value===k}"`)).join('')}</div>
 <p class="hint loopHint">Tamamladığın son sayıya dokun. İlerlediğinde sayaç sıfırlanır.</p>
 ${link('stitch:0','Sayımı sıfırla')}</details>`
}
function counter(){
 const w=state.work[state.current],p=projects[state.current]
 const notes=`<label>Notlarım<textarea id="note" maxlength="1500" placeholder="İp, ölçü, kaldığım yer…">${esc(w.note)}</textarea></label><small id="noteStatus">Bu cihazda tutulur</small>`
 return counterScreen(state,focusMode,speechButton(),!p.counts&&w.row<w.total&&w.ready!==false&&!usingThread(p,w)?stitches(p,w):'',notes)
}

let plus=false,offers=[],selected='annual',storeStatus='',busy=false
const storeView=()=>({ios:!!ios,plus,offers,selected,storeStatus,busy})
function notebookCard(direct=false){
 const list=state.notebook||[],i=resumeIndex(list),p=list[i]
 return `<button class="bookCard" data-act="${direct&&p?'custom:'+i:'book'}"><img src="assets/yarn0.webp" alt=""><span><small>TARİF DEFTERİ · ${list.length?'PROJELERİM':'İLK PROJE ÜCRETSİZ'}</small><b>${p?esc(p.title):list.length?'Tarif defterim':'Kendi tarifini oluştur'}</b><small>${p?p.row+' / '+measure(p).total+' sıra · Kaldığın yerden devam et':list.length?'Tamamladığın projelere göz at':'Ölçüyle tarif oluştur veya kendi desenini takip et.'}</small></span>${icon(p?'play':'plus')}</button>`
}
function shop(){
 return `<section class="pwInline">${plus?'':reel(3)+'<h3>Yuma Plus</h3><p>24 kişisel projeyi ayrı sayaçlarla takip et ve iki renkli şeritler planla.</p>'}
 <div id="purchaseBox">${offerControls(storeView())}</div>${privacyInfo()}</section>`
}
function refreshOffers(){
 const box=$('#purchaseBox')
 if(!box)return
 const active=document.activeElement?.dataset?.act
 box.innerHTML=offerControls(storeView())
 translateDOM(box,activeLang())
 if(active&&box.querySelector)box.querySelector('[data-act="'+active+'"]')?.focus({preventScroll:true})
}
function requestStore(event){
 if(!ios||busy||plus)return
 const plan=offers.find(o=>o.id===selected)
 if(event==='purchase'&&!plan)return
 busy=true;storeStatus=''
 refreshOffers()
 ios.postMessage(event==='purchase'?{event,plan:selected,price:plan.price,intro:plan.intro}:{event})
}
window.yumaStore=(owned,data,message)=>{
 const wasPlus=plus
 plus=owned===true;offers=availablePlans(data);storeStatus=message;busy=false
 if(!offers.some(o=>o.id===selected))selected=offers[0]?.id||'annual'
 if(page==='paywall'&&plus){
  const next=paywallNext;paywallNext=null
  toast('Yuma Plus etkin. Atölyen hazır.')
  if(!next||next==='home')nav('home')
  else act(next)
  return
 }
 refreshOffers()
 if(!modal.open&&page==='onboard'&&state.onboard?.at===8&&wasPlus!==plus)render()
 if(!modal.open&&wasPlus!==plus&&['home','studio'].includes(page))render()
 const create=$('#createCustom')
 if(plus&&create&&modal.open)create.textContent=modal.querySelector('form')?.dataset?.form==='manual'?(editingManual?'Değişiklikleri kaydet':'Sayacı başlat'):'Tarifimi oluştur'
}
function updateDesign(form){
 const p=readPattern(new FormData(form))
 $('#estimate').innerHTML=estimate(p)
 translateDOM($('#estimate'),activeLang())
 $('#createCustom').textContent=translateText(!plus&&needsPlus(p,state.notebook||[])?'Plus seçeneklerini gör':'Tarifimi oluştur',activeLang())
 $('#tailorError').textContent=''
}
function book(){
 const list=state.notebook||[]
 const items=list.map((p,i)=>({p,i,total:measure(p).total})).sort((a,b)=>Number(a.p.row===a.total)-Number(b.p.row===b.total)||Number(!!b.p.recent)-Number(!!a.p.recent))
 open('Tarif defterim',`<p>${list.length?'Devam etmek için bir projeye dokun.':'Elindeki tarifi takip et veya ölçülerinden yeni bir tarif çıkar.'}</p>
 ${ios?'<p class="hint">PDF ile örmek için bir proje açıp “PDF tarif ekle”ye dokun.</p>':''}
 ${items.length>3?listSearch('Defterinde ara'):''}<div class="bookList">${items.map(({p,i,total})=>`<button data-act="custom:${i}"><strong>${esc(p.title)}</strong><small>${p.row===total?'Tamamlandı':p.kind==='manual'?'Kendi tarifim':p.width+' × '+p.length+' cm'} · ${p.row} / ${total} sıra</small>${progress(Math.floor(p.row*100/total))}</button>`).join('')}</div>
 ${list.length<24?'<div class="bookList">'+btn('manual',icon('book')+' Kendi tarifimi takip et','btn full')+btn('design',icon('needles')+' Ölçüyle tarif oluştur','soft full')+'</div>':'<p>24 proje kayıtlı. Yer açmak için önce bir projeyi yedekleyip sil.</p>'}
 ${link('premium',plus?'Plus etkin':'Yuma Plus’ı keşfet')}`)
}
function custom(i){
 if(!state.notebook?.[i])return
 customIndex=i
 state.notebook.forEach((p,n)=>{p.recent=n===i})
 save();nav('personalProject')
}
function openPattern(pick){
 const p=state.notebook?.[customIndex]
 if(!ios||page!=='personalProject'||!p)return
 if(locked){open('Geçici oturum','<p>PDF eklemeden önce profilinden geçerli bir yedek yükle.</p>');return}
 if(modal.open)close()
 window.speechSynthesis?.cancel()
 ios.postMessage({event:'pattern',index:customIndex,title:p.title,row:p.row,total:measure(p).total,
  cues:p.cues||[],counters:p.counters||[],id:p.pdf?.id||'',page:p.pdf?.page||1,pick})
}
window.yumaPattern=(index,id,at,row)=>{
 const p=state.notebook?.[index]
 if(!ios||locked||page!=='personalProject'||customIndex!==index||!p||!validPDF({id,page:at})||
    !Number.isInteger(row)||row<0||row>measure(p).total)return
 const delta=row-p.row
 const changed=delta!==0
 if(delta>0){track(state);ios.postMessage({event:'row'})}
 if(changed)syncLinkedCounters(p,delta)
 p.row=row
 p.pdf={id,page:at}
 save()
 const tools=$('#pdfTools')
 if(tools){tools.innerHTML=pdfControls(p);translateDOM(tools,activeLang())}
 if(changed)refreshCustom()
}
function refreshCustom(){
 const p=state.notebook[customIndex]
 const panel=$('#loomPanel')
 if(!panel){render();return}
 const focused=document.activeElement?.dataset?.act
 const previous=panel.querySelector('.rowStep')?.getBoundingClientRect().top
 panel.innerHTML=counterPanel(p,customIndex,speechButton(),focusMode)
 translateDOM(panel,activeLang())
 const subBox=$('#subCounterBox')
 if(subBox){subBox.innerHTML=subCountersPanel(p);translateDOM(subBox,activeLang())}
 $('#cueList').innerHTML=cuesList(p)
 translateDOM($('#cueList'),activeLang())
 const next=panel.querySelector('.rowStep')?.getBoundingClientRect().top
 if(previous!==undefined&&next!==undefined&&window.scrollY>0&&next!==previous){
  window.scrollBy({top:next-previous,behavior:'instant'})
 }
 if(focused&&/^(advanceCustom|undoCustom)/.test(focused)){
  const old=panel.querySelector('[data-act="'+focused+'"]:enabled')
  ;(old||panel.querySelector('.rowStep,[data-act="book"]'))?.focus({preventScroll:true})
 }
}
function manualEditor(edit){
 editingManual=edit
 open(edit?'Tarifi düzenle':'Kendi tarifim',manualForm(edit?state.notebook[customIndex]:null))
 if(!edit&&!plus&&state.notebook?.length)$('#createCustom').textContent='Plus seçeneklerini gör'
}
let lotID=0,photoPending=null
function refreshTools(){
 const root=$('#projectTools')
 if(root&&page==='personalProject'){root.innerHTML=projectTools(state.notebook[customIndex]);translateDOM(root,activeLang())}
}
function showCost(){
 open('Proje maliyeti',costView(state,state.notebook[customIndex]))
}
function showStock(){
 open('İpliklerim',inventory(state,page==='personalProject',listSearch('İplik veya renk ara')))
}
function showJournal(){
 const p=state.notebook[customIndex]
 open('Örgü günlüğü',journalView(p,!!ios))
 for(const e of p.journal||[]){
  if(e.photo&&ios)ios.postMessage({event:'readMemory',id:e.photo,large:false})
 }
}
function addMemory(p,entry){
 const list=p.journal??=[]
 if(list.length>=20||page!=='personalProject'||state.notebook[customIndex]!==p)return
 list.unshift(entry);track(state);save();refreshTools();showJournal()
}
window.yumaPhoto=(kind,id,image)=>{
 if(!ios)return
 if(kind==='thumb'||kind==='full'){
  if(!validMediaID(id)||!modal.open||page!=='personalProject')return
  const list=state.notebook[customIndex].journal||[],i=list.findIndex(e=>e.photo===id)
  if(i<0)return
  const root=kind==='thumb'?$('#album [data-act="viewPhoto:'+i+'"]'):$('#photoFull[data-id="'+id+'"]')
  if(!root)return
  if(!image){root.textContent='Fotoğraf bu cihazda bulunamadı.';return}
  const img=document.createElement('img')
  img.alt=list[i].text||'Örgüm · '+list[i].row+' sıra'
  img.src='data:image/jpeg;base64,'+image
  root.replaceChildren(img)
  return
 }
 const queued=photoPending
 photoPending=null
 if(!queued)return
 if(kind==='added'&&validMediaID(id)){
  addMemory(queued.project,{...queued.entry,photo:id});return
 }
 const submit=$('[data-form="entry"] .btn')
 if(submit){submit.disabled=false;submit.textContent='Anı ekle'}
 if(kind!=='cancel'&&$('#supplyError'))$('#supplyError').textContent='Fotoğraf yüklenemedi. Tekrar dene.'
}
function studio(){
 const on=i=>state.placed.includes(i)
 const pieces=completed(state)+(state.notebook||[]).filter(p=>p.row===measure(p).total).length
 return `<div class="heading row"><h1>Atölyem</h1>${btn('points',icon('yarn')+coins(state)+' yün puanı','soft')}</div>
 ${plus?'<span class="plusRibbon">'+icon('star',15)+' Yuma Plus · Etkin</span>':''}
 <div class="studio">
 <div><div class="room ${on(2)?'dusk':''}"><img src="assets/room.webp" alt="Penceresi bahçeye açılan örgü atölyesinde uyuyan kedi">
 ${on(0)?'<svg viewBox="0 0 600 140" class="lights"><path d="M0 0Q150 150 300 0Q450 150 600 0" stroke="#715035" fill="none" stroke-width="2"/>'+
 Array.from({length:16},(_,i)=>`<circle cx="${18+i*37.5}" cy="${80-75*((i%8-3.5)/4)**2}" r="6" fill="#ffffbf"/>`).join('')+'</svg>':''}
 ${on(1)?[1,2,3].map(i=>`<svg class="butterfly b${i}" viewBox="0 0 40 40"><path d="M20 17Q-4-9 3 13L9 21Q0 37 20 25Q40 37 31 21L37 13Q44-9 20 17" fill="#fcbd68" stroke="#923e21" stroke-width="2"/></svg>`).join(''):''}</div>
 <div class="stats"><span><b>${state.learned.length}</b>Teknik</span><span><b>${pieces}</b>Eser</span><span><b>${state.days.length}</b>Aktif gün</span></div></div>
 <section class="desk">
 <div class="deskTabs" aria-label="Atölye bölümleri" role="group">${[['summary','Özet'],['decor','Dekor'],['badges','Rozetler']].map(([id,name])=>btn('desk:'+id,name,'','aria-pressed="'+(studioPane===id)+'"')).join('')}</div>
 ${studioPane==='summary'?` ${notebookCard()}<div class="studioStashRow">${btn('inventory',icon('yarn')+' İpliklerim · '+(state.stock||[]).reduce((sum,l)=>sum+l.grams,0)+' g','soft')}${btn('gear',icon('needles')+' Şiş ve tığlarım · '+(state.gear||[]).length,'soft')}</div>${btn('toolkit:shaping',icon('ruler')+' Örgü araçları · Hesaplayıcı ve sözlük','soft full')}<div class="weekArea">${weekly()}</div>
`:studioPane==='decor'?`
  <div class="panel"><h2>Dekorlar</h2><p>Öğrendikçe puan kazan, atölyeni güzelleştir.</p>
 ${decor.map(([name,cost],i)=>`<button class="list" data-act="buy:${i}"><span class="num">${icon(['star','leaf','home'][i])}</span><span><strong>${name}</strong><span class="meta">${state.owned.includes(i)?on(i)?'Kaldır':'Yerleştir':cost+' yün puanı'}</span></span>${icon(on(i)?'check':'plus')}</button>`).join('')}
</div>${wardrobe(state.row)}`:`<div class="panel">
  <h3>Görsel sorular · ${state.grips.length} / ${gripTotal}</h3>${progress(Math.round(100*state.grips.length/gripTotal))}
 ${link('learn','El hareketlerini çalış')}

 <h3>Rozetlerim</h3><div class="medals">
 ${[['İlk ilmek',state.learned.length+state.first.done.length,1,'needles'],['İlk eser',pieces,1,'basket'],['İlk desen',state.mastered.length,1,'leaf'],['Keskin göz',state.grips.length,gripTotal,'search'],['Desen ustası',state.mastered.length,8,'star'],['Desen koleksiyoncusu',state.mastered.length,patterns.length,'book'],['İki teknik',tracks.filter(track=>track.some(i=>state.learned.includes(i))).length,2,'hook']].map(([name,n,total,symbol])=>`<div class="medal ${n>=total?'earnedBadge':''}">${icon(symbol,24)}<strong>${name}</strong><small>${n>=total?'Kazanıldı':n+' / '+total}</small></div>`).join('')}</div></div>`}</section></div>`
}
function profile(){
 open('Profilim',`<div class="identity"><img src="assets/cat.webp" alt=""><div><strong>${esc(state.name.trim()||'Yuma atölyem')}</strong><small>${state.days.length} aktif gün · ${state.learned.length} teknik${plus?' · Plus':''}</small></div></div><form data-form="profile"><label>Adın<input name="name" maxlength="24" value="${esc(state.name)}" placeholder="Adını yaz"></label>
 <label>Haftalık hedef (gün)<input type="number" name="goal" min="1" max="7" required value="${state.goal}"></label>
 <label>Dil<select name="lang">${langOptions(activeLang())}</select></label>
 <label class="check"><input type="checkbox" name="left" ${state.left?'checked':''}> Sol elle örüyorum</label>
 <button class="btn full">Tercihleri kaydet</button></form>
 ${state.demo?'<p>Örnek profille deniyorsun.</p>'+link('personal','Kendi atölyeni başlat'):''}
 <hr><h3>Öğrenme planım</h3><div class="chips">${state.plan?btn('plan','Planı gör','soft'):''}${link('newPlan',state.plan?'Planımı değiştir':'Plan oluştur')}</div>
 <hr><h3>İlerleme ve yedekleme</h3><p>İlerlemen bu cihazda saklanır. Uygulamayı silmeden veya cihaz değiştirmeden önce yedek al. Yedek stok, maliyet, not ve PDF sayfa bilgisini içerir. Fotoğraf ve PDF dosyalarını ayrıca sakla.</p>
 <div class="chips">${btn('export',ios?'Yedeği paylaş':'Yedek indir','soft')}<label class="soft file">Yedek yükle<input type="file" id="import" accept=".json,application/json"></label></div><p id="error" role="alert"></p>
 <div class="chips">${link('premium','Yuma Plus')}${ios?link('legal:privacy','Gizlilik politikası')+link('legal:support','Destek'):''}</div>${privacyInfo()}`)
}
function solveGrip(){
 const score=completeGrip(state,lesson,step)
 if(score){track(state);save();header()}
 return score
}
let pageMotion,stopFilm,stopExample,previousStep=0
modal.addEventListener('close',()=>{stopExample?.();stopExample=null})
function render(top=false){
 stopFilm?.();stopFilm=null
 const resume=disposePlayer?.();disposePlayer=null
 const focused=document.activeElement?.dataset?.act
 const opened=!top&&page==='counter'?[...main.querySelectorAll('details:not(.stitches)')].map(el=>el.open):null
 pageMotion?.cancel()
 const previous=document.body.dataset.page
 document.body.dataset.page=page
 document.body.classList.toggle('beginning',page==='paywall'||page==='personalProject'||page==='onboard'||page==='plan'||page==='counter'||page==='how'||page==='first'||page==='row'||page==='mini')
 document.body.classList.toggle('focus',focusMode)
 document.body.classList.toggle('learning',page==='lesson'&&step<3)
 const lang=activeLang()
 applyLang(lang)
 header()
 translateDOM($('#top'),lang)
 main.innerHTML=({paywall:()=>paywallView(state,storeView()),personalProject:()=>projectPage(state.notebook[customIndex],customIndex,speechButton(),focusMode,!!ios,timerStart!==null,liveTimerExtra()),onboard:()=>onboarding(state,!!ios&&!plus),plan:()=>planView(state),how:()=>quickLesson(state,howId,howStep,speechButton()),mini:()=>miniPage(state,speechButton(),miniHelp),row:()=>rowPage(state,speechButton(),firstEarned),first:()=>firstPage(state,firstEarned,speechButton()),home,learn,projects:library,studio,lesson:lessonPage,counter,drill:()=>rehearsal(state,pattern,handSwitch(),placed,returnTo)})[page]()
 translateDOM(main,lang)
 if(top&&previous&&previous!==page&&page!=='onboard'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
  const index=id=>tabs.findIndex(([key])=>key===id)
  const x=index(previous)<0||index(page)<0?0:Math.sign(index(page)-index(previous))*Math.min(16,Math.max(0,main.getBoundingClientRect?.().left||0))
  pageMotion=main.animate?.([{transform:`translate(${x}px,${x?0:10}px)`,opacity:.72},{transform:'none',opacity:1}],{duration:310,easing:'cubic-bezier(.18,.84,.24,1)'})
 }
 placed=false;firstEarned=0
 if(page==='onboard'){
  const draft=state.onboard
  paintTrial(main,draft)
  stopFilm=mountFilm(main)
  if(top)enterStep(main,draft,previousStep)
  previousStep=draft.at
 }else previousStep=0
 if(page==='paywall')stopFilm=mountFilm(main)
 if(page==='how')disposePlayer=mountQuick(main,state,howId,howStep,top?null:resume)
 if(page==='mini')disposePlayer=mountMini(main,state,top?null:resume,miniHelp)
 if(page==='row')disposePlayer=mountRow(main,state,top?null:resume)
 if(page==='studio'&&main.querySelector('.wardrobe canvas'))drawPrize(main.querySelector('.wardrobe canvas'),state.row.pin,1)
 if(page==='first')disposePlayer=mountFirst(main,state,top?null:resume)
 if(page==='lesson'&&step<3)disposePlayer=mountPlayer(main.querySelector('.movie'),lesson,step,state.left,top?null:resume,solveGrip)
 if(opened)main.querySelectorAll('details:not(.stitches)').forEach((el,i)=>el.open=opened[i]??el.open)
 if(top){window.scrollTo(0,0);main.focus({preventScroll:true})}
 else if(focused)document.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true})
}
function nav(next){
 if(page==='personalProject'&&next!=='personalProject')flushTimer(false)
 if(modal.open)close()
 if(next!=='counter'&&next!=='personalProject')setFocus(false)
 window.speechSynthesis?.cancel()
 if(next==='first'&&!state.first.at)next='home'
 page=next
 render(true)
}
async function setFocus(on){
 focusMode=on
 if(ios){ios.postMessage({event:'focus',on});return}
 if(!on){wake?.release().catch(()=>{});wake=null;return}
 try{
  if(!navigator.wakeLock)throw Error()
  const request=await navigator.wakeLock.request('screen')
  if(focusMode)wake=request
  else await request.release()
 }catch{toast('Odak modu açık. Ekran kilidini engellemek bu cihazda desteklenmiyor.')}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  flushTimer(true)
 }else{
  if(focusMode)setFocus(true)
  if(page==='home'&&!modal.open)render()
 }
})
function confirmAction(title,message,act,label){
 open(title,`<p>${message}</p><div class="chips">${btn(act,label)}${btn('close','Vazgeç','soft')}</div>`)
}
function act(raw){
 const [action,arg]=raw.split(':'),i=Number(arg),id=state.current,w=state.work[id]
 const d=state.onboard
 switch(action){
 case 'plan':
  if(state.plan)nav('plan')
  return
 case 'newPlan':
  state.onboard=newDraft(state)
  save();nav('onboard');return
 case 'obSkip':
  delete state.onboard
  save();nav('home');return
 case 'film':{
  if(d?.at!==0||![0,1,2].includes(i))return
  stopFilm?.()
  main.querySelector('.obHero').innerHTML=reel(i,true)
  stopFilm=mountFilm(main,true)
  main.querySelector('[data-act="film:'+i+'"]').focus({preventScroll:true});return
 }
 case 'replayTool':{
  if(d?.at!==6)return
  const tool=projects[d.project].type
  open(tool?'Tığ ve zincir':'Şiş ve ilmekler',reel(tool+1,false,d.left)+'<p>'+(tool?'Birbirinin içinden geçen halkaları takip et.':'Şişin üzerindeki yeşil ilmekleri say.')+'</p>'+btn('close','Provaya dön','btn full'))
  stopExample=mountFilm(modal,true);return
 }
 case 'obPick':
  if(!d||!selectOption(d,i))return
  if(updatePick(main,d,canContinue(d))){
   if(d.at===3){
    const clip=i===1?2:i===0?1:0
    stopFilm?.()
    main.querySelector('.toolPreview').innerHTML=reel(clip)
    stopFilm=mountFilm(main)
   }
   save();return
  }
  break
 case 'obBack':
  if(!d||!d.at)return
  d.at--;save();nav('onboard');return
 case 'obHand':
  if(d?.at!==6||![0,1].includes(i))return
  if(d.left===!!i)return
  d.left=!!i;resetTrial(d);break
 case 'obRetry':if(d?.at!==6)return;resetTrial(d);break
 case 'obAnswer':
  if(d?.at!==6||![0,1,2].includes(i))return
  if(!advanceTrial(d,i))return
  break
 case 'obGoal':{
  if(d?.at!==7||!Number.isInteger(i)||i<1||i>7)return
  const previous=d.goal
  d.goal=i
  if(updateRhythm(main,d,previous)){save();return}
  break
 }
 case 'obNext':case 'obHome':{
  if(!d||!canContinue(d))return
  if(d.at<8){d.at++;save();nav('onboard');return}
  if(!applyPlan(state))return
  save()
  const after=action==='obHome'||state.work[state.plan.project]?.ended?'home':planTask(state).act
  if(ios&&!plus&&action!=='obHome'){
   paywallNext=after
   nav('paywall')
   if(ios&&!offers.length)requestStore('products')
   return
  }
  if(after==='home')nav('home')
  else act(after)
  return
 }
 case 'pwSkip':
  if(page!=='paywall')return
  paywallNext=null;nav('home');return
 case 'legal':
  if(['manage','terms','privacy','support'].includes(arg))ios?.postMessage({event:'legal',page:arg})
  return
 case 'choosePlan':
  if(!busy&&offers.some(o=>o.id===arg)){selected=arg;refreshOffers()}
  return
 case 'pwContinue':{
  if(ios&&!plus)return
  const next=paywallNext;paywallNext=null
  if(!next||next==='home')nav('home')
  else act(next)
  return
 }
 case 'begin':case 'basics':
  state.row.active=false;state.first.active=true
  if(action==='basics'&&state.first.done.includes(0)){
   state.first.tool=i;state.first.at=8
  }else {state.first.at=1;if(action==='basics')toast('Önce başlangıç düğümünü birlikte atalım.')}
  save();nav('first');return
 case 'showHow':
  if(page!=='counter'||i<0||i>18||!Number.isInteger(i)||i===18&&!joinRing(id))return
  howId=i;howStep=0;nav('how');return
 case 'howNext':
  howStep=Math.min(2,howStep+1);nav('how');return
 case 'setupStart':
  if(page!=='counter'||!w||w.setup!==undefined||!setSetup(projects[id],id,w,0))return
  save();nav('counter');return
 case 'setupNext':case 'setupBack':{
  if(page!=='counter'||w?.setup===undefined)return
  const step=w.setup+(action==='setupNext'?1:-1)
  if(step<0){delete w.setup;save();nav('counter');return}
  if(!setSetup(projects[id],id,w,step))return
  window.speechSynthesis?.cancel()
  save();render()
  if(action==='setupNext'){
   $('.startBoard').classList.add('advanced')
   navigator.vibrate?.(9)
  }
  if($('.startArt button')&&document.activeElement===document.body)main.focus({preventScroll:true})
  else if(!step||$('.startPaper [data-act=setupDone]'))$('.startPaper .btn').focus({preventScroll:true})
  return
 }
 case 'findV':{
  if(page!=='counter'||w?.setup===undefined)return
  const a=foundation(projects[id],id)
  if(!a.hook||w.setup!==a.target+a.offset||!Number.isInteger(i)||i<1||i>Math.min(5,a.target))return
  for(const b of main.querySelectorAll('.startArt button'))delete b.dataset.hit
  $('.startArt [data-act="findV:'+i+'"]').dataset.hit=i===a.entry?'yes':'no'
  $('.startHint').textContent=checkV(a,i)
  return
 }
 case 'setupEdit':
  if(page!=='counter'||!w?.setup)return
  open('Başlangıç sayısını düzelt',setupEdit(projects[id],id,w))
  modal.querySelector('[name=base]').select()
  return
 case 'setupDone':{
  if(page!=='counter'||w?.setup===undefined)return
  const a=foundation(projects[id],id)
  if(w.setup!==a.target+a.offset)return
  delete w.setup;w.ready=true;save();nav('counter');return
 }
 case 'prepared':case 'prepareAgain':
  if(page!=='counter'||w.ended||w.row||w.setup!==undefined)return
  if(action==='prepareAgain'&&w.stitches){
   confirmAction('Hazırlığa dön','Bu sırada saydığın '+w.stitches+' ilmek sıfırlanacak. Hazırlığa dönmek istiyor musun?','prepConfirmed','Hazırlığa dön');return
  }
  w.ready=action==='prepared'
  save();nav('counter');return
 case 'prepConfirmed':
  if(page!=='counter'||!w||w.row||w.ended)return
  w.stitches=0;w.ready=false
  save();nav('counter');return
 case 'finishNext':case 'finishPrev':
  if(page!=='counter'||w.ended||w.row!==w.total)return
  w.finishAt=Math.max(0,Math.min(endings(projects[id]).length-1,(w.finishAt??0)+(action==='finishNext'?1:-1)))
  save();nav('counter');return
 case 'miniList':case 'miniExit':case 'miniStudio':
  if(w?.stage===0)delete state.work[id]
  state.making=false;miniHelp=null;save()
  if(action==='miniList'){filter='all';query='';options=choices();limit=12;nav('projects')}
  else nav(action==='miniExit'?'home':'studio')
  return
 case 'miniHelp':case 'miniReturn':
  miniHelp=action==='miniReturn'?null:Number.isInteger(i)?i:arg
  nav('mini');return
 case 'miniCard':keepsake(main,state);return
 case 'miniFinish':
  if(w.stage===lastStage(projects[id]))confirmAction('Son kontrol','İp uçları gizlendi ve parçan hazır mı?','miniComplete','Evet, bitirdim')
  return
 case 'miniComplete':
  if(w.stage===lastStage(projects[id])&&finish(state,id)){
   save();nav('mini');maybeRequestReview()
  }
  return
 case 'miniUndo':case 'miniBack':case 'miniNext':case 'miniReady':case 'miniPrepare':case 'miniSet':case 'miniStitch':case 'miniRow':{
  if(page!=='mini'||!w||w.ended)return
  if(action==='miniBack'&&w.stage===ROWS&&w.row){
   confirmAction('Son sırayı geri al','Son kaydettiğin sırayı ve bu sıradaki ilmek işaretlerini geri almak istiyor musun?','miniUndo','Geri al');return
  }
  if(action==='miniBack'&&w.stage===ROWS+1){
   confirmAction('Örgüye dön','Son sıra yeniden açık olacak.','miniUndo','Son sırayı aç');return
  }
  if(action==='miniBack'&&w.stage===ROWS&&w.stitches){
   confirmAction('Hazırlığa dön','İlk sıradaki ilmek işaretlerin silinecek.','miniUndo','Hazırlığa dön');return
  }
  const change=action==='miniUndo'?'miniBack':action
  const counted=updateMini(w,projects[id],change,w.stitches===i?i-1:i)
  if(counted){track(state);navigator.vibrate?.(12)}
  save()
  if(action==='miniStitch')render()
  else nav('mini')
  return
 }
 case 'wear':
  if(i===0||state.row.won.includes(i-1))state.row.pin=i
  break
 case 'rowPrep':{
  const r=state.row,f=state.first
  r.active=false;f.active=true
  if(!f.done.includes(0))f.at=1
  if(f.done.includes(0)){f.tool=r.tool;f.at=8}
  save();nav('first');return
 }
 case 'openRow':
  if(i!==0&&i!==1)return
  state.first.active=false;state.row.active=true
  state.row.tool=i;state.track=i
  if(state.row.at[i]===endAt(i))moveRow(state.row,'rowReset')
  save();nav('row');return
 case 'rowPick':case 'rowHint':case 'rowNext':case 'rowReset':case 'rowBack':{
  const r=state.row,p=rowStep(r,state.left)
  if(action==='rowBack'&&r.at[r.tool]===0){
   r.active=false
   state.first.active=state.first.at===16&&state.first.tool===r.tool
   save();nav(state.first.active?'first':'learn');return
  }
  if(action==='rowHint'||action==='rowPick'&&i!==p.target){
   hintRow(main,r,state.left,action==='rowHint'?-1:i);return
  }
  firstEarned=moveRow(r,action,i)
  if(rowStep(r,state.left).done)track(state)
  save();nav('row');return
 }
 case 'rowQuiz':
  state.row.active=false
  state.track=state.row.tool;lesson=state.track?7:2;step=3;origin='learn'
  save();nav('lesson');return
 case 'rowExit':case 'first':case 'firstExit':
  state.row.active=false
  state.first.active=action==='first'
  save();nav(resumePage());return
 case 'firstBack':case 'firstNext':case 'firstChoose':case 'firstRepeat':case 'firstReview':case 'firstOptions':
  firstEarned=advance(state.first,action,i)
  if(state.first.at===0)state.first.active=false
  if(firstEarned)track(state)
  if(action==='firstChoose')state.track=state.first.tool
  save();nav('first');return
 case 'close':close();return
 case 'motifs':
  open(patterns.length+' desen',listSearch('Desen ara')+patternIndex(state));return
 case 'advice':
  open(adviceCount+' örgü ipucu',listSearch('Sorunu veya tekniği ara')+advice());return
 case 'allGroups':open(groups.length+' kategori',categoryIndex());return
 case 'pickGroup':case 'guidedSet':case 'newCharts':case 'quickSet':
  options=choices();filter='all';query='';limit=12;shelfOpen=false
  if(action==='pickGroup')options.group=groups[i]
  if(action==='guidedSet')options.guided=true
  if(action==='quickSet')options.time='30'
  if(action==='newCharts')query='şema'
  nav('projects');return
 case 'desk':studioPane=arg;render();return
 case 'home':case 'learn':case 'studio':case 'counter':nav(action);return
 case 'category':
  options.group=options.group===groups[i]?'':groups[i]
  main.querySelector('[data-shelf="group"]').value=options.group
  refreshShelf();return
 case 'hideOptions':
  shelfOpen=false
  $('#options').hidden=true; $('[data-act="filters"]').setAttribute('aria-expanded','false');$('[data-act="filters"]').focus();return
 case 'clearShelf':
  query='';options=choices();limit=12;nav('projects');return
 case 'filters':{
  const panel=$('#options')
  panel.hidden=!panel.hidden;shelfOpen=!panel.hidden
  $('[data-act="filters"]').setAttribute('aria-expanded',String(!panel.hidden))
  return
 }
 case 'showMore':{
  const n=limit
  limit+=12
  $('#results').innerHTML=gallery()
  translateDOM($('#results'),activeLang())
  document.querySelectorAll('#results .tile')[n]?.focus()
  return
 }
 case 'trySample':
  returnTo=i;pattern=projects[i].sample;state.track=projects[i].type
  save();nav('drill');return
 case 'returnRecipe':nav('projects');detail(recipe);return
 case 'backRecipe':
  nav('projects');detail(i);returnTo=null;return
 case 'filter':
  filter=arg
  main.querySelectorAll('.shelfTabs button').forEach(b=>{
   const active=b.dataset.act===raw
   b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))
  })
  refreshShelf();return
 case 'discover':case 'projects':case 'favorites':
  shelfOpen=false
  options=choices();limit=12
  filter=action==='favorites'?'favorites':'all'
  query='';nav('projects');return
 case 'profile':profile();return
 case 'personal':
  confirmAction('Kendi atölyen','Örnek ilerleme ve bu profilde yaptığın değişiklikler silinecek. Yeni atölyene 60 yün puanıyla başlayacaksın.','fresh','Yeni profil oluştur');return
 case 'fresh':state=initial(false);state.onboard=newDraft(state);locked=false;save();nav('onboard');return
 case 'inventory':showStock();return
 case 'gear':showGear();return
 case 'gearItem':
  gearID=i||0
  open(gearID?'Aracı düzenle':'Şiş veya tığ ekle',gearEditor(state.gear?.find(g=>g.id===gearID)));return
 case 'gearBusy':
  if(toggleGearBusy(state,i)){save();if(page==='studio')render();showGear()}
  return
 case 'discardGear':
  confirmAction('Aracı sil?','Bu şiş veya tığ envanterden kaldırılacak.','deleteGear:'+i,'Sil');return
 case 'deleteGear':
  state.gear=(state.gear||[]).filter(g=>g.id!==i);save();if(page==='studio')render();showGear();return
 case 'toolkit':
  showToolkit(arg||'shaping');return
 case 'tkMode':
  if(arg==='inc'||arg==='dec'){tkState.mode=arg;showToolkit('shaping')}
  return
 case 'tkSizeKind':
  if(arg==='needles'||arg==='hook'){tkState.sizeKind=arg;showToolkit('sizes')}
  return
 case 'tkMm':
  if(arg){tkState.mm=arg;showToolkit('sizes')}
  return
 case 'tkGlossary':
  if(['all','hook','needles'].includes(arg)){tkState.gCraft=arg;showToolkit('glossary')}
  return
 case 'toggleTimer':
  if(page!=='personalProject'||!state.notebook?.[customIndex])return
  if(timerStart===null)startTimer()
  else flushTimer(true)
  return
 case 'newSubCounter':
  if(page!=='personalProject'||!state.notebook?.[customIndex])return
  open('Ek sayaç ekle',counterForm());return
 case 'subPreset':{
  const presets=[['4 sıra tekrarı',4],['6 sıra burgu',6],['Kol eksiltmesi',8]]
  const f=modal.querySelector('form'),pick=presets[i]
  if(f&&pick){f.elements.namedItem('name').value=pick[0];f.elements.namedItem('cycle').value=pick[1];f.elements.namedItem('linked').checked=true}
  return
 }
 case 'subStep':{
  const p=state.notebook?.[customIndex]
  const [,cid,deltaStr]=raw.split(':')
  const c=p?.counters?.find(x=>x.id===Number(cid))
  if(!c||page!=='personalProject')return
  const hit=stepCounter(c,Number(deltaStr))
  if(Number(deltaStr)>0)ios?.postMessage({event:'row'})
  save();refreshCustom()
  if(hit)toast(c.name+' · '+c.cycle+' sıra tekrarı tamamlandı!')
  return
 }
 case 'subReset':{
  const p=state.notebook?.[customIndex],c=p?.counters?.find(x=>x.id===i)
  if(!c||page!=='personalProject')return
  c.value=0;save();refreshCustom();return
 }
 case 'subLink':{
  const p=state.notebook?.[customIndex],c=p?.counters?.find(x=>x.id===i)
  if(!c||page!=='personalProject')return
  c.linked=!c.linked;save();refreshCustom();return
 }
 case 'subDrop':{
  const p=state.notebook?.[customIndex]
  if(!p||page!=='personalProject')return
  p.counters=(p.counters||[]).filter(x=>x.id!==i);save();refreshCustom();return
 }
 case 'lot':
  lotID=i||0
  open(lotID?'İpliği düzenle':'İplik ekle',lotEditor(state.stock?.find(l=>l.id===lotID)));return
 case 'discardLot':
  if(state.notebook?.some(p=>p.used?.some(l=>l.id===i))){
   open('İplik kullanımda','<p>Bu iplik bir proje maliyetine bağlı. İpliği silmek için önce kullanımını geri al.</p>'+link('inventory','İpliklerime dön'));return
  }
  confirmAction('İpliği sil?','Bu iplik stoktan kaldırılacak.','deleteLot:'+i,'Sil');return
 case 'deleteLot':state.stock=state.stock.filter(l=>l.id!==i);save();if(page==='studio')render();showStock();return
 case 'costs':showCost();return
 case 'labor':open('Emek ve satış',laborEditor(state.notebook[customIndex]));return
 case 'undoUse':{
  const error=undoUse(state,state.notebook[customIndex],i)
  if(error){open('İşlem yapılamadı','<p>'+error+'</p>'+link('costs','Maliyete dön'));return}
  save();refreshTools();showCost();return
 }
 case 'journal':showJournal();return
 case 'viewPhoto':{
  const e=state.notebook[customIndex].journal[i]
  open('Örgü anım','<div id="photoFull" data-id="'+e.photo+'">'+(ios?'Fotoğraf açılıyor…':'Fotoğrafı kayıtlı iOS cihazında açabilirsin.')+'</div><p>'+esc(e.text)+'</p>'+link('journal','Günlüğe dön'))
  if(ios)ios.postMessage({event:'readMemory',id:e.photo,large:true})
  return
 }
 case 'forget':confirmAction('Anıyı sil?','Not ve varsa uygulamadaki fotoğraf kopyası silinecek.','deleteMemory:'+i,'Sil');return
 case 'deleteMemory':state.notebook[customIndex].journal.splice(i,1);save();refreshTools();showJournal();return
 case 'book':book();return
 case 'pdfRead':
  if(state.notebook[customIndex].pdf)openPattern(false)
  else open('PDF tarif ekle','<p>PDF bu projeye kopyalanır. Örerken sayacı kullanabilir, satır cetvelini sürükleyebilir ve kaldığın sayfaya dönebilirsin.</p><p>En fazla 25 MB ve 500 sayfa. PDF dosyası JSON yedeğine dahil edilmez.</p>'+btn('pdfPick','Dosyalardan seç','btn full'))
  return
 case 'pdfPick':openPattern(true);return
 case 'pdfOptions':
  open('PDF tarifim','<p>Yeni dosya seçtiğinde eski kopya değiştirilir. Sayaç ve notların korunur. Asıl dosya etkilenmez.</p>'+btn('pdfPick','Yeni PDF seç','soft full')+link('pdfRemove','PDF’yi projeden kaldır'));return
 case 'pdfRemove':confirmAction('PDF kaldırılsın mı?','Yalnızca proje içindeki kopya silinir. Sayaç ve notların korunur.','detachPDF','Kaldır');return
 case 'detachPDF':delete state.notebook[customIndex].pdf;save();close();render();return
 case 'manual':manualEditor(false);return
 case 'editManual':manualEditor(true);return
 case 'jumpCustom':{
  const p=state.notebook[customIndex]
  open('Sayacı düzelt',`<form data-form="jump"><label>Tamamladığın sıra sayısı<input type="number" inputmode="numeric" name="row" min="0" max="${measure(p).total}" required value="${p.row}"></label><p>Bir sonraki sıradan devam edersin. Sıra notların korunur.</p><button class="btn full">Devam et</button></form>`);return
 }
 case 'cueCustom':{
  const p=state.notebook[customIndex]
  let at=i||p.row+1
  if(!i){
   while(p.cues?.some(c=>c.at===at))at++
   if(at>measure(p).total)at=p.row+1
  }
  editingCue=p.cues?.some(c=>c.at===at)?at:null
  open('Sıra notu',cueForm(p,at));return
 }
 case 'dropCue':{
  const p=state.notebook[customIndex]
  p.cues=p.cues.filter(c=>c.at!==i);save();close();refreshCustom();return
 }
 case 'design':
  open('Ölçüye özel tarif',editor())
  updateDesign(modal.querySelector('form'));return
 case 'preset':{
  const form=modal.querySelector('form'),[title,width,length]=templates[i]
  for(const [key,value] of Object.entries({title,width,length}))form.elements.namedItem(key).value=value
  updateDesign(form);return
 }
 case 'custom':custom(i);return
 case 'advanceCustom':case 'undoCustom':{
  const p=state.notebook?.[i]
  if(!p||page!=='personalProject'||customIndex!==i)return
  const delta=action==='advanceCustom'?1:-1
  const next=p.row+delta
  if(next<0||next>measure(p).total)return
  p.row=next
  const hits=syncLinkedCounters(p,delta)
  if(delta>0){track(state);ios?.postMessage({event:'row'})}
  window.speechSynthesis?.cancel();save();refreshCustom()
  if(hits.length)toast(hits.map(c=>c.name+' ('+c.cycle+')').join(', ')+' tamamlandı!')
  return
 }
 case 'removeCustom':confirmAction('Projeyi sil?','Tarif, günlük, sayaç, maliyet ve medya kopyaları silinecek. Kullanılan iplikler stoğa geri eklenmez.','deleteCustom:'+i,'Evet, sil');return
 case 'deleteCustom':state.notebook.splice(i,1);save();nav('home');book();return
 case 'premium':
  open('Yuma Plus',shop())
  stopExample?.();stopExample=mountFilm(modal)
  if(!offers.length)requestStore('products')
  return
 case 'products':case 'purchase':case 'syncPlus':requestStore(action);return
 case 'export':{
  if(ios){ios.postMessage({event:'backup',body:JSON.stringify(state)});return}
  const url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}))
  const a=document.createElement('a');a.download='yuma-'+stamp()+'.json';a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1500);return
 }
 case 'restore':
  if(!pending)return
  state=pending;pending=null;miniHelp=null;locked=false;save();nav(resumePage());toast('Yedeğin yüklendi.');return
 case 'goal':
  open('Haftalık hedefin',`<p>Bir görsel soruyu çözdüğün veya sıra, desen ya da ders tamamladığın gün işaretlenir. Ara verdiğinde puan kaybetmezsin.</p><form data-form="goal"><label>Haftada kaç gün örmek istersin?<input type="number" name="goal" min="1" max="7" required value="${state.goal}"></label><button class="btn full">Hedefi kaydet</button></form>`);return
 case 'points':
  open(coins(state)+' yün puanı',`<p>Başlangıç hediyen 60 puan. Her başlangıç bölümü 20, her yeni görsel soru 5, her ilk sıra provası ve yeni teknik 30, her yeni desen 20, her biten proje 100 puan kazandırır. Tekrarlar puanı değiştirmez.</p>${btn('studio','Atölyeme git')}`);return
 case 'buy':
  if(!decor[i])return
  if(!state.owned.includes(i)){
   const cost=decor[i][1]
   if(coins(state)<cost){open('Biraz daha puan gerek',`<p>Bu dekor için ${cost-coins(state)} puana daha ihtiyacın var.</p>${btn('learn','Dersleri aç')}`);return}
   confirmAction(decor[i][0],cost+' yün puanı karşılığında bu dekor atölyene eklenecek.','unlockDecor:'+i,'Dekoru al');return
  }
  furnish(state,i);break
 case 'unlockDecor':
  if(!decor[i]||state.owned.includes(i))return
  close();if(furnish(state,i))toast('Yeni dekorun yerleşti.');break
 case 'save':{
  toggle(state.saved,i);save()
  const liked=state.saved.includes(i)
  toast(liked?'Kaydedilenlere eklendi.':'Kaydedilenlerden çıkarıldı.')
  if(page==='projects'&&filter==='favorites'){
   const buttons=[...main.querySelectorAll('.favorite')]
   const at=buttons.indexOf(document.activeElement)
   $('#results').innerHTML=gallery()
   const remaining=main.querySelectorAll('.favorite')
   if(at>=0)(remaining[Math.min(at,remaining.length-1)]||main.querySelector('.shelfTabs .selected'))?.focus({preventScroll:true})
  }else main.querySelectorAll('[data-act="save:'+i+'"]').forEach(b=>{
   b.classList.toggle('liked',liked);b.setAttribute('aria-pressed',String(liked));b.innerHTML=icon('heart',19,liked)
  })
  return
 }
 case 'detail':detail(i);return
 case 'start':
  state.first.active=false;state.row.active=false;state.track=projects[i].type
  stitchOpen=!!state.work[i]?.stitches
  state.current=i
  state.work[i]??=projects[i].mini?blank(i):{...blank(i),ready:false,...(projects[i].sequence?{byOne:true}:{})}
  if(projects[i].mini){
   miniHelp=null;state.making=true;state.row.active=false;state.first.active=false
   state.track=projects[i].type;save();nav('mini');return
  }
  save();nav('counter');return
 case 'drill':
  if(arg!==undefined){pattern=i;returnTo=null}
  state.track=patterns[pattern].type
  save();nav('drill');return
 case 'choose':case 'hintDrill':{
  const p=patterns[pattern],n=state.drills[pattern]
  const stitch=techniques[p.order[n]]
  if(!stitch)return
  if(action==='choose')placed=attempt(state,pattern,arg)
  if(!placed){
   const hint=$('#clue')
   hint.hidden=false
   hint.textContent=(action==='choose'?'Yeniden dene. ':'')+(n%p.width+1)+'. ilmek için “'+stitch[0]+'” seç. '+stitch[2]
   $('.retry').hidden=false
   $('.retry').scrollIntoView({block:'nearest'})
   return
  }
  const done=placed!=='next'
  if(done)track(state)
  save();render(done)
  if(!done){
   const x=state.drills[pattern]
   if(x%p.width===0)toast('Sırayı bitirdin. Örgüyü çevir.')
  }
  return
 }
 case 'resetDrill':state.drills[pattern]=0;save();nav('drill');return
 case 'undoDrill':state.drills[pattern]=Math.max(0,state.drills[pattern]-1);break
 case 'track':state.track=i;break
 case 'hand':window.speechSynthesis?.cancel();state.left=!!i;break
 case 'planLesson':case 'lesson':
  origin=page==='projects'&&modal.open&&recipe!==null?'returnRecipe':action==='planLesson'?'plan':['counter','drill'].includes(page)?page:'learn'
  state.track=+tracks[1].includes(i);lesson=i;step=origin==='drill'?0:state.lessonSteps[i]??0
  save();nav('lesson');return
 case 'part':case 'prev':case 'next':
  step=action==='part'?i:Math.min(3,Math.max(0,step+(action==='next'?1:-1)))
  state.lessonSteps[lesson]=step;save();nav('lesson');return
 case 'answer':
  if(i!==lessons[lesson].correct){
   const retry=[2,2,0,0,2,2,2,2,0,1,1,2,2,2][lesson]
   $('#feedback').innerHTML=`<p>Tekrar deneyelim. ${handed(guides[lesson][retry][2],state.left)}</p>${link('part:'+retry,'Bu hareketi yeniden izle')}`
   return
  }
  const score=finishLesson(state,lesson)
  save();render()
  const upcoming=tracks[state.track].every(k=>state.learned.includes(k))?undefined:suggestion()
  open('Tekniği ustalıkla tamamladın',`<div class="earned">${icon('yarn',38)} <b>${score?'+30 yün puanı':'Tekrar tamamlandı'}</b></div>
   <p>Ellerin bunu harika kavradı — bu özen seni herkesten ayırıyor.</p>
   <h3>Şimdi sen dene</h3><p>${practice[lesson]}</p>
   <div class="chips">${origin==='returnRecipe'?btn('returnRecipe','Tarife dön'):origin==='plan'?btn('plan','Planıma dön'):origin==='drill'?btn('drill','Provaya dön'):origin==='counter'?btn('counter','Projeye dön'):[2,7].includes(lesson)?btn('start:'+firstProject(state.track),'İlk projem · '+projects[firstProject(state.track)].name):upcoming!==undefined?btn('lesson:'+upcoming,'Sıradaki ders · '+lessons[upcoming].name):btn('learn','Derslere dön')}${origin==='drill'?btn('studio','Atölyem','soft'):btn('drill:'+recommended(state),'Desen provası','soft')}</div>`);return
 case 'speak':{
  speechSynthesis.cancel()
  const speechText=$('.asking')?[$('.gripTitle').innerText,$('.gripResult [role=status]').innerText].join('. '):$('#spoken').innerText+($('.orbit strong')?' '+$('.orbit strong').innerText:'')
  const speech=new SpeechSynthesisUtterance(speechText)
  speech.lang=SPEECH_LANGS[activeLang()]||'tr-TR';speech.rate=.85;speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('Sesli anlatım kullanılamadı.')}
  speechSynthesis.speak(speech);return
 }
 case 'focus':setFocus(!focusMode);render(true);return
 case 'byOne':
  if(page!=='counter'||!projects[id].sequence||w.ready===false||w.row>=w.total)return
  w.byOne=!!i
  stitchOpen=!!w.stitches
  window.speechSynthesis?.cancel()
  save();render();return
 case 'correct':
  if(page!=='counter'||w.ready===false||w.row>=w.total)return
  open('İlmek sayısını düzelt',correction(projects[id],w))
  modal.querySelector('[name=actual]').select()
  return
 case 'addOne':case 'undoOne':{
  const p=projects[id],k=w?.stitches??0
  if(page!=='counter'||!usingThread(p,w)||!setCount(p,w,k+(action==='addOne'?1:-1)))return
  window.speechSynthesis?.cancel()
  save();render()
  const next=$('.threadActions .btn')
  if(w.stitches===stitchGoal(p,w)||!w.stitches)next.focus({preventScroll:true})
  if(action==='addOne')navigator.vibrate?.(9)
  return
 }
 case 'stitch':
  if(page!=='counter'||!setCount(projects[id],w,i))return
  if(projects[id].counts){
   save()
   updateSpiral(main,projects[id],w)
   return
  }
  stitchOpen=true
  break
 case 'prevConfirmed':
  if(page!=='counter'||!w||w.ended||!w.row)return
  close();w.stitches=0;act('minus');return
 case 'advanceAnyway':
  if(page!=='counter'||!w||w.ended||w.row>=w.total)return
  close();w.stitches=0;act('plus');return
 case 'plus':case 'minus':
  if(w.ended||w.ready===false||w.row===w.total&&action==='plus')return
  if(action==='minus'&&!w.row)return
  if(action==='minus'&&w.stitches){
   confirmAction('Önceki sıraya dön','Bu adımdaki '+w.stitches+' işaret silinecek. Önceki adıma dönmek ister misin?','prevConfirmed','Geri dön');return
  }
  if(action==='plus'&&w.row<w.total){
   if(usingThread(projects[id],w)&&w.stitches!==stitchGoal(projects[id],w))return
   const target=stitchGoal(projects[id],w)
   if(w.stitches&&w.stitches<target){
    confirmAction('Sayım yarım kaldı',w.stitches+' / '+target+' işaretledin. Kalanları da tamamladın mı?','advanceAnyway','Evet, ilerle');return
   }
   track(state);navigator.vibrate?.(16)
  }
  stitchOpen=!!$('.stitches')?.open
  move(w,w.row+(action==='plus'?1:-1))
  ios?.postMessage({event:'row'})
  window.speechSynthesis?.cancel()
  save();render()
  window.scrollTo(0,0);main.focus({preventScroll:true})
  return
 case 'mark':w.mark=w.mark===w.row?null:w.row;break
 case 'revert':confirmAction('İşarete dön','Sayaç '+w.mark+' değerine dönecek.','goMark','İşarete dön');return
 case 'goMark':move(w,w.mark);close();break
 case 'adjust':
  open('Sayacı düzelt',`<form data-form="adjust"><label>Tamamlanan ${projects[id].unit}<input type="number" name="row" min="0" max="9999" required value="${w.row}"></label>
  ${adjustable(id)?'<label>Hedef sıra<input name="total" type="number" required min="1" max="9999" value="'+w.total+'"></label>':'<p>Tarif hedefi '+w.total+' '+projects[id].unit+'.</p>'}<p id="error" role="alert"></p><button class="btn">Kaydet</button></form>`);return
 case 'finish':confirmAction('Son kontrol','Parçan hazır mı? İp uçlarını gizlediysen bitirebilirsin.','complete','Evet, bitirdim');return
 case 'complete':
  close()
  if(finish(state,id)){
   save();setFocus(false);render(true)
   open('İşte eşsiz eserin!',`<div class="earned">${icon('yarn',38)} <b>+100 yün puanı</b></div><p>${projects[id].name} tamamlandı. Bunu senden başkası böyle öremezdi — en iyisini hak ediyorsun.</p>${btn('studio','Atölyeyi gör')}`)
   maybeRequestReview()
  }
  return
 default:return
 }
 save();render()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(button)act(button.dataset.act)
})
document.addEventListener('keydown',e=>{
 if(modal.open||!['counter','personalProject'].includes(page)||e.target.closest('textarea,input,button,summary,select')||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.code==='Space'||e.key==='-'||e.key==='+'){
  e.preventDefault();if(!e.repeat){
   if(page==='personalProject'){act((e.key==='-'?'undoCustom:':'advanceCustom:')+customIndex);return}
   const w=state.work[state.current],p=projects[state.current]
   if(w.setup!==undefined)act(e.key==='-'?'setupBack':'setupNext')
   else if(usingThread(p,w))act(e.key==='-'?'undoOne':w.stitches===stitchGoal(p,w)?'plus':'addOne')
   else act(e.key==='-'?'minus':'plus')
  }
 }else if(e.key==='Escape'&&focusMode)act('focus')
})
document.addEventListener('input',e=>{
 if(e.target.id==='listSearch'){
  const fold=text=>text.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
  const term=fold(e.target.value)
  let count=0
  modal.querySelectorAll('.bookList [data-act^="custom:"],button.yarnLine,[data-indexed]').forEach(row=>{
   row.hidden=!fold(row.hasAttribute('data-indexed')?row.textContent:row.querySelector('strong,span').textContent).includes(term)
   if(!row.hidden)count++
  })
  modal.querySelectorAll('h3').forEach(title=>{
   let row=title.nextElementSibling
   if(row?.classList.contains('swatchIndex'))title.hidden=!row.querySelector('[data-indexed]:not([hidden])')
   else if(row?.hasAttribute('data-indexed')){
    while(row?.hasAttribute('data-indexed')&&row.hidden)row=row.nextElementSibling
    title.hidden=!row?.hasAttribute('data-indexed')
   }
  })
  $('#matches').textContent=term?count?count+' sonuç':'Eşleşme yok. Daha kısa bir ad dene.':''
  return
 }
 if(e.target.form?.dataset.form==='tkShaping'){
  const fd=new FormData(e.target.form)
  tkState.cur=Number(fd.get('current'));tkState.delta=Number(fd.get('delta'))
  const out=$('#tkOut')
  if(out){out.innerHTML=renderShapingResult(tkState.cur,tkState.delta,tkState.mode);translateDOM(out,activeLang())}
  return
 }
 if(e.target.form?.dataset.form==='tkYarn'){
  const fd=new FormData(e.target.form)
  tkState.yarn={origSkeins:Number(fd.get('origSkeins')),origGrams:Number(fd.get('origGrams')),origMeters:Number(fd.get('origMeters')),newGrams:Number(fd.get('newGrams')),newMeters:Number(fd.get('newMeters')),bufferPct:Number(fd.get('bufferPct'))}
  const out=$('#tkOut')
  if(out){out.innerHTML=renderYarnResult(tkState.yarn);translateDOM(out,activeLang())}
  return
 }
 if(e.target.form?.dataset.form==='labor'){
  $('#liveCost').innerHTML=previewCost(state.notebook[customIndex],new FormData(e.target.form))
  translateDOM($('#liveCost'),activeLang());return
 }
 if(e.target.dataset?.custom!==undefined){
  state.notebook[Number(e.target.dataset.custom)].note=e.target.value;save();return
 }
 if(e.target.form?.dataset.form==='manual'){
  $('#repeatPreview').textContent=repeatSummary(manualPattern(new FormData(e.target.form)))
  $('#tailorError').textContent='';return
 }
 if(e.target.form?.dataset.form==='tailor'){
  updateDesign(e.target.form)
  return
 }
 if(e.target.name==='actual'&&modal.open){
  const w=state.work[state.current],p=projects[state.current],k=e.target.valueAsNumber
  $('#countHint').textContent=countHint(p,w,k)
  modal.querySelector('form .btn').disabled=!Number.isInteger(k)||k<0||k>stitchGoal(p,w)
 }
 if(e.target.id==='search'){query=e.target.value;refreshShelf()}
 if(e.target.hasAttribute('data-peek')){
  const p=projects[e.target.dataset.peek],n=Number(e.target.value)
  $('#peekRow').innerHTML=browseRow(p,n)
  e.target.setAttribute('aria-valuetext',chapter(p,n))
 }
 if(e.target.id==='note'){
  state.work[state.current].note=e.target.value;save()
  $('#noteStatus').textContent=$('#warning').hidden?'Kaydedildi':'Oturumda tutuluyor'
 }
})
main.addEventListener('change',e=>{
 const key=e.target.dataset.shelf
 if(page==='projects'&&Object.hasOwn(options,key)){options[key]=e.target.type==='checkbox'?e.target.checked:e.target.value;refreshShelf()}
})
modal.addEventListener('change',async e=>{
 if(e.target.id!=='import')return
 const file=e.target.files[0]
 if(!file)return
 try{
  if(file.size>2000000)throw Error()
  pending=restore(await file.text())
  if(modal.open&&e.target.isConnected)confirmAction('Yedeği yükle','Yedek mevcut ilerlemenin yerini alır. Yedekte olmayan fotoğraf ve PDF bağlantılarının cihazdaki uygulama kopyaları silinir.','restore','Yedeği yükle')
 }catch{if($('#error'))$('#error').textContent='Dosya geçerli bir Yuma yedeği değil.'}
})
modal.addEventListener('submit',e=>{
 e.preventDefault()
 const data=new FormData(e.target),form=e.target.dataset.form
 if(form==='gear'){
  const error=putGear(state,data,gearID)
  if(error){$('#supplyError').textContent=error;return}
  save()
  if(page==='studio')render()
  showGear()
  return
 }
 if(form==='subCounter'){
  const p=state.notebook?.[customIndex]
  if(!p)return
  const error=addCounter(p,data)
  if(error){$('#error').textContent=error;return}
  save();close();refreshCustom();return
 }
 if(form==='lot'){
  const error=putLot(state,data,lotID)
  if(error){$('#supplyError').textContent=error;return}
  save()
  if(page==='studio')render()
  if(page==='personalProject'&&!lotID)showCost()
  else showStock()
  return
 }
 if(form==='use'||form==='labor'){
  const p=state.notebook[customIndex]
  if(form==='labor'){
   const labor=readLabor(data)
   if(!labor){$('#supplyError').textContent='Süreyi ve tutarları kontrol et.';return}
   p.labor=labor
  }else{
   const error=consume(state,p,Number(data.get('lot')),Number(data.get('grams')))
   if(error){$('#supplyError').textContent=error;return}
  }
  save();refreshTools();showCost();return
 }
 if(form==='entry'){
  const p=state.notebook[customIndex],entry={text:String(data.get('memory')||'').trim(),date:stamp(),row:p.row}
  if(locked){$('#supplyError').textContent='Kayıt için önce geçerli bir yedek yükle.';return}
  if(ios&&data.has('photo')){
   if(photoPending){$('#supplyError').textContent='Önceki fotoğraf yükleniyor.';return}
   photoPending={project:p,entry}
   const submit=$('[data-form="entry"] .btn')
   if(submit){submit.disabled=true;submit.textContent='Fotoğraf bekleniyor…'}
   ios.postMessage({event:'pickMemory'});return
  }
  if(!entry.text){$('#supplyError').textContent='Kısa bir not yaz.';return}
  addMemory(p,entry);return
 }
 if(form==='jump'||form==='cue'){
  const p=state.notebook[customIndex]
  if(form==='jump'){
   const row=Number(data.get('row'))
   if(!Number.isInteger(row)||row<0||row>measure(p).total)return
   p.row=row
  }else{
   const error=setCue(p,Number(data.get('at')),data.get('cue'),editingCue)
   if(error){$('#error').textContent=error;return}
  }
  save();close();refreshCustom();return
 }
 if(form==='tailor'||form==='manual'){
  const p=form==='manual'?manualPattern(data):readPattern(data),error=$('#tailorError')
  if(form==='manual'&&!measure(p)){error.textContent=repeatSummary(p);return}
  if(!p.title||!measure(p)){error.textContent='Proje adını ve ölçüleri kontrol et.';return}
  const list=state.notebook??=[]
  if(form==='manual'&&editingManual){
   const old=list[customIndex]
   if(old.kind!=='manual'||p.total<old.row||old.cues?.some(c=>c.at>p.total)){
    error.textContent='Yeni hedef tamamlanan sıraları ve sıra notlarını kapsamalı.';return
   }
   Object.assign(old,{title:p.title,lines:p.lines,total:p.total})
   save();close();render(true);return
  }
  if(list.length>=24){error.textContent='Defter dolu.';return}
  if(!plus&&needsPlus(p,list)){
   stopExample?.();error.innerHTML=shop();stopExample=mountFilm(modal)
   if(!offers.length)requestStore('products')
   error.scrollIntoView({block:'start'});return
  }
  list.unshift(p);custom(0);return
 }
 if(form==='profile'){
  state.name=data.get('name').trim()
  state.left=data.has('left')
  const chosen=normalizeLang(data.get('lang'))
  if(chosen)state.lang=chosen
 }
 if(data.has('goal'))state.goal=Number(data.get('goal'))
 if(form==='setup'){
  const i=state.current,w=state.work[i],p=projects[i],value=e.target.elements.base.valueAsNumber
  if(page!=='counter'||!w?.setup||!Number.isInteger(value)||value<1-p.type||!setSetup(p,i,w,value+p.type))return
  save();nav('counter');toast('Başlangıç sayısı güncellendi.');return
 }
 if(form==='correct'){
  if(page!=='counter')return
  const w=state.work[state.current],p=projects[state.current],k=e.target.elements.actual.valueAsNumber
  if(!setCount(p,w,k))return
  window.speechSynthesis?.cancel()
  save();close();render(true);toast('Sayaç güncellendi.');return
 }
 if(form==='adjust'){
  const w=state.work[state.current],total=Number(data.get('total')??w.total),row=Number(data.get('row'))
  if(row>total){$('#error').textContent='Tamamlanan sayı hedefi aşamaz.';return}
  if(total!==w.total)delete w.finishAt
  w.total=total;move(w,row);if(row===total)w.stitches=0;if(w.mark>total)w.mark=null
 }
 save();close();render();toast('Güncellendi.')
})
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return
 try{state=restore(e.newValue);miniHelp=null;nav(resumePage());toast('Diğer sekmedeki ilerleme yüklendi.')}catch{warn('Diğer sekmedeki kayıt okunamadı.')}
})
render()
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').catch(()=>toast('Çevrimdışı kullanım etkinleştirilemedi.'))
}
