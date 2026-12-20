import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'

function boot(bundle,raw){
 const messages=[],listeners={}
 const element=()=>({dataset:{},hidden:true,addEventListener(){},focus(){},
  classList:{add(){},toggle(){}},querySelectorAll(){return []}})
 const nodes=Object.fromEntries(['main','dialog','#top','#warning','.obFlow'].map(q=>[q,element()]))
 const document={body:element(),querySelector:q=>nodes[q],addEventListener:(k,f)=>{listeners[k]=f}}
 const window={__yumaSave:raw,scrollTo(){},addEventListener(){},
   webkit:{messageHandlers:{yuma:{postMessage:m=>messages.push(m)}}}}
 const context={document,window,location:{protocol:'file:'},navigator:{},console,setTimeout,clearTimeout}
 runInNewContext(bundle,context,{timeout:3000})
 const act=action=>listeners.click({target:{closest:()=>({dataset:{act:action}})}})
 return {nodes,messages,act,document,window}
}

test('iOS paketi internetsiz açılır, yerel ilerlemeyi ve yedeği korur',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-ios-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const html=readFileSync(join(out,'index.html'),'utf8')
 assert.doesNotMatch(html,/type="module"|manifest|https?:/)
 for(const [,name] of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert.ok(readFileSync(join(out,name)).length)
 assert.deepEqual(readdirSync(join(out,'assets')).sort(),readdirSync('dist/assets').sort())
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const fresh=boot(bundle)
 assert.equal(fresh.document.body.dataset.page,'onboard')
 assert.match(fresh.nodes['#top'].innerHTML,/yuma\.svg/)
 assert.match(fresh.nodes.main.innerHTML,/Planımı oluştur/)
 assert.match(fresh.window.__yumaCards.mini0,/^data:image\/webp;base64,/)
 fresh.act('obNext')
 const saved=fresh.messages.find(m=>m.event==='save').body
 assert.equal(JSON.parse(saved).onboard.at,1)
 const resume=boot(bundle,saved)
 assert.match(resume.nodes.main.innerHTML,/Hiç örmedim/)
 resume.act('export')
 assert.deepEqual(JSON.parse(resume.messages.find(m=>m.event==='backup').body),JSON.parse(saved))
 resume.act('obSkip')
 assert.equal(resume.document.body.dataset.page,'home')
 assert.equal(boot(bundle,resume.messages.find(m=>m.event==='save').body).document.body.dataset.page,'home')
 const broken=boot(bundle,'{"broken":')
 assert.equal(broken.nodes['#warning'].hidden,false)
 assert.equal(broken.messages.length,0)
})

test('iOS ve web simgeleri doğru ölçüde ve opak RGB',()=>{
 for(const [name,side] of [['ios/Yuma/Assets.xcassets/AppIcon.appiconset/Yuma.png',1024],
  ['dist/assets/icon.png',512],['dist/assets/small.png',192],
  ['dist/assets/apple-touch-icon.png',180],['dist/assets/pati.png',64]]){
  const data=readFileSync(name)
  assert.equal(data.toString('ascii',1,4),'PNG')
  assert.equal(data.readUInt32BE(16),side)
  assert.equal(data.readUInt32BE(20),side)
  assert.equal(data[25],2)
 }
})
