import {icon} from './art.js'
import {nextStitch} from './sequence.js'
import {projects,stitchGoal} from './catalog.js'

// Small working chart viewed from the side facing the maker. The piece is
// turned between rows, so the working hand determines the visible direction.
const symbols={
 D:'M-13 -12 Q-10 4 1 12 M13 -12 Q8 5 -1 12',
 T:'M-14 3 Q0 -9 14 3',
 B:'M-15 -12 Q-10 4 1 12 M-3 -12 Q-1 3 2 11 M14 -12 Q9 5 1 12',
 S:'M-11 -10 Q-4 0 11 10 M11 -10 Q4 1 -11 10',
 A:'M-13 -11 L0 13 L13 -11 M-13 -2 L-3 -7 M13 -2 L3 -7',
 Y:'M0 -13 L0 13 M-10 -13 H10',İ:'M0 -13 L0 13 M-10 -13 H10 M-7 -5 L7 2',
 Z:'M0 -8 C-20 -8 -20 8 0 8 C20 8 20 -8 0 -8'
}
export function windowAt({k,count},left){
 const size=Math.min(5,count),start=Math.min(Math.max(0,k-2),count-size)
 const list=Array.from({length:size},(_,i)=>start+i)
 return left?list:list.reverse()
}
function chart(a,left){
 const slots=windowAt(a,left)
 return `<svg class="stitchChart" viewBox="0 0 320 98" aria-hidden="true">
 <defs><linearGradient id="yarnShade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#4e2011" stop-opacity=".28"/></linearGradient></defs>
 ${slots.map((j,i)=>{
 const x=160+(i-(slots.length-1)*.5)*61
 const now=j===a.k,past=j<a.k,stroke=now?'#c35431':past?'#2b6a50':'#ab9d88'
 const path=symbols[a.order[j]]
 return `<g transform="translate(${x} 39)">
 ${now?'<rect class="threadHalo" x="-27" y="-30" width="54" height="83" rx="19" fill="#ffead9" stroke="#d16e43" stroke-width="2"/><path d="M-6 -35h12L0 -28Z" fill="#a84624"/>':''}
 <g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${now||past?1:.72}">
 <path d="${path}" stroke="#4c301c" stroke-opacity=".19" stroke-width="10" transform="translate(0 1)"/>
 <path d="${path}" stroke="${stroke}" stroke-width="9"/>
 <path d="${path}" stroke="url(#yarnShade)" stroke-width="7"/>
 <path d="${path}" stroke="#fff" stroke-opacity=".24" stroke-dasharray="2 5" stroke-width="6"/>
 </g>
 ${past?'<circle cy="35" r="12" fill="#286146"/><path d="M-6 35l4 4 8-9" stroke="white" stroke-width="2.3" fill="none" stroke-linecap="round"/>':`<text y="41" font-family="DM,sans-serif" font-size="18" font-weight="700" text-anchor="middle" fill="${now?'#79391e':'#635f51'}">${j+1}</text>`}
 </g>`}).join('')}
 </svg>`
}
export function usingThread(p,w){
 return !!(p.sequence&&w.byOne&&w.ready!==false&&!w.ended&&w.row<w.total)
}
export function switcher(one){
 return `<div class="threadSwitch" role="group" aria-label="Anlatım biçimi">
 <button data-act="byOne:1" aria-pressed="${one}">Tek tek ör</button>
 <button data-act="byOne:0" aria-pressed="${!one}">Sıra özeti</button></div>`
}
export function threadCard(s,audio){
 const id=s.current,w=s.work[id],p=projects[id],a=nextStitch(p,id,w)
 const {k,count,marker,done,tip,title,lesson}=a
 const row=w.row+1
 const turn=row>1&&!(p.parts&&(row-1)%(p.rows/p.parts)===0||id===33&&(row-1)%12===0)
 const yarnChange=id===5&&row%2===0&&row<w.total&&k===count-1
 const label=done?(row===w.total?'Bitirmeye geç':'Sonraki sıraya geç'):'İlmeği ördüm'
 return `<section class="stepPaper threadPaper" aria-label="İlmek ilmek anlatım">
 <div class="threadTop"><b>${row}. sıra${marker?' · '+marker:''}</b>${audio}</div>
 <div class="threadWindow">${chart(a,s.left)}</div>
 <div id="spoken" aria-live="polite" aria-atomic="true">
 <small>${done?'Sıra sonu':(k+1)+'. ilmek · Toplam '+count}</small>
 <h1>${title}</h1><p>${tip}</p></div>
 <div class="threadWatch">${!done?`<button data-act="showHow:${lesson}" class="showMotion">${icon('play',14,true)}Nasıl yapılır?</button>`:''}
 ${turn&&k===0?'<button class="link" data-act="showHow:15">Nasıl dönerim?</button>':''}
 ${yarnChange?'<button class="link" data-act="showHow:17">Renk değişimi</button>':''}
 ${done?'<button class="link" data-act="correct">Sayım tutmadı</button>':''}</div>
 <div class="threadActions"><button class="backOne" data-act="undoOne" ${k?'':'disabled'} aria-label="Bir ilmek geri al"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2"/></svg></button>
 <button class="btn" data-act="${done?'plus':'addOne'}">${icon('check',19)}${label}</button></div>
 <button class="threadCount" data-act="correct">${icon('edit',15)}${k} / ${count} örüldü · Düzelt</button>
 </section>`
}
export function setCount(p,w,value){
 if(!p||!w||w.ended||p.mini||w.ready===false||w.row>=w.total)return false
 if(!Number.isInteger(value)||value<0||value>stitchGoal(p,w))return false
 w.stitches=value
 return true
}
export function correction(p,w){
 const n=stitchGoal(p,w),k=w.stitches??0
 return `<form data-form="correct">
 <p>Bu ${p.unit} için hedefin ${n} ilmek. ${p.type?'Tığdaki halkayı sayma.':'Yalnızca bu sırada ördüğün ilmekleri say.'}</p>
 <label>Kaç ilmek ördün?<input type="number" inputmode="numeric" name="actual" min="0" max="9999" value="${k}" required></label>
 <p class="recount" role="status" id="countHint">${countHint(p,w,k)}</p>
 <button class="btn full">Sayımı kaydet</button>
 <button type="button" data-act="close" class="link">Vazgeç</button></form>`
}
export function countHint(p,w,k){
 const n=stitchGoal(p,w)
 if(!Number.isInteger(k)||k<0)return 'Sıfır veya pozitif bir tam sayı gir.'
 if(k>n)return (k-n)+' fazla görünüyor. '+(p.counts?'İşarete dön. Artırmaları ve aynı yere iki kez battığın noktaları kontrol et.':p.type?'Dönüş zincirini saymadığından emin ol.':'Şişe yanlışlıkla ip dolamış olabilir misin?')+' Sayıyı kontrol edip tekrar gir.'
 if(k===n)return 'Hedef tamam. Kaydedince bu adımı kontrol edebilirsin.'
 if(p.counts)return (n-k)+' ilmek kaldı. İlk ilmekteki işaretten başlayarak say.'
 if(p.sequence)return (n-k)+' ilmek kaldı. Sıradaki hareket · '+nextStitch(p,projects.indexOf(p),{...w,stitches:k}).title
 return (n-k)+' ilmek kaldı.'
}
