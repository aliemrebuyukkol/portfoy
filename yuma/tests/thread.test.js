import test from 'node:test'
import assert from 'node:assert/strict'
import {projects,stitchGoal,lessons} from '../dist/catalog.js'
import {nextStitch} from '../dist/sequence.js'
import {windowAt,threadCard,setCount,countHint,usingThread} from '../dist/thread.js'
import {move,blank,initial,restore} from '../dist/model.js'
import {quickLesson,counterScreen} from '../dist/coach.js'
import {shortMoves} from '../dist/changes.js'
import {nextTask} from '../dist/path.js'
const setup=i=>{
 const s=initial(false)
 s.current=i
 const w=s.work[i]={...blank(i),byOne:true,ready:true}
 return {s,w,p:projects[i]}
}
test('126 tarifte her sıra hedefe ulaşıyor, harcanan taban ilmekleri ve hareketler tutarlı',()=>{
 const items=projects.flatMap((p,i)=>p.sequence?[i]:[])
 assert.equal(items.length,126)
 for(const i of items){
  const {p,w,s}=setup(i)
  let previous=p.count
  for(let n=1;n<=p.rows;n++){
   move(w,n-1)
   const order=p.sequence(n)
   assert.equal(order.length,stitchGoal(p,w),p.name)
   // An increase works into the same base twice. Each chain in the buttonhole replaces one skipped stitch.
   const used=order.length+order.split('B').length-order.split('A').length
   if(!p.type||n!==1&&!(i===33&&(n-1)%12===0))assert.equal(used,previous,p.name+' '+n)
   previous=order.length
   assert.doesNotMatch(counterScreen(s,false,'','',''),/undefined|NaN/)
   for(let k=0;k<order.length;k++){
    w.stitches=k
    const a=nextStitch(p,i,w)
    assert.ok(!a.done&&a.title&&a.tip&&lessons[a.lesson])
    const r=windowAt(a,false),l=windowAt(a,true)
    assert.ok(r.includes(k)&&r.length<=5&&r.every(x=>x>=0&&x<order.length))
    assert.deepEqual(r.reverse(),l)
   }
   w.stitches=order.length
   assert.match(threadCard(s,''),/data-act="plus"/)
  }
 }
})
test('Sıra geçişi, artırma ve eksiltme, ikinci parçaya başlama, renk ve düğme deliği',()=>{
 const at=(i,n,k)=>nextStitch(projects[i],i,{...blank(i),row:n-1,stitches:k})
 assert.match(at(60,1,1).tip,/öne getir/)
 assert.match(at(60,2,0).tip,/çevir/)
 assert.equal(at(60,2,0).lesson,3)
 assert.equal(at(62,2,0).lesson,2)
 assert.equal(at(9,4,1).lesson,13)
 assert.equal(at(7,60,0).lesson,11)
 assert.equal(at(14,67,0).lesson,11)
 assert.match(at(15,45,0).tip,/İkinci parça/)
 assert.match(at(20,73,0).tip,/56/)
 assert.match(at(33,13,0).tip,/Önceki flamayı/)
 assert.match(at(5,2,23).tip,/yeşil/)
 assert.match(at(5,4,23).tip,/krem/)
 assert.doesNotMatch(at(5,24,23).tip,/yeni renk/i)
 assert.equal(at(4,28,9).lesson,6)
 assert.match(at(4,28,12).tip,/atla/)
 assert.match(at(4,29,11).tip,/3 \/ 3/)
 assert.equal(at(40,1,1).lesson,8)
 assert.equal(at(41,1,1).lesson,12)
})
test('Sayım düzeltme sınırları, yardımda kaldığın yer, görünüm tercihi ve eski yedek',()=>{
 const {s,w,p}=setup(60)
 assert.ok(usingThread(p,w))
 assert.ok(setCount(p,w,5))
 assert.match(countHint(p,w,5),/Ters ör/)
 assert.match(countHint(p,w,21),/1 fazla/)
 for(const n of [-1,21,5.3,NaN])assert.equal(setCount(p,w,n),false)
 assert.equal(w.stitches,5)
 assert.match(nextTask(s).how,/5 \/ 20/)
 assert.deepEqual(restore(JSON.stringify(s)).work[60],w)
 w.byOne=false
 assert.ok(!usingThread(p,w))
 assert.equal(restore(JSON.stringify(s)).work[60].stitches,5)
 w.byOne='true'
 assert.throws(()=>restore(JSON.stringify(s)))
 delete w.byOne
 assert.equal(restore(JSON.stringify(s)).work[60].stitches,5)
 move(w,1)
 assert.equal(w.stitches,0)
 move(w,w.total)
 assert.ok(!setCount(p,w,1))
})
test('Özel gösterimler ve alıştırma zincirine dönmeden ilerleyen karma teknikler',()=>{
 for(const [i,row,k,id] of [[5,1,23,17],[60,1,0,15],[63,1,0,15],[60,33,0,16],[40,0,1,8],[41,4,1,12],[4,27,10,6],[9,1,1,13]]){
  const {s,w}=setup(i)
  w.row=row;w.stitches=k
  for(const left of [false,true]){
   s.left=left
   const lesson=quickLesson(s,id,0,'')
   assert.doesNotMatch(lesson,/NaN|undefined|\{A\}|\{B\}|Alıştırma zincirinde/)
   if(id>=15)assert.match(lesson,/Örgüme dön/)
  }
 }
})
test('Üç kısa gösterimde hem sol hem sağ elde geçerli ve değişken hareket',()=>{
 const previous=globalThis.Path2D
 let paths=[],depth=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|Infinity|undefined/);paths.push(path)}}
 const gradient=()=>({addColorStop(){}})
 const c={globalAlpha:1,save:()=>depth++,restore:()=>depth--,createLinearGradient:gradient,createRadialGradient:gradient}
 for(const method of ['setTransform','translate','scale','rotate','clearRect','fill','stroke','setLineDash','clip','beginPath','arc','ellipse','roundRect','rect']){
  c[method]=(...args)=>args.forEach(n=>{if(typeof n==='number'){assert.ok(Number.isFinite(n));paths.push(n)}})
 }
 const canvas={width:960,height:560,getContext:()=>c}
 try{
  for(const m of Object.values(shortMoves))for(const left of [false,true])for(const type of [0,1]){
   const frames=new Set()
   for(const t of [0,.25,.5,.75,1]){
    paths=[]
    m.draw(canvas,t,left,type)
    frames.add(paths.join())
    assert.equal(depth,0)
   }
   assert.ok(frames.size>=3)
  }
 }finally{globalThis.Path2D=previous}
})

test('Çizgili el bezinde son çekiş ve yeni sıranın rengi eşleşir',()=>{
 const {p,w,s}=setup(5)
 for(let n=2;n<24;n+=2){
  w.row=n-1
  w.stitches=p.count-1
  const color=n%4?'yeşil':'krem'
  assert.ok(quickLesson(s,17,0,'').includes(color+' ipi yakala'))
  assert.ok(nextStitch(p,5,w).tip.includes(color+' iple'))
  assert.ok(p.work(n+1).toLocaleLowerCase('tr').includes(color+' iple'))
 }
})
