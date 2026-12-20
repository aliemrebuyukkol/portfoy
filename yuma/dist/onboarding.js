import {projects,types} from './catalog.js'
import {icon,logo} from './art.js'
import {toolIcon} from './first.js'
import {clue} from './row.js'
import {drawBoard,spots} from './row-art.js'
import {canContinue,choicesFor,durations,sessions,milestones,teaching,firstSteps} from './plan.js'

const img=(i,alt='')=>`<img src="assets/${projects[i].photo}.webp" alt="${alt}">`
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
 if(!d.at)return `<span class="brand">${logo}yuma</span>${action('obSkip','Şimdilik geç','skipFirst')}`
 return `${action('obBack',arrow+'Geri','walkBack')}<span class="obCount" aria-label="8 adımdan ${d.at}. adım">${d.at} / 8</span>${action('obSkip','Vazgeç','skipFirst')}`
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
 <div class="obHero"><img src="assets/welcome.webp" alt="Pati, pembe bir yumakla oynuyor" fetchpriority="high">
 <div class="obPrints" aria-hidden="true">${img(68)}${img(74)}${img(75)}</div></div>
 <div class="obHello"><span class="obOver">${icon('yarn',19)} Yuma’ya hoş geldin</span>
 <h1>Bir yumakla<br><em>neler örersin?</em></h1>
 <p>İlk düğümden bitmiş parçana kadar birlikte ilerleyelim. Sana uygun bir tarif ve öğrenme planı seçelim.</p>
 ${action('obNext','Planımı oluştur '+arrow,'btn obMain')}
 <small>Yaklaşık 2 dakika · Üyelik gerekmez</small>
 </div></section>`
}
function targetGrid(d){
 const picks=choicesFor(d).slice(0,4)
 if(d.project!==null&&!picks.includes(d.project))picks[3]=d.project
 return '<div class="obGrid">'+picks.map(i=>{
  const p=projects[i]
  return tile(i,p.name,(p.type?'Tığ':'Şiş')+' · '+p.time+' · '+p.level,i,d.project===i)
 }).join('')+'</div>'
}
function trial(d){
 const tool=projects[d.project].type,left=d.left,target=2-tool,correct=target===d.answer
 const message=correct?(tool?'Buldun! Tığdaki turuncu halkayı saymadan ikinci V’yi seçtin.':'Buldun! İlk örülecek ilmek, ahşap şişin ucuna en yakın halka.'):
  d.answer!==null?clue({tool,n:0,target},left,d.answer):tool?'Tığa en yakın yeşil V’yi atla. Hemen yanındakine dokun.':'Ahşap şişin sivri ucuna en yakın yeşil halkaya dokun.'
 return title(teaching(d)?'Hangi elle örecek?':'Hangi elle örüyorsun?',(tool?'Tığı':'Hareketli şişi')+' tutan eli seç. Çizim o tarafa dönecek.')+
 `<div class="obHands">${['Sağ el','Sol el'].map((x,i)=>action('obHand:'+i,x,'',pressed(left===!!i))).join('')}</div>
 <div class="obTry"><strong>${tool?'İkinci zinciri bul':'İlk ilmeği bul'}</strong><div class="rowBoard">
 <canvas width="960" height="561" role="img" aria-label="${tool?'Tığ ve üç zincir':'Şişte üç ilmek'}"></canvas>
 ${spots(tool,left).map(({x,y},i)=>action('obAnswer:'+i,'<span>'+'ABC'[i]+'</span>','pinRow '+(d.answer===i?correct?'pointHere':'retryHere':''),
  `style="left:${x/6.4}%;height:${y/3.74}%" aria-label="${'ABC'[i]} · ${tool?'Tığdan':'Şişin ucundan'} ${3-i}. ${tool?'zincir':'ilmek'}"`)).join('')}</div>
 <p role="status" class="obReply ${correct?'gotIt':''}">${message}</p></div>`
}
export function paintTrial(root,d){
 if(d.at===6)drawBoard(root.querySelector('canvas'),{tool:projects[d.project].type,n:0},d.left)
}
function rhythm(d){
 return title('Haftada kaç gün?', 'Kendine küçük bir hedef seç. Ara verdiğinde puan kaybetmezsin.')+
 `<div class="obWeek"><div class="obSkeins">${Array.from({length:7},(_,i)=>`<i class="${i<d.goal?'on':''}">${icon('yarn',35)}</i>`).join('')}</div>
 <strong role="status">${d.goal} gün</strong><p>Günde ${d.minutes} dakika ayırırsan<br>haftada <b>${d.goal*d.minutes} dakika</b> örersin.</p>
 <div class="obDays">${Array.from({length:7},(_,i)=>action('obGoal:'+(i+1),i+1,'',pressed(d.goal===i+1)+' aria-label="'+(i+1)+' gün"')).join('')}</div></div>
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
 <ol>${schedule.map((x,i)=>`<li ${i===active?'aria-current="step"':''}>${x.done?icon('check',17):''}${x.detail}</li>`).join('')}</ol></details>`
 const intro=w&&!complete?'Kaldığın yer kayıtlı. Hazır olduğunda örmeye devam edebilirsin.':d.tool===3?'Malzeme almadan ekrandaki provayı deneyebilirsin.':teaching(d)?'Önce sen göster, sonra denemesi için ona zaman ver.':
  firstSteps(d)?'Önce ipi tanıyalım. Her hareketi durdurup tekrar izleyebilirsin.':'Her oturumda kaldığın yerden devam edebilirsin.'
 const summary=`<div class="obSummary">${img(d.project)}<div><b>${p.name}</b><small>${types[p.type]} · ${left?'Sol':'Sağ'} el</small>
 <small>${goal} gün × ${d.minutes} dk · Haftalık</small></div></div>
 <p class="obTime">Tahmini süre ${p.time} · ${schedule.length} oturum<br>${complete?'':'Sıradaki hedef · '+goalText}</p>`
 return `<section class="obPlan">${title(complete?'Bu parçayı bitirdin!':preview?'Planın hazır!':teaching(d)?'Birlikte örelim':'Öğrenme planım',complete?'İstersen yeni bir hedef seçebilirsin.':intro)}
 ${summary}<ol class="obRoad">${lines.map((l,j)=>`<li class="${l.done?'finished':j===next?'upNext':''}"><span>${l.done?icon('check',18):j+1}</span>
 <div><b>${l.title}</b>${!preview||j===next?'<small>'+l.hint+'</small>':''}
 ${!preview?action(l.act,l.done?'Yeniden gör':l.action,'link'):''}</div></li>`).join('')}</ol>
 ${guide}${supply(p,d)}
 ${preview?'':action('newPlan','Planımı değiştir','soft full')}</section>`
}
function content(s,d){
 switch(d.at){
  case 1:return title('Örgüyle aran nasıl?','Bildiğin adımları atlayabilmen için başlangıç noktanı seç.')+list(levels,d.level)
  case 2:return title(teaching(d)?'Birlikte ne örelim?':'Ne örmek istersin?','En çok ilgini çeken grubu seç. Diğer tarifler de hep açık.')+
    '<div class="obGrid obThemes">'+themes.map(([label,i],k)=>tile(i,label,'',k,d.theme===k)).join('')+'</div>'
  case 3:return title('Elinde ne var?','Kullanacağın araca uygun tarifleri gösterelim.')+list(tools,d.tool)
  case 4:return title('Bir oturum ne kadar sürsün?','Tarifi küçük parçalara bölelim. İstediğin an ara verebilirsin.')+
    '<div class="obList">'+durations.map((n,i)=>choice(n+' dakika',pace[i],`<svg viewBox="0 0 40 40" width="39" height="39" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="#d9dfcf" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="5" transform="rotate(-90 20 20)" stroke-dasharray="${n*3.33} 101"/></svg>`,n,d.minutes===n)).join('')+'</div>'
  case 5:return title('Hedefini seç','Süreler parçanın tamamı için. '+(firstSteps(d)?'Önce temel hareketleri birlikte çalışacağız.':'Her oturumda birkaç sıra örebilirsin.'))+targetGrid(d)
  case 6:return trial(d)
  case 7:return rhythm(d)
  case 8:return planView(s,d,true)
 }
}
export function onboarding(s){
 const d=s.onboard
 if(!d.at)return welcome()
 let label=d.at===7?'Planımı gör':d.at===6&&d.answer!==2-projects[d.project].type?'Provayı geç':'Devam et'
 if(d.at===8){
  const w=s.work[d.project],lines=milestones(s,d)
  label=w?.ended?'Ana sayfaya dön':w?lines.at(-1).action:lines.find(l=>!l.done).action
 }
 return `<div class="obFlow">
 <div class="obBar" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i class="${i<d.at?'on':''}"></i>`).join('')}</div>
 <section class="obStep">${content(s,d)}</section>
 <div class="obBottom">${action('obNext',label+arrow,'btn obMain',canContinue(d)?'':'disabled')}
 ${d.at===8?action('obHome','Kaydet ve ana sayfaya git','link'):''}</div></div>`
}
