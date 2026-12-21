import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,blank,move,restore} from '../dist/model.js'
import {projects} from '../dist/catalog.js'
import {plan} from '../dist/garden.js'
import {drawDecrease} from '../dist/decrease.js'
import {nextTask,roadmap} from '../dist/path.js'
import {counterScreen,spiralStep,quickLesson,endings} from '../dist/coach.js'

test('Ana sayfa ilk dersten son adıma kadar tek başlangıç önerir',()=>{
 const s=initial(false)
 assert.equal(nextTask(s).act,'begin')
 assert.equal(roadmap(s).match(/class="pathStep/g).length,4)
 for(let n=1;n<16;n++){s.first.at=n;assert.equal(nextTask(s).act,'first')}
 s.first.at=16
 assert.equal(nextTask(s).act,'openRow:0')
 s.row.won.push(0)
 assert.equal(nextTask(s).act,'start:10')
 s.work[48]=blank(48)
 assert.equal(nextTask(s).act,'start:48')
})
test('Her spiralde tüm girişler bir kez kullanılır, tam sayıda ilmek üretilir',()=>{
 for(const p of projects.filter(x=>x.counts)){
  assert.equal(p.counts.at(-1),6)
  assert.equal(p.counts[p.fill-1],12)
  for(let row=0;row<p.rows;row++){
   const {previous,mode,repeats,singles,output,count}=plan(p.counts,row+1)
   assert.ok(Number.isInteger(singles)&&singles>=0&&Number.isInteger(output))
   assert.equal(output*repeats,count)
   assert.equal((singles+({inc:1,dec:2,even:0,ring:0})[mode])*repeats,previous)
   let plus=0,minus=0
   for(let stitches=0;stitches<count;stitches++){
    const a=spiralStep(p,{row,stitches})
    if(a.title.includes('daha yap'))plus++
    if(a.title.includes('birlikte kapat'))minus++
   }
   if(row)assert.equal(previous+plus-minus,count)
   assert.match(spiralStep(p,{row,stitches:count}).title,/Tur tamam/)
  }
 }
})
test('148 sayaçlı tarifin hazırlık, her sıra, bitirme ve tamamlanma ekranları',()=>{
 const s=initial(false)
 for(const [i,p] of projects.entries()){
  if(p.mini)continue
  s.current=i
  const w=s.work[i]={...blank(i),ready:false}
  const screen=()=>{
   const html=counterScreen(s,false,'','','')
   assert.doesNotMatch(html,/undefined|NaN|\{A\}|\{B\}/,p.name)
   return html
  }
  assert.match(screen(),/Hazırım/)
  w.ready=true
  for(let n=0;n<w.total;n++){move(w,n);assert.match(screen(),/data-act="plus"/)}
  move(w,w.total)
  for(const [k,line] of endings(p).entries()){
   w.finishAt=k
   assert.ok(line&&screen().includes(line))
  }
  assert.match(screen(),/Projeyi bitir/)
  w.ended=true
  assert.match(screen(),/Ellerine sağlık/)
 }
})
test('Yedek, hazırlık ve bitirme sınırlarını denetler ve eski kayıtları açar',()=>{
 const s=initial(false),w=s.work[58]=blank(58)
 const read=()=>restore(JSON.stringify(s))
 move(w,1)
 assert.equal(read().work[58].row,1)
 w.ready=false
 assert.throws(read)
 w.ready=true
 move(w,w.total)
 w.finishAt=endings(projects[58]).length
 assert.throws(read)
 w.finishAt--
 assert.equal(read().work[58].finishAt,w.finishAt)
 move(w,2)
 assert.equal(w.finishAt,undefined)
})
test('İki el için her kısa dersin üç hareketi ve zincirden tura geçiş',()=>{
 const s=initial(false)
 s.current=58
 const w=s.work[58]=blank(58)
 for(s.left of [true,false]){
  for(let id=0;id<15;id++)for(let k=0;k<3;k++)assert.doesNotMatch(quickLesson(s,id,k,''),/undefined|NaN|\{A\}|\{B\}/)
 }
 assert.match(quickLesson(s,7,0,''),/Ortayı bul/)
 move(w,1)
 assert.match(quickLesson(s,7,0,''),/V’nin altına gir/)
})
test('Eksiltme animasyonunda her iki el için üç hareket de değişir',()=>{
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
  for(const left of [false,true])for(let k=0;k<3;k++){
   const frames=new Set()
   for(const t of [0,.25,.5,.75,1]){
    paths=[]
    drawDecrease(canvas,k,t,left)
    frames.add(paths.join())
    assert.equal(depth,0)
   }
   assert.ok(frames.size>=3)
  }
 }finally{globalThis.Path2D=previous}
})
