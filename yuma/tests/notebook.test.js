import test from 'node:test'
import assert from 'node:assert/strict'
import {manualPattern,repeatSummary,currentStep,setCue,resumeIndex,projectPage} from '../dist/notebook.js'
import {validNotebook} from '../dist/tailor.js'
import {restore,initial} from '../dist/model.js'

const sample=()=>manualPattern(new Map([['title','Berenin lastiği'],['target','7'],['lines','Düz ör.\r\n\n  Ters ör.  ']]))
test('Desen tam ve yarım tekrarları doğru sırada gösterir',()=>{
 const p=sample()
 assert.equal(repeatSummary(p),'2 sıralık desen · 3 tam tekrar + 1 sıra')
 for(let i=0;i<p.total;i++){
  const step=currentStep({...p,row:i})
  assert.equal(step.text,p.lines[i%2])
  assert.equal(step.next,i===6?'':p.lines[(i+1)%2])
 }
 assert.ok(currentStep({...p,row:7}).done)
 assert.match(currentStep({...p,lines:[],row:5}).text,/6\. sırayı/)
})
test('Notlar sıralanır, mevcut not yanlışlıkla ezilmez ve geri alındığında yeniden görünür',()=>{
 const p=sample()
 assert.equal(setCue(p,4,'İp değiştir'), '')
 assert.equal(setCue(p,2,'Düğme'), '')
 assert.ok(setCue(p,2,'Farklı'))
 assert.equal(setCue(p,2,'İlik',2),'')
 assert.deepEqual(p.cues.map(c=>c.at),[2,4])
 assert.ok(setCue(p,8,'Uzun'))
 for(const row of [1,2,1]){
  const html=projectPage({...p,row},0,'',false)
  assert.equal(html.includes('class="cueNow"'),row===1)
 }
})
test('Yedek ve eski veri sınırları, HTML kaçışları',()=>{
 const p={...sample(),title:'<b>',lines:['<div>'],note:'</textarea>'}
 setCue(p,1,'<script>')
 assert.doesNotMatch(projectPage(p,0,'',false),/<script>|<b><\/h1>|<p><div>/)
 const s={...initial(false),notebook:[p]}
 assert.deepEqual(restore(JSON.stringify(s)),s)
 for(const patch of [{total:0},{total:10000},{row:8},{lines:Array(49).fill('x')},{lines:[' ']},{cues:[null]},{cues:[...p.cues,...p.cues]},{recent:1},{kind:'unknown'}]){
  assert.equal(validNotebook([{...p,...patch}]),false)
 }
})
test('Son açık proje seçilir, bitmişse sıradaki aktif projeye geçilir',()=>{
 const list=[sample(),{...sample(),recent:true}]
 assert.equal(resumeIndex(list),1)
 list[1].row=7
 assert.equal(resumeIndex(list),0)
 list[0].row=7
 assert.equal(resumeIndex(list),-1)
})
