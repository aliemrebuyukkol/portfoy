import test from 'node:test'
import assert from 'node:assert/strict'
import {newRow,moveRow,rowStep,validRow,endAt,rowPage} from '../dist/row.js'
import {initial,coins,restore} from '../dist/model.js'
import {drawMove,drawBoard,drawPrize,spots} from '../dist/row-art.js'

test('İlk sırada 3 düz ilmek veya 2 sık iğne örülür. Yanlış dokunuş ilerletmez',()=>{
 for(const tool of [0,1]){
  const s=initial(false),r=s.row
  s.first.active=false
  r.tool=tool;r.active=true
  const solved=[],steps=[]
  for(let at=0;at<endAt(tool);at++){
   const p=rowStep(r,false)
   assert.equal(r.at[tool],at)
   if(!p.phase){
    for(const v of [-1,3,(p.target+1)%3]){
     assert.equal(moveRow(r,'rowPick',v),0)
     assert.equal(r.at[tool],at)
    }
    moveRow(r,'rowNext')
    assert.equal(r.at[tool],at)
    solved.push(p.target)
   }else{
    steps.push(p.title)
    moveRow(r,'rowPick',p.target)
    assert.equal(r.at[tool],at)
    for(const left of [false,true]){
     s.left=left
     assert.doesNotMatch(rowPage(s,'',0),/undefined|NaN|\{[AB]\}/)
    }
   }
   const score=moveRow(r,p.phase?'rowNext':'rowPick',p.target)
   assert.equal(score,at===endAt(tool)-1?30:0)
   assert.deepEqual(restore(JSON.stringify(s)),s)
  }
  assert.deepEqual(solved,tool?[1,0]:[2,1,0])
  assert.equal(steps.length,tool?10:12)
  assert.equal(coins(s),90)
  assert.equal(r.pin,tool+1)
  moveRow(r,'rowBack')
  assert.equal(moveRow(r,'rowNext'),0)
  assert.equal(coins(s),90)
  moveRow(r,'rowReset')
  assert.equal(r.at[tool],0)
  assert.equal(coins(s),90)
 }
})
test('Eski yedek geçişi ve iki tekniğin bağımsız kaydı',()=>{
 const s=initial(true),old={...s}
 delete old.first;delete old.row
 assert.deepEqual(restore(JSON.stringify(old)),s)
 for(const tool of [0,1]){
  s.row.tool=tool
  moveRow(s.row,'rowPick',2-tool)
  if(tool)moveRow(s.row,'rowNext')
 }
 assert.deepEqual(restore(JSON.stringify(s)).row.at,[1,2])
 for(const patch of [{at:[15,0]},{at:[0,12]},{won:[1,1]},{won:[-1]},{at:[0,-1]},{pin:2},{pin:3},{tool:3},{active:1},{at:[1,0,4]}]){
  assert.equal(validRow({...newRow(),...patch}),false)
 }
 s.row.active=true
 assert.throws(()=>restore(JSON.stringify(s)))
})
test('İki yolda işaretler aynalanır ve dokunma alanları çakışmaz',()=>{
 for(const t of [0,1]){
  const right=spots(t,false),left=spots(t,true)
  for(let i=0;i<3;i++){
   assert.equal(right[i].x+left[i].x,640)
   if(i)assert.ok((right[i].x-right[i-1].x)*270/640>46)
  }
 }
})
test('Tüm hareketlerde kareler değişir, araç ve eller adımlar arasında aynı konumda kalır',()=>{
 const previous=globalThis.Path2D
 let paths=[],depth=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|Infinity|undefined/);paths.push(path)}}
 const gradient=()=>({addColorStop(){}})
 const c={globalAlpha:1,save:()=>depth++,restore:()=>depth--,createLinearGradient:gradient,createRadialGradient:gradient}
 for(const method of ['setTransform','translate','scale','rotate','clearRect','fill','stroke','setLineDash','clip','beginPath','arc','ellipse']){
  c[method]=(...args)=>args.forEach(n=>{if(typeof n==='number'){assert.ok(Number.isFinite(n));paths.push(n)}})
 }
 const canvas={width:960,height:560,getContext:()=>c}
 try{
  for(const tool of [0,1])for(const left of [false,true]){
   const r={...newRow(),tool}
   let last
   for(let at=0;at<endAt(tool);at++){
    r.at[tool]=at
    const p=rowStep(r,left)
    if(!p.phase){drawBoard(canvas,p,left);last=null;continue}
    const frames=new Set()
    for(const t of [0,.25,.5,.75,1]){
     paths=[];drawMove(canvas,p,left,t)
     const frame=paths.join()
     if(t===0&&last)assert.ok(frame===last,'Kopuk geçiş '+at)
     frames.add(frame);last=frame
     assert.equal(depth,0)
    }
    assert.ok(frames.size>=3,p.title)
   }
   for(const t of [0,.35,1,2])drawPrize(canvas,tool+1,t)
   assert.equal(depth,0)
  }
 }finally{globalThis.Path2D=previous}
})

test('İki toka kazanıldıktan sonra seçim ve puanlar yedekten geri gelir',()=>{
 const s=initial(false)
 const r=s.row
 for(const tool of [1,0,1]){
  r.tool=tool
  if(rowStep(r,false).done)moveRow(r,'rowReset')
  for(let at=0;at<endAt(tool);at++){
   const p=rowStep(r,false)
   moveRow(r,p.phase?'rowNext':'rowPick',p.target)
  }
 }
 assert.deepEqual(r.won,[1,0])
 for(const pin of [0,1,2]){
  r.pin=pin
  const saved=restore(JSON.stringify(s))
  assert.equal(saved.row.pin,pin)
  assert.equal(coins(saved),120)
 }
})
