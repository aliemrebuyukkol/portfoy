import {projects} from './catalog.js'
import {icon,logo} from './art.js'
import {reel} from './films.js'

const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const periods={annual:['Yıllık','yıl'],monthly:['Aylık','ay'],weekly:['Haftalık','hafta']}
const button=(act,text,cls='link',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${text}</button>`
export function availablePlans(data){
 if(!Array.isArray(data))return []
 return Object.keys(periods).flatMap(id=>{
  const matches=data.filter(o=>o?.id===id)
  const o=matches[0]
  return matches.length===1&&typeof o.price==='string'&&o.price.trim()&&typeof o.intro==='string'&&o.intro!=='free3'&&
   Number.isFinite(o.amount)&&o.amount>0&&/^[A-Z]{3}$/.test(o.currency)?[o]:[]
 })
}
function saving(plan,offers){
 const m=offers.find(o=>o.id==='monthly')
 if(plan.id!=='annual'||!m||m.currency!==plan.currency)return ''
 const percent=Math.floor(100*(1-plan.amount/(12*m.amount)))
 return percent>0?`<small>Aylık plana göre yılda %${percent} indirim</small>`:''
}
export function paywallHeader(){
 return `<span class="brand">${logo}</span>${button('pwSkip','Ücretsiz devam et','skipFirst')}`
}
export function privacyInfo(){
 return `<details class="pwPrivacy"><summary>Gizlilik politikası</summary>
 <p>Yuma, profilini, örgü planını, sayaçları ve notlarını cihazında saklar. Seçtiğin fotoğraf ve PDF dosyalarının kopyaları da cihazında tutulur. Yuma bunları bir uygulama sunucusuna göndermez.</p>
 <p>Yedeği paylaştığında proje, stok ve maliyet bilgileri seçtiğin hedefe gider. Fotoğraf ve PDF dosyaları bu yedeğe dahil edilmez. Projeyi sildiğinde ona bağlı yerel kopyalar kaldırılır. Uygulamayı silersen yerel kayıtların silinir.</p>
 <p>Ödemeyi ve aboneliği Apple yönetir. Yuma erişimini doğrulamak için App Store işlem bilgilerini kullanır. Kart bilgilerini almaz.</p></details>`
}
export function offerControls({ios,plus,offers,selected,storeStatus,busy}){
 if(plus)return `<p class="pwOwned">${icon('check')} Yuma Plus etkin</p>${ios?button('legal:manage','Abonelikleri yönet'):''}`
 if(!ios)return '<p>Abonelikler iOS uygulamasında App Store üzerinden sunulur.</p>'
 const current=offers.find(o=>o.id===selected)
 const choices=offers.map(o=>`<button type="button" data-act="choosePlan:${o.id}" class="pwChoice" aria-pressed="${current===o}" ${busy?'disabled':''}>
 <span class="pwTick">${current===o?icon('check',16):''}</span>
 <span>${periods[o.id][0]}${saving(o,offers)}</span><strong>${esc(o.price)} <span>/ ${periods[o.id][1]}</span></strong></button>`).join('')
 const total=current?esc(current.price)+' / '+periods[current.id][1]:''
 const terms=current?`<div class="pwBilling" aria-live="polite">${current.intro?`<b>İlk ay ${esc(current.intro)}</b> · Sonra `:'Bugünden itibaren '}<b>${total}</b>
 <small>İptal etmezsen her ${periods[current.id][1]} otomatik yenilenir. App Store’dan iptal edebilirsin.</small></div>`:''
 const label=current?.intro?'İlk ay '+esc(current.intro)+' ile başla':total+' ile abone ol'
 return `<div class="pwChoices" role="group" aria-label="Yuma Plus abonelik süresi">${choices}</div>
 ${terms}${storeStatus?`<p class="pwStatus" role="status">${esc(storeStatus)}</p>`:''}
 ${busy?button('products','App Store bekleniyor…','btn full pwMain','disabled'):current?button('purchase',label,'btn full pwMain'):button('products','Fiyatları yeniden yükle','soft full pwMain')}
 <div class="pwLinks">${button('syncPlus','Satın alımları geri yükle','link',busy?'disabled':'')}${button('legal:privacy','Gizlilik politikası')}${button('legal:terms','Kullanım koşulları')}</div>`
}
export function paywallView(s,store){
 const p=s.plan?projects[s.plan.project]:null
 return `<section class="pwShell">
 <div class="pwShowcase">${reel(3)}
 <h1>Birden çok örgü, <em>tek defter.</em></h1>
 <p class="pwLead">Yuma Plus ile 24 kişisel proje için ayrı sayaç, sıra notları ve iki renkli örgü planı.</p></div>
 <div class="pwBody">
 <div id="purchaseBox">${offerControls(store)}</div>
 ${!store.ios||store.plus?button('pwContinue','Atölyeme geç','btn full'):''}
 ${privacyInfo()}
 ${p?`<div class="pwPlan"><img src="assets/${p.photo}.webp" alt=""><div><small>ÖĞRENME PLANIN KAYITLI</small><b>${esc(p.name)}</b><span>Haftada ${s.goal} gün · Günde ${s.plan.minutes} dakika</span></div></div>`:''}
 </div></section>`
}
