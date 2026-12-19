import {shelves,choices,results,controls,activeCount,goalName,lessonFor,target,chapter,previewRows,browseRow,gaugeText,terms,practiceLink} from './shelf.js'
let options=choices(),limit=12,returnTo=null
import {miniPage,miniHeader,mountMini,keepsake} from './mini.js'
import {updateMini,ROWS,lastStage} from './mini-steps.js'
let miniHelp=null
import {rowStep,rowPage,rowHeader,moveRow,hintRow,mountRow,wardrobe,endAt} from './row.js'
import {drawPrize} from './row-art.js'
import {firstHeader,firstPage,mountFirst,advance} from './first.js'
import {projects,firstProject,types,lessons,stitchGoal,adjustable} from './catalog.js'
import {key,stamp,week,initial,blank,completed,coins,move,finish,finishLesson,track,restore,toggle,decor,furnish} from './model.js'
import {icon,logo,sun,wool} from './art.js'
import {guides,tracks,handed,practice} from './guides.js'
import {hasHands,completeGrip,won,gripCount,gripTotal} from './grips.js'
import {mountPlayer,playerMarkup} from './player.js'
import {invitation,rehearsal,patterns,attempt,recommended,stitches as techniques} from './rehearsal.js'
let disposePlayer,pattern=0,placed=false


const $=q=>document.querySelector(q)
const main=$('main'), modal=$('dialog')
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let state=initial(false), locked=false
const warn=text=>{ $('#warning').hidden=false; $('#warning').textContent=text }
try{
 const raw=localStorage.getItem(key)
 if(raw)state=restore(raw)
}catch{
 locked=true
 warn('Kayıt okunamadı. Eski veriyi korumak için bu oturum geçici. Profilinden yedek yükleyebilirsin.')
}
function save(){
 if(locked)return
 try{localStorage.setItem(key,JSON.stringify(state));$('#warning').hidden=true}
 catch{warn('Kayıt yapılamadı. Tarayıcı depolamasını kontrol et ve profilinden yedek al.')}
}
function resumePage(){
 return state.making?'mini':state.row.active?'row':state.first.active?'first':'home'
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
const tabs=[['home','home','Bugün'],['learn','book','Öğren'],['projects','basket','Projelerim'],['studio','shop','Atölyem']]
function header(){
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
  $('#top').innerHTML=btn('home',logo+'yuma','brand','aria-label="Yuma ana sayfa"')+handSwitch()
  return
 }
 const active=['drill','lesson'].includes(page)?'learn':page==='counter'?'projects':page
 $('#top').innerHTML=btn('home',logo+'yuma','brand','aria-label="Yuma ana sayfa"')+
 '<nav aria-label="Ana menü">'+tabs.map(([k,s,t])=>btn(k,icon(s,21)+t,'navitem',active===k?'aria-current="page"':'')).join('')+'</nav>'+
 `<div class="right">${btn('points',icon('yarn',23)+coins(state),'points','aria-label="'+coins(state)+' yün puanı"')}
 ${round('favorites','heart','Kaydettiklerim')}${btn('profile','<img src="assets/cat.webp" alt="">','avatar','aria-label="Profilim"')}</div>`
}
function card(i){
 const p=projects[i], saved=state.saved.includes(i), w=state.work[i]
 return `<article class="card">
 <button class="tile" data-act="detail:${i}">
 <span class="pic"><img loading="lazy" decoding="async" src="${photo(p)}" alt="" class="${i?'':'coaster'}">
 <span class="level l${i}">${w?w.ended?'Tamamlandı':w.row+' / '+w.total+' '+p.unit:p.level}</span></span>
 <strong>${p.name}</strong><small class="designName">${p.design}</small>${meta(p)}${w?progress(pct(w)):''}</button>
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
function rowCard(tool){
 const r=state.row,n=r.at[tool],done=n===endAt(tool)
 const title=tool?'Üç zincire iki sık iğne ör':'Üç ilmeği düz ör'
 return `<button type="button" class="starterCard" data-act="openRow:${tool}"><span class="play">${icon(done?'check':'play',19,true)}</span><span><small>${done?'İLK SIRAM · TEKRAR ET':n?'KALDIĞIN YERDEN':'İLK SIRAM'}</small><strong>${title}</strong></span><span aria-hidden="true">→</span></button>`
}
function currentCard(){
 if(projects[state.current].mini&&state.work[state.current]&&!state.work[state.current].ended)return ''
 const t=state.row.tool
 const pending=[t,1-t].find(i=>state.row.at[i]>0&&state.row.at[i]<endAt(i))
 if(pending!==undefined)return rowCard(pending)
 if(state.first.at!==16)return starterCard()
 return state.row.won.includes(state.first.tool)?'':rowCard(state.first.tool)
}
function starterCard(){
 const f=state.first
 const name=f.at===0?'İlk ilmeğini birlikte atalım':f.at===7?'Şiş veya tığ seç':f.at===16?'İlk dersin tamamlandı':f.at<7?'İlk düğüm':f.tool?'İlk zincir':'İlk ilmek'
 return `<button type="button" class="starterCard" data-act="first"><span class="play">${icon(f.at===16?'check':'play',19,true)}</span><span><small>${f.at===0?'HİÇ BİLMİYORUM':f.at===16?'SIFIRDAN ÖRGÜ':'KALDIĞIN YERDEN'}</small><strong>${name}</strong></span><span aria-hidden="true">→</span></button>`
}
function home(){
 let id=state.current
 if(state.work[id]?.ended){
  id=projects.findIndex((_,i)=>state.work[i]&&!state.work[i].ended)
  if(id<0)id=projects.findIndex((_,i)=>!state.work[i])
 }
 if(!state.work[id]&&state.row.won.includes(state.track)&&!state.work[firstProject(state.track)])id=firstProject(state.track)
 const i=id<0?state.current:id,p=projects[i],w=state.work[i]??blank(i),j=suggestion()
 return `<div class="greeting row"><h1>Merhaba${state.name?', '+esc(state.name):''} ${sun}</h1>
 <span class="date">${icon('calendar',18)} ${new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'})}</span></div>
 ${currentCard()}
 <div class="overview">
 <section class="hero ${i?'other':''}"><img src="${photo(p)}" alt="" fetchpriority="high">
 <div class="intro"><span class="kicker">${icon(p.type?'hook':'needles',17)} ${w.ended?'Biten projen':state.work[i]?'Devam eden proje':'Proje önerisi'}</span>
 <h2>${i?p.name:'Adaçayı<br>Bardak Altlığı'}</h2>
 <div class="meter"><div class="row"><span>${w.row} / ${w.total} ${p.unit}</span><b>%${pct(w)}</b></div>${progress(pct(w))}</div>
 ${btn((state.work[i]||p.mini?'start:':'detail:')+i,icon('play',16,true)+(w.ended?'Eserini gör':state.work[i]?'Örmeye devam et':'Projeyi incele'))}
 </div></section>
 <aside>${weekly()}<button class="next" data-act="lesson:${j}">
 <img src="assets/${state.track?'item4':'item5'}.webp" alt=""><span><small>${state.learned.includes(j)?'Tekrar zamanı':hasHands(j)?'El hareketleri':'3B ders'}</small>
 <strong>${lessons[j].name}</strong><span class="meta">${types[state.track]} · 3 adım</span></span><span class="play">${icon('play',16,true)}</span></button></aside></div>
 <button class="shelfDoor" data-act="discover"><span class="doorPhotos">${[14,34,39].map(k=>`<img src="${photo(projects[k])}" alt="" loading="lazy">`).join('')}</span><span><strong>Tarifleri keşfet</strong><small>${projects.length} proje · Şiş ve tığ</small></span><span aria-hidden="true">→</span></button>
 ${state.demo?'<p class="demo">Örnek profil ve ilerleme · '+link('personal','Kendi atölyeni başlat')+'</p>':''}`
}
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
 return `<div class="heading row"><h1>Projelerim</h1></div>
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
 ${btn('start:'+i,w?w.ended?'Tamamlanan projeyi gör':'Örmeye devam et':'Projeyi başlat','btn full')}
 <h3>Malzemeler</h3><p>${p.tools}</p><h3>Hazırlık</h3><p>${p.prep}</p>${gaugeText(p)}
 ${previewRows(p,w?.total??p.rows)}${terms(p)}${practiceLink(p)}<p class="hint">Ölçü, ip ve el sıkılığına göre değişir. Süreler yaklaşık, görseller temsilidir.</p>
 <h3>İlgili teknikler</h3><div class="chips">${p.lessons.map(lessonLink).join('')}</div>`)
}
function learn(){
 const list=tracks[state.track],n=list.filter(i=>state.learned.includes(i)).length
 return `<div class="heading row"><h1>Örgü okulu</h1>${handSwitch()}</div>
 ${starterCard()}
 <div class="split"><section class="panel"><div class="segments">${types.map((x,i)=>btn('track:'+i,x,i===state.track?'chosen':'','aria-pressed="'+(i===state.track)+'"')).join('')}</div>
 ${rowCard(state.track)}
 <div class="row heading"><h2>Teknikler</h2><b>${n} / ${list.length}</b></div>${progress(Math.round(100*n/list.length))}
 ${list.map((i,k)=>`<button class="list" data-act="lesson:${i}"><span class="num ${state.learned.includes(i)?'yes':''}">${state.learned.includes(i)?icon('check'):k+1}</span>
 <span><strong>${lessons[i].name}</strong><span class="meta">${state.learned.includes(i)?'Tekrar et':state.lessonSteps[i]?'Kaldığın yerden devam et':'3B anlatım · 30 yün puanı'}</span>${hasHands(i)?'<small class="gripProgress">Eller · '+gripCount(state,i)+'/3 görsel soru</small>':''}</span>${icon('play',17)}</button>`).join('')}</section>
 <section>${invitation(state)}<h2>Uygulayarak öğren</h2><p>İlk projen için ihtiyacın olan teknikleri sırayla dene.</p>${card(firstProject(state.track))}</section></div>`
}
function lessonPage(){
 const l=lessons[lesson],steps=guides[lesson]
 const tabs=[...steps.map(g=>g[0]),'Kontrol']
 const label=origin==='drill'?'Provaya dön':origin==='counter'?'Projeye dön':'Derslere dön'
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
 const i=state.current,p=projects[i],w=state.work[i]
 const full=w.row===w.total
 const instruction=w.ended?'Bu proje tamamlandı. '+p.end:full?p.end:p.work(w.row+1)
 const relevant=full?(p.finishLesson??(p.type?9:i===7?11:4)):([2,10,7,2,7,7,10,11,12,13][i]??lessonFor(p,w.row+1))
 const controls=`<section class="panel count"><div class="row">${btn('focus',icon('expand')+(focusMode?'Odaktan çık':'Odak modu'),'soft')}${speechButton()}</div>
 <p class="kicker">Tamamlanan ${p.unit}</p>
 <div class="total" aria-live="polite">${w.row}<span> / ${w.total}</span></div>${progress(pct(w))}
 <p id="spoken"><b>${w.ended?'Bitti':full?'Son dokunuş':chapter(p,w.row+1)} · </b>${instruction}</p>
 ${!w.ended?`<div class="actions">${btn('minus',icon('minus',26),'soft','aria-label="Geri al" '+(!w.row?'disabled':''))}
 ${full?btn('finish',icon('check')+'Projeyi bitir'):btn('plus',icon('plus',26)+({sıra:'Sıra',tur:'Tur',adım:'Adım'}[p.unit])+' tamam')}</div>
 ${!focusMode?btn('lesson:'+relevant,icon('play',15,true)+lessons[relevant].name+' · Hareketi izle','soft howto'):''}
 <div class="row wrapline">${link('adjust','Sayacı düzelt')}${link('mark',w.mark===w.row?'İşareti kaldır':'İşaret koy')}</div>
 ${w.mark!==null?btn('revert','İşarete dön · '+w.mark,'soft'):''}
 ${full?'':stitches(p,w)}`:btn('projects','Projelerime dön')}
 </section>`
 return `<div class="row heading"><h1>${p.name}</h1>${!focusMode?link('projects','Projelerim'):''}</div>
 <div class="${focusMode?'single focused':'split'}">${controls}
 ${focusMode?'':`<section class="panel">
 <div class="summary"><img src="${photo(p)}" alt="" class="${i?'':'coaster'}"><div>${meta(p)}<p>${full?'Son hedef':chapter(p,w.row+1)} · ${target(p,Math.min(w.row+1,w.total))}</p></div></div>
 <details ${!w.row?'open':''}><summary>Malzemeler ve hazırlık</summary><p>${p.tools}</p><p>${p.prep}</p>${gaugeText(p)}</details>
 ${terms(p)}
 <details><summary>Bir yerde takıldım</summary><p>${p.type?'Dönüş zincirini sayma. İlk ve son ilmeğe işaret koy.':'Şişteki ilmekleri say. Düşen ilmeği bir işaretleyiciyle sabitle. Fazlalık varsa yanlışlıkla ip doladığın yeri kontrol et.'} Emin değilsen son doğru noktaya kadar kontrollü sök, ardından sayacı düzelt.</p>
 <div class="chips">${p.lessons.map(lessonLink).join('')}</div></details>
 <label>Proje notların<textarea id="note" maxlength="1500" placeholder="İp numarası, şiş ölçüsü, kaldığın yer…">${esc(w.note)}</textarea></label><small id="noteStatus">Bu cihazda tutulur</small></section>`}
 </div>`
}

function studio(){
 const on=i=>state.placed.includes(i)
 return `<div class="heading row"><h1>Atölyem</h1>${btn('points',icon('yarn')+coins(state)+' yün puanı','soft')}</div>
 ${wardrobe(state.row)}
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
 <hr><h3>İlerleme ve yedekleme</h3><p>Veriler yalnızca bu tarayıcıda saklanır. Tarayıcı verilerini temizlemeden önce yedek al.</p>
 <div class="chips">${btn('export','Yedek indir','soft')}<label class="soft file">Yedek yükle<input type="file" id="import" accept=".json,application/json"></label></div><p id="error" role="alert"></p>
 ${link('premium','Yuma Plus önizlemesi')}`)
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
 document.body.classList.toggle('beginning',page==='first'||page==='row'||page==='mini')
 document.body.classList.toggle('focus',focusMode)
 document.body.classList.toggle('learning',page==='lesson'&&step<3)
 header()
 main.innerHTML=({mini:()=>miniPage(state,speechButton(),miniHelp),row:()=>rowPage(state,speechButton(),firstEarned),first:()=>firstPage(state,firstEarned,speechButton()),home,learn,projects:library,studio,lesson:lessonPage,counter,drill:()=>rehearsal(state,pattern,handSwitch(),placed,returnTo)})[page]()
 placed=false;firstEarned=0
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
 page=next
 render(true)
}
async function setFocus(on){
 focusMode=on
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
 switch(action){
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
  filter=action==='filter'?arg:action==='favorites'?'favorites':action==='projects'&&Object.values(state.work).some(v=>!v.ended)?'ongoing':'all'
  query='';nav('projects');return
 case 'profile':profile();return
 case 'personal':
  confirmAction('Kendi atölyen','Örnek ilerleme ve bu profilde yaptığın değişiklikler silinecek. Yeni atölyene 60 yün puanıyla başlayacaksın.','fresh','Yeni profil oluştur');return
 case 'fresh':state=initial(false);locked=false;save();nav('first');return
 case 'premium':
  open('Yuma Plus',`<img class="cover" src="assets/room.webp" alt=""><p>Planlanan içeriklerle daha fazla desen, ileri teknik ve sezonluk dekor keşfet.</p><p>Fiyat denemesi · Satın alma ve abonelik yok.</p>
  <label class="option"><input type="radio" name="plan" checked> Yıllık · 799,99 TL</label><label class="option"><input type="radio" name="plan"> Aylık · 129,99 TL</label>${btn('close','Ücretsiz devam et','btn full')}`);return
 case 'export':{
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
  state.track=projects[i].type
  stitchOpen=!!state.work[i]?.stitches
  state.current=i
  state.work[i]??=blank(i)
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
 case 'lesson':
  origin=['counter','drill'].includes(page)?page:'learn'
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
   <div class="chips">${origin==='drill'?btn('drill','Provaya dön'):origin==='counter'?btn('counter','Projeye dön'):[2,7].includes(lesson)?btn('start:'+firstProject(state.track),'İlk projem · '+projects[firstProject(state.track)].name):upcoming!==undefined?btn('lesson:'+upcoming,'Sıradaki ders · '+lessons[upcoming].name):btn('learn','Derslere dön')}${origin==='drill'?btn('studio','Atölyem','soft'):btn('drill:'+recommended(state),'Desen provası','soft')}</div>`);return
 case 'speak':{
  speechSynthesis.cancel()
  const speechText=$('.asking')?[$('.gripTitle').innerText,$('.gripResult [role=status]').innerText].join('. '):$('#spoken').innerText
  const speech=new SpeechSynthesisUtterance(speechText)
  speech.lang='tr-TR';speech.rate=.85;speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('Sesli anlatım kullanılamadı.')}
  speechSynthesis.speak(speech);return
 }
 case 'focus':setFocus(!focusMode);render(true);return
 case 'stitch':
  w.stitches=i
  stitchOpen=true
  break
 case 'advanceAnyway':
  if(page!=='counter'||!w||w.ended||w.row>=w.total)return
  close();w.stitches=0;act('plus');return
 case 'plus':case 'minus':
  if(w.ended)return
  if(action==='plus'&&w.row<w.total){
   const target=stitchGoal(projects[id],w)
   if(w.stitches&&w.stitches<target){
    confirmAction('Sayım yarım kaldı',w.stitches+' / '+target+' işaretledin. Kalanları da tamamladın mı?','advanceAnyway','Evet, ilerle');return
   }
   track(state);navigator.vibrate?.(16)
  }
  stitchOpen=!!$('.stitches')?.open
  move(w,w.row+(action==='plus'?1:-1))
  save();render()
  $('.total').classList.add('bump')
  return
 case 'mark':w.mark=w.mark===w.row?null:w.row;break
 case 'revert':confirmAction('İşarete dön','Sayaç '+w.mark+' değerine dönecek.','goMark','İşarete dön');return
 case 'goMark':move(w,w.mark);close();break
 case 'adjust':
  open('Sayacı düzelt',`<form data-form="adjust"><label>Tamamlanan ${projects[id].unit}<input type="number" name="row" min="0" max="9999" required value="${w.row}"></label>
  ${adjustable(id)?'<label>Hedef sıra<input name="total" type="number" required min="1" max="9999" value="'+w.total+'"></label>':'<p>Tarif hedefi '+w.total+' '+projects[id].unit+'.</p>'}<p id="error" role="alert"></p><button class="btn">Kaydet</button></form>`);return
 case 'finish':confirmAction('Son dokunuşlar',esc(projects[id].end)+' Tüm adımları bitirdin mi?','complete','Evet, bitirdim');return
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
  e.preventDefault();if(!e.repeat)act(e.key==='-'?'minus':'plus')
 }else if(e.key==='Escape'&&focusMode)act('focus')
})
document.addEventListener('input',e=>{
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
 if(page==='projects'&&Object.hasOwn(options,key)){options[key]=e.target.value;refreshShelf()}
})
modal.addEventListener('change',async e=>{
 if(e.target.id!=='import')return
 const file=e.target.files[0]
 if(!file)return
 try{
  if(file.size>500000)throw Error()
  pending=restore(await file.text())
  if(modal.open&&e.target.isConnected)confirmAction('Yedeği yükle','Bu tarayıcıdaki mevcut ilerlemenin yerini seçtiğin yedek alacak.','restore','Yedeği yükle')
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
 if(form==='adjust'){
  const w=state.work[state.current],total=Number(data.get('total')??w.total),row=Number(data.get('row'))
  if(row>total){$('#error').textContent='Tamamlanan sayı hedefi aşamaz.';return}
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
