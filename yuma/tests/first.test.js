import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,coins,restore} from '../dist/model.js'
import {advance,validFirst,firstState,firstPage,introStep} from '../dist/first.js'
import {drawFirst} from '../dist/first-motion.js'

test('Yeni kullanıcı boş bir atölyeyle başlar. Eski yedekler ilerlemeyi korur',()=>{
 const s=initial(false)
 assert.deepEqual([s.learned,s.days,s.work],[[],[],{}])
 assert.match(firstPage(s,0,''),/Sıfırdan başla/)
 const demo=initial(true),old={...demo}
 delete old.first
 assert.deepEqual(restore(JSON.stringify(old)),demo)
})
test('İlk düğüm ve iki yol kayıttan sürer. Geri dönüşte yeniden puan verilmez',()=>{
 const s=initial(false),f=s.first
 const round=action=>{
  const before=coins(s)
  const gain=advance(f,action)
  assert.equal(coins(s),before+gain)
  assert.deepEqual(restore(JSON.stringify(s)),s)
  return gain
 }
 for(let i=0;i<7;i++)assert.equal(round('firstNext'),i===6?20:0)
 assert.equal(round('firstNext'),0)
 assert.equal(f.at,7)
 advance(f,'firstChoose',2)
 assert.equal(f.at,7)
 for(const tool of [0,1,0]){
  advance(f,'firstChoose',tool)
  assert.equal(f.at,8)
  for(let i=0;i<7;i++)round('firstNext')
  round('firstReview')
  assert.equal(f.at,tool?12:11)
  while(f.at<16)round('firstNext')
  assert.match(firstPage(s,0,''),tool?/Sık iğneyi öğren/:/Düz örgüyü öğren/)
  round('firstBack')
  assert.equal(round('firstNext'),0)
  round('firstOptions')
 }
 round('firstRepeat')
 assert.equal(f.at,1)
 assert.equal(coins(s),120)
 assert.deepEqual(s.learned,[])
})
test('Tutarsız adım, araç ve ödül kayıtları kabul edilmez',()=>{
 for(const patch of [{at:17},{at:8},{at:16,done:[0]},{done:[0,0]},{done:[1]},{done:[0,4]},{tool:2},{active:1},{at:-1},{at:1.5}]){
  const first={...firstState(),...patch}
  assert.equal(validFirst(first),false)
  assert.throws(()=>restore(JSON.stringify({...initial(false),first})))
 }
})
test('22 adım ve karşılama iki yönde çizilir. Kareler değişir, çizim durumu dengede kalır',()=>{
 const previous=globalThis.Path2D
 let calls=[],depth=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|Infinity|undefined/);calls.push(path)}}
 const gradient=()=>({addColorStop(){}})
 const c={globalAlpha:1,save:()=>depth++,restore:()=>depth--,createLinearGradient:gradient,createRadialGradient:gradient}
 for(const method of ['setTransform','translate','scale','rotate','clearRect','fill','stroke','setLineDash','clip','beginPath','arc','ellipse']){
  c[method]=(...args)=>args.forEach(n=>{if(typeof n==='number'){assert.ok(Number.isFinite(n));calls.push(n)}})
 }
 const canvas={width:960,height:560,getContext:()=>c}
 try{
  for(const left of [false,true])for(let i=0;i<23;i++){
   const tool=Number(i>14),at=i<=6?i:tool?i-7:i+1
   const item=i?introStep({at,tool},left):{kind:'welcome'}
   if(i)for(const key of ['how','fix','title','check'])assert.doesNotMatch(item[key],/[{}]/)
   const frames=new Set()
   for(const t of [0,.25,.5,.75,1]){
    calls=[];drawFirst(canvas,item.kind,t,left,tool)
    assert.equal(depth,0)
    frames.add(calls.join())
   }
   assert.ok(frames.size>=3,'Hareketsiz sahne '+i)
  }
 }finally{globalThis.Path2D=previous}
})
