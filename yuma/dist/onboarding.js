import {totals} from './explore.js'
import {reel} from './films.js'
import {projects,types} from './catalog.js'
import {icon,logo} from './art.js'
import {toolIcon} from './first.js'
import {clue} from './row.js'
import {drawBoard,drawPrize,spots} from './row-art.js'
import {trialProgress,canContinue,choicesFor,durations,sessions,milestones,teaching,firstSteps} from './plan.js'

const img=(i,alt='')=>`<img loading="lazy" src="assets/${projects[i].photo}.webp" alt="${alt}">`
const arrow='<svg aria-hidden="true" width="22" height="22" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M3 11h15m-6-6 6 6-6 6"/></svg>'
const action=(act,label,cls='btn',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`
const pressed=on=>'aria-pressed="'+on+'"'
const check='<i class="obTick" aria-hidden="true">'+icon('check',16)+'</i>'
const themes=[
 ['Küçük hediyeler',74],['Evim için',77],['Giyilebilir parçalar',12],['Figürler ve süsler',68]
]
const levels=[
 ['Hiç örmedim','İpi nasıl tutacağımı öğrenmek istiyorum.','yarn'],
 ['Temelleri biliyorum','İlk sıramı birlikte örelim.','needles'],
 ['Kendi başıma örüyorum','Doğrudan bir tarife geçmek istiyorum.','basket'],
 ['Birine öğretiyorum','Birlikte izleyip sırayla deneyelim.','book']
]
const tools=[
 ['İki şiş','Sivri uçlu iki çubukla ilmek örülür.',0],
 ['Bir tığ','Kancalı tek araçla zincir çekilir.',1],
 ['İkisi de var','Yapacağım parçaya göre seçeyim.','basket'],
 ['Henüz malzemem yok','Önce ekranda denemek istiyorum.','play']
]
const pace=['Tek bir hareketi deneyeyim.','Kısa bir prova yapayım.','Birkaç sıraya zaman ayırayım.','Bir parçaya odaklanayım.']
const title=(heading,lead)=>`<h1>${heading}</h1><p class="obLead">${lead}</p>`
export function welcomeHeader(d){
 if(!d.at)return `<span class="brand">${logo}</span><span class="studioTag">Usta ellerin atölyesi</span>`
 return `${action('obBack',arrow+'Geri','walkBack')}<span class="obCount" aria-label="8 adımdan ${d.at}. adım">${d.at} / 8</span>${action('obSkip','Ana sayfaya geç','skipFirst')}`
}
function choice(label,desc,visual,v,selected){
 return action('obPick:'+v,`<span class="obSymbol">${visual}</span><span><b>${label}</b><small>${desc}</small></span>${check}`,'obOption',pressed(selected))
}
function list(items,value){
 return '<div class="obList">'+items.map(([label,desc,symbol],i)=>choice(label,desc,typeof symbol==='number'?toolIcon(symbol):icon(symbol,26),i,value===i)).join('')+'</div>'
}
function tile(i,label,desc,v,selected){
 return action('obPick:'+v,img(i)+check+'<b>'+label+'</b>'+(desc?'<small>'+desc+'</small>':''),'obPhoto',pressed(selected))
}
function welcome(){
 return `<section class="obWelcome">
 <div class="obHero">${reel(0,true)}</div>
 <div class="obHello"><span class="obOver"><img src="assets/cat.webp" alt=""> Pati ile ilk ilmeğin</span>
 <h1>Bir yumakla<br><em>neler örersin?</em></h1>
 ${totals()}
 <div class="obFastRow">${action('obNext','Planımı oluştur '+arrow,'btn obMain')}${action('obSkip','Ana sayfaya hemen geç','link obFastBtn')}</div>
 <small>8 kısa adım · Yaklaşık 2 dakika</small>
 </div></section>`
}
function targetGrid(d){
 const available=choicesFor(d),picks=available.slice(0,4)
 if(d.project!==null&&!picks.includes(d.project))picks[3]=d.project
 const draw=i=>{
  const p=projects[i],count=sessions(p,null,d.minutes).length
  return tile(i,p.name,(p.type?'Tığ':'Şiş')+' · '+p.time+' · '+p.level+'<span class="obSessions">'+icon('clock',14)+' '+count+' oturum</span>',i,d.project===i)
 }
 const rest=available.filter(i=>!picks.includes(i))
 return `<div class="obGrid">${picks.map(draw).join('')}</div>${rest.length?`<details class="moreTargets"><summary>${rest.length} hedef daha gör</summary><div class="obGrid">${rest.map(draw).join('')}</div></details>`:''}`
}
function trial(d){
 const {tool,n,total,target,done}=trialProgress(d),left=d.left
 const wrong=d.answer!==null&&(d.trialCount!==undefined||!n)
 const tip=tool?n?'Şimdi en uçtaki boş V’yi bul.':'Tığa en yakın yeşil V’yi atla. Hemen yanındakine dokun.':
  n?'Sıradaki yeşil ilmeğe dokun. Turuncular diğer şişte.':'Ahşap şişin sivri ucuna en yakın yeşil halkaya dokun.'
 const message=wrong?clue({tool,n,target},left,d.answer):(n?'Buldun! ':'')+tip
 const heading=done?'Sırayı çözdün!':tool?n?'Son zinciri bul':'İkinci zinciri bul':n?'Sıradaki ilmeği bul':'İlk ilmeği bul'
 const intro=title(heading,done?(tool?'Tığdaki halkayı saymadan iki doğru zinciri seçtin.':'Üç ilmeği de doğru sırayla seçtin.'):
  (teaching(d)?'Birlikte deneyin. ':'')+(tool?'Tığı':'Hareketli şişi')+' tuttuğun eli seç.')
 const meter=`<div class="obMeter" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<n?'hit':''}">${i<n?icon('check',16):i+1}</i>`).join('')}</div>`
 const status=`<div class="obTrialTop"><strong>${done?'Mini prova tamamlandı':tool?'Zincir provası':'İlmek provası'}</strong>${meter}<b>${n} / ${total}</b></div>`
 if(done)return intro+`<div class="obTry obWon">${status}
 <div class="rowBoard"><canvas width="960" height="561" role="img" aria-label="Pati ve yumağı"></canvas></div>
 <div class="obMedal" tabindex="-1" role="status">${icon('star',22)} Pati’nin rozetini kazandın</div>
 <p>Rozetin öğrenme planına eklenecek.</p>${action('obRetry','Yeniden dene','link')}</div>`
 return intro+`<div class="obHands" role="group" aria-label="Örgü eli">${['Sağ el','Sol el'].map((x,i)=>action('obHand:'+i,x,'',pressed(left===!!i))).join('')}</div>
 <div class="obTry">${status}<div class="rowBoard">
 <canvas width="960" height="561" role="img" aria-label="${tool?'Tığ ve üç zincir':'Şişte üç ilmek'}"></canvas>
 ${spots(tool,left).map(({x,y},i)=>{
  const used=i>target&&(!tool||i!==2)
  const label=used?'Tamamlandı':tool?(3-i)+'. zincir, tığdan başlayarak':(target+1-i)+'. yeşil ilmek, şişin ucundan'
  return action('obAnswer:'+i,'<span>'+(used?icon('check',21):'ABC'[i])+'</span>','pinRow '+(used?'obHit':wrong&&i===d.answer?'retryHere':''),
   `style="left:${x/6.4}%;height:${y/3.74}%" aria-label="${'ABC'[i]} · ${label}" aria-describedby="obHint"${used?' aria-disabled="true"':''}`)
 }).join('')}</div>
 <p role="status" id="obHint" class="obReply ${n&&!wrong?'gotIt':''}">${message}</p>${action('replayTool',icon('play',15)+(tool?' Zinciri izle':' İlmekleri izle'),'link')}</div>`
}
export function paintTrial(root,d){
 if(d.at!==6)return
 const canvas=root.querySelector?.('canvas')
 if(!canvas)return
 const progress=trialProgress(d)
 if(!progress.done){drawBoard(canvas,progress,d.left);return}
 drawPrize(canvas,0)
 root.querySelector('.obMedal')?.focus({preventScroll:true})
 if(!canvas.isConnected||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return
 const start=performance.now()
 function play(now){
  if(!canvas.isConnected||document.hidden)return
  const t=Math.min(3,(now-start)/1000)
  drawPrize(canvas,0,t)
  if(t<3)requestAnimationFrame(play)
 }
 requestAnimationFrame(play)
}
function rhythm(s,d){
 const p=projects[d.project],todo=sessions(p,s.work[d.project],d.minutes).filter(x=>!x.done).length
 return title('Haftada kaç gün?', 'Sana uygun bir ritim seç. Ara verdiğinde puan kaybetmezsin.')+
 `<div class="obWeek"><div class="obSkeins">${Array.from({length:7},(_,i)=>`<i class="${i<d.goal?'on':''}">${icon('yarn',35)}</i>`).join('')}</div>
 <strong role="status">${d.goal} gün</strong><p>Günde ${d.minutes} dakika ayırırsan<br>haftada <b>${d.goal*d.minutes} dakika</b> örersin.</p>
 <div class="obDays">${Array.from({length:7},(_,i)=>action('obGoal:'+(i+1),i+1,'',pressed(d.goal===i+1)+' aria-label="'+(i+1)+' gün"')).join('')}</div></div>
 <div class="obCadence" data-sessions="${todo}">${img(d.project)}<div><b>${p.name}</b>
 <small role="status">${todo?todo+' oturum · yaklaşık '+Math.ceil(todo/d.goal)+' hafta':'Projeyi tamamladın'}</small></div></div>
 <p class="obAside">${icon('calendar')}<span>Bir ders, prova veya sıra tamamladığın gün işaretlenir. Hedefini profilinden değiştirebilirsin.</span></p>`
}
function supply(p,d){
 return `<details class="obKit"><summary>${icon('basket')} ${d.tool===3?'Hazır olunca neler alayım?':'Malzeme listem'}</summary>
 <p>${p.tools}</p><p>İlk denemede ilmekleri görebilmek için açık renkli, düz bir ip seç. Etiketindeki ${p.type?'tığ':'şiş'} numarasına bak.</p>
 <p>${p.prep}</p></details>`
}
export function planView(s,d=s.plan,preview=false){
 const p=projects[d.project],lines=milestones(s,d)
 const complete=s.work[d.project]?.ended
 const next=complete?-1:s.work[d.project]?lines.length-1:lines.findIndex(l=>!l.done)
 const left=preview?d.left:s.left,goal=preview?d.goal:s.goal
 const w=s.work[d.project],schedule=sessions(p,w,d.minutes)
 const active=schedule.findIndex(x=>!x.done)
 const goalText=active<0?'Tüm oturumlar bitti':w&&w.row===w.total?'Bitirme adımları':schedule[active].detail
 const guide=`<details class="obKit obSchedule"><summary>${icon('clock')} Oturum önerileri · ${schedule.length}</summary>
 <p>Her oturuma yaklaşık ${d.minutes} dakika ayırabilirsin. Hızına göre erken durabilir veya devam edebilirsin.</p>
 <progress aria-label="Biten oturumlar" value="${schedule.filter(x=>x.done).length}" max="${schedule.length}"></progress>
 <ol>${schedule.map((x,i)=>`<li ${i===active?'aria-current="step"':''}>${x.done?icon('check',17):''}${x.detail}</li>`).join('')}</ol></details>`
 const intro=w&&!complete?'Kaldığın yeri kaydettik. Bir sonraki sıradan devam edebilirsin.':d.tool===3?'Malzeme almadan ekrandaki provayı deneyebilirsin.':teaching(d)?'Önce sen göster, sonra denemesi için ona zaman ver.':
  firstSteps(d)?'Önce düğümü dene, ardından ilk sıranı birlikte örelim.':'Tarifini ayırdığın zamana göre küçük oturumlara böldük.'
 const summary=`<div class="obSummary">${img(d.project)}<div><b>${p.name}</b><small>${types[p.type]} · ${left?'Sol':'Sağ'} el</small>
 <small>${goal} gün × ${d.minutes} dk · Haftalık</small></div></div>
 <p class="obTime">Tahmini süre ${p.time} · ${schedule.length} oturum<br>${complete?'':'Sıradaki hedef · '+goalText}</p>`
 return `<section class="obPlan">${title(complete?'Bu parçayı bitirdin!':preview?'Planın hazır!':teaching(d)?'Birlikte örelim':'Öğrenme planım',complete?'İstersen yeni bir hedef seçebilirsin.':intro)}
 ${summary}
 ${(preview?d.trialWon:d.trialComplete)?`<div class="obMedal">${icon('star',18)} Pati’nin rozeti · ${p.type?'Zincir':'İlmek'} provası</div>`:''}
 <ol class="obRoad">${lines.map((l,j)=>`<li ${j===next?'aria-current="step"':''} class="${l.done?'finished':j===next?'upNext':''}"><span>${l.done?icon('check',18):j+1}</span>
 <div><b>${l.title}</b>${!preview||j===next?'<small>'+l.hint+'</small>':''}
 ${!preview?action(l.act,l.done?'Yeniden gör':l.action,'link'):''}</div></li>`).join('')}</ol>
 ${guide}${supply(p,d)}
 ${preview?'':action('newPlan','Planımı değiştir','soft full')}</section>`
}
function pacePreview(d){
 const top=choicesFor({...d,minutes:d.minutes??10}).slice(0,3)
 return `<div class="obPace" aria-hidden="true">${top.map(i=>img(i)).join('')}<span>${themes[d.theme][0]}</span></div>`
}
function content(s,d){
 switch(d.at){
  case 1:return title('Örgüyle aran nasıl?','İlk dersini deneyimine göre seçelim.')+list(levels,d.level)
  case 2:return title(teaching(d)?'Birlikte ne örelim?':'Ne örmek istersin?','En çok ilgini çeken grubu seç. Diğer tarifler de hep açık.')+
    '<div class="obGrid obThemes">'+themes.map(([label,i],k)=>tile(i,label,'',k,d.theme===k)).join('')+'</div>'
  case 3:return title('Elinde ne var?','Aracını seç, sana uygun tarifleri gösterelim.')+'<div class="toolPreview">'+reel(d.tool===1?2:d.tool>=2?0:1)+'</div>'+list(tools,d.tool)
  case 4:return pacePreview(d)+title('Bir oturum ne kadar sürsün?','Tarifi küçük parçalara bölelim. İstediğin an ara verebilirsin.')+
    '<div class="obList">'+durations.map((n,i)=>choice(n+' dakika',pace[i],`<svg viewBox="0 0 40 40" width="39" height="39" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="#d9dfcf" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="5" transform="rotate(-90 20 20)" stroke-dasharray="${n*3.33} 101"/></svg>`,n,d.minutes===n)).join('')+'</div>'
  case 5:return title('Hedefini seç',themes[d.theme][0]+' · '+d.minutes+' dakikalık oturumlar. Süreler parçanın tamamı için.')+targetGrid(d)
  case 6:return trial(d)
  case 7:return rhythm(s,d)
  case 8:return planView(s,d,true)
 }
}
export function onboarding(s,showPlus=false){
 const d=s.onboard
 if(!d.at)return welcome()
 let label=d.at===7?'Planımı gör':d.at===6?trialProgress(d).done?'Hedefimi belirle':'Provayı atla':'Devam et'
 if(d.at===8){
  const w=s.work[d.project],lines=milestones(s,d)
  label=showPlus?'Planımı kaydet ve Plus’ı incele':w?.ended?'Ana sayfaya dön':w?lines.at(-1).action:lines.find(l=>!l.done).action
 }
 return `<div class="obFlow" data-step="${d.at}">
 <div class="obBar" aria-hidden="true"><i style="transform:scaleX(${d.at/8})"></i></div>
 <div class="stageName">${['Deneyimin','İlham','Araçların','Zamanın','İlk projen','Mini prova','Haftalık hedef','Yol haritan'][d.at-1]}</div>
 <section class="obStep">${content(s,d)}</section>
 <div class="obBottom">${action('obNext',label+arrow,d.at===6&&!trialProgress(d).done?'link obTrialSkip':'btn obMain',canContinue(d)?'':'disabled')}
 ${d.at===8?action('obHome','Kaydet ve ana sayfaya git','link'):''}</div></div>`
}
