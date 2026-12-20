import {milestones} from './plan.js'
import {firstProject,projects} from './catalog.js'
import {handed} from './guides.js'
import {icon} from './art.js'
import {mountFirst,guidedMove} from './first.js'
import {drawBoard,drawMove,drawPrize,spots} from './row-art.js'

// The first item of every cycle is an interactive choice on the actual row.
const instructions=[
 [
  ['Şişi içeri sok','İp örgünün arkasında kalsın. {A} şişi seçtiğin ilmeğin sana yakın kenarının altından arkaya geçir.','Şişler çapraz. {A} şişin ucu arkada.','İlmeği şişin ucuna yaklaştır. Gerekirse parmaklarınla biraz genişlet.'],
  ['İpi bir kez dola','Yumağa giden ipi {A} şişin ucunun çevresine bir kez sar.','İp iki şişin arasında duruyor.','Kısa uç yerine yumağa uzanan ipi kullan. İki kez sardıysan bir turunu geri al.'],
  ['Yeni halkayı çek','{A} şişin ucunu aynı açıklıktan kendine doğru çıkar. Sardığın ipi de yanında getir.','Yeni halka {A} şişte. Eski ilmek hâlâ {B} şişte.','Yeni halka görünmüyorsa eski ilmeği bırakma. İpi biraz gevşetip şişin ucuyla tekrar yakala.'],
  ['Eski ilmeği bırak','{A} şişteki yeni halkayı tut. Sadece ördüğün eski ilmeği {B} şişin ucundan kaydır.','','İki ilmek birlikte kayıyorsa arkadakini işaret parmağınla tut. Yalnızca uçtakini bırak.']
 ],
 [
  ['Tığı geçir','Tığın ucunu seçtiğin V’nin üst ipinin altından geçir.','Tığ zincirin içinde. Başlangıç halkası tığda.','Boşluğu bulmak için zinciri hafifçe yana çevir. Tığı ipliğin lifleri arasına sokma.'],
  ['İpi yakala','Tığın ucunu yumağa giden ipin altına getir. Kancayı ipe doğru çevir.','Turuncu ip kancanın içinde.','İp kancadan çıkıyorsa işaret parmağını biraz kaldır.'],
  ['Bir halka çıkar','Yakaladığın ipi yalnızca zincirin içinden geri çek.','Tığın üzerinde iki ayrı halka var.','İlk halkayı tığın düz kısmında tut. İki halkanın içinden geçmek için henüz erken.'],
  ['Tekrar ip al','İki halkayı da tığda tut. Kancayla uzun ipi yeniden yakala.','İki halka ve kancada yeni bir ip var.','Kanca doluysa halkaları tığın düz kısmına kaydır.'],
  ['İkisinden de geçir','Kancayı hafifçe aşağı çevir. İpi iki halkanın içinden tek seferde çek.','','İki halka kaldıysa ikinciyi de geçmen gerekiyor. Kancadaki ipi bırakmadan ikinci halkayı gevşet.']
 ]
]
export const prizes=['Mercan fiyonk','Papatya toka']
export const newRow=()=>({active:false,tool:0,at:[0,0],won:[],pin:0})
const size=t=>instructions[t].length+1
export const endAt=t=>(3-t)*size(t)
export function validRow(r){
 return r?.constructor===Object&&typeof r.active==='boolean'&&[0,1].includes(r.tool)&&
  Array.isArray(r.won)&&r.won.every(t=>t===0||t===1)&&new Set(r.won).size===r.won.length&&
  Number.isInteger(r.pin)&&(r.pin===0||r.won.includes(r.pin-1))&&
  Array.isArray(r.at)&&r.at.length===2&&r.at.every((a,t)=>Number.isInteger(a)&&a>=0&&(a<endAt(t)||a===endAt(t)&&r.won.includes(t)))
}
export function rowStep(r,left){
 const tool=r.tool,at=r.at[tool],total=3-tool,done=at===endAt(tool)
 const n=Math.floor(at/size(tool)),phase=at%size(tool),target=2-tool-n
 const base={done,n,phase,target,total,tool,count:size(tool)-1}
 if(done||!phase)return base
 const [title,how,check,fix]=instructions[tool][phase-1].map(s=>handed(s,left))
 const result=tool?'Tığda bir halka kaldı. '+(n+1)+' sık iğne yaptın.':
  handed(n===2?'Üç ilmek de {A} şişte. {B} şiş boş.':'{B} şişte '+(2-n)+', {A} şişte '+(n+1)+' ilmek var.',left)
 return {...base,title,how,check:check||result,fix}
}
export function moveRow(r,action,value){
 const {tool,target,phase,done}=rowStep(r,false)
 if(action==='rowReset'&&done)r.at[tool]=0
 else if(action==='rowBack'&&r.at[tool]>0)r.at[tool]--
 else if(!done&&(phase===0?action==='rowPick'&&value===target:action==='rowNext')){
  r.at[tool]++
  if(r.at[tool]===endAt(tool)){
   r.pin=tool+1
   if(!r.won.includes(tool)){r.won.push(tool);return 30}
  }
 }
 return 0
}
const button=(act,text,cls='btn')=>`<button type="button" data-act="${act}" class="${cls}">${text}</button>`
const cat='<canvas class="mascot" width="1152" height="672" aria-hidden="true"></canvas>'
export function rowHeader(r,hands){
 return button('rowBack','‹ Geri','walkBack')+(rowStep(r,false).done?'':hands)+button('rowExit','Kaydet ve çık','skipFirst')
}
export function clue({tool,n,target},left,wrong){
 if(tool){
  if(n)return wrong===2?'Bu, başta atladığın zincir. En uçtaki boş V’yi bul.':'Bir sık iğne yaptın. Şimdi zincirin ucundaki son boş V’yi bul.'
  if(wrong===2)return 'Bu, tığa en yakın V. Onu atla ve hemen yanındakine dokun.'
  if(wrong===0)return 'Bu en sondaki V. İlk sık iğne için ortadakini seç.'
  return 'Tığdaki halkayı sayma. Yan yatmış V’leri tığdan başlayarak say. İkinciye dokun.'
 }
 if(wrong>target)return handed('Turuncu ilmeği zaten ördün. {B} şişin ucundaki yeşil ilmeği bul.',left)
 if(wrong>=0)return 'Bu ilmek biraz geride. Ahşap şişin sivri ucuna en yakın ilmeği bul.'
 return handed('Ahşap şişi {B} elinde tut. Sivri ucuna en yakın yeşil ilmeğe dokun.',left)
}
export const promptFor=p=>p.tool?(p.n?'Son V hangisi?':'İkinci V hangisi?'):'Sıradaki ilmek hangisi?'
function pick(p,left,audio){
 const targets=spots(p.tool,left)
 return `<div class="walkBody"><div class="walkFilm rowBoard">
 <canvas width="1152" height="672" role="img" aria-label="${p.tool?'Üç zincir. Tığ '+(left?'solda':'sağda'):'Yeşil ilmekler ahşap şişte, örülenler diğer şişte.'}"></canvas>
 ${targets.map(({x,y},i)=>`<button type="button" class="pinRow" data-act="rowPick:${i}" style="left:${100*x/640}%;height:${100*y/374}%" aria-label="${'ABC'[i]} · ${p.tool?(3-i)+'. zincir':i>p.target?'Örülmüş ilmek':(p.target+1-i)+'. yeşil ilmek, şişin ucundan'}"><span>${'ABC'[i]}</span></button>`).join('')}
 </div><div class="walkText"><div id="spoken"><div class="row"><h1>${promptFor(p)}</h1>${audio}</div>
 <p>${clue(p,left,-1)}</p></div>
 <div class="pickHint" role="status"></div>
 <button type="button" class="link" data-act="rowHint">Yerini göster</button>
 ${p.n?'':button('rowPrep',p.tool?'Üç zinciri nasıl çekerim?':'Üç ilmeği nasıl atarım?','link rowPrep')}</div></div>`
}
export function hintRow(root,r,left,wrong){
 const p=rowStep(r,left)
 if(p.done||p.phase)return
 const buttons=root.querySelectorAll('.pinRow')
 buttons.forEach((el,i)=>{
  el.classList.toggle('pointHere',i===p.target)
  el.classList.toggle('retryHere',i===wrong)
 })
 root.querySelector('.pickHint').textContent=wrong<0?'İşaretli '+ 'ABC'[p.target]+' noktasına dokun.':clue(p,left,wrong)
}
export function rowPage(s,audio,earned){
 const r=s.row,p=rowStep(r,s.left)
 const {tool,phase,n,total,count}=p
 const goal=s.plan&&projects[s.plan.project].type===tool?s.plan.project:firstProject(tool)
 const extra=p.done&&s.plan&&goal===s.plan.project&&!s.work[goal]?milestones(s).find(l=>l.act.startsWith('planLesson:')&&!l.done):null
 if(p.done)return `<section class="helloFirst finishFirst">${cat}<div>
 <div class="wonKnot">${icon('check')}${earned?'+30 yün puanı':'Sıra tamamlandı'}</div>
 <h1>İlk sıran hazır!</h1><p>${tool?'Üç zincirden iki sık iğne yaptın.':'Üç ilmeğin de diğer şişte.'} ${prizes[tool]} artık Pati’nin. Atölyem’den değiştirebilirsin.</p>
 ${extra?button(extra.act,extra.title+' · Tekniği çalış'):button('start:'+goal,projects[goal].name+' · '+(s.work[goal]?.ended?'Projeyi gör':s.work[goal]?'Devam et':'Birlikte yapalım'))}
 <div class="miniLinks">${button('rowQuiz','Kendini dene','link')}${button('rowReset','Sırayı yeniden ör','link')}</div></div></section>`
 const stage=phase?'Hareket '+phase+' / '+count:'Sıra sende'
 return `<section class="walk rowCourse">
 <div class="walkTop"><b>${n+1}. ${tool?'sık iğne':'ilmek'} / ${total}</b><span>${stage}</span></div>
 <div class="walkProgress" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i><b style="width:${i<n?100:i===n?(phase+1)*100/(count+1):0}%"></b></i>`).join('')}</div>
 ${phase===0?pick(p,s.left,audio):guidedMove(p,audio,'rowNext',
   phase!==count?'Devam et':n===total-1?'Sırayı bitirdim':tool?'Sık iğneyi yaptım':'İlmeği ördüm')}
 </section>`
}
export function mountRow(root,s,resume){
 const p=rowStep(s.row,s.left)
 if(p.done)return mountFirst(root,s,resume,(canvas,t)=>drawPrize(canvas,p.tool+1,t))
 if(!p.phase){drawBoard(root.querySelector('canvas'),p,s.left);return}
 return mountFirst(root,s,resume,(canvas,t)=>drawMove(canvas,p,s.left,t))
}
export function wardrobe(r){
 return `<section class="wardrobe panel">${cat}<div><h2>Pati’nin tokaları</h2>
 <p>${r.won.length===2?'İki toka da senin. Pati bugün hangisini taksın?':r.won.length?'Diğer tekniği de dene, ikinci tokayı kazan.':'İlk sıranı ör, Pati’ye bir toka kazan.'}</p>
 <div class="chips">${['Tokasız',...prizes].map((name,i)=>i&&!r.won.includes(i-1)?
 button('openRow:'+(i-1),i===1?'Şişle ör':'Tığla ör','soft'):`<button class="soft" data-act="wear:${i}" aria-pressed="${i===r.pin}">${name}</button>`).join('')}</div></div></section>`
}
