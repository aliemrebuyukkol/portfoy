import {measure} from './tailor.js'
import {icon} from './art.js'

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=(v,max,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=max
const nameOK=s=>typeof s==='string'&&s.trim().length>0&&s.length<=44
const btn=(a,t,cls='link')=>`<button type="button" class="${cls}" data-act="${a}">${t}</button>`
const input=(k,label,v='',attrs='')=>`<label>${label}<input type="number" name="${k}" value="${v}" required min="0" inputmode="numeric" ${attrs}></label>`
const moneyInput=(k,label,n)=>`<label>${label}<input inputmode="decimal" type="text" maxlength="10" name="${k}" value="${n===undefined?'':String(n/100).replace('.',',')}" placeholder="0,00"></label>`
const cash=n=>(n/100).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₺'
const form=(kind,body,cta)=>`<form class="tailor supply" data-form="${kind}">${body}<p role="alert" id="supplyError"></p><button class="btn full">${cta}</button></form>`
export function cents(raw){
 const v=String(raw??'').trim().replace(',','.')
 if(!v)return 0
 if(!/^\d{1,6}(\.\d{1,2})?$/.test(v))return NaN
 return Math.round(Number(v)*100)
}
export function validMediaID(s){
 return typeof s==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(s)
}
function validLot(l){
 return l&&num(l.id,1e9,1)&&nameOK(l.name)&&num(l.grams,1000000)&&num(l.unit,5000,1)&&num(l.price,99999999)
}
export const GEAR_KINDS={needles:'Düz şiş',circular:'Misinalı şiş',dpn:'Çorap şişi (5’li)',hook:'Tığ'}
function validGear(g){
 return g&&num(g.id,1e9,1)&&Object.hasOwn(GEAR_KINDS,g.kind)&&
  typeof g.size==='string'&&/^\d{1,2}(\.\d{1,2})?$/.test(g.size)&&
  Number(g.size)>=0.5&&Number(g.size)<=30&&
  num(g.cable??0,200)&&
  typeof g.material==='string'&&g.material.length<=24&&
  typeof g.note==='string'&&g.note.length<=60&&
  (g.busy===undefined||typeof g.busy==='boolean')
}
function validLabor(l){
 return l&&num(l.minutes,600000)&&num(l.rate,99999999)&&num(l.extra,99999999)&&num(l.sale,99999999)
}
export function validSupplies(s){
 const list=s.stock===undefined?[]:s.stock
 if(!Array.isArray(list)||list.length>80||!list.every(validLot)||new Set(list.map(l=>l.id)).size!==list.length)return false
 const gear=s.gear===undefined?[]:s.gear
 if(!Array.isArray(gear)||gear.length>60||!gear.every(validGear)||new Set(gear.map(g=>g.id)).size!==gear.length)return false
 const photos=new Set()
 return (s.notebook||[]).every(p=>{
  if(p.labor!==undefined&&!validLabor(p.labor))return false
  if(p.used!==undefined&&(!Array.isArray(p.used)||p.used.length>32||!p.used.every(l=>validLot(l)&&l.grams>0&&list.some(item=>item.id===l.id))))return false
  return p.journal===undefined||Array.isArray(p.journal)&&p.journal.length<=20&&p.journal.every(e=>{
   if(!e||typeof e.text!=='string'||e.text.length>160||!num(e.row,9999)||typeof e.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(e.date))return false
   if(e.photo===undefined)return !!e.text.trim()
   if(!validMediaID(e.photo)||photos.has(e.photo))return false
   photos.add(e.photo)
   return true
  })
 })
}
export function putLot(s,data,id){
 const list=s.stock??=[]
 const old=list.find(l=>l.id===id)
 const next=id||Math.max(0,...list.map(l=>l.id),...(s.notebook||[]).flatMap(p=>(p.used||[]).map(l=>l.id)))+1
 const lot={id:next,name:String(data.get('yarn')||'').trim(),grams:Number(data.get('grams')),unit:Number(data.get('unit')),price:cents(data.get('price'))}
 if(!validLot(lot))return 'İplik adını, gramları ve yumak fiyatını kontrol et.'
 if(id&&!old)return 'İplik kaydı bulunamadı.'
 if(old)Object.assign(old,lot)
 else if(list.length<80)list.push(lot)
 else return 'En fazla 80 iplik kaydı saklayabilirsin.'
 return ''
}
export function consume(s,p,id,grams){
 const lot=s.stock?.find(l=>l.id===id)
 if(!lot||!num(grams,lot.grams,1))return 'Stoktaki miktarı aşmadan en az 1 gram gir.'
 const used=p.used??=[]
 if(used.length>=32)return 'Bu projede 32 kullanım kaydı var.'
 used.unshift({...lot,grams})
 lot.grams-=grams
 return ''
}
export function undoUse(s,p,i){
 const entry=p.used?.[i],lot=s.stock?.find(l=>l.id===entry?.id)
 if(!entry||!lot||entry.grams+lot.grams>1000000)return 'İplik kaydını ve stok miktarını kontrol et.'
 lot.grams+=entry.grams;p.used.splice(i,1)
 return ''
}
export function readLabor(data){
 const l={minutes:Number(data.get('minutes')),rate:cents(data.get('rate')),extra:cents(data.get('extra')),sale:cents(data.get('sale'))}
 return validLabor(l)?l:null
}
const amount=l=>Math.round(l.grams*l.price/l.unit)
export function costs(p){
 const yarn=(p.used||[]).reduce((sum,l)=>sum+amount(l),0)
 const {minutes=0,rate=0,extra=0,sale=0}=p.labor||{}
 const labor=Math.round(minutes*rate/60)
 return {yarn,labor,extra,total:yarn+labor+extra,difference:sale?sale-yarn-labor-extra:null}
}
export function inventory(s,project,search=''){
 const list=s.stock||[]
 const ready=list.filter(l=>l.grams)
 return `<div class="supply"><div class="supplyHero"><img src="assets/yarn1.webp" alt=""><div><small>${list.length} çeşit</small><b>${list.reduce((n,l)=>n+l.grams,0)} g ip</b></div></div>
 <p>${list.length?'İpliğin miktarını veya fiyatını değiştirmek için kayda dokun.':'İlk yumağını ekle. Bir projede kullandığın gramı kaydettiğinde stoktan düşer.'}</p>
 ${btn('lot','İplik ekle','btn full')}
 ${list.length>3?search:''}
 ${list.map(l=>btn('lot:'+l.id,'<span>'+esc(l.name)+'<small>'+l.unit+' g · '+cash(l.price)+'</small></span><b>'+l.grams+' g</b>','yarnLine')).join('')}
 <div class="chips">${btn('gear','Şiş ve tığlarım','soft')}${btn('toolkit:yarn','İplik dönüşümü','soft')}</div>
 ${project?btn('costs',ready.length?'Projeye dön ve ip kullan':'Proje maliyetine dön'):''}</div>`
}
export function lotEditor(l){
 return form('lot',`<label>İplik ve renk<input name="yarn" required maxlength="44" placeholder="Pamuk · Adaçayı · 04" value="${esc(l?.name||'')}"></label>
 <div class="pair">${input('grams','Kalan stok (g)',l?.grams??100,'max="1000000"')}${input('unit','Bir yumak (g)',l?.unit??100,'max="5000"')}</div>
 ${moneyInput('price','Bir yumak fiyatı (₺)',l?.price)}
 <small>Örneğin 3 adet 100 g yumak için stoğa 300 yaz. Fiyat değişiklikleri önceki kullanımları etkilemez.</small>`,'İpliği kaydet')+(l?btn('discardLot:'+l.id,'İpliği sil'):'')
}
function summary(p){
 const c=costs(p)
 return `<div class="costSummary"><small>Toplam maliyet</small><b>${cash(c.total)}</b>
 <span>İplik ${cash(c.yarn)} · Emek ${cash(c.labor)} · Diğer ${cash(c.extra)}</span>
 ${c.difference===null?'':'<strong>'+(c.difference<0?'Maliyetin altında ':'Satıştan kalan ')+cash(Math.abs(c.difference))+'</strong>'}</div>`
}
export function costView(s,p){
 const list=(s.stock||[]).filter(l=>l.grams)
 const estimate=p.kind!=='manual'&&p.weight?measure(p).yarn.map(y=>y.color+' '+y.grams+' g').join(', '):''
 return `<div class="supply">${summary(p)}
 <div class="row">${btn('labor','Emek ve satış fiyatı')}${btn('inventory','İpliklerim')}</div>
 ${estimate?'<small>Tarif tahmini · '+estimate+'</small>':''}
 ${list.length?form('use',`<label>İplik<select name="lot">${list.map(l=>'<option value="'+l.id+'">'+esc(l.name)+' · '+l.grams+' g</option>').join('')}</select></label>${input('grams','Kullandığım miktar (g)','','max="1000000"')}<small>Kaydettiğinde bu miktar stoktan düşer.</small>`,'Kullanımı kaydet'):btn('lot','Stok için iplik ekle','soft full')}
 ${p.used?.length?'<h3>Kullanılan iplik</h3>'+p.used.map((l,i)=>'<div class="yarnLine"><span>'+esc(l.name)+'<small>'+l.grams+' g · '+cash(amount(l))+'</small></span>'+btn('undoUse:'+i,'Geri al')+'</div>').join(''):''}</div>`
}
export function laborEditor(p){
 const l=p.labor||{}
 return form('labor',`${input('minutes','Çalışma süresi (dakika)',l.minutes||0,'max="600000"')}${moneyInput('rate','Saatlik emek (₺)',l.rate)}${moneyInput('extra','Paketleme ve diğer giderler (₺)',l.extra)}${moneyInput('sale','Satış fiyatı (₺)',l.sale)}
 <small>Satıştan kalan tutar yalnızca girdiğin giderleri içerir.</small><div id="liveCost">${summary(p)}</div>`,'Hesabı kaydet')
}
export function previewCost(p,data){
 const labor=readLabor(data)
 return labor?summary({...p,labor}):'Fiyatları en fazla iki ondalık basamakla yaz.'
}
export function projectTools(p){
 return `<div class="projectTools">${btn('journal',icon('book')+'<span>Örgü günlüğü<small>'+(p.journal?.length||0)+' anı</small></span>','')}${btn('costs',icon('yarn')+'<span>Maliyet<small>'+cash(costs(p).total)+'</small></span>','')}</div>`
}
export function journalView(p,native){
 const list=p.journal||[]
 return `<div class="supply">${list.length<20?form('entry',`<label>${p.row} sıra tamamlandı<textarea name="memory" maxlength="160" rows="2" placeholder="Bugün nasıl ilerledin?"></textarea></label>
 ${native?'<label class="check"><input name="photo" type="checkbox"> Fotoğraf seçerek kaydet</label><small>Fotoğraflar cihazda kalır. JSON yedeği görselleri içermez.</small>':''}`,'Anı ekle'):'<p>20 anı kaydettin. Yeni anı için birini kaldır.</p>'}
 <div id="album">${list.map((e,i)=>`<article>${e.photo?btn('viewPhoto:'+i,'<span>Fotoğrafı aç</span>','memoryPhoto') :''}
 <small>${e.date.split('-').reverse().join('.')} · ${e.row} sıra</small><p>${esc(e.text)}</p>${btn('forget:'+i,'Anıyı sil')}</article>`).join('')}</div></div>`
}
export function putGear(s,data,id){
 const list=s.gear??=[]
 const old=list.find(g=>g.id===id)
 const next=id||Math.max(0,...list.map(g=>g.id))+1
 const size=String(data.get('size')||'').trim().replace(',','.')
 const cableRaw=String(data.get('cable')||'').trim()
 const gear={
  id:next,
  kind:String(data.get('kind')||'needles'),
  size,
  cable:cableRaw?Number(cableRaw):0,
  material:String(data.get('material')||'').trim(),
  note:String(data.get('note')||'').trim(),
  busy:data.has('busy')
 }
 if(!validGear(gear))return 'Numarayı (0.5–30 mm) ve diğer alanları kontrol et.'
 if(id&&!old)return 'Araç kaydı bulunamadı.'
 if(old)Object.assign(old,gear)
 else if(list.length<60)list.push(gear)
 else return 'En fazla 60 şiş veya tığ saklayabilirsin.'
 return ''
}
export function toggleGearBusy(s,id){
 const item=s.gear?.find(g=>g.id===id)
 if(!item)return false
 item.busy=!item.busy
 return true
}
export function gearInventory(s,search=''){
 const list=[...(s.gear||[])].sort((a,b)=>Number(a.size)-Number(b.size)||a.kind.localeCompare(b.kind))
 const inUse=list.filter(g=>g.busy).length
 return `<div class="supply">
  <div class="supplyHero gearHero">${icon('needles',38)}<div><small>${list.length} araç${inUse?' · '+inUse+' kullanımda':''}</small><b>Şiş ve tığlarım</b></div></div>
  <p>${list.length?'Aynı numarayı tekrar almamak için elindeki şiş ve tığları takip et.':'Elindeki şiş ve tığ numaralarını ekle. Hangisinin bir projede kullanımda olduğunu tek dokunuşla işaretle.'}</p>
  ${btn('gearItem','Şiş veya tığ ekle','btn full')}
  ${list.length>3?search:''}
  ${list.map(g=>`<div class="gearRow" data-indexed>
   <button type="button" class="yarnLine gearInfo" data-act="gearItem:${g.id}">
    <span>${esc(g.size)} mm · ${GEAR_KINDS[g.kind]}<small>${[g.cable?g.cable+' cm misina':'',g.material,g.note].filter(Boolean).map(esc).join(' · ')||'Detay eklemek için dokun'}</small></span>
   </button>
   <button type="button" class="gearBusy${g.busy?' on':''}" data-act="gearBusy:${g.id}" aria-pressed="${!!g.busy}">${g.busy?'Kullanımda':'Boşta'}</button>
  </div>`).join('')}
  <div class="chips">${btn('inventory','İpliklerime geç','soft')}${btn('toolkit:sizes','Numara dönüştürücü','soft')}</div>
 </div>`
}
export function gearEditor(g){
 return form('gear',`
  <label>Tür<select name="kind">${Object.entries(GEAR_KINDS).map(([k,v])=>'<option value="'+k+'"'+(g?.kind===k?' selected':'')+'>'+v+'</option>').join('')}</select></label>
  <div class="pair">
   <label>Numara (mm)<input inputmode="decimal" type="text" maxlength="5" name="size" required value="${esc(g?.size||'4.0')}" placeholder="4.0"></label>
   <label>Misina boyu (cm)<input type="number" inputmode="numeric" name="cable" min="0" max="200" value="${g?.cable||''}" placeholder="80"></label>
  </div>
  <label>Malzeme<input name="material" maxlength="24" value="${esc(g?.material||'')}" placeholder="Bambu, metal, ahşap…"></label>
  <label>Not<input name="note" maxlength="60" value="${esc(g?.note||'')}" placeholder="Favori hırka şişim"></label>
  <label class="check"><input type="checkbox" name="busy" ${g?.busy?'checked':''}> Şu an bir projede kullanımda</label>`,'Aracı kaydet')+(g?btn('discardGear:'+g.id,'Aracı sil'):'')
}
