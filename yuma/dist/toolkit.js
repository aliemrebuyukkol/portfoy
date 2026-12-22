import {icon} from './art.js'

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Standard Craft Yarn Council (CYC) metric, US, UK/Canada, and Japan size tables.
export const NEEDLE_SIZES=[
 {mm:'2.0',us:'0',uk:'14',jp:'0',weight:'0 · Dantel / İnce'},
 {mm:'2.25',us:'1',uk:'13',jp:'1',weight:'1 · Çok ince (Fingering)'},
 {mm:'2.75',us:'2',uk:'12',jp:'2',weight:'1 · Çok ince (Fingering)'},
 {mm:'3.0',us:'2.5',uk:'11',jp:'3',weight:'1–2 · İnce (Sock)'},
 {mm:'3.25',us:'3',uk:'10',jp:'4',weight:'2 · İnce (Sport)'},
 {mm:'3.5',us:'4',uk:'9–10',jp:'5',weight:'2 · İnce (Sport)'},
 {mm:'3.75',us:'5',uk:'9',jp:'5–6',weight:'3 · Orta ince (DK)'},
 {mm:'4.0',us:'6',uk:'8',jp:'6',weight:'3 · Orta ince (DK)'},
 {mm:'4.5',us:'7',uk:'7',jp:'8',weight:'4 · Orta (Worsted)'},
 {mm:'5.0',us:'8',uk:'6',jp:'10',weight:'4 · Orta (Worsted)'},
 {mm:'5.5',us:'9',uk:'5',jp:'11',weight:'4 · Orta (Aran)'},
 {mm:'6.0',us:'10',uk:'4',jp:'13',weight:'5 · Kalın (Bulky)'},
 {mm:'6.5',us:'10.5',uk:'3',jp:'15',weight:'5 · Kalın (Bulky)'},
 {mm:'8.0',us:'11',uk:'0',jp:'8 mm',weight:'5 · Kalın (Bulky)'},
 {mm:'9.0',us:'13',uk:'00',jp:'9 mm',weight:'6 · Çok kalın (Super Bulky)'},
 {mm:'10.0',us:'15',uk:'000',jp:'10 mm',weight:'6 · Çok kalın (Super Bulky)'},
 {mm:'12.0',us:'17',uk:'—',jp:'12 mm',weight:'6–7 · Jumbo'},
 {mm:'15.0',us:'19',uk:'—',jp:'15 mm',weight:'7 · Jumbo'}
]

export const HOOK_SIZES=[
 {mm:'2.0',us:'—',uk:'14',jp:'2/0',weight:'0 · Dantel'},
 {mm:'2.25',us:'B-1',uk:'13',jp:'3/0',weight:'1 · Çok ince'},
 {mm:'2.5',us:'—',uk:'12',jp:'4/0',weight:'1 · Çok ince'},
 {mm:'2.75',us:'C-2',uk:'12',jp:'—',weight:'1 · Çok ince'},
 {mm:'3.0',us:'—',uk:'11',jp:'5/0',weight:'2 · İnce'},
 {mm:'3.25',us:'D-3',uk:'10',jp:'—',weight:'2 · İnce'},
 {mm:'3.5',us:'E-4',uk:'9',jp:'6/0',weight:'2–3 · İnce / DK'},
 {mm:'3.75',us:'F-5',uk:'9',jp:'—',weight:'3 · DK'},
 {mm:'4.0',us:'G-6',uk:'8',jp:'7/0',weight:'3 · DK'},
 {mm:'4.5',us:'7',uk:'7',jp:'7.5/0',weight:'3–4 · DK / Worsted'},
 {mm:'5.0',us:'H-8',uk:'6',jp:'8/0',weight:'4 · Orta (Worsted)'},
 {mm:'5.5',us:'I-9',uk:'5',jp:'9/0',weight:'4 · Orta (Aran)'},
 {mm:'6.0',us:'J-10',uk:'4',jp:'10/0',weight:'4–5 · Aran / Bulky'},
 {mm:'6.5',us:'K-10.5',uk:'3',jp:'—',weight:'5 · Kalın (Bulky)'},
 {mm:'8.0',us:'L-11',uk:'0',jp:'—',weight:'5 · Kalın (Bulky)'},
 {mm:'9.0',us:'M/N-13',uk:'00',jp:'—',weight:'6 · Çok kalın'},
 {mm:'10.0',us:'N/P-15',uk:'000',jp:'—',weight:'6 · Çok kalın'},
 {mm:'12.0',us:'P/Q',uk:'—',jp:'—',weight:'6–7 · Jumbo'},
 {mm:'15.0',us:'Q',uk:'—',jp:'—',weight:'7 · Jumbo'}
]

export const GLOSSARY=[
 {craft:'hook',tr:'Zincir (zn)',us:'ch · Chain',uk:'ch · Chain',note:'Başlangıç ve dönüş zinciri'},
 {craft:'hook',tr:'İlmek kaydırma (ik)',us:'sl st · Slip stitch',uk:'ss · Slip stitch',note:'Halka birleştirme ve kenar geçişi'},
 {craft:'hook',tr:'Sık iğne (x / si)',us:'sc · Single crochet',uk:'dc · Double crochet',note:'US ve UK farklı adlandırır!'},
 {craft:'hook',tr:'Yarım trabzan (yt)',us:'hdc · Half double',uk:'htr · Half treble',note:'Tığa 1 kez dola, 3 halkayı tek çek'},
 {craft:'hook',tr:'İkili trabzan (t)',us:'dc · Double crochet',uk:'tr · Treble',note:'US dc ≠ UK dc! Dikkat et'},
 {craft:'hook',tr:'Üçlü trabzan',us:'tr · Treble',uk:'dtr · Double treble',note:'Tığa 2 kez dola'},
 {craft:'hook',tr:'Artırma (v / art)',us:'inc · 2 sc in 1',uk:'inc · 2 dc in 1',note:'Aynı ilmeğe iki sık iğne'},
 {craft:'hook',tr:'Eksiltme (a / eks)',us:'dec / sc2tog',uk:'dec / dc2tog',note:'İki ilmeği tek tepede kapat'},
 {craft:'hook',tr:'Sihirli halka (sh)',us:'mr · Magic ring',uk:'mr · Magic ring',note:'Amigurumi ve daire başlangıcı'},
 {craft:'hook',tr:'Arka loptan (blo)',us:'BLO · Back loop only',uk:'BLO · Back loop only',note:'Yalnızca arka tele bat'},
 {craft:'hook',tr:'Ön loptan (flo)',us:'FLO · Front loop only',uk:'FLO · Front loop only',note:'Yalnızca ön tele bat'},
 {craft:'needles',tr:'İlmek atma',us:'CO · Cast on',uk:'CO · Cast on',note:'Şişe başlangıç ilmekleri'},
 {craft:'needles',tr:'Düz örgü (d)',us:'k · Knit',uk:'k · Knit',note:'İp arkada düz ilmek'},
 {craft:'needles',tr:'Ters örgü (t)',us:'p · Purl',uk:'p · Purl',note:'İp önde ters ilmek'},
 {craft:'needles',tr:'Sağa eksiltme',us:'k2tog',uk:'k2tog',note:'İki ilmeği birlikte düz ör'},
 {craft:'needles',tr:'Sola eksiltme',us:'ssk',uk:'ssk / sl1, k1, psso',note:'İki ilmeği kaydırıp arkadan birlikte ör'},
 {craft:'needles',tr:'Dolama / Ajur',us:'yo · Yarn over',uk:'yfwd / yon',note:'Ajur deliği ve +1 ilmek'},
 {craft:'needles',tr:'Gizli artırma',us:'M1L / M1R',uk:'M1L / M1R',note:'İki ilmek arasındaki ipten artırma'},
 {craft:'needles',tr:'Örmeden al',us:'sl1 · Slip 1',uk:'sl1 · Slip 1',note:'İlmeği örmeden diğer şişe geçir'},
 {craft:'needles',tr:'İlmek kapatma',us:'BO · Bind off',uk:'Cast off',note:'Son sırada kenarı kapat'},
 {craft:'needles',tr:'İşaretleyici koy',us:'pm / sm',uk:'pm / sm',note:'Place marker / Slip marker'}
]

/**
 * Evenly distributes increases or decreases across a row.
 * Returns null when inputs are out of range.
 */
export function evenShaping(current,delta,mode='inc'){
 if(!Number.isInteger(current)||!Number.isInteger(delta)||current<2||delta<1||current>2000)return null
 if(mode!=='inc'&&mode!=='dec')return null
 if(mode==='dec'&&delta>Math.floor(current/2))return null
 if(mode==='inc'&&delta>current)return null

 // Plain stitches available between shaping events.
 const plain=mode==='inc'?current:current-2*delta
 const target=mode==='inc'?current+delta:current-delta
 const base=Math.floor(plain/delta)
 const extra=plain%delta

 // Distribute the `extra` larger intervals symmetrically across the `delta` slots.
 const gaps=Array.from({length:delta},(_,i)=>{
  const prev=Math.floor((i*extra)/delta)
  const next=Math.floor(((i+1)*extra)/delta)
  return base+(next>prev?1:0)
 })

 // Split the first gap around the row edges so shaping sits evenly away from seams.
 const firstGap=gaps[0]
 const lead=Math.floor(firstGap/2)
 const tail=firstGap-lead
 const middle=gaps.slice(1)

 // Group consecutive identical middle intervals into concise repeat instructions.
 const action=mode==='inc'?'1 artır':'2 birlikte ör'
 const groups=[]
 for(const g of middle){
  const last=groups[groups.length-1]
  if(last&&last.gap===g)last.count++
  else groups.push({gap:g,count:1})
 }

 const parts=[]
 if(lead>0)parts.push(lead+' ör')
 parts.push(action)
 for(const g of groups){
  const step=g.gap>0?g.gap+' ör, '+action:action
  parts.push(g.count>1?'('+step+') × '+g.count:step)
 }
 if(tail>0)parts.push(tail+' ör')

 const segments=[]
 if(lead>0)segments.push({kind:'plain',n:lead})
 segments.push({kind:mode,n:1})
 for(const g of middle){
  if(g>0)segments.push({kind:'plain',n:g})
  segments.push({kind:mode,n:1})
 }
 if(tail>0)segments.push({kind:'plain',n:tail})

 return {
  mode,current,delta,target,
  formula:parts.join(', '),
  segments,
  summary:current+' ilmek → '+target+' ilmek ('+(mode==='inc'?'+':'−')+delta+')'
 }
}

/**
 * Calculates substitute yarn skeins, weight, and thickness drift based on total meterage.
 */
export function yarnSubstitute({origSkeins,origGrams,origMeters,newGrams,newMeters,bufferPct=10}){
 const ok=n=>Number.isFinite(n)&&n>0&&n<=100000
 if(!ok(origSkeins)||!ok(origGrams)||!ok(origMeters)||!ok(newGrams)||!ok(newMeters))return null
 if(!Number.isFinite(bufferPct)||bufferPct<0||bufferPct>30)return null
 const totalMeters=Math.round(origSkeins*origMeters)
 const bufferedMeters=Math.ceil(totalMeters*(1+bufferPct/100))
 const skeinsNeeded=Math.ceil(bufferedMeters/newMeters)
 const gramsNeeded=Math.ceil((bufferedMeters/newMeters)*newGrams)
 const origDensity=origMeters/origGrams
 const newDensity=newMeters/newGrams
 const diffPct=Math.round(((newDensity-origDensity)/origDensity)*100)
 const fit=Math.abs(diffPct)<=15?'matched':diffPct>15?'thinner':'thicker'
 return {totalMeters,bufferedMeters,skeinsNeeded,gramsNeeded,diffPct,fit,bufferPct}
}

export function renderShapingResult(current,delta,mode){
 const res=evenShaping(current,delta,mode)
 if(!res){
  return '<p class="tkError">Geçerli sayılar gir. Artırmada değişim mevcut ilmeği, eksiltmede mevcut ilmeğin yarısını aşamaz.</p>'
 }
 const preview=res.segments.slice(0,28).map(seg=>
  `<i class="tkSeg ${seg.kind}" style="flex:${seg.kind==='plain'?Math.max(1,seg.n):1}" title="${seg.kind==='plain'?seg.n+' ilmek':mode==='inc'?'Artır':'Eksilt'}">${seg.kind==='plain'?seg.n:mode==='inc'?'+':'−'}</i>`
 ).join('')
 return `<div class="tkResult">
  <small>${res.summary}</small>
  <p class="tkFormula">${esc(res.formula)}</p>
  <div class="tkBar" aria-hidden="true">${preview}${res.segments.length>28?'<i class="tkSeg more">…</i>':''}</div>
  <small class="tkHint">${res.mode==='inc'?'Artırmalar kenarlardan eşit uzaklıkta dağıtıldı.':'Eksiltmeler iki ilmeği birlikte örerek eşit dağıtıldı.'}</small>
 </div>`
}

export function renderYarnResult(vals){
 const r=yarnSubstitute(vals)
 if(!r)return '<p class="tkError">Tüm alanlara sıfırdan büyük değerler gir.</p>'
 const badge=r.fit==='matched'
  ?'<span class="tkMatch ok">Kalınlık uyumlu ('+(r.diffPct>=0?'+':'')+r.diffPct+'%)</span>'
  :r.fit==='thinner'
  ?'<span class="tkMatch warn">Yeni ip daha ince (+'+r.diffPct+'% metraj/g) · Örnek parça ör</span>'
  :'<span class="tkMatch warn">Yeni ip daha kalın ('+r.diffPct+'% metraj/g) · Örnek parça ör</span>'
 return `<div class="tkResult">
  <small>Gereken toplam uzunluk · ${r.totalMeters} m${r.bufferPct?' (+%'+r.bufferPct+' payla '+r.bufferedMeters+' m)':''}</small>
  <p class="tkBig">${r.skeinsNeeded} yumak <span>≈ ${r.gramsNeeded} g</span></p>
  ${badge}
 </div>`
}

export function toolkitView(tab='shaping',state={}){
 const tabs=[
  ['shaping','Eşit artır / eksilt'],
  ['sizes','Şiş & tığ no'],
  ['yarn','İplik dönüşümü'],
  ['glossary','TR / US / UK']
 ]
 let body=''
 if(tab==='shaping'){
  const cur=state.cur??48,delta=state.delta??6,mode=state.mode??'inc'
  body=`<p>İlmek artırma veya eksiltmeleri sıra boyunca kenarlardan dengeli biçimde dağıt.</p>
   <form class="tailor tkForm" data-form="tkShaping">
    <div class="segments tkMode">
     <button type="button" data-act="tkMode:inc" class="${mode==='inc'?'chosen':''}" aria-pressed="${mode==='inc'}">Artır (+)</button>
     <button type="button" data-act="tkMode:dec" class="${mode==='dec'?'chosen':''}" aria-pressed="${mode==='dec'}">Eksilt (−)</button>
    </div>
    <div class="pair">
     <label>Mevcut ilmek<input type="number" name="current" inputmode="numeric" min="2" max="2000" value="${cur}" required></label>
     <label>${mode==='inc'?'Artırılacak ilmek':'Eksiltilecek ilmek'}<input type="number" name="delta" inputmode="numeric" min="1" max="1000" value="${delta}" required></label>
    </div>
   </form>
   <div id="tkOut" aria-live="polite">${renderShapingResult(cur,delta,mode)}</div>`
 }else if(tab==='sizes'){
  const kind=state.sizeKind??'needles'
  const list=kind==='hook'?HOOK_SIZES:NEEDLE_SIZES
  const sel=state.mm??'4.0'
  const pick=list.find(x=>x.mm===sel)||list[7]
  body=`<div class="segments tkMode">
    <button type="button" data-act="tkSizeKind:needles" class="${kind==='needles'?'chosen':''}" aria-pressed="${kind==='needles'}">${icon('needles',17)} Şiş</button>
    <button type="button" data-act="tkSizeKind:hook" class="${kind==='hook'?'chosen':''}" aria-pressed="${kind==='hook'}">${icon('hook',17)} Tığ</button>
   </div>
   <div class="tkCard">
    <div class="tkMm">${pick.mm} <span>mm</span></div>
    <div class="tkGrid">
     <div><small>US</small><b>${pick.us}</b></div>
     <div><small>UK / CA</small><b>${pick.uk}</b></div>
     <div><small>JP</small><b>${pick.jp}</b></div>
    </div>
    <small class="tkWeight">Önerilen iplik: ${pick.weight}</small>
   </div>
   <div class="tkChips" role="group" aria-label="Numara seç">${list.map(x=>`<button type="button" data-act="tkMm:${x.mm}" class="soft ${x.mm===pick.mm?'chosen':''}" aria-pressed="${x.mm===pick.mm}">${x.mm} mm</button>`).join('')}</div>`
 }else if(tab==='yarn'){
  const y=state.yarn??{origSkeins:4,origGrams:50,origMeters:120,newGrams:100,newMeters:210,bufferPct:10}
  body=`<p>Tarifteki iplik yerine elindeki başka bir ipliği kullanırken kaç yumak gerektiğini hesapla.</p>
   <form class="tailor tkForm" data-form="tkYarn">
    <h3>Tarifin istediği iplik</h3>
    <div class="tkTriple">
     <label>Yumak<input type="number" name="origSkeins" inputmode="decimal" min="0.5" step="0.5" max="999" value="${y.origSkeins}"></label>
     <label>Gram<input type="number" name="origGrams" inputmode="numeric" min="1" max="5000" value="${y.origGrams}"></label>
     <label>Metre<input type="number" name="origMeters" inputmode="numeric" min="1" max="5000" value="${y.origMeters}"></label>
    </div>
    <h3>Kullanacağın yeni iplik</h3>
    <div class="tkTriple">
     <label>Gram<input type="number" name="newGrams" inputmode="numeric" min="1" max="5000" value="${y.newGrams}"></label>
     <label>Metre<input type="number" name="newMeters" inputmode="numeric" min="1" max="5000" value="${y.newMeters}"></label>
     <label>Pay (%)<input type="number" name="bufferPct" inputmode="numeric" min="0" max="30" value="${y.bufferPct}"></label>
    </div>
   </form>
   <div id="tkOut" aria-live="polite">${renderYarnResult(y)}</div>`
 }else{
  const gCraft=state.gCraft??'all'
  const items=GLOSSARY.filter(x=>gCraft==='all'||x.craft===gCraft)
  body=`<p>Yabancı tariflerdeki US ve UK kısaltmalarının Türkçe karşılıkları. Özellikle tığ işinde US ve UK terimleri farklıdır.</p>
   <div class="segments tkMode">
    <button type="button" data-act="tkGlossary:all" class="${gCraft==='all'?'chosen':''}" aria-pressed="${gCraft==='all'}">Tümü</button>
    <button type="button" data-act="tkGlossary:hook" class="${gCraft==='hook'?'chosen':''}" aria-pressed="${gCraft==='hook'}">Tığ işi</button>
    <button type="button" data-act="tkGlossary:needles" class="${gCraft==='needles'?'chosen':''}" aria-pressed="${gCraft==='needles'}">Şiş örgüsü</button>
   </div>
   <div class="tkGloss">${items.map(g=>`<article class="tkGlossRow" data-indexed>
    <div class="tkGlossTop"><strong>${esc(g.tr)}</strong><span class="tkTag">${g.craft==='hook'?'Tığ':'Şiş'}</span></div>
    <div class="tkGlossCols"><span><b>US:</b> ${esc(g.us)}</span><span><b>UK:</b> ${esc(g.uk)}</span></div>
    <small>${esc(g.note)}</small>
   </article>`).join('')}</div>`
 }
 return `<div class="tkShell">
  <div class="tkTabs" role="tablist" aria-label="Örgü araçları">${tabs.map(([id,label])=>
   `<button type="button" role="tab" data-act="toolkit:${id}" aria-selected="${tab===id}" class="${tab===id?'chosen':''}">${label}</button>`
  ).join('')}</div>
  <div class="tkBody">${body}</div>
 </div>`
}
