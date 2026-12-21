import {projects} from './catalog.js'

// The order expresses editorial preference. Sorting is stable within a level.
export const collections=[
 [74,71,66,64,67,63,70,65,60,51,49,29,40,4],
 [72,61,77,69,73,48,50,5,0,8,23,42,21],
 [53,63,62,76,51,12,18,44,46,47,1,15,14,3],
 [68,75,52,66,58,54,59,57,55,56,9,61,29,33]
]
// Keep the original lists and IDs; add matching chart projects by use.
for(const [id,p] of projects.entries()){
 if(!p.repeat)continue
 const theme={'Küçük hediyeler':0,'Kitap ve kırtasiye':0,'Sofra ve ev':1,'Kumaş ve örgü':1,'Günlük aksesuar':2,'Duvar atölyesi':3}[p.group]
 collections[theme].push(id)
}
export const durations=[5,10,20,30]
export const teaching=d=>d.level===3
export const firstSteps=d=>d.level===0||teaching(d)
export function choicesFor(d){
 const list=collections[d.theme].filter(i=>d.tool>1||projects[i].type===d.tool)
 const rank=i=>{
  const p=projects[i]
  const easy=p.level==='Başlangıç'
  const level=d.level===2?(easy?2:0):d.level===1?(p.level==='Kolay'?0:1):easy?0:p.level==='Kolay'?1:2
  if(d.theme===3&&[68,75].includes(i))return firstSteps(d)?1.4:-1
  return (p.sequence?0:3)+level+Math.min(3,p.minutes/(d.minutes*10))
 }
 const sorted=list.sort((a,b)=>rank(a)-rank(b))
 // For either tool, include the best option from each technique.
 const best=[0,1].map(t=>sorted.find(i=>projects[i].type===t)).filter(i=>i!==undefined)
 return [...new Set([sorted[0],...best,...sorted])]
}
export function newDraft(s){
 const old=s.plan
 return {at:old?1:0,level:old?.level??null,theme:old?.theme??null,tool:old?.tool??null,
  minutes:old?.minutes??null,project:old?.project??null,left:s.left,goal:s.goal,answer:null}
}
const fields=['level','theme','tool','minutes','project']
function validChoices(d,num){
 if(!d||d.constructor!==Object)return false
 for(const [i,key] of fields.entries()){
  const value=d[key]
  if(value===null&&i>=num)continue
  if(!Number.isInteger(value))return false
  if(i<3&&(value<0||value>3))return false
  if(i===3&&!durations.includes(value))return false
  if(i===4&&(!Number.isInteger(d.theme)||d.tool===null||d.minutes===null||!choicesFor(d).includes(value)))return false
 }
 return true
}
export function validPlan(s){
 if(s.plan!==undefined&&(!validChoices(s.plan,5)||(s.plan.trialComplete!==undefined&&s.plan.trialComplete!==true)))return false
 const d=s.onboard
 if(d===undefined)return true
 return !s.making&&!s.row.active&&(!s.first.active||!s.first.at)&&Number.isInteger(d?.at)&&d.at>=0&&d.at<=8&&
  validChoices(d,d.at-1)&&typeof d.left==='boolean'&&Number.isInteger(d.goal)&&d.goal>=1&&d.goal<=7&&
  (d.answer===null||d.project!==null&&[0,1,2].includes(d.answer))&&
  (d.trialWon===undefined||d.project!==null&&d.trialWon===true)&&
  (d.trialCount===undefined||d.project!==null&&Number.isInteger(d.trialCount)&&d.trialCount>=0&&d.trialCount<=3-projects[d.project].type&&
   (d.answer===null||d.trialCount<3-projects[d.project].type&&d.answer!==2-projects[d.project].type-d.trialCount))
}
// Older drafts only stored the first answer. A correct one still counts.
export function trialProgress(d){
 const tool=projects[d.project].type,total=3-tool
 const n=d.trialCount??Number(d.answer===total-1)
 return {tool,total,n,target:total-1-n,done:n===total}
}
export function resetTrial(d){
 d.answer=null
 delete d.trialCount
}
export function advanceTrial(d,id){
 if(d?.at!==6||!projects[d.project]||![0,1,2].includes(id))return false
 const {done,n,target,total}=trialProgress(d)
 if(done||id>target&&id<total)return false
 d.trialCount=n+Number(id===target)
 d.answer=id===target?null:id
 if(d.trialCount===total)d.trialWon=true
 return true
}
export function selectOption(d,v){
 const key=fields[d.at-1]
 if(!key||!Number.isInteger(v))return false
 const previous=d[key],next={...d,[key]:v}
 if(v!==previous&&d.at<=4)next.project=null
 if(!validChoices(next,d.at))return false
 Object.assign(d,next)
 if(v!==previous){resetTrial(d);delete d.trialWon}
 return true
}
export const canContinue=d=>d.at===0||d.at>5||d[fields[d.at-1]]!==null
export function applyPlan(s){
 const d=s.onboard
 if(!d||d.at!==8||!validPlan(s))return false
 s.plan=Object.fromEntries(fields.map(key=>[key,d[key]]))
 if(d.trialWon)s.plan.trialComplete=true
 s.left=d.left;s.goal=d.goal;s.track=projects[d.project].type
 delete s.onboard
 return true
}
export function milestones(s,plan=s.plan){
 const i=plan.project,p=projects[i],tool=p.type,w=s.work[i],f=s.first,teach=teaching(plan)
 const knot=f.done.includes(0),cast=f.done.includes(1+tool),row=s.row.won.includes(tool)
 const lines=[]
 const add=(title,hint,act,done,action)=>lines.push({title,hint,act,done:!!done,action:act==='first'?'Derse devam et':action})
 if(firstSteps(plan)){
  add('İlk düğüm',teach?'Yan yana oturun. Uzun ipi bulmasını iste, sonra düğümü bir kez yavaşça göster.':'Kısa ucu ayır, bir halka yap ve içinden ip çek.',
   f.at>0&&f.at<7?'first':'begin',knot,teach?'Birlikte izleyin':'Düğümü öğren')
  add(tool?'Üç zincir':'Üç ilmek',teach?(tool?'Tığdaki halkayı sayma. Alttaki üç V’yi parmağıyla saymasını iste.':'İlk halkayı işaret et. Bir tane sen ekle, sonuncuyu onun eklemesini bekle.'):
   tool?'Tığdaki halkayı saymadan üç V bul.':'İlk düğümü de say. Tek şişte üç halka olsun.',
   f.at>=8&&f.at<16&&f.tool===tool?'first':'basics:'+tool,cast,tool?'Zincir çekmeyi öğren':'İlmek atmayı öğren')
 }
 if(plan.level!==2||plan.tool===3)add('İlk sıra provası',teach?'Önce sen göster. Sonra ekranı ona bırak. Zorlandığı hareketi yavaşlatın.':tool?'İkinci V’yi seç ve iki sık iğne yap.':'Ekrandaki üç ilmeği diğer şişe geçir.','openRow:'+tool,row,'Ekranda dene')
 if(plan.level!==2){
  const skill=tool?(p.lessons.includes(12)?12:p.counts?13:null):p.lessons.includes(3)?3:null
  if(skill!==null){
   const [title,note,tip]={
    3:['Ters örgü','İpi şişlerin arasından öne getir. Düzden terse geçişi dene.','İpin nerede durduğunu sor. Yan yana bir düz ve bir ters ilmek göster.'],
    12:['Yarım trabzan','Bir kez ip dola. Üç halkayı birlikte kapatmayı dene.','Üç halkayı birlikte sayın. Kancayı nasıl çevirdiğini yavaşça göster.'],
    13:['Sık iğne artırma','Aynı boşluğa iki kez batmayı çalış.','İlk sık iğnenin altını işaretle. Aynı yere bir kez daha batmasını iste.']
   }[skill]
   add(title,teach?tip:note,'planLesson:'+skill,s.learned.includes(skill),'Tekniği çalış')
  }
 }
 add(p.name,teach?'Bir sırayı birlikte sayın. Sonraki sırayı kendi başına anlatmasını iste.':p.design+' · '+p.rows+' '+p.unit+' · yaklaşık '+p.time,'start:'+i,w?.ended,w?'Örmeye devam et':'Tarife başla')
 return lines
}
export function planTask(s){
 const d=s.plan,p=projects[d.project]
 const lines=milestones(s)
 const line=s.work[d.project]?lines.at(-1):lines.find(l=>!l.done)
 if(s.work[d.project]?.ended||!line)return {tag:'Planın tamamlandı',title:'Ellerine sağlık!',how:p.name+' hazır. Yeni bir parça seçebilirsin.',button:'Yeni plan oluştur',act:'newPlan',photo:p.photo}
 return {tag:(teaching(d)?'Birlikte öğrenin':'Öğrenme planın')+' · '+d.minutes+' dk',title:line.title,how:line.hint,
  button:line.action,act:line.act,photo:p.photo}
}

// These are pacing suggestions. No timer, automatic row completion or deadline.
export function sessions(p,w,minutes){
 const rows=w?.total??p.rows
 const count=Math.min(rows,Math.ceil(p.minutes/minutes))
 return Array.from({length:count},(_,i)=>{
  const start=1+Math.floor(i*rows/count),end=Math.floor((i+1)*rows/count)
  const done=i===count-1?!!w?.ended:(w?.row??0)>=end
  const label=(start===end?start:start+'–'+end)+'. '+p.unit
  const detail=[i===0?'Başlangıç':'',label,i===count-1?'Bitirme':''].filter(Boolean).join(' · ')
  return {start,end,detail,done}
 })
}
