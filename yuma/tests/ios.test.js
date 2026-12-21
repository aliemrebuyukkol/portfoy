import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'

const offersFixture=JSON.parse(readFileSync('ios/YumaPlans.storekit','utf8')).subscriptionGroups[0].subscriptions.map(p=>({
 id:p.productID.split('.').at(-1),amount:Number(p.displayPrice),currency:'USD',price:'$'+p.displayPrice,intro:'$'+p.introductoryOffer.displayPrice
}))

function boot(bundle,raw){
 const messages=[],listeners={}
 const element=()=>({dataset:{},hidden:true,addEventListener(){},focus(){},
  classList:{add(){},remove(){},toggle(){}},querySelector(){return null},querySelectorAll(){return []}})
 const nodes=Object.fromEntries(['main','dialog','#results','#choiceCount','#top','#warning','#toast','.obFlow'].map(q=>[q,element()]))
 const form={dataset:{form:'tailor'},values:{title:'Atkım',tool:0,band:0,palette:0,width:20,length:150,stitches:18,rows:26,weight:0,ball:100}}
 class FormData extends Map{constructor(el){super(Object.entries(el.values))}}
 for(const k of ['#estimate','#tailorError','#createCustom','#purchaseBox'])nodes[k]={scrollIntoView(){}}
 Object.assign(nodes.dialog,{showModal(){this.open=true},close(){this.open=false},
  querySelector:q=>q==='form'?form:q==='.filmStage'?null:element(),addEventListener:(k,f)=>{listeners[k]=f}})
 const document={body:element(),querySelector:q=>nodes[q],addEventListener:(k,f)=>{listeners[k]=f}}
 const window={__yumaSave:raw,scrollTo(){},addEventListener(){},
   webkit:{messageHandlers:{yuma:{postMessage:m=>messages.push(m)}}}}
 const context={FormData,document,window,location:{protocol:'file:'},navigator:{},console,setTimeout,clearTimeout}
 runInNewContext(bundle,context,{timeout:3000})
 const act=action=>listeners.click({target:{closest:()=>({dataset:{act:action}})}})
 return {nodes,messages,act,document,window,form,search:value=>listeners.input({target:{id:'search',value,dataset:{},hasAttribute:()=>false}}),submit:()=>listeners.submit({target:form,preventDefault(){}})}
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

test('Kişisel tarif, sayaç ve mağaza köprüsü çevrimdışı pakette birlikte çalışır',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-store-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const app=boot(bundle)
 const saved=()=>JSON.parse(app.messages.filter(m=>m.event==='save').at(-1).body)
 app.act('obSkip')
 app.act('book')
 app.act('design')
 app.form.values.title='<img src=x>'
 app.submit()
 assert.match(app.nodes.main.innerHTML,/&lt;img src=x&gt;/)
 app.act('advanceCustom:0')
 assert.equal(saved().notebook[0].row,1)
 app.act('undoCustom:0')
 assert.equal(saved().notebook[0].row,0)
 app.act('design')
 app.submit()
 assert.equal(app.messages.at(-1).event,'products')
 app.window.yumaStore(false,offersFixture,'')
 app.act('purchase')
 app.act('purchase')
 assert.equal(app.messages.filter(m=>m.event==='purchase').length,1)
 app.window.yumaStore(false,offersFixture,'İptal')
 app.submit()
 assert.equal(saved().notebook.length,1)
 app.act('syncPlus')
 assert.equal(app.messages.at(-1).event,'syncPlus')
 app.window.yumaStore(true,[],'')
 app.form.values.band=6
 app.submit()
 assert.equal(saved().notebook.length,2)
 const fresh=boot(bundle,JSON.stringify({...saved(),plus:true}))
 fresh.act('custom:0')
 fresh.act('advanceCustom:0')
 fresh.act('design')
 fresh.submit()
 assert.equal(fresh.messages.at(-1).event,'products')
})

test('Kendi tarifim, notlar, sayacı düzeltme ve yeniden açılış',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-manual-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const app=boot(bundle)
 const saved=()=>app.messages.filter(m=>m.event==='save').at(-1).body
 function submit(form,values){app.form.dataset.form=form;app.form.values=values;app.submit()}
 app.act('obSkip')
 app.act('book')
 app.act('manual')
 submit('manual',{title:'Berem',target:'6',lines:'Düz ör\nTers ör'})
 assert.equal(app.document.body.dataset.page,'personalProject')
 app.act('cueCustom')
 submit('cue',{at:'3',cue:'Renk değiştir'})
 app.act('jumpCustom')
 submit('jump',{row:'2'})
 assert.match(app.nodes.main.innerHTML,/class="cueNow"/)
 app.act('advanceCustom:0')
 assert.doesNotMatch(app.nodes.main.innerHTML,/class="cueNow"/)
 app.act('editManual')
 submit('manual',{title:'Sonbahar',target:'2',lines:'Düz ör'})
 assert.equal(JSON.parse(saved()).notebook[0].total,6)
 submit('manual',{title:'Sonbahar',target:'10',lines:'Düz ör'})
 assert.equal(JSON.parse(saved()).notebook[0].row,3)
 const fresh=boot(bundle,saved())
 assert.match(fresh.nodes.main.innerHTML,/data-act="custom:0"/)
 fresh.act('custom:0')
 fresh.act('undoCustom:0')
 assert.match(fresh.nodes.main.innerHTML,/class="cueNow"/)
 fresh.act('removeCustom:0')
 fresh.act('deleteCustom:0')
 assert.equal(fresh.document.body.dataset.page,'home')
})

test('PDF okuyucu, sayfa ve sıra bilgisini bağımsız kaydeder ve yanlış proje verisini reddeder',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-pdf-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const app=boot(bundle)
 const saved=()=>app.messages.filter(m=>m.event==='save').at(-1).body
 app.act('obSkip')
 app.act('manual')
 app.form.dataset.form='manual'
 app.form.values={title:'PDF tarifim',target:'30',lines:''}
 app.submit()
 assert.match(app.nodes.main.innerHTML,/PDF tarif ekle/)
 app.act('pdfRead')
 app.act('pdfPick')
 assert.equal(app.messages.at(-1).event,'pattern')
 assert.equal(app.messages.at(-1).pick,true)
 const id='0FC55AC2-8EF3-4B04-A322-BB5B94F71E7A'
 const initial=saved()
 for(const args of [[1,id,2,2],[0,'../a',1,2],[0,id,501,2],[0,id,1,31]])app.window.yumaPattern(...args)
 assert.equal(saved(),initial)
 app.window.yumaPattern(0,id,3,0)
 assert.equal(app.messages.filter(m=>m.event==='row').length,0)
 app.window.yumaPattern(0,id,3,1)
 assert.equal(app.messages.filter(m=>m.event==='row').length,1)
 const fresh=boot(bundle,saved())
 fresh.act('custom:0')
 fresh.act('pdfRead')
 const message=fresh.messages.at(-1)
 assert.equal(message.id,id)
 assert.equal(message.page,3)
 assert.equal(message.row,1)
 assert.equal(message.pick,false)
 fresh.act('pdfOptions')
 fresh.act('pdfRemove')
 fresh.act('detachPDF')
 const p=JSON.parse(fresh.messages.filter(m=>m.event==='save').at(-1).body).notebook[0]
 assert.equal(p.pdf,undefined)
 assert.equal(p.row,1)
})

test('Projede stok, maliyet ve iptal edilen fotoğraf seçimi',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-journal-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const app=boot(bundle)
 const saved=()=>JSON.parse(app.messages.filter(m=>m.event==='save').at(-1).body)
 function submit(form,values){app.form.dataset.form=form;app.form.values=values;app.submit()}
 app.act('obSkip')
 app.act('manual')
 submit('manual',{title:'Bere',target:'24',lines:''})
 app.act('costs')
 app.act('lot')
 submit('lot',{yarn:'Yün',grams:'120',price:'100',unit:'100'})
 submit('use',{lot:'1',grams:'20'})
 assert.equal(saved().stock[0].grams,100)
 app.act('undoUse:0')
 assert.equal(saved().stock[0].grams,120)
 app.act('journal')
 submit('entry',{memory:'İlk not',photo:'on'})
 app.window.yumaPhoto('cancel','','')
 assert.equal(saved().notebook[0].journal,undefined)
 submit('entry',{memory:'İkinci not',photo:'on'})
 const id='A12FE31B-45FC-4819-ABC4-0A53E95CA208'
 app.window.yumaPhoto('added',id,'')
 assert.equal(saved().notebook[0].journal[0].photo,id)
 assert.equal(app.messages.at(-1).event,'readMemory')
 const restored=boot(bundle,JSON.stringify(saved()))
 restored.act('custom:0')
 restored.act('journal')
 assert.match(restored.nodes.dialog.innerHTML,/İkinci not/)
 restored.act('deleteMemory:0')
 assert.equal(restored.messages.filter(m=>m.event==='save').map(m=>JSON.parse(m.body)).at(-1).notebook[0].journal.length,0)
})

test('Onboarding sonrası plan seçimi, satın alma kilidi ve hızlı ana sayfa erişimi',t=>{
 const out=mkdtempSync(join(tmpdir(),'yuma-paywall-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const app=boot(bundle)
 // Karşılama ekranında hızlı ana sayfa erişimi ve değer tonu var
 assert.match(app.nodes.main.innerHTML,/Ana sayfaya hemen geç/)
 assert.match(app.nodes['#top'].innerHTML,/Usta ellerin atölyesi/)
 // Onboarding 8 adımını tamamla
 app.act('obNext')
 for(const [pick] of [[2],[0],[1],[10]]){
  app.act('obPick:'+pick)
  app.act('obNext')
 }
 app.act('obPick:74')
 app.act('obNext')
 app.act('obNext')
 app.act('obNext')
 // 8. adımda onayla -> iOS'ta !plus olduğu için plan seçimi açılır
 const preview=latestSave(app)
 const free=boot(bundle,JSON.stringify(preview))
 free.act('obHome')
 assert.equal(free.document.body.dataset.page,'home')
 assert.equal(latestSave(free).plan.project,74)
 const skip=boot(bundle,JSON.stringify(preview))
 skip.act('obNext')
 skip.act('pwSkip')
 assert.equal(skip.document.body.dataset.page,'home')
 assert.equal(latestSave(skip).plan.project,74)
 app.act('obNext')
 assert.equal(app.document.body.dataset.page,'paywall')
 assert.match(app.nodes.main.innerHTML,/Birden çok örgü/)
 assert.match(app.nodes.main.innerHTML,/24 kişisel proje/)
 assert.equal(app.messages.at(-1).event,'products')
 // Doğrulanmamış ödeme ücretli erişim vermemeli
 app.act('pwContinue')
 assert.equal(app.document.body.dataset.page,'paywall')
 // Fiyat gelir ve satın alma tetiklenir
 app.window.yumaStore(false,offersFixture,'')
 assert.match(app.nodes['#purchaseBox'].innerHTML,/24[.]99/)
 app.act('choosePlan:weekly')
 assert.match(app.nodes['#purchaseBox'].innerHTML,/1[.]99 .*hafta/)
 app.act('purchase')
 assert.equal(app.messages.at(-1).plan,'weekly')
 assert.equal(app.messages.at(-1).intro,'$0.99')
 app.window.yumaStore(false,offersFixture,'İptal')
 app.act('choosePlan:monthly')
 app.act('purchase')
 assert.equal(app.messages.at(-1).event,'purchase')
 assert.equal(app.messages.at(-1).plan,'monthly')
 // Satın alma doğrulanınca planın ilk adımına dönülür
 app.window.yumaStore(true,[],'')
 assert.notEqual(app.document.body.dataset.page,'paywall')
 assert.equal(latestSave(app).plan.project,74)
})

function atelierFixture(t){
 const out=mkdtempSync(join(tmpdir(),'yuma-atelier-'))
 t.after(()=>rmSync(out,{recursive:true,force:true}))
 execFileSync('perl',['ios/Tools/pack.pl','dist',out])
 const bundle=readFileSync(join(out,'bundle.js'),'utf8')
 const first=boot(bundle)
 first.act('obSkip')
 const state=latestSave(first)
 state.learned=[0]
 state.lessonSteps={2:3}
 return boot(bundle,JSON.stringify(state))
}
function latestSave(app){
 return JSON.parse(app.messages.filter(m=>m.event==='save').at(-1).body)
}

test('Dekor onayı puanı yalnız bir kez düşürür ve StoreKit çağırmaz',t=>{
 const app=atelierFixture(t)
 app.window.yumaStore(false,offersFixture,'')
 app.act('studio')
 app.act('desk:decor')
 app.act('buy:0')
 assert.match(app.nodes.dialog.innerHTML,/unlockDecor:0/)
 app.act('unlockDecor:0')
 app.act('unlockDecor:0')
 assert.deepEqual(latestSave(app).placed,[0])
 assert.deepEqual(latestSave(app).owned,[0])
 assert.match(app.nodes.main.innerHTML,/10 yün puanı/)
 app.act('buy:0')
 assert.deepEqual(latestSave(app).placed,[])
 app.act('buy:1')
 assert.match(app.nodes.dialog.innerHTML,/110 puana/)
 assert.equal(app.messages.some(m=>m.event==='purchase'),false)
 app.act('desk:badges')
 assert.match(app.nodes.main.innerHTML,/Kazanıldı/)
})
test('Yarım kalan derse dönülür, tarifin tekniğinden tarif detayına geri gidilir',t=>{
 const app=atelierFixture(t)
 app.act('learn')
 assert.match(app.nodes.main.innerHTML,/lessonHero" data-act="lesson:2"/)
 app.act('track:1')
 assert.match(app.nodes.main.innerHTML,/film-hook.jpg/)
 app.act('projects')
 assert.match(app.nodes.main.innerHTML,/shelfChips/)
 app.act('detail:0')
 const recipe=app.nodes.dialog.innerHTML
 app.act('lesson:2')
 assert.match(app.nodes.main.innerHTML,/returnRecipe/)
 app.act('returnRecipe')
 assert.equal(app.nodes.dialog.innerHTML,recipe)
})

test('Tarif araması ve kategori sekmeler arasında korunur',t=>{
 const app=atelierFixture(t)
 app.act('projects')
 const menu={value:''}
 app.nodes.main.querySelector=q=>q==='[data-shelf="group"]'?menu:null
 app.act('category:1')
 const group=menu.value
 assert.ok(group)
 app.act('filter:done')
 app.act('filter:all')
 assert.equal(menu.value,group)
 assert.match(app.nodes['#choiceCount'].textContent,/1/)
 app.act('category:1')
 assert.equal(menu.value,'')
 app.search('Mercan Fiyonk')
 app.act('filter:favorites')
 assert.match(app.nodes['#results'].innerHTML,/bulunamadı/)
 app.act('filter:all')
 assert.match(app.nodes['#results'].innerHTML,/Mercan Fiyonk/)
 assert.doesNotMatch(app.nodes['#results'].innerHTML,/Adaçayı Anahtarlık/)
})

test('Ana sayfadaki sayılar ve koleksiyonlar gerçek içeriklere açılır',t=>{
 const app=atelierFixture(t)
 const html=app.nodes.main.innerHTML
 assert.ok(html.indexOf('contentTotals')>=0&&html.indexOf('contentTotals')<html.indexOf('todayHero'))
 app.act('motifs')
 assert.equal(app.nodes.dialog.innerHTML.match(/data-act="drill:/g).length,104)
 app.act('advice')
 assert.equal(app.nodes.dialog.innerHTML.match(/class="adviceEntry"/g).length,24)
 app.act('allGroups')
 assert.equal(app.nodes.dialog.innerHTML.match(/data-act="pickGroup:/g).length,18)
 for(const [act,n] of [['newCharts',72],['quickSet',13],['guidedSet',126],['discover',150]]){
  app.act(act)
  assert.ok(app.nodes.main.innerHTML.includes('role="status">'+n+' tarif'))
 }
 app.act('detail:78')
 assert.match(app.nodes.dialog.innerHTML,/8 × 8 desen şeması/)
 app.act('trySample:78')
 assert.match(app.nodes.main.innerHTML,/Kalp/)
 app.act('backRecipe:78')
 assert.match(app.nodes.dialog.innerHTML,/Kalp · Arma/)
})
