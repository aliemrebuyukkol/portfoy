import {tracks} from "../dist/guides.js"
import test from 'node:test'
import assert from 'node:assert/strict'
import {projects,lessons} from '../dist/catalog.js'
import {initial,week,coins,finishLesson,move,finish,furnish,restore,blank,completed,track} from '../dist/model.js'
const load=s=>restore(JSON.stringify(s))
test('Demo ile yeni kullanıcı birbirinden bağımsız',()=>{
 const demo=initial(), fresh=initial(false)
 assert.equal(coins(demo),120)
 assert.equal(coins(fresh),60)
 assert.deepEqual(fresh.work,{})
 assert.equal(demo.work[0].row,8)
})
test('Yerel hafta pazartesi başlar ve yıl sonunu geçer',()=>{
 const w=week(new Date(2027,0,3))
 assert.equal(w[0],'2026-12-28')
 assert.equal(w[6],'2027-01-03')
})
test('Aynı gün bir kez sayılır',()=>{
 const s=initial(false)
 track(s);track(s)
 assert.equal(s.days.length,1)
})
test('Ders tekrarı puan üretmez, adımlar temizlenir',()=>{
 const s=initial(false)
 s.lessonSteps[4]=2
 for(let n=0;n<lessons.length;n++){
  assert.equal(finishLesson(s,n),30)
  assert.equal(finishLesson(s,n),0)
 }
 assert.deepEqual(s.lessonSteps,{})
 assert.equal(coins(s),60+lessons.length*30)
})
test('Sayaç sınırları, tamamlama ve tek seferlik puan',()=>{
 const s=initial(),w=s.work[0]
 assert.equal(finish(s,0),0)
 move(w,-20);assert.equal(w.row,0)
 move(w,2.5);assert.equal(w.row,0)
 move(w,50);assert.equal(w.row,w.total)
 assert.equal(finish(s,0),100)
 move(w,0);assert.equal(w.row,20)
 assert.equal(finish(s,0),0)
 assert.equal(completed(s),1)
 assert.equal(coins(s),220)
})
test('İlmek ve notlar geri gelir, sıra değişikliği ilmeği sıfırlar',()=>{
 const s=initial(),w=s.work[0]
 w.stitches=7;w.note='2,5 mm';w.mark=4
 s.work[1]=blank(1)
 assert.deepEqual(load(s),s)
 move(w,9);assert.equal(w.stitches,0)
 assert.equal(s.work[1].row,0)
})
test('Dekora bir kez ödeme yapılır, yetersiz bakiye korunur',()=>{
 const s=initial()
 assert.equal(furnish(s,2),false)
 assert.equal(furnish(s,0),true)
 assert.equal(coins(s),40)
 furnish(s,0);assert.deepEqual(s.placed,[])
 furnish(s,0);assert.deepEqual(s.placed,[0])
 assert.equal(coins(load(s)),40)
})
test('Bozuk ve tutarsız yedekleri reddet',()=>{
 assert.throws(()=>restore('wrong'))
 for(const delta of [{learned:[1,1]},{owned:[2]},{goal:0},{goal:null},{placed:[0]},{saved:[-1]},{work:{0:{...blank(0),stitches:11}}},{work:{1:{...blank(1),ended:true}}},{work:{2:{...blank(2),row:80}}}]){
  assert.throws(()=>load({...initial(),...delta}))
 }
})
test('Tüm tariflerde her sıranın yönergesi ve geçerli ders var',()=>{
 for(const p of projects){
  for(let row=1;row<=p.rows;row++) assert.ok(p.work(row).length>10)
  assert.ok(p.lessons.every(i=>lessons[i]&&tracks[p.type].includes(i)))
 }
 for(const l of lessons)assert.ok(l.answers[l.correct])
 assert.match(projects[4].work(28),/3 zincir/)
})
