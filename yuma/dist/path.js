import {explore,totals} from './explore.js'
import {recommended} from './rehearsal.js'
import {week} from './model.js'
import {choicesFor,planTask} from './plan.js'
import {setupLabel} from './foundation.js'
import {projects,firstProject,types,stitchGoal} from './catalog.js'
import {endAt} from './row.js'
import {introStep} from './first.js'
import {icon} from './art.js'
import {ROWS,miniStep} from './mini-steps.js'

export function nextTask(s){
 const f=s.first,r=s.row,t=f.tool
 const ongoing=i=>s.work[i]&&!s.work[i].ended
 const id=ongoing(s.current)?s.current:projects.findIndex((_,i)=>ongoing(i))
 if(id>=0){
  const p=projects[id],w=s.work[id]
  let how=w.row===w.total?'Son dokunuşları yapalım.':(w.row+1)+'. '+p.unit+' · '+(w.total-w.row)+' '+p.unit+' kaldı'
  if(w.stitches&&(p.counts||p.sequence))how=(w.row+1)+'. '+p.unit+' · '+w.stitches+' / '+stitchGoal(p,w)+' ilmek tamam'
  if(p.mini&&w.stage!==ROWS)how=w.stage?miniStep(w,p,s.left).title:'Malzemeni hazırla.'
  else if(w.ready===false)how=setupLabel(p,id,w)
  return {tag:'Kaldığın yer',work:w,title:p.name,how,button:'Örmeye devam et',act:'start:'+id,photo:p.photo}
 }
 if(s.plan&&s.plan.level===2&&s.plan.tool!==3)return planTask(s)
 const row=[r.tool,1-r.tool].find(i=>r.at[i]>0&&r.at[i]<endAt(i))
 if(row!==undefined||f.at===16&&!r.won.includes(t)){
  const tool=row??t
  return {tag:'İlk sıram · '+types[tool],title:tool?'İlk sık iğneni ör.':'Üç ilmeği düz ör.',how:'İşaretli yerleri takip et. Önce ekranda deneyebilirsin.',button:row===undefined?'Birlikte deneyelim':'Provaya devam et',act:'openRow:'+tool}
 }
 if(s.plan)return planTask(s)
 const won=r.won.find(x=>!s.work[firstProject(x)]?.ended)
 if(won!==undefined){
  const i=firstProject(won),p=projects[i]
  return {tag:'İlk projem · '+p.time,title:p.name,how:'İlk sıranı küçük bir hediyeye dönüştür.',button:'Birlikte örelim',act:'start:'+i,photo:p.photo}
 }
 if(f.at===16){
  return {tag:'Yeni bir proje',title:'Bugün ne örsek?',how:'Zamanına ve elindeki malzemeye göre bir tarif seç.',button:'Tariflere göz at',act:'discover'}
 }
 if(f.at){
  const item=f.at===7?null:introStep(f,s.left)
  return {tag:item?(f.at<7?'İlk düğüm':'İlk '+(t?'zincir':'ilmek'))+' · '+(item.index+1)+' / '+item.total:'İlk düğümün hazır',title:item?.title??'Şiş mi, tığ mı?',how:item?'Hareketi önce izle, sonra kendi ipinle dene.':'Elindeki aracı seç, birlikte devam edelim.',button:'Devam et',act:'first'}
 }
 return {tag:'İlk dersin · 2 dk',title:'İlk düğümünü<br>birlikte atalım.',how:'Bir parça ip yeter. İstersen önce sadece izle.',button:'Sıfırdan başla',act:'begin'}
}
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const arrow='<svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M3 11h16m-6-6 6 6-6 6"/></svg>'
function affirm(s,plus){
 const name=s.name?.trim()
 const n=week().filter(date=>s.days.includes(date)).length
 const heading=name?'Merhaba, '+esc(name):n>=s.goal?'Hedefin tamam!':'Bugün ne örelim?'
 return `<section class="affirmBar" aria-label="Atölye selamlaması">
 <div class="affirmCopy"><span class="affirmKicker">${icon('calendar',15)} Bu hafta · ${n} / ${s.goal} gün<span class="goalMarks" aria-hidden="true">${Array.from({length:s.goal},(_,i)=>i<n?'<i class="filled"></i>':'<i></i>').join('')}</span></span><strong>${heading}</strong></div>
 ${plus?'<span class="plusRibbon">Yuma Plus</span>':'<button type="button" class="soft affirmCta" data-act="premium">'+icon('star',15)+' Plus</button>'}
 </section>`
}
function shortcuts(s){
 return `<div class="quickBar" role="navigation" aria-label="Hızlı erişim">
 ${[['book','book','Defterim'],['inventory','yarn','İpliklerim'],['toolkit:shaping','ruler','Araçlar'],['drill:'+recommended(s),'play','Prova']].map(([key,sym,label])=>`<button class="quickPill" data-act="${key}">${icon(sym,21)} ${label}</button>`).join('')}
 </div>`
}
export function landing(s,card,plus=false,personal=''){
 const task=nextTask(s)
 const saved=s.plan
 const catalog=saved?choicesFor(saved):[68,74,75,71,10,11,61,64,60,63,62,65]
 const picks=catalog.filter(i=>!s.work[i]&&i!==saved?.project).slice(0,4)
 const intro=task.act==='begin'
 return `${affirm(s,plus)}${totals(true)}${personal}<section class="todayHero ${task.photo?'isProject':''}">
 <img class="todayPhoto" src="assets/${task.photo||'welcome'}.webp" fetchpriority="high" alt="">
 <div class="todayCopy">
 <span class="eyebrow">${icon(intro?'play':'yarn',16,intro)} ${task.tag}</span>
 <h1>${task.title}</h1><p>${task.how}</p>
 ${task.work?`<progress class="todayGauge" aria-label="Örülen sıra" value="${task.work.row}" max="${task.work.total}"></progress>`:''}
 <button class="btn mainAction"  data-act="${task.act}">${task.button} ${arrow}</button></div></section>
 ${shortcuts(s)}${explore()}
 <button class="planStrip" data-act="${saved?'plan':'newPlan'}">${icon('calendar',22)}<span>${saved?'Öğrenme planım':'Öğrenme planı oluştur'}<small>${saved?projects[saved.project].name+' · Haftada '+s.goal+' gün':'Seviyene ve zamanına uygun bir yol seç.'}</small></span>${arrow}</button>
 ${picks.length?`<div class="pickTitle"><h2>${intro?'İlk projeni seç':'Senin için seçtik'}</h2>
 <button data-act="discover">Tüm tarifler ${arrow}</button></div><div class="gallery picks">${picks.map(card).join('')}</div>`:''}
 ${s.demo?'<p class="demo">Örnek profil · <button class="link" data-act="personal">Kendi atölyeni başlat</button></p>':''}`
}
export function roadmap(s){
 const f=s.first,r=s.row,t=s.track,i=firstProject(t)
 const steps=[
  ['İlk düğüm','Bir parça ip yeter.',f.at>0&&f.at<7?'first':'begin',f.done.includes(0)],
  [t?'Üç zincir çek':'Üç ilmek at',t?'Bir tığ ve ip hazırla.':'İki şiş ve ip hazırla.','basics:'+t,f.done.includes(t+1)],
  ['İlk sıranı ör',t?'İki sık iğneyi ekranda dene.':'Üç düz ilmeği ekranda dene.','openRow:'+t,r.won.includes(t)],
  [projects[i].name,'İlk parçanı tamamla.','start:'+i,s.work[i]?.ended]
 ]
 const next=steps.findIndex(x=>!x[3])
 return `<div class="lessonPath">${steps.map(([name,desc,action,done],j)=>`<button data-act="${action}" class="pathStep ${next===j?'here':''}"><span>${done?icon('check'):j+1}</span><span><strong>${name}</strong><small>${desc}</small></span>${arrow}</button>`).join('')}</div>`
}
