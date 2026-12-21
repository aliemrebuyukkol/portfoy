import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,blank,restore} from '../dist/model.js'
import {projects} from '../dist/catalog.js'
import {nextTask} from '../dist/path.js'
import {counterScreen,quickLesson} from '../dist/coach.js'
import {foundation,joinRing,setSetup} from '../dist/foundation.js'
import {checkV,setupEdit} from '../dist/setup.js'
import {drawJoin} from '../dist/join.js'

function project(i){
 const s=initial(false)
 s.current=i
 const w=s.work[i]={...blank(i),ready:false}
 return {s,w,p:projects[i],screen:()=>counterScreen(s,false,'','','')}
}
test('148 başlangıç uzunluğu, tarifte yazan sayıyla tutarlı',()=>{
 let sum=0
 for(const [i,p] of projects.entries()){
  if(p.mini)continue
  sum++
  const a=foundation(p,i)
  const text=p.prep.replace('İki zincir','2 zincir')
  assert.match(text,new RegExp('(?:^| )'+a.target+' '+a.unit),p.name)
  if(a.hook)assert.ok(a.entry>=2&&a.entry<=a.target)
  assert.equal(a.ring,a.hook&&/halka yap|ilk zincire kaydır/.test(p.prep))
 }
 assert.equal(sum,148)
})
test('Her tarifte iki elde tüm sayılar görüntülenir, gerçek sıra ve ilmekler değişmez',()=>{
 for(const [i,p] of projects.entries()){
  if(p.mini)continue
  const {s,w,screen}=project(i),a=foundation(p,i),last=a.target+a.offset
  assert.match(screen(),/setupStart/)
  for(const left of [false,true]){
   s.left=left
   for(let v=0;v<=last;v++){
    assert.ok(setSetup(p,i,w,v))
    const html=screen()
    assert.doesNotMatch(html,/undefined|NaN|Infinity|\{[AB]\}/)
    assert.ok(html.includes('data-act="setupDone"')===(v===last))
    assert.equal(html.includes('data-act="setupNext"'),v<last)
    assert.equal(html.includes('data-act="findV:'),a.hook&&v===last)
    assert.equal(html.includes('data-act="showHow:18"'),a.ring&&v===last)
    assert.equal(w.stitches,0)
    assert.equal(w.row,0)
   }
  }
  assert.equal(setSetup(p,i,w,last+1),false)
  assert.equal(w.setup,last)
  delete w.setup
  w.ready=true
  assert.match(screen(),/data-act="plus"/)
  assert.equal(setSetup(p,i,w,0),false)
 }
})
test('Şişte düğüm sayılır, tığda sayılmaz. Ara verince yedek ve ana sayfa sayıyı korur',()=>{
 for(const [i,n] of [[60,1],[63,0]]){
  const {s,p,w,screen}=project(i)
  setSetup(p,i,w,1)
  assert.ok(screen().includes(n+' / '))
  assert.ok(setupEdit(p,i,w).includes('min="'+n+'"'))
  setSetup(p,i,w,7+p.type)
  const recovered=restore(JSON.stringify(s))
  assert.ok(nextTask(recovered).how.includes('7 / '))
  assert.equal(recovered.work[i].setup,7+p.type)
  assert.match(quickLesson(s,p.type?6:1,0,''),/kalan halkayı|en son eklediğin/)
 }
})
test('Geçersiz, satırla çakışan ve mini projeye ait hazırlık kayıtları reddedilir',()=>{
 for(const [i,extra] of [[64,{setup:8}],[64,{setup:-1}],[64,{setup:null}],[64,{setup:2.5}],[64,{setup:1,ready:true}],[64,{setup:1,row:1}],[10,{setup:0,ready:undefined}],[60,{setup:21}]]){
  const {s,w}=project(i)
  Object.assign(w,extra)
  assert.throws(()=>restore(JSON.stringify(s)))
 }
})
test('İlk girişte tığdan doğru V’ye yönlendirir, halka ve spirali ayırt eder',()=>{
 for(const [i,goal] of [[8,3],[47,3],[45,4],[37,5],[30,4],[64,2],[59,2]]){
  const {p,w,s,screen}=project(i),a=foundation(p,i)
  assert.equal(a.entry,goal)
  setSetup(p,i,w,a.target+1)
  assert.match(checkV(a,1),/uzaklaş/)
  assert.match(checkV(a,goal),/Buldun|Evet/)
  if(a.target>goal)assert.match(checkV(a,goal+1),/geri gel/)
  if(p.counts)assert.match(screen(),/halka yapma/)
  if(joinRing(i)){
   for(let k=0;k<3;k++)assert.match(quickLesson(s,18,k,''),/İlmek kaydırma/)
   delete w.setup;w.ready=true
   assert.match(quickLesson(s,i===37?8:7,0,''),/çemberin ortasındaki/)
  }
 }
})
test('Dört ve beş zincirin çizimi iki elde kesintisiz üç hareket üretir',()=>{
 const original=globalThis.Path2D
 let paths=[],balance=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|Infinity|undefined/);paths.push(path)}}
 const c=new Proxy({save:()=>balance++,restore:()=>balance--,createLinearGradient:()=>({addColorStop(){}})},
  {get:(o,k)=>o[k]??((...args)=>{for(const x of args)if(typeof x==='number'){assert.ok(Number.isFinite(x));paths.push(x)}})})
 const frame=(step,t,left,n)=>{
  paths=[]
  drawJoin({width:960,height:561,getContext:()=>c},step,t,left,n)
  assert.equal(balance,0)
  return paths.join()
 }
 try{
  for(const left of [true,false])for(const n of [4,5])for(let step=0;step<3;step++){
   const frames=Array.from({length:21},(_,j)=>frame(step,j/20,left,n))
   assert.ok(new Set(frames).size>=15)
   if(step<2)assert.equal(frames.at(-1),frame(step+1,0,left,n))
  }
 }finally{globalThis.Path2D=original}
})
