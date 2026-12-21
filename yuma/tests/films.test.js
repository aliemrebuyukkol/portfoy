import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {reel,mountFilm,enterStep,updatePick,updateRhythm} from '../dist/films.js'

test('Üç film ve önizleme dosyaları çevrimdışı pakete alınır',()=>{
 const ctx={self:{registration:{scope:'https://localhost/'},addEventListener(){}}}
 const files=runInNewContext(readFileSync('dist/sw.js','utf8')+'\nfiles',ctx)
 for(const file of files)assert.ok(existsSync('dist/'+file),file)
 for(let i=0;i<3;i++){
  const html=reel(i,true,true)
  assert.match(html,/muted playsinline/)
  assert.match(html,/reverseFilm/)
  assert.equal(html.match(/aria-pressed="true"/g).length,1)
  for(const [,file] of html.matchAll(/(?:poster|src)="([^"]+)"/g)){
   assert.ok(files.includes(file))
   const bytes=readFileSync('dist/'+file)
   if(file.endsWith('.mp4'))assert.equal(bytes.toString('ascii',4,8),'ftyp')
   else assert.equal(bytes.readUInt16BE(0),0xffd8)
  }
 }
})

test('Hareket azaltıldığında video ve geçişler otomatik başlamaz',()=>{
 const mock={addEventListener(){},setAttribute(){},removeAttribute(){},pause(){},load(){},style:{},querySelector(){return mock},animate(){assert.fail('Geçiş çalıştı')},play(){assert.fail('Video başladı')}}
 globalThis.window={matchMedia:()=>({matches:true})}
 globalThis.document=mock
 globalThis.cancelAnimationFrame=()=>{}
 try{
  const stop=mountFilm(mock)
  enterStep(mock,{at:2},1)
  stop()
 }finally{delete globalThis.window;delete globalThis.document;delete globalThis.cancelAnimationFrame}
})
test('Kart seçimi odağı bozmadan düğmeyi etkinleştirir ve haftalık süre güncellenir',()=>{
 globalThis.window={matchMedia:()=>({matches:true})}
 try{
  const buttons=[0,1,2,3].map(i=>({dataset:{act:'obPick:'+i},setAttribute(key,v){this[key]=v}}))
  const main={disabled:true},total={},days={}
  const root={querySelectorAll:()=>buttons,querySelector:()=>main}
  assert.ok(updatePick(root,{at:1,level:2},true))
  assert.equal(buttons[2]['aria-pressed'],'true')
  assert.equal(main.disabled,false)
  const week={querySelectorAll:()=>[],querySelector:k=>k==='strong'?days:total}
  assert.ok(updateRhythm({querySelector:()=>week},{goal:5,minutes:10},2))
  assert.equal(total.textContent,'50 dakika')
  assert.equal(days.textContent,'5 gün')
 }finally{delete globalThis.window}
})
test('Çevrimdışı video isteği yalnızca istenen baytları döndürür',async()=>{
 let handler
 const ctx={self:{registration:{scope:'https://x/'},addEventListener:(name,f)=>{if(name==='fetch')handler=f}},Response,caches:{open:async()=>({match:async()=>new Response('abcdef')})}}
 runInNewContext(readFileSync('dist/sw.js','utf8'),ctx)
 const get=range=>new Promise(resolve=>handler({request:new Request('https://x/video.mp4',{headers:{Range:range}}),respondWith:resolve}))
 const result=await get('bytes=1-3')
 assert.equal(result.status,206)
 assert.equal(await result.text(),'bcd')
 assert.equal((await get('bytes=10-')).status,416)
})
