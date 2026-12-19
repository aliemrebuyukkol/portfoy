import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {lessons,projects,stitchGoal} from '../dist/catalog.js'
import {initial,restore,move,blank} from '../dist/model.js'
import {guides,handed,practice,reference,tracks} from '../dist/guides.js'
import {drawFrame} from '../dist/motion.js'
import {playerMarkup} from '../dist/player.js'

test('Her teknik bir yolda, her adım iki elde yönerge ve kontrol içeriyor',()=>{
 assert.deepEqual(tracks.flat().sort((a,b)=>a-b),lessons.map((_,i)=>i))
 assert.equal(guides.length,14)
 for(const [id,g] of guides.entries()){
  assert.equal(g.length,3)
  assert.ok(practice[id].length>20)
  for(const left of [true,false]){
   assert.ok(reference(id,left).url.startsWith('https://'))
   for(const [step,cues] of g.entries()){
    assert.equal(cues.length,4)
    for(const text of cues)assert.doesNotMatch(handed(text,left),/[{}]/)
    assert.match(playerMarkup(id,step,left,''),/canvas/)
   }
  }
 }
 assert.match(handed(guides[2][0][1],true),/Sol şişi, sağ/)
 assert.match(handed(guides[2][0][1],false),/Sağ şişi, sol/)
})
test('Tüm tariflerde görsel mevcut ve sıra hedefi pozitif',()=>{
 for(const [i,p] of projects.entries()){
  assert.ok(existsSync(new URL('../dist/assets/'+p.photo+'.webp',import.meta.url)))
  for(let row=0;row<=p.rows;row++){
   const count=stitchGoal(p,{...blank(i),row})
   assert.ok(Number.isInteger(count)&&count>0)
  }
 }
})
test('Artırma ve eksiltme sırasında yedek sınırları sıraya uyuyor',()=>{
 for(const [i,start,end] of [[7,61,2],[9,2,16]]){
  const s=initial(false)
  const w=s.work[i]=blank(i),p=projects[i]
  assert.equal(stitchGoal(p,w),start)
  move(w,w.total-1)
  assert.equal(stitchGoal(p,w),end)
  w.stitches=end;assert.deepEqual(restore(JSON.stringify(s)),s)
  w.stitches++;assert.throws(()=>restore(JSON.stringify(s)))
 }
})
test('Önceki kayıtlar yeni alan gerektirmeden açılıyor',()=>{
 const s=initial()
 s.lessonSteps[2]=2
 delete s.work[0].stitches
 assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('42 sahnede iki el, iki ölçek ve 5 zaman noktasında çizim komutları geçerli',()=>{
 // Validate numeric command generation independently of the browser rasterizer.
 class TestPath{
  constructor(d){assert.doesNotMatch(d,/undefined|NaN|Infinity/);this.path=d}
 }
 globalThis.Path2D=TestPath
 const commands=[]
 const record=(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a));commands.push(args)}
 const ctx={createLinearGradient:()=>({addColorStop:record})}
 for(const method of ['save','restore','setLineDash','stroke','fill','clearRect','setTransform','translate','scale','rotate','beginPath','arc'])ctx[method]=record
 const canvas={getContext:()=>ctx,width:960,height:560}
 try{
  for(let id=0;id<lessons.length;id++)for(let step=0;step<3;step++){
   for(const left of [true,false])for(const zoom of [true,false]){
    const frames=new Set()
    for(const at of [0,.25,.5,.75,1]){
     commands.length=0
     drawFrame(canvas,id,step,at,left,zoom)
     frames.add(JSON.stringify(commands))
    }
    assert.ok(frames.size>=3,'Eksik hareket '+id+' / '+step)
   }
  }
 }finally{delete globalThis.Path2D}
})
