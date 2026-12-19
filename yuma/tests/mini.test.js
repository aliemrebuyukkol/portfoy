import {test} from 'node:test'
import assert from 'node:assert/strict'
import {projects} from '../dist/catalog.js'
import {blank,coins,finish,initial,restore,stamp} from '../dist/model.js'
import {miniPage} from '../dist/mini.js'
import {ROWS,updateMini,lastStage,endings} from '../dist/mini-steps.js'
import {drawMini,drawStrip} from '../dist/mini-art.js'

function open(id){
 const s=initial(false)
 s.first.active=false;s.making=true;s.current=id;s.work[id]=blank(id)
 return s
}
function check(s,help=null){
 const saved=restore(JSON.stringify(s))
 const html=miniPage(saved,'',help)
 assert.doesNotMatch(html,/undefined|NaN|\{[AB]\}/)
 return html
}
for(const id of [10,11]){
 const p=projects[id]
 test(p.name+' • düğümden karta, her aşamada geri yükleme ve tek ödül',()=>{
  const s=open(id),w=s.work[id],before=coins(s)
  assert.match(check(s),/Sıfırdan başla/)
  updateMini(w,p,'miniPrepare')
  for(let i=1;i<ROWS;i++){
   assert.equal(w.stage,i)
   assert.match(check(s),/miniNext/)
   updateMini(w,p,'miniNext')
  }
  for(let i=0;i<12;i++){
   assert.equal(w.stage,ROWS)
   assert.equal(w.row,i)
   assert.match(check(s),/miniRow/)
   for(const help of [1,2,3,'turn',...(p.type?['chain']:[])])assert.match(check(s,help),/mini(Return|Help)/)
   assert.equal(updateMini(w,p,'miniRow'),true)
  }
  assert.equal(finish(s,id),0)
  updateMini(w,p,'miniBack')
  assert.equal(w.row,11)
  updateMini(w,p,'miniRow')
  while(w.stage<lastStage(p)){
   assert.match(check(s),/miniNext/)
   assert.equal(finish(s,id),0)
   updateMini(w,p,'miniNext')
  }
  assert.match(check(s),/miniFinish/)
  assert.equal(finish(s,id),100)
  assert.equal(w.date,stamp())
  assert.equal(coins(s),before+100)
  const resumed=restore(JSON.stringify(s))
  updateMini(resumed.work[id],p,'miniBack')
  assert.equal(finish(resumed,id),0)
  assert.equal(coins(resumed),before+100)
  assert.match(check(resumed),/Kartımı indir/)
 })
 test(p.name+' • provadan geçiş ve yarım sıra koruması',()=>{
  const s=open(id),w=s.work[id]
  s.row.won=[p.type]
  assert.match(check(s),/İlk sıramı ördüm/)
  updateMini(w,p,'miniReady')
  assert.equal(w.row,1)
  updateMini(w,p,'miniStitch',1)
  assert.equal(updateMini(w,p,'miniRow'),false)
  assert.match(check(s),/disabled/)
  assert.equal(restore(JSON.stringify(s)).work[id].stitches,1)
  updateMini(w,p,'miniStitch',p.count)
  assert.ok(updateMini(w,p,'miniRow'))
  assert.equal(w.row,2)
  assert.equal(w.stitches,0)
  for(let i=0;i<3;i++)updateMini(w,p,'miniBack')
  assert.equal(w.stage,0)
  updateMini(w,p,'miniSet')
  assert.equal(w.row,0)
  assert.equal(w.stage,ROWS)
 })
 test(p.name+' • tutarsız ilerleme ve geçersiz bitirme tarihi reddedilir',()=>{
  const s=open(id)
  for(const patch of [{stage:-1},{stage:2,row:1},{stage:ROWS,row:12},{stage:ROWS,stitches:p.count+1},{stage:lastStage(p),row:12,ended:true,date:'x'},{stage:ROWS+1,row:12,ended:true,date:stamp()}]){
   s.work[id]={...blank(id),...patch}
   assert.throws(()=>restore(JSON.stringify(s)))
  }
 })
}
test('Önceki sürümde kaydedilmiş proje etkilenmez',()=>{
 const s=initial()
 delete s.making
 const saved=restore(JSON.stringify(s))
 assert.equal(saved.making,false)
 assert.deepEqual(saved.work,s.work)
})
test('Bitirme ve dönüş hareketleri iki elde de geçerli ve değişken kareler üretir',()=>{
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
  for(const tool of [0,1])for(const left of [false,true]){
   const p=projects[10+tool]
   drawStrip(canvas,p,{row:8,stitches:1})
   for(const [kind] of [...endings[tool],['turn']]){
    const frames=new Set()
    for(const t of [0,.25,.5,.75,1]){
     paths=[];drawMini(canvas,kind,tool,t,left)
     frames.add(paths.join())
     assert.equal(depth,0)
    }
    assert.ok(frames.size>=3,kind)
   }
  }
 }finally{globalThis.Path2D=previous}
})
