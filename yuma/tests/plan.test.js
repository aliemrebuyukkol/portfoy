import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {initial,blank,coins,restore} from '../dist/model.js'
import {projects} from '../dist/catalog.js'
import {nextTask,landing} from '../dist/path.js'
import {onboarding,planView} from '../dist/onboarding.js'
import {rowPage,endAt} from '../dist/row.js'
import {firstPage} from '../dist/first.js'
import {nextStitch} from '../dist/sequence.js'
import {newDraft,validPlan,choicesFor,durations,canContinue,selectOption,applyPlan,milestones,sessions,planTask} from '../dist/plan.js'

const recover=s=>restore(JSON.stringify(s))
function create(level=0,theme=0,tool=1,minutes=10){
 const s=initial(false),d=s.onboard=newDraft(s)
 d.at++
 for(const n of [level,theme,tool,minutes]){
  assert.ok(selectOption(d,n))
  assert.ok(canContinue(d))
  d.at++
 }
 return s
}
function complete(s,id=choicesFor(s.onboard)[0]){
 assert.ok(selectOption(s.onboard,id))
 s.onboard.at=8
 assert.ok(applyPlan(s))
 return s
}
test('256 tercih birleşiminin her biri araçla eşleşen dört farklı hedef verir',()=>{
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(const min of durations){
  const s=create(a,b,c,min),d=s.onboard,ids=choicesFor(d).slice(0,4)
  assert.equal(new Set(ids).size,4)
  if(c<2)assert.ok(ids.every(i=>projects[i].type===c))
  else assert.deepEqual(new Set(ids.map(i=>projects[i].type)),new Set([0,1]))
  for(const i of ids){
   assert.ok(selectOption(d,i))
   for(d.at of [5,6,7,8]){
    assert.doesNotMatch(onboarding(s),/undefined|NaN|Infinity|\{[AB]\}/)
    assert.ok(validPlan(s))
   }
   d.at=5
  }
 }
})
test('Kısmi planın her adımı aynı profilde açılır, ödeme veya puan üretmez',()=>{
 const s=initial(false),original=coins(s)
 const d=s.onboard=newDraft(s)
 assert.match(onboarding(s),/Planımı oluştur/)
 d.at=1
 for(const v of [0,3,3,10,75]){
  assert.equal(canContinue(d),false)
  assert.deepEqual(recover(s).onboard,d)
  assert.ok(selectOption(d,v))
  assert.deepEqual(recover(s).onboard,d)
  d.at++
 }
 d.left=true;d.answer=2
 assert.match(onboarding(s),/en yakın V/)
 d.answer=1
 assert.match(onboarding(s),/Buldun/)
 d.at=7;d.goal=3
 assert.match(onboarding(s),/30 dakika/)
 d.at=8
 assert.match(onboarding(s),/9 oturum/)
 assert.ok(applyPlan(s))
 assert.equal(s.goal,3);assert.equal(s.track,1);assert.equal(s.left,true)
 assert.equal(coins(s),original);assert.deepEqual(s.days,[])
 assert.deepEqual(recover(s),s);assert.equal(s.onboard,undefined)
 assert.equal(applyPlan(s),false)
})
test('Dört düzeyin ders yolları, öğretmen notları ve malzeme olmadan prova',()=>{
 for(const level of [0,1,2,3]){
  const s=complete(create(level),74)
  assert.equal(milestones(s).length,[4,2,1,4][level])
  assert.equal(planTask(s).act,['begin','openRow:1','start:74','begin'][level])
  if(level===3)assert.match(planView(s),/Yan yana oturun/)
 }
 const s=complete(create(2,3,3),68)
 assert.equal(planTask(s).act,'openRow:0')
 assert.match(planView(s),/Hazır olunca/)
})
test('Düğüm, ilmek ve sıra ilerledikçe seçilmiş tarife geçilir',()=>{
 const s=complete(create(0,3,0),68)
 assert.equal(nextTask(s).act,'begin')
 s.first.at=3
 assert.equal(nextTask(s).act,'first')
 s.first.done=[0];s.first.at=7
 assert.match(firstPage(s,0,''),/Sütlü Kare Tavşan/)
 assert.equal(nextTask(s).act,'basics:0')
 s.first.at=16;s.first.done.push(1)
 assert.equal(nextTask(s).act,'openRow:0')
 s.row.won=[0];s.row.at[0]=endAt(0)
 assert.match(rowPage(s,'',0),/start:68/)
 assert.equal(nextTask(s).act,'start:68')
 s.work[68]={...blank(68),row:10}
 assert.match(landing(s,()=>''),/11. sıra/)
 s.work[68].row=s.work[68].total;s.work[68].ended=true
 assert.equal(nextTask(s).act,'newPlan')
 assert.match(planView(s),/Bu parçayı bitirdin/)
})
test('Geri dönüp araç değiştirmek yalnızca uyumsuz taslak hedefini kaldırır',()=>{
 const s=complete(create(),74)
 s.work[74]={...blank(74),row:2,note:'Mavi ip'}
 const copy=structuredClone(s)
 const d=s.onboard=newDraft(s)
 d.at=3;d.answer=1
 assert.ok(selectOption(d,0))
 assert.equal(d.project,null)
 assert.equal(d.answer,null)
 d.at=5
 assert.ok(!selectOption(d,74))
 assert.ok(selectOption(d,71))
 delete s.onboard
 assert.deepEqual(recover(s),copy)
})
test('Eski yedekler geçerli, yarım ve uyumsuz kayıtlar reddedilir',()=>{
 const old=initial()
 assert.deepEqual(recover(old),old)
 const s=create()
 for(const bad of [{at:9},{at:6},{minutes:8},{goal:0},{left:1},{level:8},{at:7,project:68},{answer:0},{theme:'0'},{goal:7.5},{tool:null}]){
  assert.throws(()=>recover({...s,onboard:{...s.onboard,...bad}}))
 }
 complete(s,74)
 for(const project of [78,1,-1,'74',null])assert.throws(()=>recover({...s,plan:{...s.plan,project}}))
})
test('Oturumlar boşluk ve tekrar olmadan tüm sıraları kapsar, bitirmeyi bekler',()=>{
 for(const p of projects.slice(66))for(const minutes of durations){
  const n=sessions(p,null,minutes)
  assert.equal(n[0].start,1);assert.equal(n.at(-1).end,p.rows)
  n.forEach((item,i)=>{
   assert.ok(item.end>=item.start)
   if(i)assert.equal(item.start,n[i-1].end+1)
  })
  assert.equal(sessions(p,{row:p.rows,total:p.rows},minutes).at(-1).done,false)
  assert.ok(sessions(p,{row:p.rows,total:p.rows,ended:true},minutes).every(l=>l.done))
  assert.equal(sessions(p,{row:0,total:2},minutes).at(-1).end,2)
 }
})
test('Hediye atölyesinin her tarifinde görsel, ölçü, sıra kontrolü ve bitirme var',()=>{
 const gifts=projects.filter(x=>x.group==='Hediye atölyesi')
 assert.equal(gifts.length,12)
 for(const p of gifts){
  assert.ok(existsSync(new URL('../dist/assets/'+p.photo+'.webp',import.meta.url)))
  assert.ok(p.measure&&p.finishSteps.length>=3&&p.sequence&&p.tools)
  for(const [n,text] of Object.entries(p.checks)){
   assert.ok(Number(n)>0&&Number(n)<p.rows)
   assert.ok(p.work(+n).includes(text))
   assert.ok(nextStitch(p,projects.indexOf(p),{row:+n-1,stitches:p.count}).tip.includes(text))
  }
 }
})
test('Seçilen tarifin ek tekniği, prova ile proje arasına girer',()=>{
 for(const [theme,tool,id,lesson] of [[0,0,66,3],[2,1,76,12],[3,1,58,13]]){
  const s=complete(create(1,theme,tool),id)
  s.row.tool=tool;s.row.won=[tool];s.row.at[tool]=endAt(tool)
  assert.equal(nextTask(s).act,'planLesson:'+lesson)
  assert.ok(rowPage(s,'',0).includes('planLesson:'+lesson))
  s.learned.push(lesson)
  assert.equal(nextTask(s).act,'start:'+id)
 }
})
