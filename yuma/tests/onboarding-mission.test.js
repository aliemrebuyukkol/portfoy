import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,coins,restore} from '../dist/model.js'
import {newDraft,selectOption,advanceTrial,trialProgress,resetTrial,applyPlan,validPlan} from '../dist/plan.js'
import {onboarding,planView} from '../dist/onboarding.js'
import {reel,updateRhythm} from '../dist/films.js'

function mission(tool,left=false){
 const s=initial(false)
 const d=s.onboard=newDraft(s)
 d.left=left
 d.at=1
 for(const v of [0,0,tool,10,tool?74:71]){
  assert.ok(selectOption(d,v))
  d.at++
 }
 return s
}
const resume=s=>restore(JSON.stringify(s))
test('İki elde de doğru ilmekler tek tek sayılır, yanlış seçim ilerletmez',()=>{
 for(const tool of [0,1])for(const left of [false,true]){
  const s=mission(tool,left),d=s.onboard,points=coins(s)
  const total=3-tool
  assert.match(onboarding(s),/Provayı atla/)
  assert.ok(advanceTrial(d,tool?2:0))
  assert.equal(trialProgress(d).n,0)
  assert.match(onboarding(s),/retryHere/)
  for(let k=total-1;k>=0;k--){
   assert.equal(trialProgress(d).target,k)
   assert.ok(advanceTrial(d,k))
   assert.equal(advanceTrial(d,k),false)
   assert.deepEqual(resume(s),s)
   assert.equal(trialProgress(d).n,total-k)
  }
  assert.match(onboarding(s),/Pati’nin rozetini kazandın/)
  assert.doesNotMatch(onboarding(s),/obAnswer:/)
  resetTrial(d)
  assert.equal(trialProgress(d).n,0)
  d.at=8
  assert.match(onboarding(s),/Pati’nin rozeti/)
  assert.ok(applyPlan(s))
  assert.match(planView(resume(s)),/Pati’nin rozeti/)
  assert.equal(coins(s),points)
  assert.deepEqual(s.days,[])
  assert.deepEqual(s.row.won,[])
 }
})
test('Eski doğru yanıt korunur, araç değişince uyumsuz prova silinir',()=>{
 const s=mission(1),d=s.onboard
 d.answer=1
 assert.equal(trialProgress(resume(s).onboard).n,1)
 assert.ok(advanceTrial(d,0))
 d.at=3
 assert.equal(selectOption(d,9),false)
 assert.ok(d.trialWon)
 assert.ok(selectOption(d,0))
 assert.equal(d.trialCount,undefined)
 assert.equal(d.trialWon,undefined)
 assert.deepEqual(resume(s),s)
})
test('Geçersiz prova kaydı reddedilir, atlanan prova rozet vermez',()=>{
 const s=mission(1),d=s.onboard
 for(const trialCount of [-1,.5,3,'1',null]){
  assert.equal(validPlan({...s,onboard:{...d,trialCount}}),false)
 }
 d.at=8
 assert.ok(applyPlan(s))
 assert.doesNotMatch(planView(s),/Pati’nin rozeti/)
})
test('Haftalık tahmin hedefe göre güncellenir, ödeme videosu giriş sekmelerinde görünmez',()=>{
 const s=mission(1)
 s.onboard.at=7
 assert.match(onboarding(s),/oturum · yaklaşık/)
 const output={}
 const cadence={dataset:{sessions:'9'},querySelector:()=>output}
 const week={querySelectorAll:()=>[],querySelector:()=>({})}
 const root={querySelector:key=>key==='.obCadence'?cadence:week}
 updateRhythm(root,{goal:3,minutes:10},2)
 assert.equal(output.textContent,'9 oturum · yaklaşık 3 hafta')
 assert.match(reel(3),/film-bloom.mp4/)
 assert.doesNotMatch(reel(0,true),/film:3/)
})
