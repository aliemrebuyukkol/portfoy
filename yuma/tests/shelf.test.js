import {test} from 'node:test'
import assert from 'node:assert/strict'
import {projects,lessons,stitchGoal} from '../dist/catalog.js'
import {initial,blank,restore,move,coins,finish} from '../dist/model.js'
import {patterns,attempt,rehearsal} from '../dist/rehearsal.js'
import {results,choices,groups,levels,target,lessonFor,browseRow,controls,previewRows,practiceLink} from '../dist/shelf.js'

const search=(q='',options={},state=initial(false),section='all')=>results(state,section,q,{...choices(),...options})

test('150 farklı ürün, 104 farklı desen ve 18 kategori',()=>{
 assert.equal(projects.length,150)
 assert.equal(new Set(projects.map(p=>p.name)).size,150)
 assert.equal(new Set(projects.map(p=>p.photo)).size,150)
 assert.equal(new Set(patterns.map(p=>p.rows.join('/'))).size,104)
 for(const type of [0,1]){
  assert.equal(projects.filter(p=>p.type===type).length,75)
  assert.equal(patterns.filter(p=>p.type===type).length,52)
 }
 assert.equal(groups.length,18)
 assert.equal(new Set(search()).size,150)
 for(const p of projects){
  assert.ok(levels.includes(p.level)&&p.group&&p.design&&p.minutes>0,p.name)
  assert.ok(['sıra','tur','adım'].includes(p.unit))
  if(p.sample!=null){
   assert.equal(patterns[p.sample].type,p.type)
   assert.match(practiceLink(p),/trySample/)
  }
  if(p.gauge)assert.ok(p.gauge.length===2&&p.gauge.every(x=>x>0))
 }
})
test('Tarif araması Türkçe harfleri, kategori ile ürün adını ayırır',()=>{
 assert.deepEqual(search('ŞİŞ BERE'),[14])
 assert.deepEqual(search(' sis   Bere  '),[14])
 assert.deepEqual(search('tığ çanta'),search('tig canta'))
 assert.equal(search('tig canta').length,4)
 assert.deepEqual(search('haraso'),search('haroşa'))
 assert.ok(search('pirinc').includes(12))
 assert.deepEqual(search('pr0je-999'),[])
 assert.deepEqual(search('papatya',{type:'0'}),[61])
})
test('Ünsüzü değişen ürünler eksiz isimleriyle de bulunur',()=>{
 for(const [term,id] of [['çilek',58],['cilek',58],['kabak',54],['armut',59],['bant',1],['yaprak',35],['ayrac',6],['altlık',0]])assert.ok(search(term).includes(id),term)
})
test('Birleşik filtreler, süre ve zorluk sıralaması',()=>{
 const filtered=search('',{type:'1',level:'Orta',group:'Motif',time:'30',order:'time'})
 assert.equal(filtered.length,4)
 assert.deepEqual(filtered.map(i=>projects[i].minutes),[20,20,25,30])
 for(const group of groups)assert.ok(search('',{group}).length>0)
 const ordered=search('',{order:'level'}).map(i=>levels.indexOf(projects[i].level))
 assert.deepEqual(ordered,[...ordered].sort((a,b)=>a-b))
 assert.equal(controls(choices()).match(/<select/g).length,5)
})
test('Kaydedilen, devam eden ve bitmiş proje görünümleri birbirinden bağımsız',()=>{
 const s=initial(false)
 s.saved=[14,38]
 s.work[38]=blank(38)
 assert.deepEqual(search('',{},s,'ongoing'),[38])
 assert.deepEqual(search('bere',{},s,'favorites'),[14])
 move(s.work[38],2);finish(s,38)
 assert.deepEqual(search('',{},s,'ongoing'),[])
 assert.deepEqual(search('',{},s,'done'),[38])
 assert.equal(search('',{},s,'favorites').length,2)
})
test('Her tarifin tüm hedefleri, adım metinleri ve ders bağlantıları geçerli',()=>{
 for(const [i,p] of projects.entries()){
  assert.doesNotMatch(previewRows(p,p.rows),/NaN|undefined/)
  for(let n=1;n<=p.rows;n++){
   const count=stitchGoal(p,{...blank(i),row:n-1})
   assert.ok(Number.isSafeInteger(count)&&count>=1)
   assert.ok(target(p,n).startsWith(count+' '))
   assert.doesNotMatch(browseRow(p,n),/NaN|undefined| 0 kez| -\d+/)
   const lesson=lessonFor(p,n)
   assert.ok(lessons[lesson],p.name)
  }
 }
})
test('Geçişler ve sayılan birimler ürüne göre değişiyor',()=>{
 const counts=(id,rows)=>rows.map(n=>target(projects[id],n))
 assert.deepEqual(counts(14,[66,67,68,69,70]),['88 ilmek','44 ilmek','44 ilmek','22 ilmek','22 ilmek'])
 assert.deepEqual(counts(19,[32,33,34]),['16 ilmek','10 ilmek','16 ilmek'])
 assert.deepEqual(counts(31,[7,8,9,18]),['42 ilmek','48 ilmek','48 ilmek','48 ilmek'])
 assert.deepEqual(counts(33,[12,13,24,25]),['13 ilmek','2 ilmek','13 ilmek','2 ilmek'])
 assert.deepEqual(counts(34,[1,2]),['10 sık iğne','5 yaprak'])
 assert.deepEqual(counts(43,[1,42]),['14 kemer','14 kemer'])
 assert.deepEqual(counts(45,[1,2,34]),['3 ilmek','5 ilmek','69 ilmek'])
 assert.match(projects[15].work(45),/İkinci parça/)
 assert.match(projects[20].work(73),/İkinci parça/)
})
test('Eski profilin sekiz desenindeki puanlar, favoriler ve kısmi ilerleme korunur',()=>{
 const old=initial(false)
 old.drills=old.drills.slice(0,8)
 old.saved=[0,10]
 old.work[1]=blank(1)
 old.work[1].row=3
 for(const k of patterns[0].order)attempt(old,0,k)
 attempt(old,7,patterns[7].order[0])
 const s=restore(JSON.stringify(old))
 assert.deepEqual(s.drills.slice(0,8),old.drills)
 assert.deepEqual(s.drills.slice(8),Array(patterns.length-8).fill(0))
 assert.deepEqual(s.work,old.work)
 assert.deepEqual(s.saved,old.saved)
 assert.equal(coins(s),coins(old))
 assert.throws(()=>restore(JSON.stringify({...old,mastered:[8]})))
})
test('Sekiz ilmekli örnekte dönüş, tarife geri dönme ve iki el',()=>{
 const s=initial(false)
 const id=9
 for(const k of patterns[id].rows[0])attempt(s,id,k)
 const right=rehearsal(s,id,'',false,14)
 assert.match(right,/2. sıra · 1. ilmek · Soldan sağa/)
 assert.match(right,/backRecipe:14/)
 s.left=true
 assert.match(rehearsal(s,id,''),/2. sıra · 1. ilmek · Sağdan sola/)
})
test('Eklenen projelerde son adımı yedekleme ve tek ödül',()=>{
 const s=initial(false)
 for(let i=12;i<projects.length;i++){
  const w=s.work[i]=blank(i)
  const before=coins(s)
  move(w,w.total-1)
  w.stitches=stitchGoal(projects[i],w)
  assert.deepEqual(restore(JSON.stringify(s)).work[i],w)
  assert.equal(finish(s,i),0)
  move(w,w.total)
  assert.equal(finish(s,i),100)
  assert.equal(finish(s,i),0)
  assert.equal(coins(restore(JSON.stringify(s))),before+100)
 }
})

test('Tek tek filtresi ve arama aynı 126 anlatımı gösterir',()=>{
 const all=search('',{guided:true})
 assert.equal(all.length,126)
 assert.deepEqual(search('tek   tek'),all)
 assert.deepEqual(search('İLMEK İLMEK'),all)
 assert.deepEqual(search('tek tek ör tığ'),all.filter(i=>projects[i].type))
 assert.deepEqual(search('kartlik',{guided:true}),[60])
 assert.deepEqual(search('çilek',{guided:true}),[])
})
