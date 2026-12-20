import {newDraft,selectOption,applyPlan,canContinue,planTask} from './plan.js'
import {welcomeHeader,onboarding,paintTrial,planView} from './onboarding.js'
import {foundation,setSetup,joinRing} from './foundation.js'
import {checkV,setupEdit} from './setup.js'
import {correction,countHint,usingThread,setCount} from './thread.js'
import {landing,roadmap} from './path.js'
import {counterScreen,quickLesson,mountQuick,endings,updateSpiral} from './coach.js'
let howId=0,howStep=0
import {shelves,choices,results,controls,activeCount,goalName,chapter,previewRows,browseRow,gaugeText,terms,practiceLink} from './shelf.js'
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
function toast(text){
 const el=$('#toast')
 clearTimeout(toaster)
 el.textContent=text
 el.classList.add('up')
 toaster=setTimeout(()=>el.classList.remove('up'),3100)
}
function open(title,body){
 if(!modal.open)lastFocus=document.activeElement?.dataset?.act
 modal.innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2>${round('close','close','Kapat')}</div>${body}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelector('button')?.focus({preventScroll:true})
}
function close(){
 modal.close()
 if(lastFocus)document.querySelector('[data-act="'+lastFocus+'"]')?.focus({preventScroll:true})
}
const tabs=[['home','home','Ana sayfa'],['learn','book','Dersler'],['projects','basket','Tarifler'],['studio','shop','Atölyem']]
function header(){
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
 <span class="pic"><img loading="lazy" decoding="async" src="${photo(p)}" alt="" class="${i?'':'coaster'}">
 <span class="level l${i}">${w?w.ended?'Tamamlandı':w.row+' / '+w.total+' '+p.unit:p.level}</span></span>
 <strong>${p.name}</strong>${meta(p)}${w?progress(pct(w)):''}</button>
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
function home(){return landing(state,card)}
function gallery(){
 const ids=results(state,filter,query,options)
 const empty=query||activeCount(options)
 const more=ids.length-limit
 if(!ids.length)return `<div class="empty">${icon('basket',42)}<h2>${empty?'Bu seçimle tarif bulunamadı':'Burada henüz proje yok'}</h2>${btn(empty?'clearShelf':'discover',empty?'Aramayı ve filtreleri temizle':'Tüm tarifleri keşfet')}</div>`
 return `<div class="row resultHead"><strong role="status">${ids.length} tarif</strong>${empty?link('clearShelf','Temizle'):''}</div>
 <div class="gallery">${ids.slice(0,limit).map(card).join('')}</div>
 ${more>0?btn('showMore',Math.min(12,more)+' tarif daha göster','soft showMore'):''}`
}
function refreshShelf(){
 limit=12
 $('#results').innerHTML=gallery()
 $('#choiceCount').textContent=activeCount(options)?' · '+activeCount(options):''
}
function library(){
 return `<div class="heading row"><h1>Tarifler</h1>
 <label class="byOneOnly"><input type="checkbox" data-shelf="guided" ${options.guided?'checked':''}>Tek tek anlatım</label></div>
 <div class="shelfTabs">${Object.entries(shelves).map(([id,title])=>btn('filter:'+id,title,id===filter?'selected':'','aria-pressed="'+(id===filter)+'"')).join('')}</div>
 <div class="shelfBar">
 <label class="search">${icon('search')}<input type="search" id="search" placeholder="Tarif veya desen ara" aria-label="Tarif ara" value="${esc(query)}"></label>
 <button data-act="filters" aria-controls="options" aria-expanded="false" class="soft"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 5H19M1 15H19"/><circle cx="6" cy="5" r="3" fill="#e6eddf"/><circle cx="14" cy="15" r="3" fill="#e6eddf"/></svg><span>Filtrele<span id="choiceCount">${activeCount(options)?' · '+activeCount(options):''}</span></span></button></div>
 <div id="options" hidden>${controls(options)}</div>
 <div id="results">${gallery()}</div>`
}
const lessonLink=i=>btn('lesson:'+i,icon(state.learned.includes(i)?'check':'book')+lessons[i].name,'soft')
function detail(i){
 if(projects[i].mini){act('start:'+i);return}
 const p=projects[i],w=state.work[i]
 open(p.name,`<img class="cover ${i>=12?'bookCover':i?'':'coaster'}" alt="" src="${photo(p)}">
 ${meta(p)}<p>${p.level} · ${p.design} · ${w?.total||p.rows} ${p.unit}</p>
 ${p.sequence?'<p class="learnBadge">'+icon(p.type?'hook':'needles',17)+' Her ilmek için ayrı anlatım</p>':''}
 ${btn('start:'+i,w?w.ended?'Tamamlanan projeyi gör':'Örmeye devam et':'Adım adım başla','btn full')}
 <h3>Yanına al</h3><p>${p.tools}</p><details><summary>Hazırlık ve ölçü</summary><p>${p.prep}</p>${gaugeText(p)}</details>
 ${previewRows(p,w?.total??p.rows)}${terms(p)}${practiceLink(p)}<p class="hint">Ölçü, ip ve el sıkılığına göre değişir. Süreler yaklaşık, görseller temsilidir.</p>
 <details><summary>İlgili teknikler</summary><div class="chips">${p.lessons.map(lessonLink).join('')}</div></details>`)
}
function learn(){
 const list=tracks[state.track],n=list.filter(i=>state.learned.includes(i)).length
 return `<section class="classes"><div class="heading row"><h1>Dersler</h1>${handSwitch()}</div>
 <div class="studyGrid">
 <div><h2>İlk projene giden yol</h2>
 <div class="segments">${types.map((x,i)=>btn('track:'+i,icon(i?'hook':'needles',18)+x,i===state.track?'chosen':'','aria-pressed="'+(i===state.track)+'"')).join('')}</div>
 ${roadmap(state)}</div>
 <section>${invitation(state)}<details class="tech"><summary>Teknikleri tek tek öğren · ${n} / ${list.length}</summary>
 ${list.map((i,k)=>`<button class="list" data-act="lesson:${i}"><span class="num ${state.learned.includes(i)?'yes':''}">${state.learned.includes(i)?icon('check'):k+1}</span>
 <span><strong>${lessons[i].name}</strong><span class="meta">${state.learned.includes(i)?'Tekrar et':state.lessonSteps[i]?'Kaldığın yerden devam et':'3 hareket'}</span></span>${icon('play',17)}</button>`).join('')}</details>
 <details class="tech"><summary>Birine örgü öğretiyorum</summary><p>Karşılıklı oturmak yerine yan yana oturun. Hareketi yavaşça bir kez göster. Sonra ipi ona bırak ve kendi hızında denemesini bekle.</p><p>Tarifin içinde “Birine öğretiyorum” bölümünü aç. Her adım için kısa bir açıklama ve birlikte kontrol edebileceğiniz bir sonuç bulacaksın.</p>${link('detail:48','Peçete halkasını birlikte ör')}</details></section></div></section>`
}
function lessonPage(){
 const l=lessons[lesson],steps=guides[lesson]
 const tabs=[...steps.map(g=>g[0]),'Kontrol']
 const label=origin==='plan'?'Planıma dön':origin==='drill'?'Provaya dön':origin==='counter'?'Projeye dön':'Derslere dön'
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

function studio(){
 const on=i=>state.placed.includes(i)
 return `<div class="heading row"><h1>Atölyem</h1>${btn('points',icon('yarn')+coins(state)+' yün puanı','soft')}</div>
 <div class="weekArea">${weekly()}</div>${wardrobe(state.row)}
 <div class="studio">
 <div><div class="room ${on(2)?'dusk':''}"><img src="assets/room.webp" alt="Penceresi bahçeye açılan örgü atölyesinde uyuyan kedi">
 ${on(0)?'<svg viewBox="0 0 600 140" class="lights"><path d="M0 0Q150 150 300 0Q450 150 600 0" stroke="#715035" fill="none" stroke-width="2"/>'+
 Array.from({length:16},(_,i)=>`<circle cx="${18+i*37.5}" cy="${80-75*((i%8-3.5)/4)**2}" r="6" fill="#ffffbf"/>`).join('')+'</svg>':''}
 ${on(1)?[1,2,3].map(i=>`<svg class="butterfly b${i}" viewBox="0 0 40 40"><path d="M20 17Q-4-9 3 13L9 21Q0 37 20 25Q40 37 31 21L37 13Q44-9 20 17" fill="#fcbd68" stroke="#923e21" stroke-width="2"/></svg>`).join(''):''}</div>
 <div class="stats"><span><b>${state.learned.length}</b>Teknik</span><span><b>${completed(state)}</b>Eser</span><span><b>${state.days.length}</b>Aktif gün</span></div></div>
 <div class="panel"><h2>Dekorlar</h2><p>Öğrendikçe puan kazan, atölyeni güzelleştir.</p>
 ${decor.map(([name,cost],i)=>`<button class="list" data-act="buy:${i}"><span class="num">${icon(['star','leaf','home'][i])}</span><span><strong>${name}</strong><span class="meta">${state.owned.includes(i)?on(i)?'Kaldır':'Yerleştir':cost+' yün puanı'}</span></span>${icon(on(i)?'check':'plus')}</button>`).join('')}
 <h3>Görsel sorular · ${state.grips.length} / ${gripTotal}</h3>${progress(Math.round(100*state.grips.length/gripTotal))}
 ${link('learn','El hareketlerini çalış')}
 <h3>Rozetlerim</h3>${[['İlk ilmek',state.learned.length||state.first.done.length],['İlk eser',completed(state)],['İlk desen',state.mastered.length],['Keskin göz',state.grips.length===gripTotal],['Desen ustası',state.mastered.length>=8],['Desen koleksiyoncusu',state.mastered.length===patterns.length],['İki teknik',tracks.every(track=>track.some(i=>state.learned.includes(i)))]].map(([name,done])=>`<p class="meta">${icon(done?'check':'star')} ${name} · ${done?'Kazanıldı':'Bekliyor'}</p>`).join('')}</div></div>`
}
function profile(){
 open('Profilim',`<form data-form="profile"><label>Adın<input name="name" maxlength="24" value="${esc(state.name)}" placeholder="Adını yaz"></label>
 <label>Haftalık hedef (gün)<input type="number" name="goal" min="1" max="7" required value="${state.goal}"></label>
 <label class="check"><input name="left" type="checkbox" ${state.left?'checked':''}> Sol elle örüyorum</label>
 <button class="btn full">Tercihleri kaydet</button></form>
 ${state.demo?'<p>Örnek profille deniyorsun.</p>'+link('personal','Kendi atölyeni başlat'):''}
 <hr><h3>Öğrenme planım</h3><div class="chips">${state.plan?btn('plan','Planı gör','soft'):''}${link('newPlan',state.plan?'Planımı değiştir':'Plan oluştur')}</div>
 <hr><h3>İlerleme ve yedekleme</h3><p>İlerlemen bu cihazda saklanır. Uygulamayı silmeden veya cihaz değiştirmeden önce yedek al.</p>
 <div class="chips">${btn('export',ios?'Yedeği paylaş':'Yedek indir','soft')}<label class="soft file">Yedek yükle<input type="file" id="import" accept=".json,application/json"></label></div><p id="error" role="alert"></p>
 ${ios?'':link('premium','Yuma Plus önizlemesi')}`)
}
function solveGrip(){
 const score=completeGrip(state,lesson,step)
 if(score){track(state);save();header()}
 return score
}
function render(top=false){
 const resume=disposePlayer?.();disposePlayer=null
 const focused=document.activeElement?.dataset?.act
 const opened=!top&&page==='counter'?[...main.querySelectorAll('details:not(.stitches)')].map(el=>el.open):null
 document.body.dataset.page=page
 document.body.classList.toggle('beginning',page==='onboard'||page==='plan'||page==='counter'||page==='how'||page==='first'||page==='row'||page==='mini')
 document.body.classList.toggle('focus',focusMode)
 document.body.classList.toggle('learning',page==='lesson'&&step<3)
 header()
 main.innerHTML=({onboard:()=>onboarding(state),plan:()=>planView(state),how:()=>quickLesson(state,howId,howStep,speechButton()),mini:()=>miniPage(state,speechButton(),miniHelp),row:()=>rowPage(state,speechButton(),firstEarned),first:()=>firstPage(state,firstEarned,speechButton()),home,learn,projects:library,studio,lesson:lessonPage,counter,drill:()=>rehearsal(state,pattern,handSwitch(),placed,returnTo)})[page]()
 placed=false;firstEarned=0
 if(page==='onboard'){paintTrial(main,state.onboard);if(top)$('.obFlow')?.classList.add('enterStep')}
 if(page==='how')disposePlayer=mountQuick(main,state,howId,howStep,top?null:resume)
 if(page==='mini')disposePlayer=mountMini(main,state,top?null:resume,miniHelp)
 if(page==='row')disposePlayer=mountRow(main,state,top?null:resume)
 if(page==='studio')drawPrize(main.querySelector('.wardrobe canvas'),state.row.pin,1)
 if(page==='first')disposePlayer=mountFirst(main,state,top?null:resume)
 if(page==='lesson'&&step<3)disposePlayer=mountPlayer(main.querySelector('.movie'),lesson,step,state.left,top?null:resume,solveGrip)
 if(opened)main.querySelectorAll('details:not(.stitches)').forEach((el,i)=>el.open=opened[i]??el.open)
 if(top){window.scrollTo(0,0);main.focus({preventScroll:true})}
 else if(focused)document.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true})
}
function nav(next){
 if(modal.open)close()
 if(next!=='counter')setFocus(false)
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
 if(!document.hidden){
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
 case 'obPick':
  if(!d||!selectOption(d,i))return
  break
 case 'obBack':
  if(!d||!d.at)return
  d.at--;save();nav('onboard');return
 case 'obHand':
  if(d?.at!==6||![0,1].includes(i))return
  d.left=!!i;d.answer=null;break
 case 'obAnswer':
  if(d?.at!==6||![0,1,2].includes(i))return
  d.answer=i;break
 case 'obGoal':
  if(d?.at!==7||!Number.isInteger(i)||i<1||i>7)return
  d.goal=i;break
 case 'obNext':case 'obHome':
  if(!d||!canContinue(d))return
  if(d.at<8){d.at++;save();nav('onboard');return}
  if(!applyPlan(state))return
  save()
  if(action==='obHome'||state.work[state.plan.project]?.ended)nav('home')
  else act(planTask(state).act)
  return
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
   save();nav('mini')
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
 case 'home':case 'learn':case 'studio':case 'counter':nav(action);return
 case 'hideOptions':
  $('#options').hidden=true; $('[data-act="filters"]').setAttribute('aria-expanded','false');$('[data-act="filters"]').focus();return
 case 'clearShelf':
  query='';options=choices();limit=12;nav('projects');return
 case 'filters':{
  const panel=$('#options')
  panel.hidden=!panel.hidden
  $('[data-act="filters"]').setAttribute('aria-expanded',String(!panel.hidden))
  return
 }
 case 'showMore':{
  const n=limit
  limit+=12
  $('#results').innerHTML=gallery()
  document.querySelectorAll('#results .tile')[n]?.focus()
  return
 }
 case 'trySample':
  returnTo=i;pattern=projects[i].sample;state.track=projects[i].type
  save();nav('drill');return
 case 'backRecipe':
  nav('projects');detail(i);returnTo=null;return
 case 'discover':case 'projects':case 'favorites':case 'filter':
  options=choices();limit=12
  filter=action==='filter'?arg:action==='favorites'?'favorites':'all'
  query='';nav('projects');return
 case 'profile':profile();return
 case 'personal':
  confirmAction('Kendi atölyen','Örnek ilerleme ve bu profilde yaptığın değişiklikler silinecek. Yeni atölyene 60 yün puanıyla başlayacaksın.','fresh','Yeni profil oluştur');return
 case 'fresh':state=initial(false);state.onboard=newDraft(state);locked=false;save();nav('onboard');return
 case 'premium':
  open('Yuma Plus',`<img class="cover" src="assets/room.webp" alt=""><p>Planlanan içeriklerle daha fazla desen, ileri teknik ve sezonluk dekor keşfet.</p><p>Fiyat denemesi · Satın alma ve abonelik yok.</p>
  <label class="option"><input type="radio" name="plan" checked> Yıllık · 799,99 TL</label><label class="option"><input type="radio" name="plan"> Aylık · 129,99 TL</label>${btn('close','Ücretsiz devam et','btn full')}`);return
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
  if(!state.owned.includes(i)){
   const cost=decor[i][1]
   if(coins(state)<cost){open('Biraz daha puan gerek',`<p>Bu dekor için ${cost-coins(state)} puana daha ihtiyacın var.</p>${btn('learn','Dersleri aç')}`);return}
   confirmAction(decor[i][0],cost+' yün puanı karşılığında bu dekor atölyene eklenecek.','purchase:'+i,'Dekoru al');return
  }
  furnish(state,i);break
 case 'purchase':close();if(furnish(state,i))toast('Yeni dekorun yerleşti.');break
 case 'save':toggle(state.saved,i);toast(state.saved.includes(i)?'Kaydedilenlere eklendi.':'Kaydedilenlerden çıkarıldı.');break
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
  origin=action==='planLesson'?'plan':['counter','drill'].includes(page)?page:'learn'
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
  open('Tekniği tamamladın',`<div class="earned">${icon('yarn',38)} <b>${score?'+30 yün puanı':'Tekrar tamamlandı'}</b></div>
   <h3>Şimdi sen dene</h3><p>${practice[lesson]}</p>
   <div class="chips">${origin==='plan'?btn('plan','Planıma dön'):origin==='drill'?btn('drill','Provaya dön'):origin==='counter'?btn('counter','Projeye dön'):[2,7].includes(lesson)?btn('start:'+firstProject(state.track),'İlk projem · '+projects[firstProject(state.track)].name):upcoming!==undefined?btn('lesson:'+upcoming,'Sıradaki ders · '+lessons[upcoming].name):btn('learn','Derslere dön')}${origin==='drill'?btn('studio','Atölyem','soft'):btn('drill:'+recommended(state),'Desen provası','soft')}</div>`);return
 case 'speak':{
  speechSynthesis.cancel()
  const speechText=$('.asking')?[$('.gripTitle').innerText,$('.gripResult [role=status]').innerText].join('. '):$('#spoken').innerText+($('.orbit strong')?' '+$('.orbit strong').innerText:'')
  const speech=new SpeechSynthesisUtterance(speechText)
  speech.lang='tr-TR';speech.rate=.85;speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('Sesli anlatım kullanılamadı.')}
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
   open('İşte kendi eserin!',`<div class="earned">${icon('yarn',38)} <b>+100 yün puanı</b></div><p>${projects[id].name} tamamlandı.</p>${btn('studio','Atölyeyi gör')}`)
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
 if(modal.open||page!=='counter'||e.target.closest('textarea,input,button,summary')||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.code==='Space'||e.key==='-'||e.key==='+'){
  e.preventDefault();if(!e.repeat){
   const w=state.work[state.current],p=projects[state.current]
   if(w.setup!==undefined)act(e.key==='-'?'setupBack':'setupNext')
   else if(usingThread(p,w))act(e.key==='-'?'undoOne':w.stitches===stitchGoal(p,w)?'plus':'addOne')
   else act(e.key==='-'?'minus':'plus')
  }
 }else if(e.key==='Escape'&&focusMode)act('focus')
})
document.addEventListener('input',e=>{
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
  if(file.size>500000)throw Error()
  pending=restore(await file.text())
  if(modal.open&&e.target.isConnected)confirmAction('Yedeği yükle','Bu cihazdaki mevcut ilerlemenin yerini seçtiğin yedek alacak.','restore','Yedeği yükle')
 }catch{if($('#error'))$('#error').textContent='Dosya geçerli bir Yuma yedeği değil.'}
})
modal.addEventListener('submit',e=>{
 e.preventDefault()
 const data=new FormData(e.target),form=e.target.dataset.form
 if(form==='profile'){
  state.name=data.get('name').trim()
  state.left=data.has('left')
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
