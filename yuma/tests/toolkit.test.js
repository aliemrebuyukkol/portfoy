import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {evenShaping,yarnSubstitute,NEEDLE_SIZES,HOOK_SIZES,GLOSSARY,toolkitView} from '../dist/toolkit.js'
import {manualPattern,addCounter,stepCounter,syncLinkedCounters,formatTimer,totalProjectSeconds,subCountersPanel} from '../dist/notebook.js'
import {putGear,toggleGearBusy,gearInventory,validSupplies} from '../dist/supplies.js'
import {validNotebook} from '../dist/tailor.js'
import {initial,restore} from '../dist/model.js'
import {translateText} from '../dist/i18n.js'

const formMap=obj=>new Map(Object.entries(obj))

test('Eşit artırma ve eksiltme hesaplayıcısı ilmek toplamlarını her durumda korur',()=>{
 for(const [cur,delta,mode] of [
  [48,6,'inc'],[50,6,'inc'],[17,5,'inc'],[20,20,'inc'],[100,13,'inc'],
  [48,6,'dec'],[50,6,'dec'],[17,5,'dec'],[20,10,'dec'],[95,11,'dec']
 ]){
  const res=evenShaping(cur,delta,mode)
  assert.ok(res,`Expected valid result for ${cur} ${mode} ${delta}`)
  const plainSum=res.segments.filter(s=>s.kind==='plain').reduce((a,b)=>a+b.n,0)
  const ops=res.segments.filter(s=>s.kind===mode).length
  assert.equal(ops,delta)
  if(mode==='inc'){
   assert.equal(plainSum,cur)
   assert.equal(res.target,cur+delta)
  }else{
   assert.equal(plainSum+2*ops,cur)
   assert.equal(plainSum+ops,cur-delta)
   assert.equal(res.target,cur-delta)
  }
 }
 // Invalid edge cases
 assert.equal(evenShaping(1,1,'inc'),null)
 assert.equal(evenShaping(10,11,'inc'),null)
 assert.equal(evenShaping(10,6,'dec'),null)
 assert.equal(evenShaping(10,0,'inc'),null)
 assert.equal(evenShaping(10.5,2,'inc'),null)
})

test('İplik dönüşümü metraj, pay ve kalınlık farkını doğru hesaplar',()=>{
 const matched=yarnSubstitute({origSkeins:4,origGrams:50,origMeters:120,newGrams:100,newMeters:240,bufferPct:10})
 assert.equal(matched.totalMeters,480)
 assert.equal(matched.bufferedMeters,528)
 assert.equal(matched.skeinsNeeded,3)
 assert.equal(matched.fit,'matched')
 assert.equal(matched.diffPct,0)

 const thinner=yarnSubstitute({origSkeins:2,origGrams:100,origMeters:150,newGrams:100,newMeters:300,bufferPct:0})
 assert.equal(thinner.skeinsNeeded,1)
 assert.equal(thinner.fit,'thinner')
 assert.equal(thinner.diffPct,100)

 const thicker=yarnSubstitute({origSkeins:2,origGrams:100,origMeters:300,newGrams:100,newMeters:150,bufferPct:0})
 assert.equal(thicker.skeinsNeeded,4)
 assert.equal(thicker.fit,'thicker')
 assert.equal(thicker.diffPct,-50)

 assert.equal(yarnSubstitute({origSkeins:0,origGrams:50,origMeters:100,newGrams:50,newMeters:100}),null)
})

test('Numara tabloları, TR/US/UK sözlüğü ve araç görünümü eksiksiz',()=>{
 assert.ok(NEEDLE_SIZES.length>=15)
 assert.ok(HOOK_SIZES.length>=15)
 assert.ok(GLOSSARY.some(g=>g.us.includes('sc')&&g.uk.includes('dc')))
 for(const tab of ['shaping','sizes','yarn','glossary']){
  const html=toolkitView(tab,{})
  assert.match(html,/class="tkShell"/)
 }
})

test('Ek sayaçlar döngü, bağlantı, geri alma ve yedek doğrulamasını destekler',()=>{
 const p=manualPattern(formMap({title:'Kazak',target:'40',lines:''}))
 assert.equal(addCounter(p,formMap({name:'Burgu tekrarı',cycle:'4',linked:'on'})),'')
 assert.equal(addCounter(p,formMap({name:'Serbest',cycle:'0'})),'')
 assert.equal(p.counters.length,2)
 assert.ok(addCounter(p,formMap({name:'Hatalı',cycle:'1'})))
 assert.ok(addCounter(p,formMap({name:'',cycle:'0'})))

 // 3 advances -> no hit yet; 4th advance -> cycle hit!
 for(let step=1;step<=3;step++){
  assert.equal(syncLinkedCounters(p,1).length,0)
 }
 const hits=syncLinkedCounters(p,1)
 assert.equal(hits.length,1)
 assert.equal(hits[0].name,'Burgu tekrarı')
 assert.equal(p.counters[0].value,4)
 // Unlinked counter untouched
 assert.equal(p.counters[1].value,0)
 // Undo reverses cleanly
 syncLinkedCounters(p,-1)
 assert.equal(p.counters[0].value,3)
 // Manual step & XSS escaping
 stepCounter(p.counters[1],2)
 p.counters[1].name='<b>Test</b>'
 assert.doesNotMatch(subCountersPanel(p),/<b>Test<\/b>/)
 assert.match(subCountersPanel(p),/&lt;b&gt;Test&lt;\/b&gt;/)

 // Timer formatting & backup round-trip
 p.timerSec=45
 p.labor={minutes:75,rate:0,extra:0,sale:0}
 assert.equal(totalProjectSeconds(p),75*60+45)
 assert.equal(formatTimer(totalProjectSeconds(p)),'1:15:45')
 assert.equal(formatTimer(65),'01:05')

 const s={...initial(false),notebook:[p]}
 assert.deepEqual(restore(JSON.stringify(s)),s)
 assert.equal(validNotebook([{...p,timerSec:60}]),false)
 assert.equal(validNotebook([{...p,counters:[{id:1,name:'x',value:0,cycle:1,linked:true}]}]),false)
})

test('Şiş ve tığ envanteri kaydetme, kullanımda işaretleme, XSS ve yedek doğrulama',()=>{
 const s=initial(false)
 assert.equal(putGear(s,formMap({kind:'circular',size:'4,5',cable:'80',material:'Bambu',note:'<script>x</script>',busy:'on'}),0),'')
 assert.equal(s.gear.length,1)
 assert.equal(s.gear[0].size,'4.5')
 assert.equal(s.gear[0].busy,true)
 assert.equal(toggleGearBusy(s,1),true)
 assert.equal(s.gear[0].busy,false)
 const html=gearInventory(s)
 assert.doesNotMatch(html,/<script>/)
 assert.match(html,/&lt;script&gt;/)
 assert.deepEqual(restore(JSON.stringify(s)),s)

 // Invalid gear rejected
 assert.ok(putGear(s,formMap({kind:'hook',size:'99',cable:'0',material:'',note:''}),0))
 assert.equal(validSupplies({...s,gear:[{...s.gear[0]},{...s.gear[0]}]}),false)
})

test('Yeni araçlar, ek sayaçlar ve 14 dil çevirisi çevrimdışı iOS paketinde birlikte çalışır',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-v11-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')

 const messages=[],listeners={}
 const element=()=>({dataset:{},hidden:true,innerHTML:'',textContent:'',addEventListener(){},focus(){},
  classList:{add(){},remove(){},toggle(){}},querySelector(){return null},querySelectorAll(){return []},getBoundingClientRect(){return {top:0}}})
 const nodes=Object.fromEntries(['main','dialog','#results','#choiceCount','#top','#warning','#toast','#loomPanel','#subCounterBox','#cueList','#timerBox','#timerClock','#projectTools','#pdfTools','#tkOut','#error','#supplyError'].map(q=>[q,element()]))
 const form={dataset:{form:'manual'},values:{title:'Hırka',target:'20',lines:''}}
 class FormData extends Map{constructor(el){super(Object.entries(el.values))}}
 Object.assign(nodes.dialog,{showModal(){this.open=true},close(){this.open=false},
  querySelector:q=>q==='form'?form:element(),addEventListener:(k,f)=>{listeners[k]=f}})
 const document={documentElement:{lang:'tr',dir:'ltr'},body:element(),querySelector:q=>nodes[q]||element(),addEventListener:(k,f)=>{listeners[k]=f}}
 const window={__yumaSave:null,scrollTo(){},scrollBy(){},addEventListener(){},
  webkit:{messageHandlers:{yuma:{postMessage:m=>messages.push(m)}}}}
 const context={FormData,document,window,location:{protocol:'file:'},navigator:{},console,setTimeout,clearTimeout}
 runInNewContext(bundle,context,{timeout:3000})

 const act=action=>listeners.click({target:{closest:()=>({dataset:{act:action}})}})
 const submit=(name,values)=>{form.dataset.form=name;form.values=values;listeners.submit({target:form,preventDefault(){}})}
 const saved=()=>JSON.parse(messages.filter(m=>m.event==='save').at(-1).body)

 act('obSkip')
 // Open Craft Toolkit and switch tabs
 act('toolkit:shaping')
 assert.match(nodes.dialog.innerHTML,/Eşit artır/)
 act('toolkit:sizes')
 assert.match(nodes.dialog.innerHTML,/4\.0/)
 // Create manual project + linked counter + advance row
 act('manual')
 submit('manual',{title:'Hırka',target:'20',lines:''})
 act('newSubCounter')
 submit('subCounter',{name:'Kol eksiltme',cycle:'3',linked:'on'})
 act('advanceCustom:0')
 act('advanceCustom:0')
 act('advanceCustom:0')
 assert.equal(saved().notebook[0].row,3)
 assert.equal(saved().notebook[0].counters[0].value,3)
 // PDF reader update also syncs linked counter
 window.yumaPattern(0,'11111111-2222-3333-4444-555555555555',2,5)
 assert.equal(saved().notebook[0].row,5)
 assert.equal(saved().notebook[0].counters[0].value,5)
 // Add gear item
 act('gear')
 act('gearItem')
 submit('gear',{kind:'hook',size:'3.5',cable:'',material:'Metal',note:'Amigurumi'})
 assert.equal(saved().gear.length,1)
 // Verify non-TR translations for new strings
 assert.equal(translateText('Örgü araçları','en'),'Craft Toolkit')
 assert.equal(translateText('Şiş ve tığlarım · 4','de'),'Meine Nadeln · 4')
 assert.equal(translateText('Ek sayaçlar · 2','ar'),'عدادات إضافية · 2')
})
