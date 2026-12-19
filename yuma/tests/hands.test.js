import test from 'node:test'
import assert from 'node:assert/strict'
import {handIds,question,completeGrip,gripTotal,gripCount,handCue} from '../dist/grips.js'
import {markerLayout} from '../dist/exercise.js'
import {drawHands} from '../dist/hands.js'
import {coins,initial,restore} from '../dist/model.js'
import {playerMarkup} from '../dist/player.js'
import {lessons} from '../dist/catalog.js'

test('Yalnızca el animasyonu bulunan tekniklerde görsel soru açılır',()=>{
 for(let i=0;i<lessons.length;i++)for(let k=0;k<3;k++){
  const html=playerMarkup(i,k,false,'')
  for(const str of ['id="tryGrip"','data-view="4"'])assert.equal(html.includes(str),handIds.includes(i))
  for(const name of ['Ön','Çapraz','Üst','Şema'])assert.ok(html.includes('>'+name+'</button>'))
 }
})
test('24 soruda noktalar simetrik, 270 piksel genişlikte temas alanları ayrık',()=>{
 const titles=new Set()
 for(const id of handIds)for(let k=0;k<3;k++){
  const q=question(id,k,false),mirror=question(id,k,true)
  titles.add(q.title)
  assert.ok(q.at>0&&q.at<=1&&q.correct===mirror.correct&&q.points[q.correct])
  assert.deepEqual(mirror.points.map(p=>p.x),q.points.map(p=>640-p.x))
  for(const f of [q,mirror]){
   assert.equal(f.points.length,3)
   assert.doesNotMatch(JSON.stringify(f),/\{[AB]\}|undefined/)
   const coords=markerLayout(f.points)
   for(const [i,{u,v}] of coords.entries()){
    assert.ok(Math.min(u,v,640-u,374-v)*270/640>=22)
    for(const other of coords.slice(0,i))assert.ok(Math.max(Math.abs(u-other.u),Math.abs(v-other.v))*270/640>=44)
   }
  }
  for(const left of [true,false])for(const t of [0,1])assert.doesNotMatch(handCue(id,k,left,t),/[{}]/)
 }
 assert.equal(titles.size,24)
})
test('Görsel ödül bir kez kazanılır, her teknik üç soruda tamamlanır',()=>{
 const s=initial(false)
 for(const id of handIds){
  for(let k=0;k<3;k++){
   assert.equal(completeGrip(s,id,k),5)
   assert.equal(completeGrip(s,id,k),0)
   assert.deepEqual(restore(JSON.stringify(s)),s)
  }
  assert.equal(gripCount(s,id),3)
 }
 assert.equal(s.grips.length,gripTotal)
 assert.equal(coins(s),180)
 assert.equal(completeGrip(s,4,0),0)
 assert.equal(completeGrip(s,1,3),0)
})
test('Önceki yedeklerin puanı korunur, hatalı soru kimlikleri reddedilir',()=>{
 const s=initial()
 delete s.grips
 assert.equal(coins(restore(JSON.stringify(s))),120)
 for(const grips of [[-1],[1,1],[12],[999],false,null,{}])assert.throws(()=>restore(JSON.stringify({...s,grips})))
})
test('El animasyonları tüm adımlarda ve iki ölçekte geçerli çizim üretir',()=>{
 const previous=globalThis.Path2D
 let paths=[],depth=0
 globalThis.Path2D=class{constructor(path){assert.doesNotMatch(path,/NaN|Infinity|undefined/);paths.push(path)}}
 const c={globalAlpha:1,save:()=>depth++,restore:()=>depth--,createLinearGradient:()=>({addColorStop(){}})}
 for(const name of ['setTransform','translate','scale','rotate','clearRect','fill','stroke','setLineDash']){
  c[name]=(...args)=>args.forEach(n=>{if(typeof n==='number')assert.ok(Number.isFinite(n))})
 }
 const canvas={width:960,height:560,getContext:()=>c}
 try{
  for(const id of handIds)for(let k=0;k<3;k++)for(const left of [false,true])for(const zoom of [false,true]){
   const frames=new Set()
   for(const at of [0,.2,.4,.6,.8,1,question(id,k,left).at]){
    paths=[];drawHands(canvas,id,k,at,left,zoom)
    assert.equal(depth,0)
    assert.ok(paths.filter(path=>path.startsWith('M-25 1')).length>=2,'İki el çizilmeli')
    assert.ok(paths.some(path=>path.includes('Q')||path.includes('C')))
    frames.add(paths.join())
   }
   assert.ok(frames.size>=4,'Hareketsiz kareler '+id+'/'+k)
  }
 }finally{globalThis.Path2D=previous}
})
