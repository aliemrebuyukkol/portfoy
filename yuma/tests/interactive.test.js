import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {lessons} from '../dist/catalog.js'
import {project,renderer} from '../dist/depth.js'
import {scene,cueText} from '../dist/scenes.js'
import {initial,restore,coins} from '../dist/model.js'
import {attempt,patterns,rehearsal,reverseRow,recommended,stitches} from '../dist/rehearsal.js'

test('42 hareketin tüm örneklerinde uzay koordinatları ve ışın yarıçapları geçerli',()=>{
 for(let i=0;i<lessons.length;i++)for(let step=0;step<3;step++){
  const keys=new Set()
  for(let n=0;n<=12;n++){
   const parts=scene(i,step,n/12)
   keys.add(JSON.stringify(parts))
   for(const left of [true,false]){
    const cue=cueText(i,step,left,n/12)
    assert.ok(cue.length>4&&!/[{}]/.test(cue))
   }
   for(const {points,radius,material} of parts){
    assert.ok(radius>0&&points.length>=2&&Number.isInteger(material)&&material>=0&&material<=6)
    for(const p of points){
     assert.ok((p.length===3||p.length===4)&&p.every(Number.isFinite))
     if(p.length===4)assert.ok(p[3]>0)
    }
   }
  }
  assert.ok(keys.size>=5,'Durağan sahne '+i+' / '+step)
  if(step<2)assert.deepEqual(scene(i,step,1),scene(i,step+1,0))
 }
 assert.notEqual(cueText(2,1,false,0),cueText(2,1,false,.8))
})
test('Üç kamera açısından her iki elde görünür ip var, el değişimi yalnız yatayı yansıtıyor',()=>{
 let image
 const draw=renderer({width:120,height:70,getContext:()=>({
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData:im=>{image=im.data}
 })})
 for(const [yaw,pitch] of [[0,0],[40,20],[0,59]]){
  const pt=[197,126,-51]
  const [x,y,z]=project(pt,yaw,pitch,false)
  assert.deepEqual(project(pt,yaw,pitch,true),[480-x,y,z])
  for(let i=0;i<lessons.length;i++)for(let j=0;j<3;j++)for(const left of [true,false]){
   draw(scene(i,j,.7),{yaw,pitch,left,zoom:left})
   let count=0
   for(let k=3;k<image.length;k+=4)if(image[k]===255)count++
   assert.ok(count>25,'Boş görüntü '+[i,j,yaw,pitch,left])
  }
 }
})
test('Derinlik tamponu yakındaki ipi çizim sırasından bağımsız olarak önde tutuyor',()=>{
 let pixel
 const draw=renderer({width:240,height:140,getContext:()=>({
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData:im=>{pixel=im.data.slice(4*(70*240+120),4*(70*240+121))}
 })})
 const a={points:[[200,140,20],[280,140,20]],radius:10,material:1}
 const b={points:[[240,100,0],[240,180,0]],radius:10,material:0}
 draw([a,b])
 const rgb=pixel
 assert.ok(pixel[0]>pixel[1])
 draw([b,a])
 assert.deepEqual(pixel,rgb)
})
test('Tüm desenlerde yanlış seçim ilerletmez, tekrar puanı çoğaltmaz',()=>{
 const s=initial(false)
 for(const [id,p] of patterns.entries()){
  assert.ok(p.rows.every(row=>row.length===p.width))
  for(let round=0;round<2;round++){
   const start=coins(s)
   s.drills[id]=0
   for(const [index,k] of [...p.order].entries()){
    assert.ok(lessons[stitches[k][1]])
    assert.equal(attempt(s,id,k==='D'?'T':'D'),false)
    assert.equal(s.drills[id],index)
    assert.equal(attempt(s,id,k),index+1<p.order.length?'next':round?'repeat':'first')
    assert.deepEqual(restore(JSON.stringify(s)),s)
    assert.doesNotMatch(rehearsal(s,id,''),/undefined|NaN/)
   }
   assert.equal(attempt(s,id,p.order[0]),false)
   assert.equal(coins(s),start+(round?0:20))
  }
 }
 assert.equal(coins(s),60+patterns.length*20)
})
test('Desen seçimi yarım kalan çalışmaya döner, yön el ve sırayla değişir',()=>{
 const s=initial(false)
 attempt(s,2,'D')
 assert.equal(recommended(s),2)
 assert.equal(recommended(s,1),4)
 for(const left of [true,false]){
  assert.equal(reverseRow(0,left),!left)
  assert.equal(reverseRow(1,left),left)
 }
})
test('Eski yedekler taşınır, geçersiz ilmek ve yinelenen ödül reddedilir',()=>{
 const s=initial()
 delete s.drills;delete s.mastered
 assert.deepEqual(restore(JSON.stringify(s)),initial())
 for(const patch of [{drills:[]},{drills:[12,0,0,0,0,0,0,0]},{drills:[-1,0,0,0,0,0,0,0]},{mastered:[3,3]},{mastered:[patterns.length]}]){
  assert.throws(()=>restore(JSON.stringify({...initial(),...patch})))
 }
})
test('Çevrimdışı paket tüm yeni modülleri içerir',async()=>{
 let paths
 const original=globalThis.self
 globalThis.self={registration:{scope:'test/'},addEventListener:(type,fn)=>{
  if(type==='install'){
   globalThis.caches={open:async()=>({addAll:list=>{paths=list}})}
   fn({waitUntil:promise=>{paths=promise}})
  }
 }}
 try{
  await import('../dist/sw.js')
  await paths
  for(const path of paths)assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path)
  for(let i=0;i<36;i++)assert.ok(paths.includes('assets/yarn'+i+'.webp'))
  for(let i=0;i<12;i++)assert.ok(paths.includes('assets/garden'+i+'.webp'))
  for(let i=0;i<6;i++)assert.ok(paths.includes('assets/pocket'+i+'.webp'))
  for(let i=0;i<12;i++)assert.ok(paths.includes('assets/gift'+i+'.webp'))
  for(const path of ['plan.js','onboarding.js','onboarding.css','gifts.js','changes.js','sequence.js','thread.js','thread.css','pockets.js','path.js','coach.js','garden.js','decrease.js','calm.css','assets/welcome.webp','knits.js','hooks.js','shelf.css','shelf.js','samples.js','mini.js','mini-steps.js','mini-art.js','mini.css','assets/mini0.webp','assets/mini1.webp','row.js','row-art.js','first.js','first-motion.js','kitten.js','first.css','camera.js','hands.js','illustration.js','grips.js','exercise.js','depth.js','scenes.js','rehearsal.js','rehearsal.css'])assert.ok(paths.includes(path))
 }finally{globalThis.self=original;delete globalThis.caches}
})
